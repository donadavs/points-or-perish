const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1280,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{window.__spoken=[];try{localStorage.setItem('pop_voice','tts')}catch(e){};window.Capacitor={Plugins:{TextToSpeech:{
 getSupportedVoices:()=>Promise.resolve({voices:[{name:'en-us-x-sfg-local',voiceURI:'en-us-x-sfg-local',lang:'en-US',localService:true},{name:'en-us-x-iog-local',voiceURI:'en-us-x-iog-local',lang:'en-US',localService:true},{name:'en-gb-x-gba-local',voiceURI:'en-gb-x-gba-local',lang:'en-GB',localService:true}]}),
 speak:o=>{window.__spoken.push(o);return new Promise(r=>setTimeout(r,300))},stop:()=>Promise.resolve()}}};});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(6000);
const txt=await p.evaluate(()=>document.body.innerText.slice(0,200));
await p.screenshot({path:'/tmp/title.png'});
await p.mouse.click(910,437);await p.waitForTimeout(4000);await p.mouse.click(640,600);await p.waitForTimeout(3000);
console.log('spoken',JSON.stringify(await p.evaluate(()=>window.__spoken.slice(0,3))));
console.log('errors',JSON.stringify(errs));await b.close()})();
