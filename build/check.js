const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(2000);
console.log(await p.evaluate(()=>{const P=window.POP;return P?JSON.stringify(Object.keys(P)).slice(0,300)+' events:'+JSON.stringify((P.events||P.EVENTS||[]).map?.(e=>e.id||e.name)):'no POP'}));
console.log('errors',JSON.stringify(errs));await b.close()})();
