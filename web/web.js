// Only in the browser version (web/build_web.py adds it). Fills the tab with the game, offers full screen,
// and asks the browser not to clear the save by itself.
(function () {
  document.documentElement.classList.add('pc');
  var asked = false;
  function keep() {
    if (asked) return; asked = true;
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {}
  }
  window.addEventListener('pointerdown', keep, { passive: true });
  window.addEventListener('keydown', keep);

  // Full screen button, only on computers and only while the game is not full screen already.
  var root = document.documentElement;
  if (!root.requestFullscreen || (window.matchMedia && matchMedia('(pointer:coarse)').matches)) return;
  var b = document.createElement('button');
  b.type = 'button'; b.textContent = '⛶'; b.title = 'Full screen'; b.setAttribute('aria-label', 'Full screen');
  b.style.cssText = 'position:fixed;right:6px;top:6px;z-index:99990;width:38px;height:38px;padding:0;border:2px solid #fff;border-radius:10px;' +
    'background:#222;color:#fff;font:22px/1 system-ui,sans-serif;cursor:pointer;opacity:.6';
  b.onclick = function () { root.requestFullscreen().catch(function () {}); b.blur(); };
  function show() { b.style.display = document.fullscreenElement ? 'none' : 'block'; }
  document.addEventListener('fullscreenchange', show);
  function add() { document.body.appendChild(b); show(); }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
