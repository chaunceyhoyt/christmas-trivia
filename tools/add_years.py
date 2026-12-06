#!/usr/bin/env python3
r"""
Put the release year on every movie in your Trivia Media folder, so different versions of a movie
never get mixed up again:

    Aladdin\aladdin_1.png         ->  Aladdin (1992)\aladdin-1992_1.png
    Alien\clip-alien_2.mp4        ->  Alien (1979)\clip-alien-1979_2.mp4

The year comes from the movie file each picture, sound and clip was made from (listed in the folder's times.txt),
or from the folder's name, or, for movies the game already knows, from media-list.csv. A folder with files from two
versions (a 1992 and a 2019 Aladdin) is split into two folders. Files whose year can't be worked out are left alone
and listed at the end.

Windows: double-click "Add years to Trivia Media.bat". It shows what it will do and asks before changing anything.
Or run:   python add_years.py                 (uses media_folder from party\settings.ini)
          python add_years.py "D:\Trivia Media" --yes
Undo:     python add_years.py --undo add-years-log-2026-12-06-1530.csv

The game finds the renamed files by itself (it looks for aladdin-1992_1.png as well as aladdin_1.png).
"""
import argparse
import csv
import os
import re
import shutil
import sys
import time

from make_media import HERE, file_year

MEDIA_FILE = re.compile(r"^(?P<base>.+)_(?P<n>\d)(?P<ext>\.(?:png|jpg|mp3|mp4))$", re.I)
FOLDER_YEAR = re.compile(r"\s*\((19\d\d|20[0-2]\d)\)\s*$")
CSV_PATH = os.path.join(HERE, "media-list.csv")
COLUMNS = ("frame_png", "kid_frame_png", "sound_mp3", "clip_mp4")


def game_years():
    """File name (without _1.png) -> year, for the movies in media-list.csv: {'aladdin': '1992', 'clip-aladdin': '1992', ...}"""
    out = {}
    try:
        with open(CSV_PATH, newline="", encoding="utf-8-sig") as f:
            for r in csv.DictReader(f):
                y = (r.get("year") or "").strip()
                for c in COLUMNS:
                    name = (r.get(c) or "").strip()
                    if y and name:
                        out[os.path.splitext(name)[0].lower()] = y
    except OSError:
        pass
    return out


def read_times(folder):
    """times.txt lines as {file name: [name, time, source path]}."""
    out = {}
    try:
        with open(os.path.join(folder, "times.txt"), encoding="utf-8") as f:
            for ln in f:
                parts = ln.rstrip("\n").split("\t")
                if len(parts) >= 3:
                    out[parts[0]] = parts
    except OSError:
        pass
    return out


def plan_folder(folder, root, years):
    """What to rename in one movie folder: [(old path, new path, times.txt line or None)], [files with no year]."""
    title = FOLDER_YEAR.sub("", os.path.basename(folder)).strip()
    folder_year = (FOLDER_YEAR.search(os.path.basename(folder)) or [None, ""])[1]
    times = read_times(folder)
    # If everything times.txt lists came from one movie file's year, files it doesn't list are surely from it too.
    listed = {file_year(t[2]) for t in times.values()} - {""}
    only_year = listed.pop() if len(listed) == 1 else ""
    moves, unknown = [], []
    for fn in sorted(os.listdir(folder)):
        m = MEDIA_FILE.match(fn)
        if not m:
            continue
        base, n, ext = m["base"], m["n"], m["ext"]
        src = times.get(fn, [None, None, ""])[2]
        year = file_year(src) if src else ""
        year = year or (only_year if not src else "") or folder_year or years.get(base.lower(), "")
        if not year:
            unknown.append(os.path.join(folder, fn))
            continue
        new_base = base if base.endswith("-" + year) else f"{base}-{year}"
        dest = os.path.join(root, f"{title} ({year})")
        if new_base == base and os.path.normcase(dest) == os.path.normcase(folder):
            continue  # already has its year
        line = times.get(fn)
        moves.append((os.path.join(folder, fn), os.path.join(dest, f"{new_base}_{n}{ext}"), line))
    return moves, unknown


def apply(moves, log_rows):
    """Do the renames, carrying each file's times.txt line along. Returns how many were done."""
    done = 0
    old_times = {}
    for old, new, line in moves:
        if os.path.exists(new):
            print(f"  Skipped {old}: {new} is already there")
            continue
        os.makedirs(os.path.dirname(new), exist_ok=True)
        shutil.move(old, new)
        log_rows.append((old, new))
        done += 1
        if line:
            old_times.setdefault(os.path.dirname(old), set()).add(line[0])
            with open(os.path.join(os.path.dirname(new), "times.txt"), "a", encoding="utf-8") as f:
                f.write("\t".join([os.path.basename(new)] + line[1:]) + "\n")
    # Take the moved files' lines out of the old times.txt, and remove folders left empty.
    for folder, names in old_times.items():
        path = os.path.join(folder, "times.txt")
        try:
            with open(path, encoding="utf-8") as f:
                keep = [ln for ln in f if ln.split("\t")[0] not in names]
            with open(path, "w", encoding="utf-8") as f:
                f.writelines(keep)
        except OSError:
            pass
    for folder in {os.path.dirname(o) for o, _, _ in moves}:
        tidy_empty(folder)
    return done


def tidy_empty(folder):
    """Remove a movie folder that has nothing left in it but an empty times.txt."""
    try:
        left = os.listdir(folder)
        t = os.path.join(folder, "times.txt")
        if left == ["times.txt"] and os.path.getsize(t) == 0:
            os.remove(t)
            left = []
        if not left:
            os.rmdir(folder)
    except OSError:
        pass


def add_years_to(folder, root, quiet=True):
    """Used by the drop tool: give one old-style folder (no year) its years before adding to it."""
    moves, _ = plan_folder(folder, root, game_years())
    if moves:
        log = []
        n = apply(moves, log)
        if n and not quiet:
            print(f"  Added the year to {n} older files in {folder}")
        save_log(log)


def save_log(rows):
    if not rows:
        return None
    path = os.path.join(HERE, time.strftime("add-years-log-%Y-%m-%d-%H%M%S.csv"))
    with open(path, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(["old", "new"])
        w.writerows(rows)
    return path


def undo(log_path):
    with open(log_path, newline="", encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))
    n = 0
    for r in reversed(rows):
        if os.path.exists(r["new"]) and not os.path.exists(r["old"]):
            os.makedirs(os.path.dirname(r["old"]), exist_ok=True)
            shutil.move(r["new"], r["old"])
            move_note(r["new"], r["old"])
            n += 1
            tidy_empty(os.path.dirname(r["new"]))
    print(f"Put {n} files back.")


def move_note(new, old):
    """Move a file's times.txt line back with it, under its old name."""
    src = os.path.join(os.path.dirname(new), "times.txt")
    try:
        with open(src, encoding="utf-8") as f:
            lines = f.readlines()
    except OSError:
        return
    mine = [ln for ln in lines if ln.split("\t")[0] == os.path.basename(new)]
    if not mine:
        return
    with open(src, "w", encoding="utf-8") as f:
        f.writelines(ln for ln in lines if ln not in mine)
    with open(os.path.join(os.path.dirname(old), "times.txt"), "a", encoding="utf-8") as f:
        f.writelines(os.path.basename(old) + ln[ln.index("\t"):] for ln in mine)


def write_js():
    import json
    path = os.path.join(HERE, "..", "assets", "media-years.js")
    with open(path, "w", encoding="utf-8") as f:
        f.write("/* The release year of the version each picture, sound and clip question is about, so the big screen finds\n"
                "   aladdin-1992_1.png for Aladdin (and not the 2019 one). Made from tools/media-list.csv: rerun\n"
                "   python tools/add_years.py --js after changing that list. */\n"
                "window.MEDIA_YEARS = " + json.dumps(dict(sorted(game_years().items())), separators=(",", ":")) + ";\n")
    print(f"Wrote {os.path.normpath(path)}")


def main():
    ap = argparse.ArgumentParser(description="Add the release year to the folders and files in your Trivia Media folder.")
    ap.add_argument("folder", nargs="?", help="the Trivia Media folder (default: media_folder in party/settings.ini)")
    ap.add_argument("--yes", action="store_true", help="don't ask before renaming")
    ap.add_argument("--undo", metavar="LOG", help="put files back using a log this script saved")
    ap.add_argument("--js", action="store_true", help="rewrite assets/media-years.js from media-list.csv (after changing that list)")
    args = ap.parse_args()
    if args.js:
        return write_js()
    if args.undo:
        return undo(args.undo.strip('"'))
    root = (args.folder or "").strip().strip('"')
    if not root:
        from drop_movie import party_media_folder
        root = party_media_folder()
    if not root or not os.path.isdir(root):
        sys.exit(f"Can't open the Trivia Media folder ({root or 'not set'}). Is the network drive on? "
                 "Open it in File Explorer once, then try again.")
    print(f"Looking through {root}…")
    years = game_years()
    moves, unknown, folders = [], [], 0
    for d in sorted(os.listdir(root)):
        sub = os.path.join(root, d)
        if os.path.isdir(sub) and not d.startswith("."):
            m, u = plan_folder(sub, root, years)
            moves += m
            unknown += u
            folders += bool(m)
    if not moves:
        print("Everything already has its year. Nothing to do.")
    else:
        split = {}
        for old, new, _ in moves:
            split.setdefault(os.path.dirname(old), set()).add(os.path.dirname(new))
        for old, new, _ in moves[:6]:
            print(f"  {os.path.relpath(old, root)}  ->  {os.path.relpath(new, root)}")
        if len(moves) > 6:
            print(f"  … and {len(moves) - 6} more")
        mixed = [f for f, d in split.items() if len(d) > 1]
        if mixed:
            print("\nThese folders have two versions of a movie and will be split by year:")
            print("  " + ", ".join(os.path.basename(f) for f in mixed))
        print(f"\nThat's {len(moves)} files in {folders} movie folders.")
        if not args.yes and input("Type yes and press Enter to rename them: ").strip().lower() not in ("y", "yes"):
            print("Nothing changed.")
            return
        log = []
        n = apply(moves, log)
        path = save_log(log)
        print(f"\nRenamed {n} files.")
        if path:
            print(f"If you need to put them back:  python add_years.py --undo \"{path}\"")
    if unknown:
        print(f"\n{len(unknown)} files were left alone because their year isn't known. Add the year to the folder name,")
        print("like \"Robin Hood (1973)\", and run this again:")
        for f in sorted({os.path.basename(os.path.dirname(u)) for u in unknown}):
            print("  " + f)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nStopped.")
