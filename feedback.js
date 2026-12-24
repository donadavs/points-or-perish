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

  function post(item) {
    var body = new URLSearchParams();
    body.append(FORM.note, item.text);
    if (FORM.info) body.append(FORM.info, item.info);
    // no-cors: Google doesn't let pages read the reply, but the response is still recorded.
    // A network failure (offline) rejects, so the note stays queued.
    return fetch('https://docs.google.com/forms/d/e/' + FORM.id + '/formResponse', {
      method: 'POST', mode: 'no-cors', body: body
    });
  }

  function flush() {
    if (sending || !ready() || !window.fetch) return Promise.resolve();
    if (navigator.onLine === false) return Promise.resolve();
    var q = load();
    if (!q.length) return Promise.resolve();
    sending = true;
    var item = q[0];
    return post(item).then(function () {
      var now = load().filter(function (x) { return x.id !== item.id; });
      save(now);
      sending = false;
      if (now.length) return flush();
    }, function () { sending = false; });
  }

  function add(text) {
    var d = new Date();
    var q = load();
    q.push({ id: d.getTime() + '-' + Math.random().toString(36).slice(2, 7), text: text, info: info(d) });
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
      (waiting ? '<div class="wait">' + waiting + ' earlier note' + (waiting > 1 ? 's are' : ' is') + ' waiting to send. They go as soon as the internet is back.</div>' : '') +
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

  window.POP_FEEDBACK = { open: open, flush: flush, queued: function () { return load().length; }, _form: FORM, nudge: nudge, launch: LAUNCH };
  window.addEventListener('online', function () { flush(); });
  if (document.readyState === 'complete') setTimeout(flush, 4000);
  else window.addEventListener('load', function () { setTimeout(flush, 4000); });
  setInterval(flush, 5 * 60 * 1000);
})();
