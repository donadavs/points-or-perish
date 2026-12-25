/* Watch old seasons (Dave, 1.25).
   RECORDING: while a season is played, this file writes down what happened, episode by episode:
   the story scenes as they were shown (who said what, where), each event's matchup and result,
   the score, the elimination vote, who got flung into the Loser Box and who came back.
   It only watches the game's scenes (wraps SCN.story/result/cere/fling/ret/final/title); it never
   changes what the game does.
   SAVES (see SAVES.md): two new keys, nothing else is touched.
     pop_history_live  the season being played now (one object)
     pop_history       finished seasons {v:1,list:[...]}, oldest first. Size is kept small: only the
                       newest seasons keep every story line; older ones keep the episode summaries.
   WATCHING: "Old seasons" in the Collection lists them; picking one plays it back as a recap show
   through the game's own story scene (voices, backgrounds, characters), one episode at a time.
   Skip jumps to the next episode, Stop goes back to the list. */
(function(){
const G=window.__game;if(!G||!G.SCN)return;
const SCN=G.SCN,W=960,H=540,{g,txt,shp,rr}=G;
const KL='pop_history_live',KH='pop_history',FULL=12,MAXB=450000;
const say=a=>a[Math.floor(Math.random()*a.length)];
const byName=n=>G.byName(n);
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let REPLAY=null,live=jget(KL,null),seaObj=null,pendResume=null,saveT=0;
if(live&&(typeof live!=='object'||!live.num||!live.eps))live=null;

/* ---------------- recording ---------------- */
function hist(){const h=jget(KH,null);return h&&Array.isArray(h.list)?h:{v:1,list:[]}}
function saveLive(){clearTimeout(saveT);saveT=setTimeout(()=>{if(live)jset(KL,live);else try{localStorage.removeItem(KL)}catch(e){}},300)}
function hasEvents(r){return r&&Object.values(r.eps||{}).some(e=>(e.log||[]).some(x=>x.k==='e'))}
function archive(r){if(!hasEvents(r))return;const h=hist();h.list=h.list.filter(x=>x.num!==r.num||x.d!==r.d);h.list.push(r);h.list.sort((a,b)=>(a.at||0)-(b.at||0));prune(h);jset(KH,h)}
/* keep every line for the newest seasons; older ones keep only the summaries (events, votes, flings) */
function prune(h){const strip=r=>{if(r.lite)return;r.lite=1;Object.values(r.eps||{}).forEach(e=>e.log=(e.log||[]).filter(x=>x.k!=='s'||x.mw>=4).map(x=>x.k==='s'?{...x,l:[]}:x))};/* big news (recap.js) keeps its headline */
  h.list.forEach((r,i)=>{if(i<h.list.length-FULL)strip(r)});
  for(let i=0;i<h.list.length-1&&JSON.stringify(h).length>MAXB;i++)strip(h.list[i])}
/* the record for the season being played now (made when first needed) */
function rec(){const S=G.SEA;if(!S||!S.num||REPLAY)return null;if(S.done&&!(live&&live.num===S.num))return null;
  if(S!==seaObj){seaObj=S;
    /* a season reloaded in the middle of an episode replays that episode (but not the vote results shown at its start), so forget the rest of it */
    if(live&&pendResume&&pendResume.num===live.num&&pendResume.num===S.num&&pendResume.epDone===false&&live.eps[pendResume.ep]){const e=live.eps[pendResume.ep];e.log=e.log.filter(x=>'vor'.includes(x.k))}pendResume=null}
  if(live&&live.num!==S.num){if(!live.fin)live.ab=1;archive(live);live=null}
  if(!live){live={num:S.num,d:new Date().toISOString().slice(0,10),at:Date.now(),mode:G.mode,from:S.ep>1?S.ep:0,eps:{}};saveLive()}
  return live}
function epRec(r){const k=String(Math.max(0,G.SEA.ep||0));return r.eps[k]||(r.eps[k]={log:[]})}
function push(item){const r=rec();if(!r||(G.SEA.done&&item.k!=='s'))return;const e=epRec(r);e.log.push(item);if(e.log.length>80)e.log.splice(0,e.log.length-80);saveLive()}
const nm=c=>c&&(c.n||c.name);
const dn=n=>{const c=byName(n);return c?c.name:n};

function recScene(sc){if(!sc||sc._ar)return;sc._ar=1;const r=rec();if(!r)return;
  const c={};for(const k in sc.cs||{}){const n=nm(sc.cs[k]);if(n)c[k]=n}
  const l=(sc.lines||[]).filter(x=>x&&typeof x.say==='string').map(x=>[x.who,x.say.slice(0,240)]);if(!l.length)return;
  const it={k:'s',b:sc.bg||'stage',c,l};if(sc.trip)it.t=1;if(sc.recap){it.m=String(sc.recap).slice(0,240);it.mw=sc.recapW||2;if(sc.recapHost)it.mh=1}/* recap.js: a moment worth retelling */if(sc.tw)it.w=[sc.tw.tod||'day',sc.tw.wx||null];
  const e=epRec(r);e.log.push(it);if(e.log.length>80)e.log.splice(0,e.log.length-80);saveLive()}
const seenEv=new WeakSet(),seenOther=new WeakSet();
function recResult(){const ev=G.ev,P=G.P,T=G.teams;if(!ev||seenEv.has(ev)||!P||P.length<2)return;seenEv.add(ev);const r=rec();if(!r)return;
  const e=epRec(r);e.t=T.map(t=>[t.name,t.col,t.chars.map(nm)]);
  push({k:'e',e:{id:ev.id,n:ev.name,w:ev.where||''},p:P.map(p=>nm(p.c)),x:P.map(p=>!!p.c.dead),r:ev.result?ev.result.winner:-1,pts:ev.pts||[0,0],s:T.map(t=>t.score),q:ev.quip||'',...(ev.tokFound?{g:nm(ev.tokFound)}:{})})}
function recVote(){const CE=G.CEo;if(!CE||seenOther.has(CE))return;seenOther.add(CE);
  push({k:'v',t:CE.team,c:CE.col,n:CE.n,tot:CE.tot,l:CE.list.map(x=>[nm(x.c),Math.round(x.v)])})}
function recFling(){const FL=G.FL;if(!FL||!FL.c||seenOther.has(FL))return;seenOther.add(FL);push({k:'o',n:nm(FL.c),h:FL.host||'',l:FL.line||''})}
function recRet(){const R=G.RET;if(!R||!R.c||seenOther.has(R))return;seenOther.add(R);push({k:'r',n:nm(R.c),h:R.host||'',l:R.line||'',j:R.rj?1:0})}
function recFinal(){const S=G.SEA;if(!S||!S.done||!live||live.num!==S.num||live.fin)return;rec();const T=G.teams;
  live.fin={t:T.map(t=>t.name),c:T.map(t=>t.col),s:T.map(t=>t.score),w:T[0].score===T[1].score?-1:T[0].score>T[1].score?0:1,ch:T.map(t=>t.chars.map(nm))};
  clearTimeout(saveT);archive(live);live=null;try{localStorage.removeItem(KL)}catch(e){}}

const wrap=(k,after,before)=>{const f=SCN[k];if(typeof f!=='function')return;SCN[k]=function(dt){if(before)try{before(dt)}catch(e){console.warn('archive',e)}const r=f.apply(this,arguments);try{after&&after(dt)}catch(e){console.warn('archive',e)}return r}};
wrap('story',()=>{if(REPLAY){overlay();return}const ST=G.ST;if(ST&&ST.q[0])recScene(ST.q[0])});
wrap('result',recResult);wrap('cere',recVote);wrap('fling',recFling);wrap('ret',recRet);wrap('final',recFinal);
let resT=0;wrap('title',()=>{const now=performance.now();if(now-resT>1000){resT=now;const s=jget('pop_season',null);pendResume=s&&s.sea?{num:s.sea.num,ep:s.sea.ep,epDone:s.sea.epDone}:{}}});

/* ---------------- the list of old seasons ---------------- */
function seasons(){const L=hist().list.slice();if(live&&hasEvents(live)&&!(G.SEA&&G.SEA.done&&live.num===G.SEA.num))L.push({...live,now:1});
  const S=G.SEA||(jget('pop_season',{})||{}).sea,champs=(S&&S.champs)||[];
  /* seasons won before recording existed: listed, but there's nothing to play */
  const old=champs.filter(c=>!L.some(r=>r.num===c.num)).map(c=>({num:c.num,old:1,win:c.team}));
  return[...L,...old].sort((a,b)=>(b.at||0)-(a.at||0)||b.num-a.num)}
const button=(label,x,y,w,h,fn,col='#ffd23f',size)=>{shp(rr(x+5,y+6,w,h,12),'#111',0);shp(rr(x,y,w,h,12),col,3);txt(label,x+w/2,y+h/2,size||Math.min(26,h*.5),'#111');G.btns.push({x,y,w,h,fn})};
/* opened from the Collection (index.html draws the button); Back returns there */
window.OLD_SEASONS={open(){LIST={page:0};G.go('oldseasons')}};
let LIST={page:0};const PER=5;
SCN.oldseasons=function(){(G.BGS.stage||(()=>{g.fillStyle='#2b2540';g.fillRect(0,0,W,H)}))();g.fillStyle='rgba(20,14,40,.55)';g.fillRect(0,0,W,H);
  txt('📼 Watch old seasons',W/2,50,46,'#ffd23f','center',8);
  const L=LIST.all||(LIST.all=seasons()),pages=Math.max(1,Math.ceil(L.length/PER));LIST.page=Math.min(LIST.page,pages-1);
  if(!L.length){G.host(170,420,1,true);txt('No seasons recorded yet!',W/2+60,220,34,'#fff','center',5);txt('Every season you play from now on is recorded here,',W/2+60,270,24,'#fff','center',4);txt('so you can watch it again like a TV show.',W/2+60,302,24,'#fff','center',4)}
  L.slice(LIST.page*PER,LIST.page*PER+PER).forEach((r,i)=>{const y=96+i*78;
    if(r.old){shp(rr(110,y,740,64,12),'#d9d4e8',3);txt(`Season ${r.num}`,130,y+22,26,'#111','left');txt(`Winners: ${r.win}. Played before seasons were recorded.`,130,y+48,19,'#555','left');return}
    const f=r.fin,e1=Object.values(r.eps).map(e=>e.t).find(Boolean)||[],tn=f?f.t:e1.map(t=>t[0]),nEp=Object.values(r.eps).filter(e=>e.log.some(x=>x.k==='e')).length;
    const sub=r.now?`In progress: ${nEp} episode${nEp===1?'':'s'} so far`:f?(f.w>=0?`🏆 ${f.t[f.w]} won, ${Math.max(...f.s)} to ${Math.min(...f.s)}`:`A tie, ${f.s[0]} to ${f.s[1]}`):'Not finished';
    button('',110,y,740,64,()=>startReplay(r),r.now?'#c8f7c5':'#fffdf5');
    txt(`Season ${r.num}`+(tn.length===2?`: ${tn[0]} vs ${tn[1]}`:''),130,y+22,25,'#111','left');txt(sub+(r.d?`  ·  ${r.d}`:''),130,y+48,19,'#444','left');txt('▶',820,y+32,30,'#111')});
  if(pages>1){txt(`Page ${LIST.page+1} of ${pages}`,W/2,H-40,22,'#fff','center',4);if(LIST.page>0)button('◀',W/2-170,H-62,60,44,()=>LIST.page--);if(LIST.page<pages-1)button('▶',W/2+110,H-62,60,44,()=>LIST.page++)}
  button('Back',20,H-62,120,44,()=>{LIST={page:0};G.go('coll')},'#fff')};

/* ---------------- playing a season back ---------------- */
const BOX='elim';
const bgOk=b=>b&&G.BGS[b]!==undefined;
function cast(names){const cs={};for(const k in names){const c=byName(names[k]);if(c)cs[k]=c}return cs}
function scene(bg,cs,lines,fg){lines=lines.filter(l=>l&&l[1]&&(l[0]==='host'||cs[l[0]]));if(!lines.length)return null;
  return{bg:bgOk(bg)?bg:'stage',cs,lines:lines.map(([who,s])=>({who,say:s})),fg,_rp:1}}
/* "Team wins! Pen: "line"" -> the host says the first part, Pen says the quote */
function splitQuip(q,cs){const m=/^(.*?)\s*([^.!?:]{1,30}): "(.*)"\s*$/.exec(q||'');if(m){const k=Object.keys(cs).find(k=>cs[k].name===m[2]);if(k)return[['host',m[1]],[k,m[3]]]}return q?[['host',q]]:[]}
function teamsOf(r,ep){const e=r.eps[ep];if(e&&e.t)return e.t;for(const k of Object.keys(r.eps).sort((a,b)=>a-b))if(r.eps[k].t)return r.eps[k].t;return null}
function lineup(t){return()=>{if(!t)return;t.forEach((tm,i)=>{const x0=W-470,y=i?286:116,w=450;shp(rr(x0,y,w,156,14),'rgba(255,253,245,.94)',3);txt(tm[0],x0+w/2,y+20,26,tm[1]||'#111');
  const cs=tm[2].map(byName).filter(Boolean),n=cs.length,gap=Math.min(90,(w-20)/Math.max(1,n));cs.forEach((c,k)=>{const x=x0+w/2+(k-(n-1)/2)*gap;G.drawChar(c,x,y+124,{s:.62,dead:false,pose:'stand',mood:'happy'});txt(c.name,x,y+142,14,'#333')})})}}
function board(t,s,w){return()=>{if(!t)return;const y=48;[0,1].forEach(i=>{const x=W/2+(i?8:-258);shp(rr(x,y,250,40,14),t[i][1]||'#888',3);txt(`${w===i?'🏆 ':''}${t[i][0]}: ${s[i]}`,x+125,y+21,22,'#fff','center',4)})}}
function bars(v){return(xs,sc)=>{const L=v.l,mx=Math.max(1,...L.map(x=>x[1])),out=L.slice(-v.n).map(x=>x[0]),li=sc._li||0;const show=li>=sc.lines.length-1;
  shp(rr(560,90,380,40+L.length*34,14),'rgba(255,253,245,.94)',3);txt(`${v.t}: who goes home?`,750,112,22,v.c||'#111');
  L.forEach(([n,c],i)=>{const y=134+i*34,o=show&&out.includes(n);txt(dn(n),700,y+12,19,o?'#d62828':'#111','right');shp(rr(710,y,Math.max(8,150*c/mx),24,8),o?'#d62828':'#4cc9f0',2);txt((G.fmtV?G.fmtV(c):c)+'',716+Math.max(8,150*c/mx),y+12,16,'#111','left')})}}

function epScenes(r,ep,num){const e=r.eps[ep];if(!e)return[];const out=[],t=teamsOf(r,ep);let ev=null;
  const evRow=e.log.find(x=>x.k==='e');
  if(ep>0){const head=scene(evRow&&bgOk(evRow.e.id)?evRow.e.id:'stage',{},[['host',evRow?`Episode ${ep}! Today's event: ${evRow.e.n}.`:`Episode ${ep}!`]],board(t,evRow?evRow.s.map((s,i)=>s-(evRow.pts[i]||0)):[0,0],-1));if(head)out.push(head)}
  for(const x of e.log){
    if(x.k==='s'){const cs=cast(x.c),s=scene(x.b,cs,x.l);if(s){if(x.t)s.trip=true;if(x.w)s.tw={tod:x.w[0],wx:x.w[1]};out.push(s)}}
    else if(x.k==='e'){ev=x;const cs=cast({A:x.p[0],B:x.p[1]}),tn=t?t.map(q=>q[0]):['the red team','the blue team'];
      const L=[['host',(x.e.w?`${x.e.n}, live from ${x.e.w}! `:`${x.e.n}! `)+`${dn(x.p[0])} for ${tn[0]}, against ${dn(x.p[1])} for ${tn[1]}!`],...splitQuip(x.q,cs),['host',`That makes it ${tn[0]} ${x.s[0]}, ${tn[1]} ${x.s[1]}.`]];
      const s=scene(bgOk(x.e.id)?x.e.id:'stage',cs,L,board(t,x.s,x.r));if(s)out.push(s)}
    else if(x.k==='v'&&x.l&&x.l.length){const outs=x.l.slice(-x.n).map(q=>dn(q[0])),safe=x.l.slice(0,x.l.length-x.n).map(q=>dn(q[0]));
      const L=[['host',`Elimination time for ${x.t}! ${x.tot?Math.round(x.tot).toLocaleString()+' votes came in.':''}`]];
      if(safe.length)L.push(['host',`Safe: ${safe.join(', ')}.`]);if(outs.length)L.push(['host',`And with the most votes... ${outs.join(' and ')}!`]);
      const s=scene(BOX,{},L,bars(x));if(s)out.push(s)}
    else if(x.k==='o'){const s=scene(BOX,cast({X:x.n}),[['host',x.h||`${dn(x.n)}, into the Loser Box!`],['X',x.l]]);if(s)out.push(s)}
    else if(x.k==='r'){const s=scene('stage',cast({X:x.n}),[['host',x.h||`${dn(x.n)} is back in the game!`],['X',x.l]]);if(s)out.push(s)}}
  return out}

function replayChunks(r){const num=r.num,chunks=[],t=teamsOf(r,1),eps=Object.keys(r.eps).map(Number).sort((a,b)=>a-b);
  const open=[['host',say(['Grab your snacks! We are rewatching','Welcome back! Today we rewatch','Lights, camera... rerun! This is'])+` Season ${num} of Points or Perish!`]];
  if(t)open.push(['host',`It was ${t[0][0]} against ${t[1][0]}.`]);if(r.from>1)open.push(['host',`Our cameras only started rolling in episode ${r.from}. Somebody forgot to press record!`]);
  chunks.push({ep:0,list:[scene('stage',{},open,lineup(t)),...epScenes(r,0,num)].filter(Boolean)});
  eps.filter(k=>k>0).forEach(k=>chunks.push({ep:k,list:epScenes(r,k,num)}));
  const f=r.fin;if(f){const ws=(f.w>=0?f.ch[f.w]:f.ch.flat()).filter(n=>byName(n)).slice(0,3),cs=cast(Object.fromEntries(ws.map((n,i)=>['W'+i,n])));
    const L=[['host',f.w>=0?`And the winners of Season ${num} are... ${f.t[f.w]}!`:`Season ${num} ended in a tie!`],['host',`Final score: ${f.t[0]} ${f.s[0]}, ${f.t[1]} ${f.s[1]}.`]];
    Object.keys(cs).forEach(k=>L.push([k,say(['We did it!','Champions! Say it with me: champions!','I knew we could win!','Best. Season. Ever.'])]));
    L.push(['host',`That was Season ${num}. Thanks for watching!`]);chunks.push({ep:'end',list:[scene('stage',cs,L,board([[f.t[0],f.c[0]],[f.t[1],f.c[1]]],f.s,f.w))].filter(Boolean)})}
  else chunks.push({ep:'end',list:[scene('stage',{},[['host',r.now?`That's everything so far in Season ${num}. To be continued!`:`Season ${num} was never finished. The mystery remains!`]])].filter(Boolean)});
  return chunks.filter(c=>c.list.length)}

function startReplay(r){const chunks=replayChunks(r);if(!chunks.length)return;
  REPLAY={r,chunks,i:-1,sea:G.SEA};/* the story scene hides anyone in the current season's Loser Box, so the current season steps aside while watching */
  try{window.POP&&POP._setState&&POP._setState({SEA:null})}catch(e){}next()}
function next(){if(!REPLAY)return;REPLAY.i++;const c=REPLAY.chunks[REPLAY.i];if(!c){stop();return}
  c.list.forEach(s=>{const fg=s.fg;s.fg=function(xs,sc){sc._li=G.ST?G.ST.li:0;if(fg)fg(xs,sc)}});playStoryList(c.list)}
/* playStory isn't reachable from here, so set up the story scene the same way it does */
function playStoryList(list){G.ST={q:list,li:0,cb:next};G.go('story')}
function stop(){if(!REPLAY)return;const s=REPLAY.sea;REPLAY=null;G.ST=null;try{window.POP&&POP._setState&&POP._setState({SEA:s})}catch(e){}LIST.all=null;G.go('oldseasons')}
function overlay(){if(!REPLAY)return;const c=REPLAY.chunks[REPLAY.i];if(!c)return;
  const lab=`📼 Season ${REPLAY.r.num}`+(c.ep==='end'?': the finale':c.ep>0?`, Episode ${c.ep}`:'');g.font='20px "Patrick Hand",cursive';const w=g.measureText(lab).width+30;
  shp(rr(W/2-w/2,8,w,34,16),'rgba(20,14,40,.75)',2);txt(lab,W/2,26,20,'#fff','center');
  button('■ Stop',14,6,104,36,stop,'#fff',20)}
window.ARCHIVE={seasons,replay:r=>startReplay(r),get live(){return live},stop,get replaying(){return!!REPLAY}};
})();
