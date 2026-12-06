#!/usr/bin/env python3
"""
Make the Frame Game pictures, Soundbites and Clip Show clips from your own movie files.

Put your movies in one folder (subfolders are fine), then run:

    python make_media.py media-list.csv --movies "/path/to/your/movies"

It finds each movie's file by its title, so you don't have to type file names. Add --check
first to see which file it picked for each movie. If it picks the wrong one, put the right
file name in that row's movie_file column.

For each row it writes, into ../assets/media (next to this tools folder):
  - frame_png       a still picture for The Frame Game, about 1920x1080
  - kid_frame_png   a still picture for the Kid Frame Game
  - sound_mp3   a short sound clip (a few seconds)
  - clip_mp4    a short video clip, 720p

Leave a time blank and the script picks a random moment (it skips the opening and
closing credits and avoids dark frames). Fill in a time like 1:02:33 to choose the
exact moment. Soundbites should always get a time: a random sound is rarely a
famous line.

Every time it picks at random, it writes the time it used to media-list.chosen.csv,
so you can copy a good one back into media-list.csv and keep it.

Needs Python 3 and ffmpeg (which includes ffprobe). See README.md in this folder.
"""
import argparse
import csv
import json
import os
import random
import re
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_OUT = os.path.normpath(os.path.join(HERE, "..", "assets", "media"))
MAX_PNG_BYTES = 2_500_000   # bigger pictures load slowly on the TV
DARK_LEVEL = 35             # average brightness (0-255) below which a frame counts as too dark


VIDEO_EXT = {".mp4", ".mkv", ".m4v", ".avi", ".mov", ".wmv", ".webm", ".ts", ".mpg", ".mpeg"}
STOP = {"the", "a", "an", "of", "and", "to", "in", "is"}
# Words that often appear in movie file names but aren't part of the title.
JUNK = {"1080p", "720p", "2160p", "4k", "uhd", "hd", "sd", "bluray", "blu", "ray", "brrip", "bdrip", "webrip", "web", "dl",
        "webdl", "hdrip", "dvdrip", "dvd", "x264", "x265", "h264", "h265", "hevc", "avc", "aac", "ac3", "dts", "5", "1",
        "remastered", "extended", "edition", "directors", "cut", "theatrical", "imax", "proper", "repack", "yify", "yts",
        "rarbg", "mp4", "mkv", "eng", "english", "subs", "multi", "hdr", "sdr", "10bit", "8bit", "atmos", "truehd"}


def words(text):
    text = text.lower().replace("’", "").replace("'", "").replace("&", " and ")
    return [w for w in re.split(r"[^a-z0-9]+", text) if w]


def find_movies(folder):
    found = []
    for root, _, files in os.walk(folder):
        for fn in files:
            if os.path.splitext(fn)[1].lower() in VIDEO_EXT and not fn.startswith("._"):
                found.append(os.path.join(root, fn))
    return found


YEAR_BRACKET = re.compile(r"[\[(]\s*(19[0-9]\d|20[0-2]\d)\s*[\])]")
YEAR_ANY = re.compile(r"(?<!\d)(19[0-9]\d|20[0-2]\d)(?!\d)")


def file_year(path):
    """The release year in a movie's file name or, failing that, its folder name: 'Aladdin (2019)/movie.mkv' -> '2019'.
    A year in brackets wins; otherwise the last year in the name (Wonder.Woman.1984.2020.mkv -> 2020).
    A number at the very start is part of the title (1917, 2001: A Space Odyssey), not the year."""
    for part in (os.path.splitext(os.path.basename(path))[0], os.path.basename(os.path.dirname(path))):
        m = YEAR_BRACKET.search(part)
        if m:
            return m.group(1)
        found = [m.group(1) for m in YEAR_ANY.finditer(part) if m.start() > 0]
        if found:
            return found[-1]
    return ""


def match_score(title, path, year=""):
    """How well a file name fits a movie title. None if a word of the title is missing,
    or if both have a year and they differ (Aladdin 2019 is not the 1992 Aladdin)."""
    fy = file_year(path) if year else ""
    if year and fy and fy != str(year).strip():
        return None
    need = [w for w in words(title) if w not in STOP]
    have = [w for w in words(os.path.splitext(os.path.basename(path))[0]) if w not in STOP and w not in JUNK]
    def same(h, w):
        # Exact, or the same word spelled slightly differently ("comin" and "coming"), not just a shared start ("night" and "nightmare").
        return h == w or (min(len(h), len(w)) >= 4 and abs(len(h) - len(w)) <= 2 and (h.startswith(w) or w.startswith(h)))
    if not need or not all(any(same(h, w) for h in have) for w in need):
        return None
    extra = [h for h in have if not any(same(h, w) for w in need)]
    # Extra words make a match less likely (Home Alone 2 is not Home Alone). A year counts for very little.
    return sum(0.2 if re.fullmatch(r"(19|20)\d\d", h) else 1.0 for h in extra)


def best_fit(movies, titles):  # titles: (title, year) pairs
    """For each file, how well its best-fitting title matches, so a file goes to the title it fits best
    (Frosty The Snowman.mp4 belongs to Frosty the Snowman, not The Snowman)."""
    best = {}
    for p in movies:
        scores = [sc for t, y in titles for sc in [match_score(t, p, y)] if sc is not None]
        if scores:
            best[p] = min(scores)
    return best


def auto_match(title, movies, best, year=""):
    """Pick the movie file for a title. Returns (path, note)."""
    scored = sorted((sc, p) for p in movies for sc in [match_score(title, p, year)] if sc is not None and sc <= best.get(p, 99) + 0.01)
    if not scored:
        return None, "no file found"
    if len(scored) > 1 and abs(scored[0][0] - scored[1][0]) < 0.01:
        return None, "more than one file fits: " + ", ".join(os.path.basename(p) for _, p in scored[:3]) + ". Put the right one in movie_file."
    return scored[0][1], ""


def run(cmd):
    return subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")


def need(tool):
    if not shutil.which(tool):
        sys.exit(f"Can't find {tool}. Install ffmpeg first (see README.md in the tools folder), then try again.")


def parse_time(text):
    """'1:02:33', '62:33', '3753' or '3753.5' -> seconds. Blank -> None."""
    text = (text or "").strip()
    if not text:
        return None
    parts = text.split(":")
    try:
        nums = [float(p) for p in parts]
    except ValueError:
        raise ValueError(f"Can't read the time '{text}'. Use hours:minutes:seconds, like 1:02:33.")
    secs = 0.0
    for n in nums:
        secs = secs * 60 + n
    return secs


def fmt_time(secs):
    secs = int(round(secs))
    return f"{secs // 3600}:{secs % 3600 // 60:02d}:{secs % 60:02d}"


def duration(path):
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", path])
    try:
        return float(r.stdout.strip())
    except ValueError:
        raise RuntimeError(f"Can't read {path}. Is it a video file?")


def random_time(total, length=0.0):
    """A random moment between 12% and 88% of the way through, so it skips the credits."""
    lo, hi = total * 0.12, max(total * 0.12, total * 0.88 - length)
    return random.uniform(lo, hi)


def brightness(png):
    r = run(["ffmpeg", "-v", "info", "-i", png, "-vf", "signalstats,metadata=print:key=lavfi.signalstats.YAVG", "-f", "null", "-"])
    m = re.search(r"YAVG=([\d.]+)", r.stderr)
    return float(m.group(1)) if m else 128.0


def grab_frame(movie, at, out, width=1920):
    # The thumbnail filter looks at the next 50 frames and keeps the most typical one, which avoids blurry in-between frames.
    cmd = ["ffmpeg", "-y", "-v", "error", "-ss", f"{at:.2f}", "-i", movie, "-map", "0:v:0",
           "-vf", f"thumbnail=50,scale='min({width},iw)':-2", "-frames:v", "1", "-compression_level", "9", out]
    r = run(cmd)
    if r.returncode != 0 or not os.path.exists(out):
        raise RuntimeError(r.stderr.strip().splitlines()[-1] if r.stderr.strip() else "ffmpeg could not save the picture")
    if os.path.getsize(out) > MAX_PNG_BYTES and width > 1280:
        return grab_frame(movie, at, out, width - 320)
    return out


def make_frame(movie, at, out, total, tries=6):
    """Save one still. With no time given, try random moments until one isn't too dark."""
    if at is not None:
        return grab_frame(movie, at, out), at, False
    best = None
    for _ in range(tries):
        t = random_time(total)
        grab_frame(movie, t, out)
        level = brightness(out)
        if level >= DARK_LEVEL:
            return out, t, True
        if best is None or level > best[1]:
            best = (t, level)
    grab_frame(movie, best[0], out)
    return out, best[0], True


# Speaker layouts ffmpeg reports, and the channels in each (enough to build a good stereo mix).
LAYOUTS = {"5.1": "FL FR FC LFE BL BR", "5.1(side)": "FL FR FC LFE SL SR", "5.0": "FL FR FC BL BR", "5.0(side)": "FL FR FC SL SR",
           "6.1": "FL FR FC LFE BC SL SR", "6.1(back)": "FL FR FC LFE BC BL BR", "7.1": "FL FR FC LFE BL BR SL SR",
           "7.1(wide)": "FL FR FC LFE BL BR FLC FRC", "7.1(wide-side)": "FL FR FC LFE FLC FRC SL SR", "4.0": "FL FR FC BC",
           "quad": "FL FR BL BR", "quad(side)": "FL FR SL SR", "3.0": "FL FR FC", "2.1": "FL FR LFE", "3.1": "FL FR FC LFE"}


def audio_layout(movie):
    r = run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=channels,channel_layout", "-of", "json", movie])
    try:
        st = json.loads(r.stdout)["streams"][0]
        return int(st.get("channels") or 2), st.get("channel_layout") or ""
    except (ValueError, KeyError, IndexError):
        return 2, ""


def stereo_mix(movie):
    """Surround movies: fold down to stereo keeping the center channel (the dialog) clear, instead of ffmpeg's
    default mix, which can make voices thin or crunchy. Returns a filter, or "" for mono/stereo."""
    ch, layout = audio_layout(movie)
    if ch <= 2:
        return ""
    names = LAYOUTS.get(layout.lower().replace(" ", ""))
    if not names:
        return ""  # an unusual layout: leave it to ffmpeg's own mix (-ac 2)
    have = set(names.split())
    def side(f, s_, b, c):
        terms = [f"0.6*{f}"] if f in have else []
        if "FC" in have: terms.append("FC")
        for x in (s_, b, c):
            if x in have: terms.append(f"0.4*{x}")
        return "+".join(terms)
    return f"pan=stereo|FL<{side('FL', 'SL', 'BL', 'FLC')}|FR<{side('FR', 'SR', 'BR', 'FRC')}"


def audio_filter(movie, start, secs, fade_in):
    """Even out the volume without the pumping, crunchy sound of one-pass leveling: measure the clip first,
    then apply one steady change. Ends with short fades so the clip doesn't click."""
    mix = stereo_mix(movie)
    pre = (mix + ",") if mix else ""
    target = "I=-16:TP=-1.5:LRA=50"
    r = run(["ffmpeg", "-hide_banner", "-nostats", "-ss", f"{start:.2f}", "-i", movie, "-t", f"{secs:.2f}", "-map", "0:a:0",
             "-af", f"{pre}loudnorm={target}:print_format=json", "-f", "null", "-"])
    fade = min(0.4, secs / 4)
    fades = f"afade=t=in:d={fade_in},afade=t=out:st={max(0, secs - fade):.2f}:d={fade:.2f}"
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr)
    try:
        j = json.loads(m.group(0))
        if j["input_i"] in ("-inf", "inf") or float(j["input_i"]) < -70:
            raise ValueError("silent")
        norm = (f"loudnorm={target}:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
                f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    except (AttributeError, ValueError, KeyError):
        norm = "anull"  # silent or unreadable: leave the level alone
    return f"{pre}{norm},aresample=48000,{fades}"


def make_sound(movie, start, secs, out):
    af = audio_filter(movie, start, secs, 0.15)
    r = run(["ffmpeg", "-y", "-v", "error", "-ss", f"{start:.2f}", "-i", movie, "-t", f"{secs:.2f}", "-map", "0:a:0",
             "-vn", "-af", af, "-ac", "2", "-ar", "48000", "-c:a", "libmp3lame", "-b:a", "224k", out])
    if r.returncode != 0:
        raise RuntimeError(r.stderr.strip().splitlines()[-1] if r.stderr.strip() else "ffmpeg could not save the sound")


def make_clip(movie, start, secs, out):
    has_audio = run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=index",
                     "-of", "csv=p=0", movie]).stdout.strip() != ""
    af = ["-af", audio_filter(movie, start, secs, 0.2), "-ac", "2", "-ar", "48000", "-c:a", "aac", "-b:a", "192k"] if has_audio else []
    r = run(["ffmpeg", "-y", "-v", "error", "-ss", f"{start:.2f}", "-i", movie, "-t", f"{secs:.2f}",
             "-map", "0:v:0", "-map", "0:a:0?", "-vf", "scale=-2:'min(720,ih)'",
             "-c:v", "libx264", "-preset", "medium", "-crf", "26", "-pix_fmt", "yuv420p",
             *af, "-movflags", "+faststart", out])
    if r.returncode != 0:
        raise RuntimeError(r.stderr.strip().splitlines()[-1] if r.stderr.strip() else "ffmpeg could not save the clip")


def main():
    ap = argparse.ArgumentParser(description="Make Frame Game pictures, Soundbites and Clip Show clips from your movie files.")
    ap.add_argument("csv", help="media-list.csv")
    ap.add_argument("--movies", action="append", metavar="FOLDER",
                    help="a folder with your movies (subfolders are searched too). Use it more than once for several folders or drives.")
    ap.add_argument("--out", default=DEFAULT_OUT, help=f"where to save the files (default: {DEFAULT_OUT})")
    ap.add_argument("--only", choices=["frames", "sounds", "clips"], help="make only one kind of file")
    ap.add_argument("--movie", help="only rows whose movie name contains this text, like --movie elf")
    ap.add_argument("--candidates", type=int, default=0, metavar="N",
                    help="for frames with no time, save N random options to a 'candidates' folder to choose from instead")
    ap.add_argument("--overwrite", action="store_true", help="replace files that already exist")
    ap.add_argument("--check", action="store_true", help="just show which movie file each row would use, and make nothing")
    args = ap.parse_args()

    need("ffmpeg"); need("ffprobe")
    os.makedirs(args.out, exist_ok=True)
    with open(args.csv, newline="", encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))

    # Only search folders you name with --movies. With full paths in movie_file, nothing needs searching.
    folders = args.movies or []
    movies = [m for folder in folders for m in find_movies(folder)]
    best = best_fit(movies, {((r.get("movie") or "").strip(), (r.get("year") or "").strip()) for r in rows if (r.get("movie") or "").strip()})
    if folders:
        print(f"Found {len(movies)} movie file{'s' if len(movies) != 1 else ''} in {', '.join(os.path.abspath(f) for f in folders)}")
    chosen, made, skipped, problems, missing = [], 0, 0, [], []
    for row in rows:
        name = (row.get("movie") or "").strip()
        if not name or (args.movie and args.movie.lower() not in name.lower()):
            continue
        src = (row.get("movie_file") or "").strip().strip('"')
        if src:
            # A full path is used as-is; a bare file name is looked for in the --movies folders.
            here = os.path.dirname(os.path.abspath(args.csv))
            movie = src if os.path.isabs(src) else next((os.path.join(f, src) for f in folders + [here] if os.path.exists(os.path.join(f, src))), os.path.join(here, src))
            if not os.path.exists(movie):
                problems.append(f"{name}: can't find the movie file {movie}")
                continue
        elif not folders:
            continue  # no movie_file and no --movies folder to look in: skip this movie
        else:
            movie, note = auto_match(name, movies, best, (row.get("year") or "").strip())
            if not movie:
                (missing if note == "no file found" else problems).append(name if note == "no file found" else f"{name}: {note}")
                continue
        if args.check:
            print(f"  {name:<36} -> {movie}")
            continue
        try:
            total = duration(movie)
        except RuntimeError as e:
            problems.append(f"{name}: {e}")
            continue
        print(f"\n{name}  ({fmt_time(total)} long)")
        record = {"movie": name}

        def target(col):
            fn = (row.get(col) or "").strip()
            if not fn:
                return None
            path = os.path.join(args.out, fn)
            if os.path.exists(path) and not args.overwrite:
                print(f"  {fn}: already there, skipping (add --overwrite to replace it)")
                return "skip"
            return path

        try:
            # Pictures: the grown-up Frame Game picture and the Kid Frame Game picture
            for file_col, time_col in (("frame_png", "frame_time"), ("kid_frame_png", "kid_frame_time")):
                if args.only not in (None, "frames"):
                    break
                out = target(file_col)
                if out == "skip":
                    skipped += 1
                elif out:
                    at = parse_time(row.get(time_col))
                    if at is None and args.candidates > 0:
                        folder = os.path.join(args.out, "candidates")
                        os.makedirs(folder, exist_ok=True)
                        stem = os.path.splitext(os.path.basename(out))[0]
                        # Spread the options across the movie: one random moment in each equal slice.
                        lo, hi = total * 0.12, total * 0.88
                        step = (hi - lo) / args.candidates
                        for i in range(args.candidates):
                            for _ in range(4):
                                t = random.uniform(lo + i * step, lo + (i + 1) * step)
                                p = os.path.join(folder, f"{stem}_{fmt_time(t).replace(':', '-')}.png")
                                grab_frame(movie, t, p)
                                if brightness(p) >= DARK_LEVEL:
                                    break
                                os.remove(p)
                        print(f"  {args.candidates} options for {os.path.basename(out)} saved in {folder}. Pick one, put its time in {time_col}, and run again.")
                    else:
                        _, t, was_random = make_frame(movie, at, out, total)
                        made += 1
                        print(f"  {os.path.basename(out)}  at {fmt_time(t)}{'  (random)' if was_random else ''}")
                        if was_random:
                            record[time_col] = fmt_time(t)
            # Sound
            if args.only in (None, "sounds"):
                out = target("sound_mp3")
                if out == "skip":
                    skipped += 1
                elif out:
                    secs = parse_time(row.get("sound_seconds")) or 6
                    start = parse_time(row.get("sound_start"))
                    if start is None:
                        start = random_time(total, secs)
                        record["sound_start"] = fmt_time(start)
                        print(f"  {os.path.basename(out)}  at {fmt_time(start)}  (random: add the time of a famous line to sound_start for a real soundbite)")
                    else:
                        print(f"  {os.path.basename(out)}  at {fmt_time(start)}, {secs:g} seconds")
                    make_sound(movie, start, secs, out)
                    made += 1
            # Video clip
            if args.only in (None, "clips"):
                out = target("clip_mp4")
                if out == "skip":
                    skipped += 1
                elif out:
                    secs = parse_time(row.get("clip_seconds")) or 8
                    start = parse_time(row.get("clip_start"))
                    if start is None:
                        start = random_time(total, secs)
                        record["clip_start"] = fmt_time(start)
                    make_clip(movie, start, secs, out)
                    made += 1
                    mb = os.path.getsize(out) / 1e6
                    print(f"  {os.path.basename(out)}  at {fmt_time(start)}, {secs:g} seconds, {mb:.1f} MB{'  (random)' if 'clip_start' in record else ''}")
        except (RuntimeError, ValueError) as e:
            problems.append(f"{name}: {e}")
        if len(record) > 1:
            chosen.append(record)

    if chosen:
        log = os.path.splitext(args.csv)[0] + ".chosen.csv"
        with open(log, "w", newline="", encoding="utf-8-sig") as f:
            w = csv.DictWriter(f, fieldnames=["movie", "frame_time", "kid_frame_time", "sound_start", "clip_start"])
            w.writeheader()
            w.writerows(chosen)
        print(f"\nRandom times used are saved in {log}. Copy any you like into {os.path.basename(args.csv)} to keep them.")
    if missing:
        print(f"\nNo movie file found for: {', '.join(sorted(set(missing)))}")
        print("  (That's fine if you don't have those movies. If you do, check the file name or put it in movie_file.)")
    if args.check:
        if problems:
            print("\nThese need a look:")
            for p in problems:
                print("  - " + p)
        print("\nThat was just a check. Run it again without --check to make the files.")
        return
    print(f"\nDone: {made} made, {skipped} already there.")
    if problems:
        print("\nThese need a look:")
        for p in problems:
            print("  - " + p)
    if made:
        print(f"\nThe files are in {args.out}. Upload them to assets/media on GitHub.")


if __name__ == "__main__":
    main()
