const { app } = require('electron');
app.on('browser-window-created', (e, w) => {
  w.webContents.on('console-message', (ev) => console.log('[page]', String(ev.message).slice(0, 300)));
  w.webContents.once('did-finish-load', async () => {
    const js = s => w.webContents.executeJavaScript(s);
    try {
      
      const r = await js(`(async()=>{const P=Capacitor.Plugins.TextToSpeech;const v=await P.getSupportedVoices();
        let t=performance.now();await P.speak({text:'Hello! This is how I sound.',voice:3,rate:1,pitch:1});const d1=performance.now()-t;
        t=performance.now();const p=P.speak({text:'A much longer sentence that will be stopped part way through, I promise.',voice:7,rate:1,pitch:.4});setTimeout(()=>P.stop(),900);await p;const d2=performance.now()-t;
        return {n:v.voices.length,first:v.voices.slice(0,3).map(x=>x.name),d1:Math.round(d1),d2:Math.round(d2)}})()`);
      console.log('plugin:', JSON.stringify(r));
      await new Promise(r => setTimeout(r, 2500)); require('fs').writeFileSync('/tmp/tts-shot.png', (await w.webContents.capturePage()).toPNG());
    } catch (err) { console.log('ERR', err); }
    w.close();
  });
});
require(process.env.MAIN);
