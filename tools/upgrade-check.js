/* Old-save-to-new-version check (SAVES.md rule 6).
   node tools/upgrade-check.js --old <old index.html> --new <new index.html> [--secs 90]
   Plays the OLD build with a bot for a while (mid-season save, Collection, Discovered, settings),
   then opens the NEW build in the same browser profile, as an update would. Checks that every
   old pop_* key is still there, nothing found or seen was dropped, the season shows as
   continuable and resumes, and the new build keeps playing without page errors. */
const path = require('path'), fs = require('fs'), os = require('os');
let PW; try { PW = require('playwright') } catch (e) { PW = require('/opt/node22/lib/node_modules/playwright') }
const a = process.argv.slice(2), opt = { secs: 90 };
for (let i = 0; i < a.length; i++) { if (a[i] === '--old') opt.old = path.resolve(a[++i]); else if (a[i] === '--new') opt.new = path.resolve(a[++i]); else if (a[i] === '--secs') opt.secs = +a[++i]; }
if (!opt.old || !opt.new) { console.log('usage: --old <index.html> --new <index.html>'); process.exit(2); }

const BOT = () => {
  window.__ts = 6; window.__fast = 6;
  window.__step = () => {
    const G = window.__game, s = G.scene;
    if (s === 'play') { G.P.forEach(p => p.ctrl = 'cpu'); return s; }
    if (s === 'chooser') {
      const CH = G.CH, done = G.teams[0].chars.length >= CH.size && G.teams[1].chars.length >= CH.size;
      if (!done && CH.turn === 0) { const A = G.active().filter(c => !G.teams[0].chars.includes(c) && !G.teams[1].chars.includes(c)); if (A.length) { G.chooserPick(0, A[Math.floor(Math.random() * A.length)]); return s; } }
    }
    if (G.primary) { G.primary(); return s; }
    if (G.btns.length && Math.random() < .05) G.btns[Math.floor(Math.random() * G.btns.length)].fn();
    return s;
  };
};
const dump = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('pop_')) o[k] = localStorage.getItem(k); } return o; };
async function run(pg, secs, errs) {
  const t0 = Date.now(), seen = new Set();
  while (Date.now() - t0 < secs * 1000) { await pg.waitForTimeout(120); const s = await pg.evaluate(() => window.__step()).catch(e => { errs.push('bot: ' + e.message); return null; }); if (s) seen.add(s); }
  return [...seen];
}
(async () => {
  // both builds must share one file:// origin, like the app keeps one origin across updates
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'popup-'));
  const ctx = await PW.chromium.launchPersistentContext(dir, {});
  const errs = [], fail = m => { console.log('FAIL: ' + m); process.exitCode = 1; };
  let pg = await ctx.newPage(); pg.on('pageerror', e => errs.push('old: ' + e.message));
  await pg.goto('file://' + opt.old + '?all=1'); await pg.waitForFunction(() => window.__allLoaded, null, { timeout: 30000 }).catch(() => {});
  await pg.evaluate(() => { localStorage.clear(); localStorage.setItem('pop_intro', '1'); localStorage.setItem('pop_voice', 'tts'); const G = window.__game; G.setMode('cpu'); G.newSeason(); });
  await pg.evaluate(BOT);
  const oldScreens = await run(pg, opt.secs, errs);
  await pg.waitForTimeout(800);
  const before = await pg.evaluate(dump); await pg.close();
  console.log('old build played:', oldScreens.join(' '), '\nold save keys:', Object.keys(before).sort().join(' '));
  if (!before.pop_season) fail('old build left no season save');

  pg = await ctx.newPage(); pg.on('pageerror', e => errs.push('new: ' + e.message));
  await pg.goto('file://' + opt.new + '?all=1'); await pg.waitForFunction(() => window.__allLoaded, null, { timeout: 30000 }).catch(() => {});
  await pg.waitForTimeout(2500);
  const after = await pg.evaluate(dump);
  for (const k in before) {
    if (!(k in after)) { fail('key lost: ' + k); continue; }
    let o, n; try { o = JSON.parse(before[k]); n = JSON.parse(after[k]); } catch (e) { continue; }
    if (o && typeof o === 'object' && !Array.isArray(o) && k !== 'pop_season')
      for (const x in o) if (!(x in (n || {}))) fail(k + ' lost entry ' + x);
    if (Array.isArray(o) && Array.isArray(n) && n.length < o.length && k !== 'pop_feedback_queue') fail(k + ' shrank ' + o.length + ' -> ' + n.length);
  }
  const sea = await pg.evaluate(() => { try { return JSON.parse(localStorage.getItem('pop_season')); } catch (e) { return null; } });
  if (!sea || !sea.sea) fail('season save unreadable in new build');
  // continue the saved season the way the title's Continue button does
  const resumed = await pg.evaluate(() => { const G = window.__game, b = (G.btns || []).find(b => /continue|resume|keep/i.test(b.label || b.t || b.text || '')); if (b) { b.fn(); return 'button'; } return null; });
  await pg.evaluate(BOT);
  const newScreens = await run(pg, 30, errs);
  const sea2 = await pg.evaluate(() => { try { return JSON.parse(localStorage.getItem('pop_season')).sea; } catch (e) { return null; } });
  console.log('new build played:', newScreens.join(' '), '| continued via', resumed || 'primary button');
  if (sea && sea.sea && sea2 && (sea2.num || 1) < (sea.sea.num || 1)) fail('season number went backwards');
  if (sea && sea.sea && sea2 && (sea2.num || 1) === (sea.sea.num || 1) && (sea2.ep || 0) < (sea.sea.ep || 0) - 1) fail('episode went backwards ' + sea.sea.ep + ' -> ' + sea2.ep);
  await ctx.close(); fs.rmSync(dir, { recursive: true, force: true });
  const u = [...new Set(errs)]; if (u.length) { console.log('ERRORS:'); u.slice(0, 15).forEach(e => console.log('  ' + e)); process.exitCode = 1; }
  console.log(process.exitCode ? 'UPGRADE CHECK FAILED' : 'Upgrade check passed: every old key kept, season continued, no page errors.');
})();
