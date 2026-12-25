// Runs the voice engine away from the game, so that talking never slows the game down. Used by voices.js.
// Files are kept in this browser's own storage (cache "pop-voices-N"), so they are only downloaded once.
let tts = null;
const say = (t, o) => self.postMessage(Object.assign({ t }, o));

async function sha(buf) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
  return Array.from(h, x => x.toString(16).padStart(2, '0')).join('');
}
async function start() {
  const info = await (await fetch('voices/pack.json', { cache: 'no-cache' }).catch(() => null) || (await caches.match('voices/pack.json'))).json();
  let store = null;
  try { store = await caches.open(info.pack); store.put('voices/pack.json', new Response(JSON.stringify(info))).catch(() => {}); } catch (e) {}
  // throw away older voice packs
  try { for (const k of await caches.keys()) if (/^pop-voices-/.test(k) && k !== info.pack) await caches.delete(k); } catch (e) {}

  let cached = false;
  try { if (store) cached = (await Promise.all(info.wasm.concat(info.model).map(p => store.match('voices/' + p.f)))).every(Boolean); } catch (e) {}
  say('info', { voices: info.voices, cached });

  const all = info.wasm.concat(info.model), total = all.reduce((a, p) => a + p.size, 0);
  let have = 0, fetched = 0;
  const get = async p => {
    const url = 'voices/' + p.f;
    try {
      const hit = store && await store.match(url);
      if (hit) { const b = await hit.arrayBuffer(); if (b.byteLength === p.size) { have += p.size; return b; } }
    } catch (e) {}
    for (let n = 0; ; n++) {
      try {
        const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
        const b = await r.arrayBuffer(); if (b.byteLength !== p.size || await sha(b) !== p.sha256) throw new Error(url + ' damaged');
        if (store) await store.put(url, new Response(b)).catch(() => {});
        have += p.size; fetched += p.size; say('progress', { have, total }); return b;
      } catch (e) { if (n >= 4) throw e; await new Promise(z => setTimeout(z, 1500 * (n + 1))); }
    }
  };
  const out = new Array(all.length); let next = 0;
  await Promise.all([0, 1, 2].map(async () => { while (next < all.length) { const i = next++; out[i] = await get(all[i]); } }));
  const join = list => { const u = new Uint8Array(list.reduce((a, b) => a + b.byteLength, 0)); let o = 0; for (const b of list) { u.set(new Uint8Array(b), o); o += b.byteLength; } return u.buffer; };
  const wasm = join(out.slice(0, info.wasm.length)), model = join(out.slice(info.wasm.length));
  out.length = 0;
  say('progress', { have: total, total, loading: 1 });

  await new Promise((ok, no) => {
    self.Module = { wasmBinary: wasm, getPreloadedPackage: () => model, print() {}, printErr() {}, setStatus() {}, onAbort: w => no(new Error('engine: ' + w)), onRuntimeInitialized: ok };
    importScripts('voices/engine.js', 'voices/engine-api.js');
  });
  tts = createOfflineTts(self.Module, {
    offlineTtsModelConfig: {
      offlineTtsVitsModelConfig: { model: './en_US-libritts_r-medium.onnx', tokens: './tokens.txt', dataDir: './espeak-ng-data', lexicon: '', noiseScale: 0.667, noiseScaleW: 0.8, lengthScale: 1 },
      numThreads: 1, debug: 0, provider: 'cpu'
    }, ruleFsts: '', ruleFars: '', maxNumSentences: 1
  });
  // a first line warms the engine up; the second one says how fast this computer is
  make('Hello there.', info.voices[0][0], 1);
  const t = performance.now(), a = make('This is how quickly this computer can talk.', info.voices[0][0], 1);
  say('ready', { voices: info.voices, fetched, rtf: (performance.now() - t) / 1000 / (a.samples.length / a.sampleRate) });
}
function make(text, sid, speed) { return tts.generate({ text, sid, speed }); }

self.onmessage = e => {
  const q = e.data;
  try { const a = make(q.text, q.sid, q.speed), s = new Float32Array(a.samples); self.postMessage({ t: 'audio', id: q.id, samples: s, rate: a.sampleRate }, [s.buffer]); }
  catch (err) { say('audio', { id: q.id, err: String(err) }); }
};
start().catch(e => say('failed', { why: String(e && e.message || e) }));
