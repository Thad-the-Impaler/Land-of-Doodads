#!/usr/bin/env python3
"""Bundle the Keyboard's audition page into one self-contained HTML file.

tools/instruments.html is a page of buttons, one row per doodad, that plays
each doodad's instrument through the game's own sound engine. It loads the
game's files from ../js, and that is exactly what Chrome will not do for a
page opened by double-click (see the top of build_single_file.py: every
file:// url is its own origin, so the scripts sitting next to a page are
refused). The page drew, and not one button could make a sound.

So it gets the same cure as the game. This writes `Keyboard Instruments.html`
next to `Land of Doodads.html`, with every script the page asks for put
inside it, in the order the page lists them, and the page's own inline
scripts left exactly where they were - which matters, because one of them
has to run between core.js and audio.js. Nothing is left to load from the
disk or from anywhere else, so it opens by double-click like the game does.

    python3 tools/build_instruments_page.py

There is no need to run it by hand: tools/build_single_file.py calls build()
at the end of every build, so the page cannot fall behind the game's sound.
Run it, like that one, from the project root.

The output is GENERATED. Edit tools/instruments.html (or the js it loads)
and build again; never edit `Keyboard Instruments.html` itself.
"""

import os
import re
import sys

SRC = "tools/instruments.html"
OUT = "Keyboard Instruments.html"

BANNER = ("<!-- GENERATED from tools/instruments.html by tools/build_single_file.py\n"
          "     (tools/build_instruments_page.py does the work). Do not edit this\n"
          "     file by hand: edit tools/instruments.html, then run\n"
          "         python3 tools/build_single_file.py\n"
          "     Every script the page needs is inside this one file, so it opens\n"
          "     by double-click. -->\n")

TAG = re.compile(r'<script src="([^"]+)"></script>')


def read(path):
    with open(path, encoding="utf-8") as fh:
        return fh.read()


def build():
    """Write OUT from SRC and print one line about it. Exits with a message,
    writing nothing, if the page cannot be made whole."""
    if not os.path.isfile(SRC):
        sys.exit("%s not found - run this from the project root" % SRC)

    html = read(SRC)
    here = os.path.dirname(SRC)
    inlined = []

    def inline(m):
        # the page's addresses are relative to tools/, ours to the root
        path = os.path.normpath(os.path.join(here, m.group(1).split("?", 1)[0]))
        path = path.replace(os.sep, "/")
        code = read(path)
        if "</script" in code:
            sys.exit("%s contains a literal </script and cannot be inlined" % path)
        inlined.append(path)
        # a function, not a template string: re.sub would read the code's
        # own backslashes as its escapes
        return "<script>\n/* ---- %s ---- */\n%s</script>" % (path, code)

    out = TAG.sub(inline, html)
    if not inlined:
        sys.exit("no scripts found in %s - has its markup changed?" % SRC)

    # Nothing may be left that asks the disk or the network for anything. A
    # tag this script did not understand (single quotes, an extra attribute,
    # a stylesheet link) would otherwise ship a page that is silent again on
    # the one machine it was made for, so it stops the build here instead.
    left = re.findall(r'<script\b[^>]*\bsrc\s*=[^>]*>|<link\b[^>]*>', out)
    if left:
        sys.exit("%s still loads from outside itself: %s" % (OUT, left[0]))

    # the banner goes straight after the doctype, which has to stay first
    doctype = re.match(r'\s*<!doctype html>\n', out, re.I)
    if not doctype:
        sys.exit("%s does not start with <!doctype html>" % SRC)
    out = out[:doctype.end()] + BANNER + out[doctype.end():]

    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write(out)

    print("%s  (%.0f KB, %d scripts, from %s)"
          % (OUT, os.path.getsize(OUT) / 1024, len(inlined), SRC))


if __name__ == "__main__":
    build()
