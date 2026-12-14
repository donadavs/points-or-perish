// Points or Perish for Windows: Electron shell.
// Saves live in a real file: Documents\Points or Perish\save.json (+ backups),
// so clearing any web browser's data can never touch them.
const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const updater = require('./updater');

app.setName('Points or Perish');
if (!app.requestSingleInstanceLock()) { app.quit(); }

function saveDir() {
  let docs;
  try { docs = app.getPath('documents'); } catch (e) { docs = app.getPath('userData'); }
  const d = path.join(docs, 'Points or Perish');
  fs.mkdirSync(path.join(d, 'backups'), { recursive: true });
  return d;
}
let DIR;
const FILE = () => path.join(DIR, 'save.json');

function readJson(f) {
  try { const o = JSON.parse(fs.readFileSync(f, 'utf8')); return o && typeof o.keys === 'object' ? o : null; } catch (e) { return null; }
}
function loadSave() {
  // newest good copy wins: save.json, then the previous copy, then the dated backups
  const tries = [FILE(), FILE() + '.prev'];
  try {
    fs.readdirSync(path.join(DIR, 'backups')).filter(n => n.endsWith('.json')).sort().reverse()
      .forEach(n => tries.push(path.join(DIR, 'backups', n)));
  } catch (e) {}
  for (const f of tries) { const o = readJson(f); if (o) return o; }
  return null;
}
let lastJson = '';
function writeSave(keys) {
  const body = JSON.stringify({ game: 'Points or Perish', savedAt: new Date().toISOString(), keys }, null, 1);
  if (body.slice(body.indexOf('"keys"')) === lastJson) return;
  const f = FILE(), tmp = f + '.tmp';
  try {
    fs.writeFileSync(tmp, body);
    if (fs.existsSync(f)) { try { fs.copyFileSync(f, f + '.prev'); } catch (e) {} }
    fs.renameSync(tmp, f);
    lastJson = body.slice(body.indexOf('"keys"'));
    // one dated backup per day, keep the newest 14
    const day = new Date().toISOString().slice(0, 10), bdir = path.join(DIR, 'backups');
    fs.copyFileSync(f, path.join(bdir, 'save-' + day + '.json'));
    const old = fs.readdirSync(bdir).filter(n => /^save-.*\.json$/.test(n)).sort().reverse().slice(14);
    old.forEach(n => { try { fs.unlinkSync(path.join(bdir, n)); } catch (e) {} });
  } catch (e) { console.error('save failed', e); }
}

ipcMain.on('pop-load', ev => { const o = loadSave(); ev.returnValue = o ? o.keys : null; });
ipcMain.on('pop-quit', () => { if (win && !win.isDestroyed()) win.close(); });
ipcMain.on('pop-save', (ev, keys) => { if (keys && typeof keys === 'object') writeSave(keys); ev.returnValue = true; });
ipcMain.on('pop-open-folder', () => { shell.openPath(DIR); });

// ---- natural offline voices: Piper "libritts_r" model run by sherpa-onnx (no internet) ----
// Each game character gets one of the speakers listed in voices.json.
// If anything here fails, the page falls back to the Windows voices.
const VOICES = require('./voices.json');
let TTS = null, TTSERR = null;
const ttsDir = () => app.isPackaged ? path.join(process.resourcesPath, 'tts') : path.join(__dirname, '..', 'tts');
const ttsReady = new Promise(res => app.whenReady().then(async () => {
  try {
    const sherpa = require(path.join(ttsDir(), 'sherpa-onnx-node'));
    const M = path.join(ttsDir(), 'model');
    TTS = await sherpa.OfflineTts.createAsync({
      model: { vits: { model: path.join(M, 'en_US-libritts_r-medium.onnx'), tokens: path.join(M, 'tokens.txt'), dataDir: path.join(M, 'espeak-ng-data') },
        numThreads: 2, provider: 'cpu', debug: false },
      maxNumSentences: 1
    });
  } catch (e) { TTSERR = String(e && e.stack || e); console.error('natural voices unavailable:', TTSERR); }
  res();
}));
ipcMain.handle('tts-status', async () => { await ttsReady; return { ok: !!TTS, voices: TTS ? VOICES : [], err: TTSERR }; });
let ttsQueue = Promise.resolve();
ipcMain.handle('tts-gen', (ev, o) => {
  // one sentence at a time through the engine
  const job = ttsQueue.then(async () => {
    if (!TTS) throw new Error('no engine');
    const text = String(o && o.text || '').slice(0, 400), sid = Math.max(0, Math.min(TTS.numSpeakers - 1, o.sid | 0));
    const speed = Math.max(0.6, Math.min(1.6, Number(o.speed) || 1));
    const a = await TTS.generateAsync({ text, sid, speed, enableExternalBuffer: false });
    return { samples: a.samples, sampleRate: a.sampleRate };
  });
  ttsQueue = job.catch(() => {});
  return job;
});

let win;
function create() {
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 800, minHeight: 500,
    backgroundColor: '#000000', title: 'Points or Perish', autoHideMenuBar: true, show: false,
    icon: path.join(__dirname, 'app', 'icon-512.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: false, spellcheck: false, autoplayPolicy: 'no-user-gesture-required' }
  });
  Menu.setApplicationMenu(null);
  // v1.25: starts fullscreen with no window frame (Dave). Esc no longer leaves fullscreen: the game shows "Want to quit?".
  win.once('ready-to-show', () => { win.setFullScreen(true); win.show(); });
  win.webContents.on('before-input-event', (e, inp) => {
    if (inp.type !== 'keyDown') return;
    if (inp.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  // never navigate away or open popups inside the game window
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) e.preventDefault(); });
  // play the newest downloaded game version if there is one (updater.js), else the installed copy
  const bundled = path.join(__dirname, 'app', 'index.html');
  const index = updater.gameIndex(bundled);
  if (index !== bundled) {
    const fallback = why => { updater.markBad(why); if (!win.isDestroyed()) win.loadFile(bundled); };
    win.webContents.once('did-fail-load', (e, code, desc, url, isMain) => { if (isMain !== false) fallback('load ' + desc); });
    win.webContents.once('render-process-gone', (e, d) => fallback('renderer ' + (d && d.reason)));
  }
  win.loadFile(index);
  // look online for a newer version a little after start; it plays from the next launch
  setTimeout(() => updater.check(win), 8000);
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => { DIR = saveDir(); updater.setSaveFile(FILE()); create(); });
app.on('window-all-closed', () => app.quit());
