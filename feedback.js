// In-game Feedback box (Points or Perish).
// Notes go to Dave's Google Form in the background: a plain POST to the form's
// formResponse address, the same thing the form's own Submit button does.
// Every note is saved on the device first, then sent. If the device is offline (or the
// send fails) it stays queued and is retried when the game opens, when the device comes
// back online, and every few minutes while the game is running.
(function () {
  // ---- The form. Filled in from the form's "Get pre-filled link". ----
  var FORM = {
    id: '1FAIpQLScOc-PnIURdklhNp_lemcB8iV8ABKHe5ki3eirXPOYFUJXy4g',            // the long id between /d/e/ and /viewform
    note: 'entry.379456608',          // entry.NNNN of the "Feedback" paragraph question
    info: 'entry.1919653929'           // entry.NNNN of the "Game info" short answer question
  };

  var KEY = 'pop_feedback_queue';
  var sending = false;

  function ready() { return !!(FORM.id && FORM.note); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { return []; } }
  function save(q) { try { localStorage.setItem(KEY, JSON.stringify(q.slice(-50))); } catch (e) {} }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function stamp(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function platform() {
    var ua = navigator.userAgent || '';
    if (/Electron/i.test(ua)) return 'PC';
    try { if (window.Capacitor && Capacitor.getPlatform && Capacitor.getPlatform() === 'android') return 'Phone'; } catch (e) {}
    return /Android|iPhone|iPad/i.test(ua) ? 'Phone browser' : 'Web';
  }
  function info(d) {
    return 'v' + String(window.POP_VERSION || '?').replace(/\.0$/, '') + ' · ' + platform() + ' · written ' + stamp(d);
  }

  var SENT = 'pop_feedback_sent', LAST = 'pop_feedback_last';
  function getJ(k, d) { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } }
  function setJ(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function url() { return 'https://docs.google.com/forms/d/e/' + FORM.id + '/formResponse'; }
  function bodyOf(item) {
    var b = new URLSearchParams();
    b.append(FORM.note, item.text);
    if (FORM.info) b.append(FORM.info, item.info);
    return b;
  }
  // The phone app can make the request natively and read Google's answer, so a note only
  // leaves the queue once Google really accepted it.
  function nativeHttp() {
    try {
      var C = window.Capacitor;
      if (!C || !C.getPlatform || C.getPlatform() !== 'android') return null;
      var H = C.Plugins && C.Plugins.CapacitorHttp;
      if (H && H.request) return function (o) { return H.request(o); };
      if (C.nativePromise) return function (o) { return C.nativePromise('CapacitorHttp', 'request', o); };
    } catch (e) {}
    return null;
  }
  // Resolves to {ok:true} when delivered, {ok:false, why} when Google refused (note stays queued).
  // Rejects on a network failure (note stays queued).
  // last: the page may be closing (playreport.js), so ask the browser to finish the request anyway.
  function post(item, last) {
    var http = nativeHttp();
    if (http) {
      return http({ url: url(), method: 'POST', data: bodyOf(item).toString(), dataType: 'text',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, connectTimeout: 20000, readTimeout: 20000 })
        .then(function (r) {
          var st = r && r.status, u = String(r && r.url || '');
          if (/accounts\.google\.com|ServiceLogin|signin/i.test(u)) return { ok: false, why: 'the form wants a Google sign-in' };
          if (st >= 200 && st < 300 && /accepting responses/i.test(String(r.data || ''))) return { ok: false, why: 'the form is not taking answers' };
          if (st >= 200 && st < 300) return { ok: true };
          return { ok: false, why: 'the form said no (code ' + st + ')' };
        }, function (e) {
          // An app build without the native plugin: fall back to the plain send below.
          if (e && /UNIMPLEMENTED|not implemented/i.test(String(e.code || '') + ' ' + String(e.message || ''))) return blind(item, last);
          throw e;
        });
    }
    return blind(item, last);
  }
  function blind(item, last) {
    // PC and web: Google doesn't let pages read the reply (no-cors), so a send that reaches
    // Google counts as delivered. A copy is still kept in the sent list.
    return fetch(url(), { method: 'POST', mode: 'no-cors', keepalive: !!last, body: bodyOf(item) }).then(function () { return { ok: true, blind: true }; });
  }

  function flush() {
    if (sending || !ready() || !window.fetch) return Promise.resolve();
    if (navigator.onLine === false) return Promise.resolve();
    var q = load();
    if (!q.length) return Promise.resolve();
    sending = true;
    var item = q[0];
    return post(item).then(function (res) {
      sending = false;
      setJ(LAST, { t: Date.now(), ok: res.ok, why: res.why || '' });
      if (!res.ok) return;
      save(load().filter(function (x) { return x.id !== item.id; }));
      var sent = getJ(SENT, []); item.sentAt = Date.now(); if (res.blind) item.blind = 1;
      sent.push(item); setJ(SENT, sent.slice(-100));
      if (load().length) return flush();
    }, function () { sending = false; setJ(LAST, { t: Date.now(), ok: false, why: 'no connection' }); });
  }
  // Put every note in the sent list back in the queue, e.g. after the form was fixed.
  function resendAll() {
    var q = load(), ids = {};
    q.forEach(function (x) { ids[x.id] = 1; });
    getJ(SENT, []).forEach(function (x) { if (!ids[x.id]) { delete x.sentAt; delete x.blind; q.push(x); } });
    save(q); setJ(SENT, []);
    return flush();
  }

  function add(text) {
    var d = new Date();
    var q = load();
    q.push({ id: d.getTime() + '-' + Math.random().toString(36).slice(2, 7), text: text, info: info(d) + (window.PLAYREP ? ' · ' + PLAYREP.device : '') });
    save(q);
    return flush();
  }

  // ---- The Feedback screen ----
  function css() {
    if (document.getElementById('pop-fb-css')) return;
    var st = document.createElement('style');
    st.id = 'pop-fb-css';
    st.textContent =
      '#pop-fb{position:fixed;inset:0;z-index:99998;background:rgba(20,10,40,.6);display:flex;align-items:center;justify-content:center;padding:10px;box-sizing:border-box}' +
      '#pop-fb .box{background:#fff8d6;color:#222;border:4px solid #222;border-radius:18px;box-shadow:0 6px 0 #222;width:560px;max-width:100%;max-height:100%;overflow:auto;padding:14px 16px;box-sizing:border-box;font:600 17px/1.35 system-ui,sans-serif}' +
      '#pop-fb h2{margin:0 0 4px;font-size:26px}#pop-fb p{margin:0 0 10px;font-weight:400}' +
      '#pop-fb textarea{width:100%;height:150px;box-sizing:border-box;border:3px solid #222;border-radius:12px;padding:10px;font:500 18px/1.35 system-ui,sans-serif;resize:vertical;background:#fff;color:#111}' +
      '#pop-fb .row{display:flex;gap:10px;justify-content:flex-end;margin-top:10px;flex-wrap:wrap}' +
      '#pop-fb button{font:700 18px system-ui,sans-serif;border:3px solid #222;border-radius:12px;padding:9px 16px;cursor:pointer;box-shadow:0 3px 0 #222}' +
      '#pop-fb .go{background:#3cb371;color:#fff}#pop-fb .no{background:#eee;color:#222}' +
      '#pop-fb-nudge{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:99997;max-width:92vw;background:#fff8d6;color:#222;border:3px solid #222;border-radius:14px;box-shadow:0 4px 0 #222;font:600 15px/1.3 system-ui,sans-serif;padding:10px 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center}' +
      '#pop-fb-nudge b{font-size:16px}#pop-fb-nudge small{display:block;font-weight:400;opacity:.8}' +
      '#pop-fb-nudge button{font:700 15px system-ui,sans-serif;border:2px solid #222;border-radius:10px;padding:7px 12px;cursor:pointer}' +
      '#pop-fb-nudge .go{background:#3cb371;color:#fff}#pop-fb-nudge .no{background:#eee;color:#222}' +
      '#pop-fb .wait{font-size:14px;font-weight:400;opacity:.75;margin-top:8px}' +
      '@media (max-height:430px){#pop-fb textarea{height:80px}#pop-fb h2{font-size:20px}#pop-fb .box{padding:8px 12px}}';
    document.head.appendChild(st);
  }

  function lastWhy() { var l = getJ(LAST, null); return l && !l.ok ? l.why : ''; }
  function close() { var d = document.getElementById('pop-fb'); if (d) d.remove(); }

  function open() {
    if (document.getElementById('pop-fb')) return;
    css();
    var d = document.createElement('div');
    d.id = 'pop-fb';
    var waiting = load().length;
    d.innerHTML = '<div class="box">' +
      '<h2>💌 Send feedback</h2>' +
      '<p>Found a bug? Got an idea for an event, a character or a place? Write it here and it goes straight to Dad.</p>' +
      '<textarea maxlength="2000" placeholder="Type your idea or problem here..."></textarea>' +
      '<div class="row"><button class="no">Cancel</button><button class="go">Send it!</button></div>' +
      (waiting ? '<div class="wait">' + waiting + ' earlier note' + (waiting > 1 ? 's are' : ' is') + ' waiting to send. ' + (lastWhy() ? 'Last try: ' + lastWhy() + '. It will keep trying.' : 'They go as soon as the internet is back.') + '</div>' : '') +
      '</div>';
    // Keep typing out of the game's own keyboard controls (Space, arrows, Enter).
    ['keydown', 'keyup', 'keypress'].forEach(function (t) { d.addEventListener(t, function (e) { e.stopPropagation(); if (t === 'keydown' && e.key === 'Escape') close(); }); });
    var ta = d.querySelector('textarea');
    d.querySelector('.no').onclick = close;
    d.querySelector('.go').onclick = function () {
      var text = ta.value.trim();
      if (!text) { ta.focus(); return; }
      var box = d.querySelector('.box');
      var online = navigator.onLine !== false;
      add(text);
      box.innerHTML = '<h2>Thank you! 🎉</h2>' +
        '<p>' + (online ? 'Your note is on its way to Dad.' : 'No internet right now, so your note is saved. It will send by itself next time you are online.') + '</p>' +
        '<div class="row"><button class="go">OK</button></div>';
      box.querySelector('.go').onclick = close;
    };
    document.body.appendChild(d);
    setTimeout(function () { ta.focus(); }, 50);
  }

  // ---- Friendly reminder: on the 2nd launch, then every 5th after (7th, 12th, ...) ----
  function launches() {
    var n = 0;
    try { n = (parseInt(localStorage.getItem('pop_launches'), 10) || 0) + 1; localStorage.setItem('pop_launches', n); } catch (e) {}
    return n;
  }
  function nudgeDue(n) { return n >= 2 && (n - 2) % 5 === 0; }
  function nudge() {
    if (window.__game && window.__game.scene === 'recap') { setTimeout(nudge, 3000); return; } // recap.js: don't cover the look back
    if (document.getElementById('pop-fb') || document.getElementById('pop-fb-nudge')) return;
    css();
    var d = document.createElement('div');
    d.id = 'pop-fb-nudge';
    d.innerHTML = '<div><b>💌 Want a new character, event or feature?</b><small>Send Dad a message! Or just say hi :)</small></div>' +
      '<button class="go">Write to Dad</button><button class="no">Maybe later</button>';
    d.querySelector('.go').onclick = function () { d.remove(); open(); };
    d.querySelector('.no').onclick = function () { d.remove(); };
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.remove(); }, 25000);
  }
  var LAUNCH = launches();
  if (nudgeDue(LAUNCH)) {
    if (document.readyState === 'complete') setTimeout(nudge, 6000);
    else window.addEventListener('load', function () { setTimeout(nudge, 6000); });
  }

  window.POP_FEEDBACK = { post: post, info: info, open: open, flush: flush, queued: function () { return load().length; }, _form: FORM, resendAll: resendAll, sent: function () { return getJ(SENT, []); }, last: function () { return getJ(LAST, null); }, nudge: nudge, launch: LAUNCH };
  window.addEventListener('online', function () { flush(); });
  if (document.readyState === 'complete') setTimeout(flush, 4000);
  else window.addEventListener('load', function () { setTimeout(flush, 4000); });
  setInterval(flush, 5 * 60 * 1000);
})();
