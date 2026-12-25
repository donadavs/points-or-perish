#!/usr/bin/env python3
"""Make docs/voices/ (the 120 natural voices, running inside the browser). Only needed when the voice engine changes.

    python3 -I web/build_voices.py --engine <unpacked sherpa-onnx-wasm-simd-1.12.20-vits-piper-en_US-libritts_r-medium>

The download is from the k2-fsa/sherpa-onnx GitHub release v1.12.20: the same voice model and the same kind of engine as
the PC app. Use 1.12.x: newer browser builds have no espeak-ng inside and need extra files.
It leaves out the pronunciation files of other languages and cuts the model into parts, so a download that breaks off
goes on where it stopped. Any change here needs a new number in PACK, or browsers keep the old files.
"""
import argparse, hashlib, json, os, re, shutil

PACK = 'pop-voices-1'
PART = 8 * 1024 * 1024
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
ap = argparse.ArgumentParser()
ap.add_argument('--engine', required=True)
ap.add_argument('--out', default=os.path.join(root, 'docs', 'voices'))
a = ap.parse_args()
E = lambda f: os.path.join(a.engine, f)

js = open(E('sherpa-onnx-wasm-main-tts.js'), encoding='utf-8').read()
m = re.search(r'loadPackage\((\{"files".*?\})\)', js)
meta = json.loads(m.group(1))
data = open(E('sherpa-onnx-wasm-main-tts.data'), 'rb').read()
assert len(data) == meta['remote_package_size']


def wanted(f):
    if not f.startswith('/espeak-ng-data/'):
        return f in ('/en_US-libritts_r-medium.onnx', '/tokens.txt')
    f = f[len('/espeak-ng-data/'):]
    return f in ('en_dict', 'phondata', 'phonindex', 'phontab', 'intonations') or f.startswith('lang/gmw/')


out, files = b'', []
for f in meta['files']:
    if wanted(f['filename']):
        files.append({'filename': f['filename'], 'start': len(out), 'end': len(out) + f['end'] - f['start']})
        out += data[f['start']:f['end']]
assert len(files) >= 8, files
js = js.replace(m.group(1), json.dumps({'files': files, 'remote_package_size': len(out)}))

if os.path.isdir(a.out):
    shutil.rmtree(a.out)
os.makedirs(a.out)
W = lambda f, b: open(os.path.join(a.out, f), 'wb').write(b)
W('engine.js', js.encode())
shutil.copy(E('sherpa-onnx-tts.js'), os.path.join(a.out, 'engine-api.js'))
parts = []


def cut(name, blob):
    names = []
    for i in range(0, len(blob), PART):
        b = blob[i:i + PART]
        fn = '%s.%02d.bin' % (name, i // PART)
        W(fn, b)
        names.append({'f': fn, 'size': len(b), 'sha256': hashlib.sha256(b).hexdigest()})
    return names


info = {'pack': PACK, 'wasm': cut('engine', open(E('sherpa-onnx-wasm-main-tts.wasm'), 'rb').read()), 'model': cut('model', out),
        'voices': [[v['sid'], v['g']] for v in json.load(open(os.path.join(root, 'pc', 'build', 'voices.json')))]}
W('pack.json', json.dumps(info).encode())
shutil.copy(os.path.join(root, 'pc', 'build', 'CREDITS.txt'), a.out)
print(len(files), 'files,', sum(p['size'] for p in info['wasm'] + info['model']) // 1000000, 'MB,', len(info['voices']), 'voices')
