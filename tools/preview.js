/* Screenshot an event while the CPU plays both sides.
   node tools/preview.js <eventId> [--2p] [--out /tmp/prev] [--file path/to/index.html]
   Writes <out>/<id>-<mode>-<sec>s.png at 2, 6 and 10 seconds, and prints any page errors. */
const path=require('path'),fs=require('fs');
let PW;try{PW=require('playwright')}catch(e){PW=require('/opt/node22/lib/node_modules/playwright')}
const a=process.argv.slice(2);let id=null,two=false,out='/tmp/prev',file=path.join(__dirname,'..','index.html');
for(let i=0;i<a.length;i++){if(a[i]==='--2p')two=true;else if(a[i]==='--out')out=a[++i];else if(a[i]==='--file')file=path.resolve(a[++i]);else id=a[i]}
fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await PW.chromium.launch({executablePath:fs.existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':undefined});
 const pg=await b.newPage({viewport:{width:960,height:540}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto('file://'+file+'?all=1');await pg.waitForFunction(()=>window.__allLoaded,null,{timeout:20000}).catch(()=>{});await pg.waitForTimeout(300);
 const ok=await pg.evaluate(({id,two})=>{const G=window.__game,f=G.EVENTS.find(f=>f().id===id);if(!f)return false;const ch=G.ROSTER.filter(c=>!c.off).sort(()=>Math.random()-.5);
  const teams=[{name:'Red Rockets',col:'#f25f5c',chars:[ch[0]],score:0,next:0},{name:'Blue Bananas',col:'#2f80ed',chars:[ch[1]],score:0,next:0}];
  POP._setState({teams,P:[{c:ch[0],ctrl:'cpu'},{c:ch[1],ctrl:'cpu'}],mode:two?'2p':'cpu'});G.SEA||0;const ev=f();ev.init();POP._setState({ev});G.go('play');return true},{id,two});
 if(!ok){console.log('no event with id',id);await b.close();return}
 let t=0;for(const s of [2,6,10]){await pg.waitForTimeout((s-t)*1000);t=s;const p=`${out}/${id}-${two?'2p':'1p'}-${s}s.png`;await pg.locator('canvas').screenshot({path:p});console.log(p)}
 console.log(errs.length?'errors: '+[...new Set(errs)].join(' | '):'no errors');await b.close()})();
