# Publish a built version of Points or Perish as an online update (see ../UPDATES.md).
#
#   python3 -I build/publish_update.py --repo <clone of donadavs/points-or-perish, on main>
#       --version 1.23.0 --apk PointsOrPerish.apk --pc-app <PC build's src/app folder>
#       --notes "Christmas party and snow" [--min-shell 1.23.0] [--push]
#
# Run it from the project folder (the one holding index.html). It:
#  1. copies the game source into the repo (no APK/EXE/MP3s, previews or the signing key),
#     the APK to updates/PointsOrPerish.apk and the PC game folder to updates/pc-app/,
#     and commits that ("Points or Perish 1.23.0");
#  2. writes updates/latest.json naming that commit, the APK and every PC file with its
#     SHA-256, and commits it ("Publish 1.23.0");
#  3. with --push, pushes main. The phone and PC apps see the update within ~5 minutes.
import argparse, hashlib, json, os, re, shutil, subprocess, sys, datetime

ap = argparse.ArgumentParser()
ap.add_argument('--repo', required=True)
ap.add_argument('--version', required=True)
ap.add_argument('--apk', required=True)
ap.add_argument('--pc-app', required=True)
ap.add_argument('--notes', default='')
ap.add_argument('--min-shell', default=None, help='oldest PC installer version that can run this game (bump when main.js/preload.js/voices change)')
ap.add_argument('--push', action='store_true')
a = ap.parse_args()

SRC = os.getcwd()
REPO = os.path.abspath(a.repo)
V = a.version.lstrip('v')
assert re.fullmatch(r'\d+\.\d+\.\d+', V), 'version must look like 1.23.0'
assert os.path.exists(os.path.join(SRC, 'index.html')), 'run from the project folder'

def git(*args, out=False):
    r = subprocess.run(['git', '-C', REPO] + list(args), check=True, text=True, capture_output=out)
    return r.stdout.strip() if out else None

# --- checks: every place the version lives must agree
vjs = open(os.path.join(SRC, 'version.js')).read()
assert f"'{V}'" in vjs, f'version.js does not say {V}'
pcv = open(os.path.join(a.pc_app, 'version.js')).read()
assert f"'{V}'" in pcv, f'the PC app folder has an older version.js (wanted {V})'
for need in ('index.html', 'updates.js'):
    assert os.path.exists(os.path.join(a.pc_app, need)), f'{need} missing from the PC app folder'
assert 'updates.js' in open(os.path.join(SRC, 'index.html')).read(), 'index.html does not load updates.js'
assert git('rev-parse', '--abbrev-ref', 'HEAD', out=True) == 'main', 'the repo clone must be on main'
# The APK must be signed with build/debug.keystore. Android only installs an update over the
# old app (keeping her progress) when the signature matches; a mismatch would force an
# uninstall, which wipes the phone's save. So refuse to publish anything else.
APK_CERT = 'dcb5c8c438567ab9473b3e4341311d5022086d998bbea41fa30c4db4670e800c'
signer = shutil.which('apksigner') or next((os.path.join(r, 'apksigner') for r in sorted(
    __import__('glob').glob(os.path.expanduser(os.environ.get('ANDROID_HOME', '~/android-sdk')) + '/build-tools/*')) [::-1]), None)
assert signer and os.path.exists(signer), 'apksigner not found (set ANDROID_HOME)'
certs = subprocess.run([signer, 'verify', '--print-certs', a.apk], text=True, capture_output=True).stdout
assert APK_CERT in certs, 'APK is not signed with build/debug.keystore; it would not install over the old app'
old = {}
lj = os.path.join(REPO, 'updates', 'latest.json')
if os.path.exists(lj):
    old = json.load(open(lj))
    o = [int(x) for x in old['version'].split('.')]
    assert [int(x) for x in V.split('.')] > o, f"{V} is not newer than the published {old['version']}"
min_shell = a.min_shell or old.get('pc', {}).get('minShell') or '1.23.0'

# --- 1. source + builds
SKIP_EXT = ('.pyc', '.apk', '.exe', '.mp3', '.keystore', '.jks', '.part', '.tmp')
TOP_IMG = re.compile(r'\.(png|gif|jpe?g)$', re.I)
def skip(rel):
    parts = rel.split('/')
    if rel.lower().endswith(SKIP_EXT): return True
    if parts[0] in ('qa', 'uploads', 'node_modules', '.git', 'updates', 'download') or '__pycache__' in parts: return True
    if len(parts) == 1 and TOP_IMG.search(rel) and not rel.startswith('icon-'): return True
    if parts[0] == 'photos' and rel.endswith('.gif'): return True
    if os.path.getsize(os.path.join(SRC, rel)) > 20_000_000: return True
    return False

keep = set()
for dp, dns, fns in os.walk(SRC):
    dns[:] = [d for d in dns if d not in ('.git', 'node_modules')]
    for fn in fns:
        rel = os.path.relpath(os.path.join(dp, fn), SRC).replace(os.sep, '/')
        if skip(rel): continue
        keep.add(rel)
        dst = os.path.join(REPO, rel)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(os.path.join(SRC, rel), dst)
# files deleted from the project folder go from the repo too (but never updates/, download/, docs/ and web/ (the browser version), README or .gitignore)
tracked = git('ls-files', out=True).splitlines()
for rel in tracked:
    if rel.startswith(('updates/', 'download/', 'docs/', 'web/')) or rel in ('README.md', '.gitignore'): continue
    if rel not in keep and os.path.exists(os.path.join(REPO, rel)):
        git('rm', '-q', rel)

up = os.path.join(REPO, 'updates')
os.makedirs(up, exist_ok=True)
shutil.copy2(a.apk, os.path.join(up, 'PointsOrPerish.apk'))
pcdst = os.path.join(up, 'pc-app')
shutil.rmtree(pcdst, ignore_errors=True)
shutil.copytree(a.pc_app, pcdst)

git('add', '-A')
git('commit', '-q', '-m', f'Points or Perish {V}')
ref = git('rev-parse', 'HEAD', out=True)

# --- 2. latest.json
def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()
files = {}
for dp, dns, fns in os.walk(pcdst):
    for fn in fns:
        p = os.path.join(dp, fn)
        files[os.path.relpath(p, pcdst).replace(os.sep, '/')] = {'sha256': sha(p), 'size': os.path.getsize(p)}
apk = os.path.join(up, 'PointsOrPerish.apk')
info = {
    'version': V,
    'date': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d'),
    'notes': a.notes,
    'ref': ref,
    'apk': {'path': 'updates/PointsOrPerish.apk', 'size': os.path.getsize(apk), 'sha256': sha(apk)},
    'pc': {'minShell': min_shell, 'base': 'updates/pc-app', 'files': dict(sorted(files.items()))},
}
json.dump(info, open(lj, 'w'), indent=1)
git('add', 'updates/latest.json')
git('commit', '-q', '-m', f'Publish {V}')
print(f'published {V}: {len(files)} PC files, APK {info["apk"]["size"]} bytes, ref {ref[:10]}')
if a.push:
    git('push', 'origin', 'main')
    print('pushed; live within about 5 minutes')
else:
    print('not pushed yet: git -C', REPO, 'push origin main')
