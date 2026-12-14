// Test harness: loads the real main.js, then drives the game window.
const { app } = require('electron');
const fs = require('fs'), path = require('path');
const step = process.env.STEP;
app.on('browser-window-created', (e, w) => {
  w.webContents.on('console-message', (ev) => { const m = ev.message || ''; if (/error|fail/i.test(m)) console.log('[page]', m.slice(0, 200)); });
  w.webContents.once('did-finish-load', async () => {
    await new Promise(r => setTimeout(r, 2500));
    const js = s => w.webContents.executeJavaScript(s);
    const file = path.join(app.getPath('documents'), 'Points or Perish', 'save.json');
    if (step === '1') {
      console.log('events loaded:', await js('typeof EVENTS!=="undefined"?EVENTS.length:"?"'));
      console.log('fonts:', await js('document.fonts.size'));
      await js(`localStorage.setItem('pop_voice','tts');localStorage.setItem('pop_found',JSON.stringify({test:1}))`);
      await new Promise(r => setTimeout(r, 1800));
      console.log('file after change:', fs.readFileSync(file, 'utf8').slice(0, 300));
      await js(`localStorage.setItem('pop_found',JSON.stringify({test:2}))`);
      w.close();  // last change must be flushed on close
    } else if (step === '2') {
      console.log('file at start:', JSON.parse(fs.readFileSync(file, 'utf8')).keys);
      console.log('page sees:', await js(`[localStorage.getItem('pop_voice'),localStorage.getItem('pop_found'),VMODE]`));
      console.log('tts api:', await js(`typeof speechSynthesis+' '+typeof SpeechSynthesisUtterance`));
      

      w.close();
    } else {
      console.log('after storage wipe, page sees:', await js(`[localStorage.getItem('pop_voice'),localStorage.getItem('pop_found')]`));
      const png = await w.webContents.capturePage();
      fs.writeFileSync('/tmp/pc-shot.png', png.toPNG());
      w.close();
    }
  });
});
require(process.env.MAIN || '../src/main.js');
