const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();
await Promise.all([['phone',{width:906,height:378}],['pc',{width:1280,height:720}]].map(async([nm,vp])=>{
const x=await b.newContext({viewport:vp,hasTouch:nm=='phone',userAgent:nm=='pc'?'Mozilla/5.0 Chrome/130 Electron/33':undefined});const p=await x.newPage();p.on('pageerror',e=>console.log(nm,'ERR',e.message));
const kv=JSON.parse(fs.readFileSync('/tmp/leg.json','utf8'));
await p.addInitScript(([kv,nm])=>{if(nm=='phone')window.Capacitor={getPlatform:()=>'android',Plugins:{PopQuit:{quit(){window.__q=1}}}};else window.POP_PC={quit(){window.__q=1}};
if(!localStorage.__set){for(const k in kv)localStorage[k]=typeof kv[k]==='string'?kv[k]:JSON.stringify(kv[k]);localStorage.__set=1}
const f=CanvasRenderingContext2D.prototype.fillText;window.__t={};CanvasRenderingContext2D.prototype.fillText=function(s,X,Y){const m=this.getTransform(),a=m.transformPoint({x:X,y:Y});window.__t[s]=[a.x/this.canvas.width,a.y/this.canvas.height,performance.now()];return f.apply(this,arguments)}},[kv,nm]);
await p.goto('file:///tmp/t6/index.html');await p.waitForTimeout(3000);
const tap=async re=>{const r=await p.evaluate(q=>{const n=performance.now();const k=Object.keys(__t).filter(k=>n-__t[k][2]<600&&new RegExp(q).test(k)).sort((a,b)=>a.length-b.length)[0];if(!k)return null;const c=document.querySelector('canvas').getBoundingClientRect();return[k,c.left+__t[k][0]*c.width,c.top+__t[k][1]*c.height]},re);
if(!r){console.log(nm,re,'NOT FOUND');return}await p.mouse.click(r[1],r[2]);await p.waitForTimeout(1200);await p.screenshot({path:`/tmp/m-${nm}-${re.replace(/\W/g,'')}.png`});
console.log(nm,'tap',r[0],'->',await p.evaluate(()=>{const n=performance.now();return __game.scene+' q='+window.__q+' | '+Object.keys(__t).filter(k=>n-__t[k][2]<300&&k.length>3).slice(0,14).join(' / ').slice(0,260)}))};
for(const t of ['Quit$','No, keep','Collection','Old seasons','Back','Back','Quit$','Yes, quit'])await tap(t);
}));await b.close()})()
