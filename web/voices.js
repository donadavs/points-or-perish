// The 120 natural voices of the PC app, in the browser version. Loaded before the game.
// It gives the game the same "TextToSpeech" plugin as the phone and PC apps (pc/build/preload.js), so the game itself
// needs no change. The engine runs in voices-worker.js. The first visit downloads about 90 MB in the background; until
// that is done, and wherever it can't run, the browser's own voices talk.
(function () {
  if (window.Capacitor) return;
  var touch = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches);
  var off = false; try { off = localStorage.getItem('pop_vmode') === 'off'; } catch (e) {}
  // state: off | asking | loading (being downloaded) | starting (already here, warming up) | ready
  var V = window.POP_VOICES = { state: 'asking', pct: 0, why: '', rtf: 0 };
  var W = null, INFO = null, LIST = [], AC = null, PLAY = null, TOK = 0, IDS = 0, WAIT = {}, waiters = [];
  function set(s) { V.state = s; waiters.splice(0).forEach(function (f) { f(); }); }
  function until(test, ms) {
    return new Promise(function (res) {
      var t = setTimeout(res, ms);
      (function look() { if (test()) { clearTimeout(t); res(); } else waiters.push(look); })();
    });
  }
  function giveUp(why) {
    V.why = why; if (W) { W.terminate(); W = null; }
    for (var id in WAIT) WAIT[id].no(new Error(why)); WAIT = {};
    set('off'); revoice();
  }
  // the game chooses each contestant's voice from the list again
  function revoice() { if (window.POP_REVOICE) window.POP_REVOICE(); }

  function start() {
    try { W = new Worker('voices-worker.js'); } catch (e) { giveUp(String(e)); return; }
    W.onerror = function (e) { giveUp(e.message || 'worker'); };
    W.onmessage = function (e) {
      var d = e.data;
      if (d.t === 'info') { INFO = d.voices; set(d.cached ? 'starting' : 'loading'); if (d.cached) revoice(); }
      else if (d.t === 'progress') V.pct = Math.floor(100 * d.have / d.total);
      else if (d.t === 'ready') {
        V.rtf = d.rtf;
        // slower than about real time would mean long gaps before every line
        if (d.rtf > 1.2) { giveUp('slow'); return; }
        set('ready'); revoice();
      }
      else if (d.t === 'audio') { var w = WAIT[d.id]; delete WAIT[d.id]; if (w) d.err ? w.no(new Error(d.err)) : w.ok(d); }
      else if (d.t === 'failed') giveUp(d.why);
    };
  }
  // Phones have their own app and may be on mobile data, so no big download there.
  if (touch || off || !window.Worker || !window.WebAssembly || !window.caches) V.state = 'off'; else start();

  /* ---------------- talking ---------------- */
  function browserVoices() {
    return new Promise(function (res) {
      if (!window.speechSynthesis) return res([]);
      var v = speechSynthesis.getVoices(); if (v.length) return res(v);
      var d = false, fin = function () { if (!d) { d = true; res(speechSynthesis.getVoices()); } };
      speechSynthesis.addEventListener('voiceschanged', fin, { once: true }); setTimeout(fin, 1500);
    });
  }
  // Long lines are made in pieces, so the first words come quickly while the rest is still being made.
  function pieces(text) {
    var out = [], cur = '';
    (text.match(/[^.!?]+[.!?]*["')\]]*\s*|[.!?]+\s*/g) || [text]).forEach(function (s) {
      if (cur && cur.length >= 30) { out.push(cur); cur = ''; }
      cur += s;
      while (cur.length > 130) { // a very long sentence: cut it at a comma
        var i = cur.slice(40, 130).search(/[,;:]\s(?!.*[,;:]\s)/); if (i < 0) break;
        out.push(cur.slice(0, 40 + i + 1)); cur = cur.slice(40 + i + 2);
      }
    });
    if (cur.trim()) { if (out.length && !/[a-z0-9]/i.test(cur)) out[out.length - 1] += cur; else out.push(cur); }
    return out.map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function make(text, sid, speed) {
    return new Promise(function (ok, no) { if (!W) return no(new Error('no engine')); var id = ++IDS; WAIT[id] = { ok: ok, no: no }; W.postMessage({ id: id, text: text, sid: sid, speed: speed }); });
  }
  function settle() { var p = PLAY; PLAY = null; if (p) { p.src.forEach(function (s) { try { s.stop(); } catch (e) {} }); p.done(); } }

  function natural(v, text, pitch, rate, my) {
    var pr = pitch < 0.6 ? 0.82 : 1; // monsters: slower playback = deeper voice
    var speed = Math.max(0.6, Math.min(1.6, rate / pr));
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume().catch(function () {});
    return new Promise(function (res, rej) {
      var P = PLAY = { src: [], done: res }, list = pieces(text), at = 0, left = list.length, over = false;
      if (!left) { settle(); return; }
      (function next(i) {
        if (my !== TOK || i >= list.length) return;
        make(list[i], v.sid, speed).then(function (a) {
          if (my !== TOK || PLAY !== P) return; // stopped while it was being made
          var buf = AC.createBuffer(1, a.samples.length, a.rate); buf.copyToChannel(a.samples, 0);
          var s = AC.createBufferSource(); s.buffer = buf; s.playbackRate.value = pr; s.connect(AC.destination);
          at = Math.max(at, AC.currentTime + 0.02); s.start(at); at += buf.duration / pr; P.src.push(s);
          s.onended = function () { if (--left === 0 && PLAY === P) settle(); };
          next(i + 1);
        }, function (e) { if (over) return; over = true; if (PLAY === P) { PLAY = null; P.src.forEach(function (s) { try { s.stop(); } catch (x) {} }); } if (my === TOK) rej(e); else res(); });
      })(0);
    });
  }
  function browser(v, text, pitch, rate) {
    return new Promise(function (res, rej) {
      if (!window.speechSynthesis) return rej(new Error('no voices'));
      var u = new SpeechSynthesisUtterance(text); u.pitch = Math.min(2, pitch); u.rate = rate;
      if (v && v.raw) { u.voice = v.raw; u.lang = v.raw.lang; }
      var P = PLAY = { src: [], done: res, u: u };
      u.onend = function () { if (PLAY === P) settle(); };
      u.onerror = function (ev) { if (PLAY !== P) return; if (ev.error === 'interrupted' || ev.error === 'canceled') settle(); else { PLAY = null; rej(new Error('tts')); } };
      speechSynthesis.speak(u);
    });
  }
  var plugin = {
    getSupportedVoices: function () {
      return until(function () { return V.state !== 'asking'; }, 1000).then(function () {
        if (V.state === 'ready' || V.state === 'starting') {
          LIST = INFO.map(function (v, i) { return { sid: v[0], name: 'Voice ' + String(i + 1).padStart(3, '0') + ' (' + (v[1] === 'f' ? 'female' : 'male') + ')', voiceURI: 'piper-' + v[0], lang: 'en-US', localService: true }; });
          return { voices: LIST };
        }
        return browserVoices().then(function (vs) {
          LIST = vs.map(function (v) { return { raw: v, name: v.name, voiceURI: v.voiceURI, lang: v.lang, localService: v.localService }; });
          return { voices: LIST };
        });
      });
    },
    speak: function (o) {
      plugin.stop();
      var my = ++TOK, v = LIST[(o && o.voice) | 0], text = String(o && o.text || ''), pitch = Number(o && o.pitch) || 1, rate = Number(o && o.rate) || 1;
      if (!v || v.sid === undefined) return browser(v, text, pitch, rate);
      return until(function () { return V.state !== 'starting'; }, 20000).then(function () {
        if (my !== TOK) return;
        return V.state === 'ready' ? natural(v, text, pitch, rate, my) : browser(null, text, pitch, rate);
      });
    },
    stop: function () { TOK++; try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} settle(); return Promise.resolve(); }
  };
  window.Capacitor = { Plugins: { TextToSpeech: plugin } };

  // browsers keep sound off until the first click or key: carry on as soon as it comes
  ['pointerdown', 'keydown'].forEach(function (t) { window.addEventListener(t, function () { if (AC && AC.state === 'suspended') AC.resume().catch(function () {}); }, { capture: true, passive: true }); });

  /* ---------------- a small note on the title screen while they download ---------------- */
  var note = null, saw = false, bye = 0;
  setInterval(function () {
    var G = window.__game, title = !!G && G.scene === 'title', t = '';
    if (V.state === 'loading') { saw = true; t = V.pct >= 100 ? 'Getting the voices ready...' : 'Getting all 120 voices: ' + V.pct + '%. You can already play.'; }
    else if (saw && V.state === 'ready') { if (!bye) bye = Date.now() + 6000; if (Date.now() < bye) t = 'All 120 voices are ready!'; }
    else if (saw && V.state === 'off') { if (!bye) bye = Date.now() + 8000; if (Date.now() < bye) t = V.why === 'slow' ? 'This computer is a bit slow for all 120 voices, so the browser\'s voices talk.' : 'The 120 voices did not arrive. The browser\'s voices talk until next time.'; }
    if (!note && t) {
      note = document.createElement('div');
      note.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:99980;background:#fff8d6;color:#222;border:3px solid #222;border-radius:12px;padding:6px 12px;font:600 15px/1.3 system-ui,sans-serif;pointer-events:none';
      document.body.appendChild(note);
    }
    if (note) { note.textContent = t; note.style.display = t && title ? 'block' : 'none'; }
  }, 500);
})();
