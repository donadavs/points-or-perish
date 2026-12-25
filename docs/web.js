// Only in the browser version (web/build_web.py adds it, before every other game script).
//  - the game fills the tab, with a full screen button
//  - asks the browser not to clear the save by itself
//  - the save button on the title screen: download a copy, load a copy
//  - the online save: opened through a private link (#save=<script id>.<key>), the game keeps its save in a small
//    Google script (web/save-script.gs) and gets it back when this browser has lost it.
// Neither the script's address nor the key is in this file or anywhere in the repo.
(function () {
  var root = document.documentElement;
  root.classList.add('pc');

  /* ---------------- the game's save keys ---------------- */
  var LINK = 'popweb_link', SYNC = 'popweb_sync', PENDING = 'popweb_pending', LOST = 'popweb_replaced';
  // Waiting messages belong to this device: copying them would send them twice.
  var STAY = { pop_feedback_queue: 1, pop_playreport_queue: 1, pop_feedback_sent: 1, pop_feedback_last: 1 };
  function lget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function parse(s, d) { try { var v = JSON.parse(s); return v == null ? d : v; } catch (e) { return d; } }
  function snapshot() {
    var ks = [], o = {}, i, k;
    for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (/^pop_/.test(k) && !STAY[k]) ks.push(k); }
    ks.sort().forEach(function (k) { o[k] = localStorage.getItem(k); });
    return o;
  }
  function good(o) { return !!o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).every(function (k) { return /^pop_/.test(k) && typeof o[k] === 'string'; }); }
  function hasGame(o) { return !!(o.pop_season || o.pop_xmas || (o.pop_found && o.pop_found.length > 2)); }
  // What counts as "she played": counters that tick by themselves don't.
  // core: only the game itself. Two saves that differ in settings or small counters are not worth a question.
  var CORE = { pop_season: 1, pop_found: 1, pop_history: 1, pop_history_live: 1, pop_xmas: 1, pop_bday: 1 };
  function mark(o, core) {
    var s = '', h = 5381, i;
    Object.keys(o).sort().forEach(function (k) { if (core ? CORE[k] : k !== 'pop_playreport' && k !== 'pop_launches') s += k + '\n' + o[k] + '\n'; });
    for (i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) | 0;
    return s.length + '.' + h;
  }
  function where(o) {
    var s = parse(o.pop_season || 'null', null);
    // the episode is counted the same way as on the title screen
    return s && s.sea && s.sea.num ? 'Season ' + s.sea.num + ', episode ' + (s.sea.ep + (s.sea.epDone === false ? 0 : 1)) : hasGame(o) ? 'Between seasons' : 'A new game';
  }
  // A save is put in place at the very start of a page load, before the game reads (or writes) anything.
  function replaceWith(o, sync) {
    try { sessionStorage.setItem(PENDING, JSON.stringify({ keys: o, sync: sync })); } catch (e) { return false; }
    location.reload(); return true;
  }
  (function applyPending() {
    var raw = null; try { raw = sessionStorage.getItem(PENDING); } catch (e) {}
    if (!raw) return;
    var p = parse(raw, null), before = snapshot();
    if (p && good(p.keys)) {
      try { localStorage.removeItem(LOST); } catch (e) {}
      if (hasGame(before)) lset(LOST, JSON.stringify({ t: Date.now(), keys: before }));
      var put = function (o) {
        Object.keys(snapshot()).forEach(function (k) { localStorage.removeItem(k); });
        for (var k in o) localStorage.setItem(k, o[k]);
      };
      try { put(p.keys); }
      catch (e) { // storage full: do without the spare copy, and never leave half a save
        try { localStorage.removeItem(LOST); put(p.keys); } catch (e2) { put(before); p.sync = null; }
      }
      if (p.sync) lset(SYNC, JSON.stringify({ rev: p.sync.rev, mark: mark(snapshot()), core: mark(snapshot(), 1), t: p.sync.t }));
    }
    try { sessionStorage.removeItem(PENDING); } catch (e) {}
  })();

  /* ---------------- the browser should keep the save ---------------- */
  var asked = false;
  function keep() {
    if (asked) return; asked = true;
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {}
  }
  window.addEventListener('pointerdown', keep, { passive: true });
  window.addEventListener('keydown', keep);

  /* ---------------- boxes on top of the game ---------------- */
  function whenBody(f) { if (document.body) f(); else document.addEventListener('DOMContentLoaded', f); }
  function box(html) {
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:99995;background:rgba(20,10,40,.65);display:flex;align-items:center;justify-content:center;padding:10px';
    d.innerHTML = '<div style="background:#fff8d6;color:#222;border:4px solid #222;border-radius:18px;box-shadow:0 6px 0 #222;width:540px;max-width:100%;max-height:100%;overflow:auto;padding:16px 18px;font:500 18px/1.4 system-ui,sans-serif">' + html + '</div>';
    ['keydown', 'keyup', 'keypress'].forEach(function (t) { d.addEventListener(t, function (e) { e.stopPropagation(); }); });
    // keys typed while nothing in the box has the focus must not reach the game either
    var stop = function (e) { if (!d.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); } };
    window.addEventListener('keydown', stop, true);
    d.close = function () { window.removeEventListener('keydown', stop, true); d.remove(); };
    whenBody(function () { document.body.appendChild(d); });
    return d;
  }
  var B = ' style="font:700 17px system-ui,sans-serif;border:3px solid #222;border-radius:12px;padding:9px 14px;margin:6px 8px 0 0;cursor:pointer;box-shadow:0 3px 0 #222;color:#222;background:#ffd23f"';
  function H(t) { return '<div style="font-size:25px;font-weight:700;margin-bottom:6px">' + t + '</div>'; }
  function on(d, id, f) { d.querySelector('[data-b="' + id + '"]').onclick = f; }

  /* ---------------- online save ---------------- */
  (function readLink() {
    var m = /[#&]save=([\w-]{20,200})\.([\w-]{20,100})/.exec(location.hash);
    if (!m) return;
    var l = m[1] + '.' + m[2];
    if (lget(LINK) !== l) { lset(LINK, l); try { localStorage.removeItem(SYNC); } catch (e) {} }
  })();
  var link = (function () { var m = /^([\w-]+)\.([\w-]+)$/.exec(lget(LINK) || ''); return m && { id: m[1], key: m[2] }; })();
  var canZip = !!(window.CompressionStream && window.DecompressionStream && window.fetch);
  var S = { ready: false, busy: false, at: 0, okAt: 0, why: '' };

  function ask(msg, ms) {
    msg.k = link.key;
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, ms || 30000);
    // text/plain keeps this a simple request: Google's script pages don't answer the browser's extra check
    return fetch('https://script.google.com/macros/s/' + link.id + '/exec', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(msg), signal: c.signal })
      .then(function (r) { return r.json(); })
      .then(function (j) { clearTimeout(t); return j; }, function (e) { clearTimeout(t); throw e; });
  }
  function zip(o) {
    var st = new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('gzip'));
    return new Response(st).arrayBuffer().then(function (b) {
      var u = new Uint8Array(b), s = ''; for (var i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s);
    });
  }
  function unzip(b64) {
    var s = atob(b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text().then(function (t) {
      var o = JSON.parse(t); if (!good(o)) throw new Error('not a save'); return o;
    });
  }
  // pop_heard only decides which lines can be skipped. It is the first thing to go if the save gets too big.
  function pack(o) {
    return zip(o).then(function (z) {
      if (z.length <= 140000 || !o.pop_heard) return z;
      var c = {}; for (var k in o) if (k !== 'pop_heard') c[k] = o[k]; return zip(c);
    });
  }
  function sync() { return parse(lget(SYNC) || 'null', null) || { rev: 0, mark: '', core: '', t: 0 }; }

  function push(force) {
    if (!link || !canZip || S.busy || (!S.ready && !force) || navigator.onLine === false) return Promise.resolve(false);
    var o = snapshot(), m = mark(o), sy = sync();
    if (!hasGame(o) || (m === sy.mark && !force)) return Promise.resolve(true);
    S.busy = true; S.at = Date.now();
    return pack(o).then(function (z) { return ask({ a: 'put', base: sy.rev, force: !!force, data: z }); }).then(function (r) {
      S.busy = false;
      if (r.ok) { lset(SYNC, JSON.stringify({ rev: r.rev, mark: m, core: mark(o, 1), t: r.t })); S.okAt = Date.now(); S.why = ''; S.ready = true; return true; }
      S.why = r.why;
      if (r.why === 'conflict') S.ready = false; // played somewhere else meanwhile: sorted out on the title screen
      return false;
    }, function () { S.busy = false; S.why = 'offline'; return false; });
  }
  var onTitle = function () { var G = window.__game; return !G || G.scene === 'title' || (G.scene === 'opening' && !hasGame(snapshot())); };

  function choose(r, there) {
    var here = snapshot(), when = r.t ? new Date(r.t).toLocaleString() : '';
    var d = box(H('Which game do you want?') + 'There are two saved games, and they are different.<br>' +
      '<button data-b="here"' + B + '>The one on this computer<br><small>' + where(here) + '</small></button>' +
      '<button data-b="there"' + B + '>The online one<br><small>' + where(there) + (when ? ', ' + when : '') + '</small></button>' +
      '<div style="font-size:15px;margin-top:10px">A copy of the other one is kept.</div>');
    on(d, 'here', function () { d.close(); push(true); });
    on(d, 'there', function () { replaceWith(there, { rev: r.rev, t: r.t }); });
  }
  // Compares this browser with the online save. first: nothing is saved here, so the player waits for the answer.
  var checking = false;
  function check() {
    if (!link || !canZip || checking) return;
    checking = true;
    var first = !hasGame(snapshot()), d = null;
    if (first) d = box(H('Getting your saved game...') + 'This can take a few seconds.');
    var done = function () { checking = false; if (d) { d.close(); d = null; } };
    ask({ a: 'get' }, 25000).then(function (r) {
      if (!r.ok) throw new Error(r.why);
      if (!r.data) { S.ready = true; done(); return push(); }
      return unzip(r.data).then(function (there) {
        var here = snapshot(), sy = sync(), changed = mark(here, 1) !== sy.core;
        if (first) { if (!replaceWith(there, { rev: r.rev, t: r.t })) throw new Error('storage'); return; }
        if (r.rev === sy.rev || mark(there, 1) === mark(here, 1)) { if (r.rev !== sy.rev) lset(SYNC, JSON.stringify({ rev: r.rev, mark: '', core: mark(here, 1), t: r.t })); S.ready = true; S.okAt = Date.now(); done(); return push(); }
        if (!onTitle()) { checking = false; S.why = 'conflict'; return; } // already playing: ask next time, overwrite nothing
        done();
        if (changed) choose(r, there); else replaceWith(there, { rev: r.rev, t: r.t });
      });
    }).catch(function (e) {
      done(); S.why = String(e && e.message || e);
      if (!first) return; // the save here is fine; tried again later
      var q = box(H('Your saved game did not arrive') + 'Check the internet and try again. If you start without it, the online save stays as it is.<br>' +
        '<button data-b="again"' + B + '>Try again</button><button data-b="go"' + B + '>Start without it</button>');
      on(q, 'again', function () { q.close(); check(); });
      on(q, 'go', function () { q.close(); });
    });
  }
  if (link) {
    check();
    setInterval(function () {
      if (document.hidden) return;
      if (S.ready) { if (Date.now() - S.at > 90000) push(); }
      else if (Date.now() - S.at > 60000 && onTitle() && hasGame(snapshot())) { S.at = Date.now(); check(); }
    }, 15000);
    document.addEventListener('visibilitychange', function () { if (document.hidden) push(); });
    window.addEventListener('online', function () { if (S.ready) push(); });
  }

  /* ---------------- save copy ---------------- */
  function copyDown() {
    var o = snapshot(); delete o.pop_playreport;
    var a = document.createElement('a'), d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; };
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'points-or-perish', version: window.POP_VERSION, saved: d.toISOString(), keys: o })], { type: 'application/json' }));
    a.download = 'points-or-perish-save-' + d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  }
  function copyLoad(say) {
    var i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = function () {
      var f = i.files[0]; if (!f) return;
      f.text().then(function (t) {
        var j = parse(t, null); if (!j || j.app !== 'points-or-perish' || !good(j.keys)) { say('That file is not a save from this game.'); return; }
        var q = box(H('Use this save?') + 'In the file: <b>' + where(j.keys) + '</b><br>On this computer: <b>' + where(snapshot()) + '</b><br>' +
          '<button data-b="y"' + B + '>Use the file</button><button data-b="n"' + B + '>Cancel</button>');
        on(q, 'n', function () { q.close(); });
        on(q, 'y', function () { var mine = lget('pop_playreport'); if (mine) j.keys.pop_playreport = mine; replaceWith(j.keys, null); });
      });
    };
    i.click();
  }
  function panel() {
    var sy = sync(), line = !link ? 'It is saved in this browser. Clearing the browser\'s data would delete it, so keep a copy now and then.'
      : sy.t ? 'Saved online: ' + new Date(sy.t).toLocaleString() + (S.why ? '. The newest changes are still waiting to go.' : '.') : 'Not saved online yet. It happens by itself as you play.';
    var d = box(H('Your saved game') + '<b>' + where(snapshot()) + '</b><br>' + line + '<br>' +
      '<button data-b="down"' + B + '>Download a copy</button><button data-b="load"' + B + '>Load a copy</button><button data-b="x"' + B + '>Close</button><div data-m style="margin-top:8px"></div>');
    on(d, 'down', copyDown); on(d, 'x', d.close);
    on(d, 'load', function () { copyLoad(function (t) { d.querySelector('[data-m]').textContent = t; }); });
  }

  /* ---------------- corner buttons ---------------- */
  var touch = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches);
  function corner(top, label, name, f) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.title = name; b.setAttribute('aria-label', name);
    b.style.cssText = 'position:fixed;right:6px;top:' + top + 'px;z-index:99990;width:38px;height:38px;padding:0;border:2px solid #fff;border-radius:10px;' +
      'background:#222;color:#fff;font:20px/1 system-ui,sans-serif;cursor:pointer;opacity:.7;display:none';
    b.onclick = function () { b.blur(); f(); };
    whenBody(function () { document.body.appendChild(b); });
    return b;
  }
  var full = corner(6, '⛶', 'Full screen', function () { root.requestFullscreen().catch(function () {}); });
  var saveB = corner(50, '💾', 'Your saved game', panel);
  setInterval(function () {
    var G = window.__game, title = !!G && G.scene === 'title';
    full.style.display = root.requestFullscreen && !touch && !document.fullscreenElement ? 'block' : 'none';
    saveB.style.display = title ? 'block' : 'none';
  }, 400);
  window.POP_WEB = { push: push, state: S, snapshot: snapshot };
})();
