/* Play report (Dave, 24 Dec 2026: "basic analytics return to me when she plays, like what her favorite characters are").
   WHAT: counts game facts only: who the player picks by hand (team, event, votes), events won and lost, minutes played and
   how far the season is. Random and "Pick for me" picks don't count as favorites. Nothing typed, no names, no location.
   WHERE: goes to the same Google Form as the Feedback box (feedback.js). Its note starts with "🎮 Play report", so reports
   are easy to tell apart from real notes. Reports have their own queue, so they can never push out a note from the player.
   WHEN: at most one every 30 minutes, once an event was finished: when the game is closed or put away, or, if that didn't
   get through, the next time it is open with internet.
   DEVICE: each device gets a made-up name ("Purple Kite"). It is on every report and on every Feedback note, so a note sent
   from a device tells Dave which one it is. SURPRISE: nothing in the game or the update notes mentions the reports (Dave).
   index.html calls PLAYREP.team/unteam/play/want/out from the player's own taps; the results are read by watching SCN.result.
   SAVES: pop_playreport (counts), pop_playreport_queue (reports waiting to go). Both are new and read with defaults. */
(function(){
const G=window.__game;if(!G||!G.SCN)return;
const KEY='pop_playreport',QKEY='pop_playreport_queue',GAP=30*60000,IDLE=5*60000,TICK=15000;
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const COLORS=['Purple','Green','Orange','Blue','Golden','Silver','Pink','Red'],THINGS=['Kite','Button','Teacup','Lantern','Balloon','Pocket','Ladder','Drum','Compass','Pebble','Whale','Rocket'];

/* one set of counts: all = since the start, cur = since the last report */
const KINDS=['team','play','want','out','ev'];
function fill(o){o=o&&typeof o==='object'?o:{};KINDS.forEach(k=>{if(!o[k]||typeof o[k]!=='object')o[k]={}});if(!(o.ms>0))o.ms=0;return o}
let D=jget(KEY,null);const fresh=!D||typeof D!=='object';if(fresh)D={v:1,n:0,sentAt:0,lastAt:0};
if(!D.dev)D.dev=rnd(COLORS)+' '+rnd(THINGS);D.all=fill(D.all);D.cur=fill(D.cur);
const save=()=>jset(KEY,D);
const bump=(kind,name,by=1)=>{if(!name)return;[D.all,D.cur].forEach(o=>{const v=(o[kind][name]||0)+by;if(v>0)o[kind][name]=v;else delete o[kind][name]})};
/* events: name -> [won, lost, tied] */
const evAdd=(name,r)=>{if(!name)return;[D.all,D.cur].forEach(o=>{const e=o.ev[name]||(o.ev[name]=[0,0,0]);e[r===0?0:r===1?1:2]++})};

/* The first time, start from the seasons already recorded by archive.js, so earlier play counts too. */
if(fresh){try{const h=jget('pop_history',null),L=((h&&h.list)||[]).concat(jget('pop_history_live',null)||[]);
  L.forEach(s=>{const team=new Set();Object.values(s.eps||{}).forEach(e=>{((e.t&&e.t[0]&&e.t[0][2])||[]).forEach(n=>team.add(n));
    (e.log||[]).filter(x=>x.k==='e').forEach(x=>{bump('play',x.p&&x.p[0]);evAdd(x.e&&x.e.n,x.r)})});team.forEach(n=>bump('team',n))});
  if(L.length)D.lastAt=Date.now()}catch(e){console.warn('playreport',e)}}
save();

/* ---------------- counting ---------------- */
const pick=(kind,c,by)=>{if(!c)return;bump(kind,c.n,by);save()};
const seen=new WeakSet(),res=G.SCN.result;
G.SCN.result=function(){const r=res.apply(this,arguments);try{const ev=G.ev;if(ev&&!seen.has(ev)&&G.P&&G.P.length===2){seen.add(ev);evAdd(ev.name,ev.result?ev.result.winner:-1);D.lastAt=Date.now();save()}}catch(e){console.warn('playreport',e)}return r};
let inputAt=Date.now();['pointerdown','keydown'].forEach(t=>window.addEventListener(t,()=>{inputAt=Date.now()},{capture:true,passive:true}));
setInterval(()=>{const now=Date.now();if(!document.hidden&&now-inputAt<IDLE){D.all.ms+=TICK;D.cur.ms+=TICK;save()}
  if(D.lastAt&&now-D.lastAt>GAP)make();flush()},TICK);

/* ---------------- writing the report ---------------- */
const times=n=>n===1?'once':n===2?'twice':n+' times';
const mins=ms=>{const m=Math.round(ms/60000);return m<1?'under a minute':m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min'};
const label=n=>{const c=G.byName(n);return c?c.name:n};
const top=(o,k)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,k);
function favorites(o,k){const s={};['team','want'].forEach(t=>{for(const n in o[t])s[n]=(s[n]||0)+2*o[t][n]});for(const n in o.play)s[n]=(s[n]||0)+o.play[n];
  return top(s,k).map(([n])=>{const p=[];if(o.team[n])p.push('put on the team '+times(o.team[n]));if(o.play[n])p.push('chosen to play '+times(o.play[n]));if(o.want[n])p.push('voted in '+times(o.want[n]));return label(n)+' ('+p.join(', ')+')'})}
function sums(o){return Object.values(o.ev).reduce((a,e)=>a.map((v,i)=>v+(e[i]||0)),[0,0,0])}
const wl=([w,l,t])=>`${w} won, ${l} lost`+(t?`, ${t} tied`:'');
function text(){const c=D.cur,a=D.all,L=[`🎮 Play report ${D.n} from ${D.dev}`,`Played: ${mins(c.ms)} since the last report, ${mins(a.ms)} in all`];
  const s=jget('pop_season',null);
  if(s&&s.sea&&s.sea.num){const t=s.teams||[];/* no team names: players can type those */L.push(`Now at: season ${s.sea.num}, episode ${s.sea.ep}`+(t.length===2?`, the player's team has ${t[0].score} points and the other team ${t[1].score}`:''))}
  const f=favorites(a,5);if(f.length)L.push('','Favorite characters so far:',...f.map((x,i)=>`${i+1}. ${x}`));
  const now=favorites(c,3);if(now.length&&D.n>1)L.push('','Favorites this time:',...now.map((x,i)=>`${i+1}. ${x}`));
  const out=top(a.out,3);if(out.length)L.push('','Voted to go home most: '+out.map(([n,k])=>`${label(n)} (${k})`).join(', '));
  L.push('',`Events this time: ${wl(sums(c))}`,`Events in all: ${wl(sums(a))}`);
  const E=Object.entries(a.ev),win=E.filter(([,e])=>e[0]).sort((x,y)=>y[1][0]-x[1][0]||x[1][1]-y[1][1]).slice(0,3),lose=E.filter(([,e])=>e[1]).sort((x,y)=>y[1][1]-x[1][1]||x[1][0]-y[1][0]).slice(0,3);
  if(win.length)L.push('Wins most at: '+win.map(([n,e])=>`${n} (${e[0]})`).join(', '));if(lose.length)L.push('Loses most at: '+lose.map(([n,e])=>`${n} (${e[1]})`).join(', '));
  return L.join('\n')}

/* ---------------- sending ---------------- */
const FB=()=>window.POP_FEEDBACK;
/* turns the counts since the last report into a report in the queue; true if there was something to report */
function make(){if(!FB()||!Object.keys(D.cur.ev).length||Date.now()-D.sentAt<GAP)return false;
  D.n++;const d=new Date(),q=jget(QKEY,[]);q.push({id:D.dev+'-'+D.n,text:text(),info:FB().info(d)+' · '+D.dev});
  jset(QKEY,q.slice(-10));D.cur=fill(null);D.sentAt=d.getTime();save();return true}
let busy=false;
function flush(){if(busy||!FB()||!window.fetch||navigator.onLine===false)return;
  if(navigator.webdriver&&!window.__reportTest)return;/* the test bots must not write to Dave's form */
  const it=jget(QKEY,[])[0];if(!it)return;busy=true;
  FB().post(it,true).then(r=>{busy=false;if(!r.ok)return;jset(QKEY,jget(QKEY,[]).filter(x=>x.id!==it.id));flush()},()=>{busy=false})}
const away=()=>{if(make())flush()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)away()});window.addEventListener('pagehide',away);

window.PLAYREP={team:c=>pick('team',c),unteam:c=>pick('team',c,-1),play:c=>pick('play',c),want:c=>pick('want',c),out:c=>pick('out',c),get device(){return D.dev},text,make,flush,get data(){return D}};
})();
