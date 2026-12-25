#!/usr/bin/env python3
"""Build the browser version (docs/, served by GitHub Pages) from a finished PC game folder.

    python3 -I web/build_web.py --app build/pc-app-1.40

The PC game folder already has the bundled fonts and every game file. This adds what the web needs.
Every replaced text is checked, so a change in index.html fails loudly here instead of breaking the page.
"""
import argparse, os, shutil

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
ap = argparse.ArgumentParser()
ap.add_argument('--app', required=True)
ap.add_argument('--out', default=os.path.join(root, 'docs'))
a = ap.parse_args()

if os.path.isdir(a.out):
    shutil.rmtree(a.out)
shutil.copytree(a.app, a.out)
for f in ('sw.js', 'manifest.json'):
    shutil.copy(os.path.join(root, f), a.out)
shutil.copy(os.path.join(here, 'web.js'), a.out)
# GitHub Pages leaves out files that start with an underscore (bg/_api.js) unless this file exists.
open(os.path.join(a.out, '.nojekyll'), 'w').close()

p = os.path.join(a.out, 'index.html')
s = open(p, encoding='utf-8').read()
R = [
    # keep the page out of search engines
    ('<meta charset="utf-8">\n', '<meta charset="utf-8">\n<meta name="robots" content="noindex,nofollow">\n<link rel="manifest" href="manifest.json">\n'),
    ('<script src="version.js"></script>', '<script src="web.js"></script>\n<script src="version.js"></script>'),
    # Microsoft Edge has many natural voices, but marks them as not local: use them when they are there
    ("const loc=en.filter(v=>v.local);if(loc.length)en=loc;",
     "const nat=en.filter(v=>/natural/i.test(v.name)),loc=en.filter(v=>v.local);if(nat.length>=6&&navigator.onLine!==false)en=nat;else if(loc.length)en=loc;"),
    ("'Voices are built into the game and work offline.'", "'The voices come from the browser. Microsoft Edge has the most.'"),
    ("'Each character has their own voice.'", "''"),
]
for old, new in R:
    assert s.count(old) == 1, (s.count(old), old)
    s = s.replace(old, new)
open(p, 'w', encoding='utf-8').write(s)

w = os.path.join(a.out, 'sw.js')
s = open(w, encoding='utf-8').read()
assert s.count("'./sfx.js',") == 1
open(w, 'w', encoding='utf-8').write(s.replace("'./sfx.js',", "'./web.js','./version.js','./updates.js','./feedback.js','./sfx.js',"))
print('built', a.out, sum(len(f) for _, _, f in os.walk(a.out)), 'files')
