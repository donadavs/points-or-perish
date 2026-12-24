// a phone and a PC that have never seen the game: real taps from the very first screen
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
(async()=>{const dir='/tmp/t5';const srv=http.createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(f,(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'image/png');r.end(d)})}).listen(0);
const b=await chromium.launch();for(const[n,o]of [['phone',{...devices['Pixel 7 landscape']}],['pc',{viewport:{width:1280,height:720}}]]){const c=await b.newContext(o),p=await c.newPage(),e=[];p.on('pageerror',x=>e.push(x.message));p.on('response',r=>r.status()>=400&&e.push(r.status()+' '+r.url()));await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForTimeout(3500);await p.screenshot({path:`/tmp/first-${n}-0.png`});
 const st=()=>p.evaluate(()=>({s:__game.scene,ep:__game.SEA&&__game.SEA.ep,b:__game.btns.map(b=>b.label||b.t||'').slice(0,8)}));console.log(n,JSON.stringify(await st()));
 for(let i=1;i<=14;i++){await p.evaluate(()=>{const g=__game;if(g.primary)g.primary();else if(g.btns.length)g.btns[0].fn()});await p.waitForTimeout(700);if(i===2||i===8||i===14)await p.screenshot({path:`/tmp/first-${n}-${i}.png`})}
 console.log(n,JSON.stringify(await st()),'errors',e)}
await b.close();srv.close()})();
