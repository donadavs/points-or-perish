/* Points or Perish: retro robot voices for Read Aloud.
   A few gadget characters talk with old-school synthesized voices instead of the
   phone / PC voices. The speech engine is eSpeak NG (GPLv3, see retro-voice/CREDITS.txt),
   built with its Klatt synthesizer and English only, in retro-voice-engine.js.
   The voice settings and the sound effects on top (toy-speaker crunch, buzz,
   ring modulation) are this game's own.

   Used by index.html:
     RETRO.has(name)                    -> true if this character has a robot voice
     RETRO.say(ac, name, text, p, done) -> true if it is speaking (false = not loaded, use the normal voice)
     RETRO.stop()
   p = {pitch, rate} from the game's voice profile (about 0.3..2 and 0.5..1.6). */
(function () {
  // character -> espeak voice variant + effect chain
  const CAST = {
    'Calculator':       { v: 'poptoy',  fx: 'toy',  pitch: 46, range: 30, wpm: 150 }, // 1980s talking learning toy
    'Computer Monitor': { v: 'poptech', fx: 'tech', pitch: 38, range: 10, wpm: 150 }, // calm mainframe computer
    'Battery':          { v: 'popzap',  fx: 'zap',  pitch: 62, range: 60, wpm: 185 }, // fizzy, buzzing, charged up
    'TV Remote':        { v: 'popbeep', fx: 'beep', pitch: 52, range: 20, wpm: 165 }  // beep-boop button robot
  };
  let M = null, RATE = 22050, loading = false, src = null, pend = null;

  function load() {
    if (M || loading) return; loading = true;
    try {
      const s = document.createElement('script');
      s.src = 'retro-voice-engine.js';
      s.onload = () => {
        try { window.RetroVoiceEngine().then(m => { M = m; RATE = m._rv_init() || 22050; }, () => {}); } catch (e) {}
      };
      s.onerror = () => {};
      document.head.appendChild(s);
    } catch (e) {}
  }

  function synth(cfg, text, p) {
    const pm = Math.max(0.6, Math.min(1.6, (p && p.pitch) || 1)), rm = Math.max(0.6, Math.min(1.5, (p && p.rate) || 1));
    // the profile's emotion nudges the robot a little, but it stays robotic
    const pitch = Math.max(5, Math.min(95, Math.round(cfg.pitch + (pm - 1) * 25)));
    const wpm = Math.max(90, Math.min(320, Math.round(cfg.wpm * (0.85 + rm * 0.15))));
    const n = M.ccall('rv_synth', 'number', ['string', 'string', 'number', 'number', 'number'],
      ['en-us+' + cfg.v, text, wpm, pitch, cfg.range]);
    if (n <= 0) return null;
    const ptr = M._rv_buf() >> 1, out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = M.HEAP16[ptr + i] / 32768;
    return out;
  }

  // ---- effects (done on the samples, so they sound the same on phone and PC) ----
  function crunch(x, holdRate, bits) {          // lower sample rate + fewer bits = cheap toy speaker
    const step = RATE / holdRate, q = Math.pow(2, bits - 1);
    let acc = 0, hold = 0;
    for (let i = 0; i < x.length; i++) {
      if (acc <= 0) { hold = Math.round(x[i] * q) / q; acc += step; }
      acc -= 1; x[i] = hold;
    }
  }
  function ring(x, hz, mix) {                    // ring modulation = the classic sci-fi robot buzz
    const w = 2 * Math.PI * hz / RATE;
    for (let i = 0; i < x.length; i++) x[i] = x[i] * (1 - mix + mix * Math.sin(w * i));
  }
  function lowpass(x, hz) {
    const a = 1 - Math.exp(-2 * Math.PI * hz / RATE); let y = 0;
    for (let i = 0; i < x.length; i++) { y += a * (x[i] - y); x[i] = y; }
  }
  function chirp(f0, f1, sec, vol) {             // little beep before TV Remote talks
    const n = Math.round(sec * RATE), b = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / n, f = f0 + (f1 - f0) * t; b[i] = (Math.sin(2 * Math.PI * f * i / RATE) > 0 ? 1 : -1) * vol * (1 - t); }
    return b;
  }
  function join(a, b) { const o = new Float32Array(a.length + b.length); o.set(a); o.set(b, a.length); return o; }
  function normalize(x, peak) {
    let m = 0; for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > m) m = v; }
    if (m > 0) { const g = peak / m; for (let i = 0; i < x.length; i++) x[i] *= g; }
  }
  function fx(kind, x) {
    if (kind === 'toy') { lowpass(x, 3600); crunch(x, 8000, 6); }
    else if (kind === 'tech') { ring(x, 32, 0.25); lowpass(x, 6000); }
    else if (kind === 'zap') { ring(x, 95, 0.5); crunch(x, 11025, 8); }
    else if (kind === 'beep') { crunch(x, 11025, 7); x = join(chirp(1400, 1900, 0.07, 0.35), join(new Float32Array(Math.round(RATE * 0.04)), x)); }
    normalize(x, 0.8);
    return x;
  }

  function settle() { const f = pend; pend = null; if (f) f(); }
  const RETRO = {
    has(name) { if (!M) load(); return !!CAST[name]; },
    get ready() { return !!M; },
    cast: Object.keys(CAST),
    say(ac, name, text, p, done) {
      const cfg = CAST[name]; if (!cfg || !M || !ac) return false;
      let x; try { x = synth(cfg, String(text || '').slice(0, 400), p); } catch (e) { return false; }
      if (!x) return false;
      x = fx(cfg.fx, x);
      RETRO.stop();
      try { if (ac.state === 'suspended') ac.resume(); } catch (e) {}
      const b = ac.createBuffer(1, x.length, RATE); b.copyToChannel(x, 0);
      const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination);
      src = s; pend = done || null;
      s.onended = () => { if (src === s) { src = null; settle(); } };
      s.start();
      return true;
    },
    stop() {                                     // a stopped line counts as finished, like the other voices
      if (src) { const s = src; src = null; try { s.stop(); } catch (e) {} }
      settle();
    }
  };
  window.RETRO = RETRO;
  // warm the engine up shortly after start, so the first robot line is ready
  if (document.readyState === 'complete') setTimeout(load, 1500);
  else window.addEventListener('load', () => setTimeout(load, 1500));
})();
