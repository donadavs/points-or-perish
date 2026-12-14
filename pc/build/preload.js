// Mirrors the game's own save keys (pop_*) between the page's storage and the save file.
// On start the file wins; while playing, any change is written to the file within a second.
const { ipcRenderer } = require('electron');
const PFX = 'pop_';
function snapshot() {
  const o = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(PFX)) o[k] = localStorage.getItem(k); }
  return o;
}
try {
  const keys = ipcRenderer.sendSync('pop-load');
  if (keys) {
    Object.keys(snapshot()).forEach(k => localStorage.removeItem(k));
    for (const k in keys) if (k.startsWith(PFX) && typeof keys[k] === 'string') localStorage.setItem(k, keys[k]);
  }
} catch (e) { console.error('load failed', e); }
let last = JSON.stringify(snapshot());
if (last !== '{}') ipcRenderer.sendSync('pop-save', JSON.parse(last));
function flush(sync) {
  try {
    const s = snapshot(), j = JSON.stringify(s);
    if (j === last) return;
    last = j;
    sync ? ipcRenderer.sendSync('pop-save', s) : ipcRenderer.send('pop-save', s);
  } catch (e) {}
}
setInterval(() => flush(false), 1000);
window.addEventListener('beforeunload', () => flush(true));
window.addEventListener('pagehide', () => flush(true));
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(true); });

// ---- Read Aloud on PC: the game talks to a "TextToSpeech" plugin (same shape as the phone's).
// It uses the built-in natural voices when they load, otherwise the Windows voices.
const { contextBridge } = require('electron');
let ST = null, AC = null, SRC = null, TOK = 0, PEND = null, WV = [];
const status = () => ST || (ST = ipcRenderer.invoke('tts-status').catch(() => ({ ok: false, voices: [] })));
function settle() { const p = PEND; PEND = null; if (p) p(); }
function winVoices() {
  return new Promise(res => {
    const v = speechSynthesis.getVoices(); if (v.length) return res(v);
    let d = false; speechSynthesis.onvoiceschanged = () => { if (!d) { d = true; res(speechSynthesis.getVoices()); } };
    setTimeout(() => { if (!d) { d = true; res(speechSynthesis.getVoices()); } }, 1500);
  });
}
const plugin = {
  async getSupportedVoices() {
    const st = await status();
    if (st.ok) {
      return { voices: st.voices.map((v, i) => ({ name: `Voice ${String(i + 1).padStart(3, '0')} (${v.g === 'f' ? 'female' : 'male'})`, voiceURI: 'piper-' + v.sid, lang: 'en-US', localService: true })) };
    }
    WV = await winVoices();
    return { voices: WV.map(v => ({ name: v.name, voiceURI: v.voiceURI, lang: v.lang, localService: v.localService })) };
  },
  async speak(o) {
    plugin.stop();
    const my = ++TOK, st = await status();
    const text = String(o && o.text || ''), pitch = Number(o && o.pitch) || 1, rate = Number(o && o.rate) || 1;
    if (st.ok) {
      const v = st.voices[(o && o.voice) | 0] || st.voices[0];
      const pr = pitch < 0.6 ? 0.82 : 1;           // monsters: slower playback = deeper voice
      const a = await ipcRenderer.invoke('tts-gen', { text, sid: v.sid, speed: rate / pr });
      if (my !== TOK) return;                       // stopped while it was being made
      if (!AC) AC = new AudioContext();
      if (AC.state === 'suspended') { try { await AC.resume(); } catch (e) {} }
      const buf = AC.createBuffer(1, a.samples.length, a.sampleRate); buf.copyToChannel(a.samples, 0);
      return new Promise(res => {
        const s = AC.createBufferSource(); s.buffer = buf; s.playbackRate.value = pr; s.connect(AC.destination);
        PEND = res; SRC = s; s.onended = () => { if (SRC === s) { SRC = null; settle(); } }; s.start();
      });
    }
    if (!WV.length) WV = await winVoices();
    return new Promise((res, rej) => {
      const u = new SpeechSynthesisUtterance(text); u.pitch = Math.min(2, pitch); u.rate = rate;
      const v = WV[(o && o.voice) | 0]; if (v) { u.voice = v; u.lang = v.lang; }
      PEND = res; u.onend = settle; u.onerror = ev => { if (ev && (ev.error === 'interrupted' || ev.error === 'canceled')) settle(); else { PEND = null; rej(new Error('tts')); } };
      speechSynthesis.speak(u);
    });
  },
  async stop() {
    TOK++;
    if (SRC) { const s = SRC; SRC = null; try { s.stop(); } catch (e) {} }
    try { speechSynthesis.cancel(); } catch (e) {}
    settle();                                       // a stopped line counts as finished, like the browser voices
  }
};
try { contextBridge.exposeInMainWorld('Capacitor', { Plugins: { TextToSpeech: plugin } }); } catch (e) { console.error(e); }
// v1.25: lets the game's "Want to quit?" box close the app (saves are written on close as usual)
try { contextBridge.exposeInMainWorld('POP_PC', { quit: () => ipcRenderer.send('pop-quit') }); } catch (e) { console.error(e); }
