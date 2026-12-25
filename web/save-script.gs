// Points or Perish: keeps the game's save in your own Google account.
// It only uses this script's own small storage. It cannot see your files, mail or anything else.
// KEY is a secret. Whoever has it can read and change the save, so never put a filled-in copy on GitHub.
var KEY = 'PASTE-KEY-HERE';

var PART = 8000;        // one stored value may hold 9 KB
var ROOM = 440000;      // all values together may hold 500 KB
var KEEP = 3;           // earlier saves to keep next to the newest one

function doGet() {
  return ContentService.createTextOutput('The save store is running.');
}

function doPost(e) {
  var out;
  var lock = LockService.getScriptLock();
  try {
    var q = JSON.parse(e.postData.contents);
    if (KEY.length < 20 || q.k !== KEY) return reply({ ok: false, why: 'key' });
    lock.waitLock(20000);
    if (q.a === 'get') out = get(q.g);
    else if (q.a === 'put') out = put(q);
    else if (q.a === 'list') out = { ok: true, head: head() };
    else out = { ok: false, why: 'action' };
  } catch (err) {
    out = { ok: false, why: String(err) };
  } finally {
    lock.releaseLock();
  }
  return reply(out);
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function store() { return PropertiesService.getScriptProperties(); }
// {rev, cur: {g, n, len, t, day}, old: [same, newest first]}
function head() { return JSON.parse(store().getProperty('head') || '{"rev":0,"cur":null,"old":[]}'); }

function get(g) {
  var h = head(), x = h.cur;
  if (g) x = h.old.filter(function (o) { return o.g === g; })[0] || null;
  if (!x) return { ok: true, rev: h.rev, data: null };
  var all = store().getProperties(), s = '';
  for (var i = 0; i < x.n; i++) s += all[x.g + '_' + i];
  if (s.length !== x.len) return { ok: false, why: 'damaged' };
  return { ok: true, rev: h.rev, t: x.t, data: s };
}

function put(q) {
  var data = String(q.data || '');
  if (!data || data.length > ROOM / 2) return { ok: false, why: 'size' };
  var h = head();
  // Somebody else saved in between: nothing is overwritten, the game asks the player.
  if (q.base !== h.rev && !q.force) return { ok: false, why: 'conflict', rev: h.rev };

  var now = Date.now(), day = Math.floor(now / 86400000), p = store(), drop = [];
  var old = h.old.slice();
  if (h.cur) {
    if (q.force || h.cur.day !== day) old.unshift(h.cur); else drop.push(h.cur);
  }
  while (old.length > KEEP) drop.push(old.pop());
  // Make room before writing. The newest save itself stays until the new one is complete.
  var used = function () {
    return data.length + (h.cur ? h.cur.len : 0) + old.reduce(function (a, o) { return a + (h.cur && o.g === h.cur.g ? 0 : o.len); }, 0);
  };
  var early = [];
  while (used() > ROOM && old.length && !(h.cur && old[old.length - 1].g === h.cur.g)) early.push(old.pop());
  if (early.length) {
    p.setProperty('head', JSON.stringify({ rev: h.rev, cur: h.cur, old: old.filter(function (o) { return !h.cur || o.g !== h.cur.g; }) }));
    remove(p, early);
  }

  var g = 's' + now.toString(36) + Math.floor(Math.random() * 1e6).toString(36), parts = {}, n = 0;
  for (var i = 0; i < data.length; i += PART) parts[g + '_' + n++] = data.substr(i, PART);
  p.setProperties(parts);
  p.setProperty('head', JSON.stringify({ rev: h.rev + 1, cur: { g: g, n: n, len: data.length, t: now, day: day }, old: old }));
  remove(p, drop);
  return { ok: true, rev: h.rev + 1, t: now };
}

function remove(p, list) {
  list.forEach(function (x) { for (var i = 0; i < x.n; i++) p.deleteProperty(x.g + '_' + i); });
}
