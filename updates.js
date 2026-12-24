// Online update check for the phone app (Points or Perish).
// On launch it reads updates/latest.json from the GitHub repo. If that names a newer
// version than version.js, a small banner offers to download the new APK.
// The PC app updates itself in its Electron shell (pc/build/updater.js), and the web
// version is always current, so this only runs inside the Android app.
// Offline, or if anything fails, it does nothing.
(function () {
  var REPO = 'donadavs/points-or-perish';
  var LATEST = 'https://raw.githubusercontent.com/' + REPO + '/main/updates/latest.json';

  function isAndroidApp() {
    try {
      if (/Electron/i.test(navigator.userAgent)) return false;
      var C = window.Capacitor;
      return !!(C && C.getPlatform && C.getPlatform() === 'android');
    } catch (e) { return false; }
  }
  function parts(v) { return String(v || '').replace(/^v/, '').split('.').map(function (n) { return parseInt(n, 10) || 0; }); }
  function newer(a, b) { // is a newer than b?
    var x = parts(a), y = parts(b);
    for (var i = 0; i < Math.max(x.length, y.length); i++) {
      var d = (x[i] || 0) - (y[i] || 0);
      if (d) return d > 0;
    }
    return false;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function short(v) { return String(v).replace(/^v/, '').replace(/\.0$/, ''); }

  function show(info) {
    if (document.getElementById('pop-update')) return;
    var url = 'https://github.com/' + REPO + '/raw/' + (info.ref || 'main') + '/' + (info.apk && info.apk.path || 'updates/PointsOrPerish.apk');
    var st = document.createElement('style');
    st.textContent =
      '#pop-update{position:fixed;left:34%;top:10px;transform:translateX(-50%);z-index:99999;width:max-content;max-width:60vw;' +
      'background:#fff8d6;color:#222;border:3px solid #222;border-radius:14px;box-shadow:0 4px 0 #222;' +
      'font:600 15px/1.3 system-ui,sans-serif;padding:10px 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center}' +
      '#pop-update b{font-size:16px}#pop-update small{display:block;font-weight:400;opacity:.8}' +
      '#pop-update button{font:700 15px system-ui,sans-serif;border:2px solid #222;border-radius:10px;padding:7px 12px;cursor:pointer}' +
      '#pop-update .go{background:#3cb371;color:#fff}#pop-update .no{background:#eee;color:#222}';
    document.head.appendChild(st);
    var d = document.createElement('div');
    d.id = 'pop-update';
    var notes = info.notes ? '<small>' + esc(String(info.notes).slice(0, 140)) + '</small>' : '';
    d.innerHTML = '<div><b>New version ' + esc(short(info.version)) + ' is out!</b>' + notes + '</div>' +
      '<button class="go">Download it</button><button class="no">Not now</button>';
    d.querySelector('.go').onclick = function () {
      d.innerHTML = '<div><b>Downloading...</b><small>When it finishes, tap the download and choose Install. Your progress is kept.</small></div><button class="no">OK</button>';
      d.querySelector('.no').onclick = function () { d.remove(); };
      // Capacitor hands web links outside the app to the phone's browser, which downloads the APK.
      location.href = url;
    };
    d.querySelector('.no').onclick = function () { d.remove(); };
    document.body.appendChild(d);
  }

  function check() {
    if (!isAndroidApp() || !window.fetch) return;
    fetch(LATEST + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (info) {
        if (info && info.version && info.apk && newer(info.version, window.POP_VERSION || '0')) show(info);
      })
      .catch(function () {});
  }
  window.POP_UPDATES = { check: check, newer: newer, show: show };
  if (document.readyState === 'complete') setTimeout(check, 3000);
  else window.addEventListener('load', function () { setTimeout(check, 3000); });
})();
