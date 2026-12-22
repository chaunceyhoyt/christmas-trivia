#!/usr/bin/env python3
"""
Put the Frame Game pictures on the website (movietimetriviatime.com), without any sounds or videos.

Windows: double-click "Publish pictures to the website.bat".
Or run:  python publish_pictures.py            (uses media_folder from party/settings.ini)
         python publish_pictures.py "Z:\\Trivia Media"

It looks through your Trivia Media folder (and every movie's own subfolder) for the Frame Game and Kid Frame
Game pictures, shrinks each one to a 1280-pixel-wide JPG (about a tenth of the size), and saves them in
assets/frames with the exact names the game looks for. Then it writes assets/frames/index.json, the list the
website reads, and uploads everything to GitHub (git add, commit, push), so the website picks them up a minute
or two later. Pictures it already made are skipped, so it's quick to run again after adding movies.

Needs Python 3, ffmpeg (the same setup as make_media.py) and git, run from inside your copy of the game.
"""
import configparser
import json
import os
import re
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "assets", "frames")
WIDTH = 1280
QUALITY = "5"   # ffmpeg JPG quality: 2 is best, 31 worst. 5 keeps a 1280 frame around 100-200 KB.
# elf_2.png, aladdin-1992_1.png, kid-frosty_3.jpg, or an older name with the time in it: elf_2 (0-52-13).png
# Not game pictures: the fireplace, and the artwork media players keep next to movies.
ARTWORK = {"fireplace", "readme", "poster", "folder", "fanart", "banner", "landscape", "thumb", "logo", "clearart",
           "clearlogo", "disc", "discart", "backdrop", "background", "cover", "keyart", "movie", "default"}
PICTURE = re.compile(r"^(?P<base>[a-z0-9][a-z0-9-]*?)(?:_(?P<n>\d))?(?: \([0-9-]+\))?\.(?:png|jpe?g)$", re.I)


def media_folder():
    if len(sys.argv) > 1:
        return sys.argv[1].strip().strip('"')
    cfg = configparser.ConfigParser()
    cfg.read(os.path.join(ROOT, "party", "settings.ini"), encoding="utf-8")
    folder = cfg.get("party", "media_folder", fallback="").strip().strip('"')
    return os.path.expandvars(os.path.expanduser(folder)) if folder else os.path.join(ROOT, "assets", "media")


def find_pictures(top):
    """{game name: source path}. The game name is what the website asks for, like elf_2.jpg."""
    found = {}
    for root, dirs, files in os.walk(top):
        dirs[:] = [d for d in dirs if not d.startswith(".")]
        for fn in files:
            m = PICTURE.match(fn)
            if not m or m["base"].lower() in ARTWORK or m["base"].lower().startswith(("clip-", "season")):
                continue
            name = m["base"].lower() + (f"_{m['n']}" if m["n"] else "") + ".jpg"
            # A PNG wins over a JPG of the same picture.
            if name not in found or fn.lower().endswith(".png"):
                found[name] = os.path.join(root, fn)
    return found


def shrink(src, dst):
    tmp = dst + ".part.jpg"
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vf", f"scale='min({WIDTH},iw)':-2", "-q:v", QUALITY, tmp],
                       capture_output=True, text=True)
    if r.returncode or not os.path.exists(tmp):
        print(f"  Couldn't convert {src}: {r.stderr.strip()[:200]}")
        return False
    os.replace(tmp, dst)
    return True


def main():
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg isn't installed (or Windows can't find it). See tools/README.md, One-time setup.")
    top = media_folder()
    if not os.path.isdir(top):
        sys.exit(f"Can't open {top}. Is the network drive connected?")
    os.makedirs(OUT, exist_ok=True)
    pics = find_pictures(top)
    print(f"Found {len(pics)} Frame Game pictures in {top}")
    made = 0
    for i, (name, src) in enumerate(sorted(pics.items()), 1):
        dst = os.path.join(OUT, name)
        if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
            continue
        if shrink(src, dst):
            made += 1
            print(f"  [{i}/{len(pics)}] {name}")
    files = sorted(f for f in os.listdir(OUT) if f.lower().endswith(".jpg") and ".part." not in f)
    with open(os.path.join(OUT, "index.json"), "w", encoding="utf-8") as f:
        json.dump({"files": files}, f, separators=(",", ":"))
    size = sum(os.path.getsize(os.path.join(OUT, f)) for f in files) / 1e6
    print(f"\nMade {made} new picture{'s' if made != 1 else ''}. The website will have {len(files)} ({size:.0f} MB).")

    if not shutil.which("git") or not os.path.isdir(os.path.join(ROOT, ".git")):
        print("git isn't set up here, so upload the assets/frames folder to GitHub yourself.")
        return
    git = lambda *a: subprocess.run(["git", "-C", ROOT, *a])
    git("add", "assets/frames")
    if subprocess.run(["git", "-C", ROOT, "diff", "--cached", "--quiet"]).returncode == 0:
        print("Nothing new to upload.")
        return
    git("commit", "-q", "-m", f"Frame Game pictures for the website ({len(files)} pictures)")
    git("pull", "-q", "--no-edit", "origin", "main")
    if git("push", "-q", "origin", "HEAD:main").returncode == 0:
        print("Uploaded. The website shows the new pictures in a minute or two.")
    else:
        print("The upload didn't go through. Check your internet connection and GitHub sign-in, then run this again.")


if __name__ == "__main__":
    main()
