// Points or Perish for Windows: online updates of the game files.
//
// The installer holds the Electron shell (main.js, preload.js, natural voices) plus a
// copy of the game (app/). New game versions are published as plain files in the
// GitHub repo (see UPDATES.md): updates/latest.json names the version, the commit
// and every file of the PC game folder with its SHA-256.
//
// A few seconds after launch this checks latest.json. If it is newer, the files are
// downloaded and checked into <userData>/game/<version>/, and current.json is pointed
// at them. The next launch plays the new version. If the downloaded copy is missing
// or fails to load, the game falls back to the copy the installer put down.
// Offline, or on any error, it does nothing and tries again next launch.
const { app, net, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const REPO = 'donadavs/points-or-perish';
const BASE = process.env.POP_UPDATE_BASE || ('https://raw.githubusercontent.com/' + REPO); // env only for tests
const LATEST = BASE + '/main/updates/latest.json';
const raw = (ref, p) => BASE + '/' + ref + '/' + p.split('/').map(encodeURIComponent).join('/');

const root = () => path.join(app.getPath('userData'), 'game');
const CUR = () => path.join(root(), 'current.json');

function log(msg) {
  try {
    const f = path.join(app.getPath('userData'), 'update.log');
    let old = '';
    try { old = fs.readFileSync(f, 'utf8'); if (old.length > 20000) old = old.slice(-10000); } catch (e) {}
    fs.writeFileSync(f, old + new Date().toISOString() + ' ' + msg + '\n');
  } catch (e) {}
}

function parts(v) { return String(v || '').replace(/^v/, '').split('.').map(n => parseInt(n, 10) || 0); }
function newer(a, b) {
  const x = parts(a), y = parts(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; }
  return false;
}

// The downloaded game to play, if there is a good one newer than the installed copy.
function current() {
  try {
    const c = JSON.parse(fs.readFileSync(CUR(), 'utf8'));
    if (!c || c.bad || !newer(c.version, app.getVersion())) return null;
    const dir = path.join(root(), String(c.version));
    const index = path.join(dir, 'index.html');
    if (!fs.existsSync(index)) return null;
    return { version: c.version, index };
  } catch (e) { return null; }
}
function gameVersion() { const c = current(); return c ? c.version : app.getVersion(); }
function gameIndex(bundledIndex) { const c = current(); return c ? c.index : bundledIndex; }
function markBad(why) {
  try {
    const c = JSON.parse(fs.readFileSync(CUR(), 'utf8'));
    c.bad = String(why || 'failed'); fs.writeFileSync(CUR(), JSON.stringify(c));
    log('downloaded version ' + c.version + ' marked bad: ' + c.bad);
  } catch (e) {}
}

const doFetch = (url) => (net && net.fetch ? net.fetch(url, { cache: 'no-store' }) : fetch(url));
async function getBuf(url) {
  const r = await doFetch(url);
  if (!r.ok) throw new Error('HTTP ' + r.status + ' for ' + url);
  return Buffer.from(await r.arrayBuffer());
}
const safeRel = rel => typeof rel === 'string' && rel.length < 200 && /^[\w\-. /]+$/.test(rel) && !rel.split('/').some(s => s === '..' || s === '' || s === '.');

// Saves never live in the game folder (main.js keeps them in Documents\Points or Perish),
// so swapping game files can't touch them. Belt and braces: copy save.json first.
let saveFile = null;
function setSaveFile(f) { saveFile = f; }
function backupSave(version) {
  try {
    if (!saveFile || !fs.existsSync(saveFile)) return;
    const b = path.join(path.dirname(saveFile), 'backups', 'before-' + version + '.json');
    fs.mkdirSync(path.dirname(b), { recursive: true });
    fs.copyFileSync(saveFile, b);
    log('save backed up to ' + b);
  } catch (e) { log('save backup failed: ' + (e && e.message || e)); }
}

let busy = false;
async function check(win) {
  if (busy) return; busy = true;
  try {
    const info = JSON.parse((await getBuf(LATEST + '?t=' + Date.now())).toString('utf8'));
    const have = gameVersion();
    if (!info || !info.version || !info.pc || !info.ref) return;
    if (!newer(info.version, have)) { log('up to date (' + have + ', latest ' + info.version + ')'); return; }
    if (info.pc.minShell && newer(info.pc.minShell, app.getVersion())) {
      log('version ' + info.version + ' needs the new PC installer (shell ' + info.pc.minShell + ')');
      tellInstallerNeeded(win, info);
      return;
    }
    if (!/^[0-9a-f]{7,40}$/i.test(info.ref)) throw new Error('bad ref');
    const files = info.pc.files || {}, base = String(info.pc.base || 'updates/pc-app');
    const names = Object.keys(files);
    if (!names.length || !names.includes('index.html')) throw new Error('no file list');
    for (const n of names) if (!safeRel(n)) throw new Error('bad file name ' + n);

    fs.mkdirSync(root(), { recursive: true });
    const dir = path.join(root(), info.version), tmp = dir + '.part';
    fs.rmSync(tmp, { recursive: true, force: true });
    log('downloading ' + info.version + ' (' + names.length + ' files)');
    // a few downloads at a time
    let i = 0;
    async function worker() {
      while (i < names.length) {
        const n = names[i++], want = files[n];
        const buf = await getBuf(raw(info.ref, base + '/' + n));
        const sha = crypto.createHash('sha256').update(buf).digest('hex');
        if (sha !== String(want.sha256 || want).toLowerCase()) throw new Error('checksum mismatch for ' + n);
        const out = path.join(tmp, ...n.split('/'));
        fs.mkdirSync(path.dirname(out), { recursive: true });
        fs.writeFileSync(out, buf);
      }
    }
    await Promise.all([worker(), worker(), worker(), worker()]);
    fs.rmSync(dir, { recursive: true, force: true });
    // keep a copy of the save as it was before this version, next to the daily backups
    backupSave(info.version);
    fs.renameSync(tmp, dir);
    fs.writeFileSync(CUR() + '.tmp', JSON.stringify({ version: info.version, ref: info.ref, at: new Date().toISOString() }));
    fs.renameSync(CUR() + '.tmp', CUR());
    log('ready: ' + info.version + ' plays from the next launch');
    // keep only the new copy
    for (const n of fs.readdirSync(root())) {
      if (n !== info.version && n !== 'current.json') fs.rmSync(path.join(root(), n), { recursive: true, force: true });
    }
    if (win && !win.isDestroyed()) win.setTitle('Points or Perish (version ' + info.version.replace(/\.0$/, '') + ' is ready: it starts next time you open the game)');
  } catch (e) {
    log('update check failed: ' + (e && e.message || e));
    try { for (const n of fs.readdirSync(root())) if (n.endsWith('.part')) fs.rmSync(path.join(root(), n), { recursive: true, force: true }); } catch (e2) {}
  } finally { busy = false; }
}

// Rare: the new version needs a new shell (main.js, preload.js or voices), so only the
// full installer can bring it. Say so once per version.
function tellInstallerNeeded(win, info) {
  const f = path.join(app.getPath('userData'), 'installer-needed.txt');
  try { if (fs.readFileSync(f, 'utf8') === info.version) return; } catch (e) {}
  try { fs.writeFileSync(f, info.version); } catch (e) {}
  if (!win || win.isDestroyed()) return;
  dialog.showMessageBox(win, {
    type: 'info', buttons: ['OK'], title: 'Points or Perish',
    message: 'Version ' + info.version.replace(/\.0$/, '') + ' of Points or Perish is out.',
    detail: 'This one needs the new PC installer, so it can\'t update by itself. Ask a grown-up to install the new PointsOrPerish-PC-Setup.exe. Saved games are kept.'
  }).catch(() => {});
}

module.exports = { setSaveFile, check, gameIndex, gameVersion, markBad, newer, current };
