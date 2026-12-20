#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Packs the game's script files into a few bundle files when the site is deployed.

The front page loads about 130 separate script files, and a browser fetches only a few at a time: on a slow connection the page waits a long time for the long line of requests, and every new
version of the site means fetching all of them again. Vercel runs this file as the build command (vercel.json). It reads index.html, joins every run of neighbouring scripts into one file named
after its own contents (bundle-<hash>.js: a file that never changes keeps its name, so browsers keep it for good: vercel.json lets them), and writes index.html again with one tag in place of the
run. The files in the repository stay exactly as they are, so everything else (the offline copy, local testing, the other tools) works as before, and nothing happens unless this runs on Vercel (or
with --force / --out).

What is left alone, because its meaning would change inside a bundle:
  - a file that does not start with "use strict" (it would become strict, or make the whole bundle sloppy): it keeps its own tag, and a bundle never spans it;
  - a file that reads its own tag (document.currentScript, like swreg.js) and any tag with attributes other than src;
  - scripts that are not next to each other in the page (something else sits between them).
The scripts run in the same order as before, with the same strictness. The one difference: a script that throws while it loads would stop the rest of its bundle (separate tags carry on); the game
has no such error, and a check after every build is in the README.

Any problem at all (a missing file, an odd page) leaves index.html as it was and exits with 0, so a failure here can never stop a deploy: the site just loads slowly as before.

  python3 tools/bundle.py            # on Vercel: changes the files in place; elsewhere it does nothing
  python3 tools/bundle.py --out DIR  # a bundled copy of the whole site in DIR (to try it)
"""
import hashlib
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAG = re.compile(r'<script src="([^"?#]+)(?:\?v=(\d+))?"></script>')
STRICT = re.compile(r'^\s*(?:(?://[^\n]*\n|/\*.*?\*/)\s*)*["\']use strict["\']', re.S)
MIN_GROUP = 2


def plan(html, root):
    """The runs of scripts to join: a list of (start, end, [file names], [texts])."""
    tags = list(TAG.finditer(html))
    runs, cur = [], []
    last_end = None
    for m in tags:
        name = m.group(1)
        ok = False
        text = ""
        if "://" not in name and name.endswith(".js") and not name.startswith("vendor/") and os.path.isfile(os.path.join(root, name)):
            with open(os.path.join(root, name), encoding="utf-8") as f:
                text = f.read()
            ok = bool(STRICT.match(text)) and "currentScript" not in text
        touching = last_end is not None and html[last_end:m.start()].strip() == ""
        if ok and cur and touching:
            cur.append((m, name, text))
        elif ok:
            if len(cur) >= MIN_GROUP:
                runs.append(cur)
            cur = [(m, name, text)]
        else:
            if len(cur) >= MIN_GROUP:
                runs.append(cur)
            cur = []
        last_end = m.end()
    if len(cur) >= MIN_GROUP:
        runs.append(cur)
    return runs


def bundle(root):
    index = os.path.join(root, "index.html")
    with open(index, encoding="utf-8") as f:
        html = f.read()
    if "bundle-" in html:
        print("bundle.py: index.html is already bundled, nothing to do")
        return 0
    runs = plan(html, root)
    if not runs:
        print("bundle.py: nothing to join")
        return 0
    out, pos, made, joined = [], 0, [], 0
    for run in runs:
        parts = []
        for _, name, text in run:
            parts.append("/* ===== %s ===== */\n%s\n;\n" % (name, text.rstrip("\n")))
        body = "".join(parts)
        digest = hashlib.sha1(body.encode("utf-8")).hexdigest()[:10]
        fname = "bundle-%s.js" % digest
        made.append((fname, body))
        out.append(html[pos:run[0][0].start()])
        out.append('<script src="%s"></script>' % fname)
        pos = run[-1][0].end()
        joined += len(run)
    out.append(html[pos:])
    new = "".join(out)
    # a last look: every script tag that is left points at a file that exists, and no joined file is still named
    for m in TAG.finditer(new):
        n = m.group(1)
        if "://" not in n and not os.path.isfile(os.path.join(root, n)) and not any(n == f for f, _ in made):
            print("bundle.py: %s would be missing, leaving index.html as it is" % n)
            return 0
    for fname, body in made:
        with open(os.path.join(root, fname), "w", encoding="utf-8") as f:
            f.write(body)
    with open(index, "w", encoding="utf-8") as f:
        f.write(new)
    left = len(TAG.findall(new))
    print("bundle.py: %d scripts joined into %d bundle files (%s); %d script tags in the page" % (joined, len(made), ", ".join("%s %d KB" % (n, len(b) // 1024) for n, b in made), left))
    return 0


def main(argv):
    try:
        if "--out" in argv:
            dest = argv[argv.index("--out") + 1]
            if os.path.exists(dest):
                shutil.rmtree(dest)
            shutil.copytree(ROOT, dest, ignore=shutil.ignore_patterns(".git", "node_modules", "__pycache__", "*.zip"))
            return bundle(dest)
        if os.environ.get("VERCEL") or "--force" in argv:
            return bundle(ROOT)
        print("bundle.py: not on Vercel, nothing to do (use --out DIR to try it)")
    except Exception as e:  # the site must still deploy, only slower
        print("bundle.py: could not bundle (%s: %s); the page keeps its separate scripts" % (type(e).__name__, e))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
