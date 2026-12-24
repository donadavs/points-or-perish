/* Bonds (Dave, Dec 2026): how the cast feel about each other, and what that does to them.
   - KNOWING each other goes in three stages: just met, getting to know each other, know each other well (phase()). It grows
     with time as teammates, talks and stories. Pairs with a history (REL) start at the second stage or later.
     How LONG two have known each other says nothing about whether they LIKE each other: that is feel().
   - MISSING: friends miss whoever dies or is lost in another dimension, and (lightly) whoever is boxed or stuck.
   - ANOTHER DIMENSION: in some seasons a portal swallows a contestant who isn't on a team, for two or three episodes.
   - ALONE for too long: first wistful, then a bit mad, in a way that suits them. Company makes them better. Loners enjoy it.
   - LOVE: a spark, a confession, a yes or a no. Family never, rivals only after a turning point. Always sweet and G-rated.
   - DATE NIGHT: once a season the player votes for one of three couples, and then watches their date.
   - TURNS: about once a season somebody changes a little: half the time because of their flaw, half the time by chance.
   How A feels about B = their history (REL) + personalities + luck (a seed per player) + what they have been through.
   opening() is asked once per episode and gives at most one big thing (a story chapter from arcs.js counts as one).
   Save: pop_bonds = {v, seed, ck (episodes played), pts:{"A|B":n}, like:{"A|B":n}, alone:{name:n}, mad:{name:{k,c,t,b}}, wist:{name},
     lost:{name:{why,t,s,sp (told),y (last "still gone" season),back,by}}, tend:{name:until}, rem:{name:who remembers them},
     love:[{a,b,st (1 crush, 2 after a great date, 3 couple, 9 friends),t,s,cs,ct,d}], dev:{name:{id,s,k}}, hist:[...], news:[...], tk, op, dn, hv, pn}.
   In pop_season (optional): SEA.dim {n,bg,from,back,seen}, SEA.dimAt, SEA.dn.
   Read with defaults, never cleared (SAVES.md). Scenes count once their last line is on screen. No all caps, no abbreviations. */
(function(){
const G=()=>window.__game,W=960,H=540;
const P=p=>Math.random()<p;
/* a random one that has not been used lately (the last 90 lines are remembered), so nothing comes back too soon */
const hs=x=>{let h=7;for(const c of JSON.stringify(x))h=(h*31+c.charCodeAt(0))|0;return(h>>>0).toString(36)};
function rnd(a){const w=a.length>1&&(typeof a[0]==='string'||Array.isArray(a[0])&&typeof a[0][0]==='string');if(!w)return a[Math.floor(Math.random()*a.length)];load();const L=S.rl=Array.isArray(S.rl)?S.rl:[],k=a.map(hs),n=k.map(h=>L.lastIndexOf(h)),m=Math.min(...n),C=a.map((x,i)=>i).filter(i=>n[i]===m),i=C[Math.floor(Math.random()*C.length)];L.push(k[i]);if(L.length>90)L.splice(0,L.length-90);return a[i]}
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- history between contestants (from the writers' relationship notes): A|B|how A feels|how B feels, -3 to 4 ---------- */
@@REL@@
const FAMILY=['Good Cat|Evil Cat','Mug|Teapot','Computer Monitor|TV','Sticker Sheet|Sticky Note'];/* no romance here */
const LONERS=['Cactus','Computer Monitor','Traffic Cone','Feather','Scissors','Grin','Empty Coat','Marble','Snow Globe'];
const CLINGY=['Sock','Magnet','Bucket','Plunger','Whistle','Battery','Pizza Slice'];/* being alone hits these the hardest */
@@CHARM@@
@@WARM@@

/* ---------- save ---------- */
let S=null;
function load(){if(S)return S;try{S=JSON.parse(localStorage.getItem('pop_bonds')||'null')}catch(e){S=null}
  if(!S||typeof S!=='object'||Array.isArray(S))S={v:1};if(!S.seed)S.seed=1+Math.floor(Math.random()*1e6);S.ck=+S.ck||0;
  for(const k of ['pts','like','alone','mad','wist','lost','tend','rem','dev'])if(!S[k]||typeof S[k]!=='object'||Array.isArray(S[k]))S[k]={};
  for(const k of ['love','hist','news'])if(!Array.isArray(S[k]))S[k]=[];return S}
function save(){try{localStorage.setItem('pop_bonds',JSON.stringify(S))}catch(e){}}
const now=()=>{const s=G().SEA||{};return{season:s.num||0,ep:s.ep||0}};
/* what happened (for the recap). head = a very short headline, k = what it is about (a newer headline with the same k replaces it) */
function note(who,text,head,big,k,mood,x){S.hist.push({who,text,...now()});if(S.hist.length>40)S.hist.splice(0,S.hist.length-40);
  if(head){if(k)S.news=S.news.filter(n=>n.k!==k);S.news.push({who:who.slice(0,3),text:head,big:big||2,k:k||'',mood:mood||'surprised',...now(),...(x||{})});if(S.news.length>70){const i=S.news.findIndex(n=>n.big<4&&!n.open);S.news.splice(i<0?0:i,1)}}}

/* ---------- feelings ---------- */
const by=n=>n?G().byName(n):null,nm=n=>{const c=by(n);return c?c.name:n};
const tags=n=>G().TAGS[n]||[],sum=(T,n)=>tags(n).reduce((a,t)=>a+(T[t]||0),0);
@@LUCK@@
const pk=(a,b)=>[a,b].sort().join('|');
const rel=(a,b)=>REL[a+'>'+b]||0;const hasRel=(a,b)=>(a+'>'+b) in REL;
const arc=n=>window.CARCS&&CARCS.stage?CARCS.stage(n):-1;
const loner=n=>n==='Cactus'?arc(n)<6:LONERS.includes(n)||tags(n).includes('loner')||(!CLINGY.includes(n)&&!tags(n).some(t=>['clingy','lonely','cheerful','party'].includes(t))&&luck('loner'+n)<.05);
const arcPals=n=>window.CARCS&&CARCS.friendOf?CARCS.friendOf(n):[];
/* a few contestants are loved by nearly everybody (a different few for every player) */
const star=n=>luck('star'+n)>.92&&!tags(n).some(t=>['villain','smug','disagreeable'].includes(t))?3.2:0;
const feel=(a,b)=>{load();return star(b)+rel(a,b)+sum(CHARM,b)*.7+(luck('charm'+b)*2.4-1.2)+sum(WARM,a)*.5+(luck(a+'>'+b)*2.6-1.6)+(S.like[pk(a,b)]||0)+(S.rem[b]===a?3:0)};
const bump=(a,b,x)=>{const k=pk(a,b);S.like[k]=Math.max(-2,Math.min(3,Math.round(((S.like[k]||0)+x)*100)/100))};
const pts=(a,b,x)=>{const k=pk(a,b);S.pts[k]=Math.min(20,Math.round(((S.pts[k]||0)+x)*10)/10)};
function gain(a,b,p,l){load();if(!a||!b||a===b)return;pts(a,b,p||0);if(l)bump(a,b,l);save()}
const here=c=>!!c&&!c.dead&&G().active().includes(c);
const talks=c=>!!c&&!G().VOICE[c.n]&&G().RULES[c.n]!=='emoji';
const met=(a,b)=>!window.CAST||!CAST.met||CAST.met(a,b);
const family=(a,b)=>FAMILY.includes(a+'|'+b)||FAMILY.includes(b+'|'+a);
/* 1 just met, 2 getting to know each other, 3 know each other well */
function phase(a,b){load();const A=by(a),B=by(b);if(family(a,b))return 3;if(!A||!B||!met(A,B))return hasRel(a,b)?2:1;let p=S.pts[pk(a,b)]||0;if(hasRel(a,b))p+=Math.max(Math.abs(rel(a,b)),Math.abs(rel(b,a)))>=3?6:3;else if(legacy(a,b))p+=3;return p>=8?3:p>=3?2:1}
/* players from before the cast grew season by season: those pairs have known each other for a while */
function legacy(a,b){try{const L=CAST.load();return!!(L.legacy&&L.joined[a]===0&&L.joined[b]===0)}catch(e){return false}}
const rival=(a,b)=>Math.min(rel(a,b),rel(b,a))<0&&(S.like[pk(a,b)]||0)<1.5;
const turned=(a,b)=>Math.min(rel(a,b),rel(b,a))>=0||(S.like[pk(a,b)]||0)>=1.5;/* rivals need a turning point before love */
const loveOf=n=>load().love.find(l=>l.st===3&&(l.a===n||l.b===n)),other=(l,n)=>l.a===n?l.b:l.a;
const sweet=n=>{const l=loveOf(n);return l?other(l,n):null},crush=n=>{const l=load().love.find(l=>(l.st===1||l.st===2)&&l.a===n);return l?l.b:null};
const cast=()=>G().ROSTER.filter(c=>!c.off&&!c.unjoined);
const known=()=>!window.FIRSTS||FIRSTS.known(),tone=()=>window.FIRSTS?FIRSTS.tone():2;
/* close in a way that isn't love yet: a crush either way, or a date this season or last */
const dated=(a,b)=>{const q=(load().dd||{})[pk(a,b)];return!!q&&q.e!=='bad'&&(G().SEA||{}).num-q.s<=1};
const near=(a,b)=>sweet(a)===b||load().love.some(l=>(l.st===1||l.st===2)&&pk(l.a,l.b)===pk(a,b))||dated(a,b);
/* who here is waiting for n the most, if anybody really is */
function closest(n){return missers(n).find(c=>here(c)&&talks(c)&&(near(c.n,n)||feel(c.n,n)>=1.9))||null}
/* a kind or a sunny one, for comfort and for the first laugh */
const KINDLY=['sweet','joker','loud','shy'],gentle=L=>{const ok=c=>!tags(c.n).some(t=>['villain','schemer','rude','smug','angry','disagreeable','evil'].includes(t))&&!G().RULES[c.n];return L.filter(c=>ok(c)&&KINDLY.includes(style(c))).concat(L.filter(c=>ok(c)&&!KINDLY.includes(style(c))),L.filter(c=>!ok(c)))};
/* time to be sad: no crush, no party, no date for a while */
const tender=n=>{load();const s=sweet(n);return(S.tend[n]||0)>S.ck||!!(s&&S.lost[s]&&!here(by(s))&&S.lost[s].why!=='box')};
function mourn(L){load();L.forEach(n=>S.tend[n]=S.ck+2);save()}
/* everyone who misses n, fondest first. Now and then nobody does. */
function missers(n){load();const c=by(n);if(!c)return[];const pals=arcPals(n),sw=sweet(n);const L=cast().filter(x=>x!==c&&met(x,c)).map(x=>[feel(x.n,n)+(sw===x.n?9:near(x.n,n)?5:0)+(pals.includes(x.n)?4:0),x]).sort((p,q)=>q[0]-p[0]);
  const out=L.filter(q=>q[0]>=1.9);if(!out.length&&L.length&&(S.rem[n]||luck('unloved'+n)>.05))out.push(L[0]);return out.map(q=>q[1])}

/* ---------- how somebody talks about their feelings ---------- */
@@STYLE@@
const style=c=>{const T=tags(c.n);for(const t of T)for(const[s,L]of STYLE)if(L.includes(t))return s;return'sweet'};
/* their own words from people.js, for those who don't talk in sentences too */
const own=(c,slot,o)=>window.LIVES?LIVES.say(c.n,slot,o):null;
/* "=B:" and non-talkers' own lines are used exactly as written. Never the same line twice in one scene. */
function lines(raw,cs,names={},calm){const g=G(),used=new Set();return raw.filter(Boolean).map(r=>{const x=r[0]==='=';if(x)r=r.slice(1);const k=r[0],who=k==='H'?'host':k;if(who!=='host'&&!cs[who])return null;
    const t=r.slice(3).replace(/\{(\w+)\}/g,(m,q)=>names[q]!=null?names[q]:cs[q]?cs[q].name:m);if(used.has(k+t)||(t.length>12&&[...used].some(u=>u.slice(1)===t)))return null;used.add(k+t);
    return{who,say:who==='host'?(calm?t:g.hostTx(t)):x?(g.RULES[cs[k].n]==='emoji'?g.emojiSafe(t):t):g.stut(t,cs[k],1)}}).filter(Boolean)}
/* o.cap: a caption along the top (where we are). o.done runs when the last line shows. o.big = heavy scene. */
function mk(id,cs,raw,o={}){const L=lines(raw,cs,o.names,o.f1);if(!L.length)return null;for(const k in cs)if(!L.some(l=>l.who===k)&&!(o.keep||[]).includes(k))delete cs[k];
  const who=Object.values(cs),key=now();L[L.length-1].on=()=>{try{if(o.done)o.done();if(o.big!==0){S.op=key.season+'|'+key.ep;S.hv=o.heavy?(S.hv||0)+1:0}if(who.length>1&&!o.nomeet){if(window.MEET&&MEET.markMet)MEET.markMet(who);for(let i=0;i<who.length;i++)for(let j=i+1;j<who.length;j++)pts(who[i].n,who[j].n,.7)}save();if(o.sea&&G().saveSea)G().saveSea()}catch(e){console.error(e)}};
  const sc={id:'bond:'+id,bg:o.bg&&G().BGS[o.bg]?o.bg:G().hang(),cs,lines:L};if(!o.bg)sc.free=1;if(o.f1)sc.f1=1;if(o.trip)sc.trip=true;const f=o.fg,c=o.cap;if(f||c)sc.fg=(xs,s)=>{if(f)f(xs,s);if(c)caption(c)};if(o.bk)sc.bk=o.bk;return sc}
function caption(t){const{shp,rr,txt,g}=G();g.font='20px "Patrick Hand","Comic Sans MS",cursive';const w=g.measureText(t).width+44;shp(rr(480-w/2,6,w,34,12),'#2b2540',3);txt(t,480,24,20,'#ffe9a8','center',3)}

/* ---------- missing somebody ---------- */
@@GRIEF@@
@@RIVAL@@
@@HEART@@
const COMFORT=['Come here. We can miss them together.','Me too. Every single day.','I know. I miss them as well.','Sit with me. We do not have to talk.'],HOPE='The machine might bring {A} back. We have to hope.';
/* the third season without them needs new words */
const STILL2={shy:'I water the plant that {A} left behind. It has a new leaf.',proud:'I would let {A} win. Once. You may tell them that.',grump:'I sat in that seat today. Only to keep it warm. Do not read anything into it.',brainy:'I worked out how long it has been. Then I crossed it out.',loud:'I was quiet for a whole minute today! For {A}! That is my record!',joker:'I told {A} the one about the soup today. I left a gap for the laugh.',sweet:'I told the new ones about {A}. They feel as if they know them now.'};
const STILL={shy:'I still set the table for {A}. I do it on purpose now.',proud:'I have kept the rematch with {A} open for a whole season. I do not do that for anybody.',grump:'Nobody has sat in that seat all season. Good.',brainy:'I stopped counting us. I just know.',loud:'I still shout good morning to {A}! Quieter. But I still do!',joker:'I have a whole season of jokes saved up for {A}. Some of them are even good.',sweet:'I asked everybody to do the laugh that {A} had. Nobody got it right.'},STILLHEART='I still wait where I said I would be. I brought a chair.';
const EMPTY=[['H: Before anything else, a moment for {A}.','B: We had only just started. I hardly knew {A}.','C: I hardly knew them either. I wanted to.','H: Their chair stays where it is. Nobody moves the chair.'],['H: Good morning. I know. It does not feel like one.','C: I counted the chairs at breakfast. I counted them twice.','B: I left the one next to me free. For {A}.','H: Then we will all leave it free.']];
const NONE=['H: So, {A} is gone. Would anyone like to say a few words? ... Anyone at all?','B: I never met {A}. What were they like?','H: They were on time. They liked the window seat. I do not know much more than that.','B: Then I will remember them. Somebody should.'];
const HEARTC=['I was going to ask {A} to dinner. A second one. I had already picked the soup.','I never told {A} what I wanted to say. I thought that there was time.','I still have the napkin that {A} gave me. There is a little face drawn on it.','I keep looking at the door as if {A} is only late.'];
const griefLine=(c,k,n)=>{const A=nm(n);if(!talks(c)){const t=own(c,7,{B:n});return t?`=${k}: ${t}`:null}if(sweet(c.n)===n)return k+': '+rnd(HEART);if(near(c.n,n)&&P(.75))return k+': '+rnd(HEARTC);const t=rel(c.n,n)>=0&&(feel(c.n,n)>=2.8||P(.6))?own(c,7,{B:n}):null;return t?`=${k}: ${t}`:k+': '+(rel(c.n,n)<0?rnd(RIVAL):rnd(GRIEF[style(c)]))};
function grief(n,why){const all=missers(n);let L=all.filter(here);if(!L.length&&why==='dead'){const o=G().active().filter(c=>here(c)&&talks(c)&&met(c,by(n))).sort((a,b)=>feel(b.n,n)-feel(a.n,n))[0];if(o)L=[o]}const A=nm(n),q=S.lost[n],names={A},late=S.ck-q.t>1;const beloved=all.length>=Math.max(5,cast().length*.4)||tone()===0;
  const tell=()=>{q.sp=1;q.by=L.slice(0,3).map(c=>c.n);L.slice(0,3).forEach(c=>S.tend[c.n]=S.ck+2);if(why==='dead')note([n,...q.by.slice(0,2)],beloved?`${A} died, and almost everybody on the show missed them.`:q.by.length?`${A} died, and ${nm(q.by[0])} missed them more than anyone.`:`${A} died.`,q.by.length&&sweet(q.by[0])===n?`${nm(q.by[0])} lost ${A}.`:q.by.length?`${nm(q.by[0])} misses ${A}.`:null,3,'gone|'+n,'sad',{open:true})};
  /* after the first deaths somebody always speaks, even when nobody here knew them well */
  if(!L.length&&why==='dead'&&tone()<2&&(all.length||!G().active().some(c=>here(c)&&talks(c)&&!met(c,by(n))))){const M=gentle(shuf(G().active()).filter(c=>here(c)&&talks(c))),B=M[0],C=M[1];q.sp=1;save();if(!B)return null;return mk('grief',{B,...(C?{C}:{})},EMPTY[G().SEA.num>1?1:(S.em=(S.em||0)+1)%EMPTY.length],{names,f1:1,heavy:1,done:tell})}
  if(!L.length){if(why!=='dead'||all.length)return null;const b=shuf(G().active()).find(c=>here(c)&&talks(c)&&!met(c,by(n)));q.sp=1;save();return b?mk('nobody',{B:b},NONE,{names,f1:1,done:()=>{S.rem[n]=b.n}}):null}
  if(why==='dim'){const B=L.find(talks);if(!B)return null;const C=L.find(c=>c!==B);return mk('missdim',{B,...(C?{C}:{})},[rnd(['B: I shouted into the place where the portal was. Nothing came back.','B: Do you think {A} is all right in there? They did not even take a sweater.','B: I left a light on for {A}. In case the portal opens at night.']),C?griefLine(C,'C',n):'H: We are doing everything we can. Which is waiting.',C?'B: Wherever {A} is, I hope they know that we are looking.':'B: Then I will wait too.'],{names,f1:1,done:tell})}
  if(late){const B=L[0],C=!talks(B)?L.find(talks):null;return mk('grieflate',{B,...(C?{C}:{})},[griefLine(B,'B',n),C?'C: I know, {B}. Me too.':null],{names,f1:1,done:tell})}
  let X=L.slice(0,beloved?3:P(.5)?2:1);if(!X.some(talks)){const t=L.find(talks)||shuf(G().active()).find(c=>talks(c)&&here(c)&&!X.includes(c)&&met(c,X[0]));if(t)X=[X[0],t]}
  const K=['B','C','D'],cs={},raw=[];X.forEach((c,i)=>cs[K[i]]=c);if(beloved)raw.push(rnd(['H: Before we go on, a moment for {A}.','H: Nobody is starting anything yet. First, {A}.']));
  if(!talks(X[0])&&X[1]&&talks(X[1]))raw.push(griefLine(X[0],'B',n),'C: I know, {B}. Me too.');
  else{X.forEach((c,i)=>raw.push(griefLine(c,K[i],n)));if(X.length===2&&talks(X[0]))raw.push('B: '+(known()&&P(.4)?HOPE:rnd(COMFORT)))}
  if(beloved)raw.push(tone()===0?rnd(['H: Their chair stays where it is. Nobody moves the chair.','H: I left the light on by their door. It can stay on.','H: We start when everybody is ready. Not before.']):'H: That is a lot of flowers. I did not know we had that many flowers.');
  return mk('grief',cs,raw,{names,f1:1,heavy:1,done:tell})}
/* one scene for everybody who has not been mourned yet: each of them (three at most) by somebody who knew them */
function mourning(ns){if(!ns.length)return null;if(ns.length===1)return grief(ns[0],'dead');const cs={},raw=[],told=[],used=new Set(),K=['B','C','D'],A=G().active().filter(c=>here(c)&&(talks(c)||own(c,7,{B:ns[0]}))),all=ns.map(nm),list=all.slice(0,-1).join(', ')+' and '+all[all.length-1];
  raw.push(rnd(['H: Before we go on, a moment for ','H: Nobody is starting anything yet. First, '])+list+'.');
  for(const n of ns){if(told.length>=3)break;const c=missers(n).find(c=>here(c)&&!used.has(c.n))||A.filter(c=>met(c,by(n))&&!used.has(c.n)).sort((a,b)=>feel(b.n,n)-feel(a.n,n))[0];if(!c)continue;const k=K[told.length],l=griefLine(c,k,n);if(!l)continue;used.add(c.n);cs[k]=c;raw.push(l.replace(/\{A\}/g,nm(n)));told.push([n,c.n])}
  if(told.length<2)for(const c of gentle(A.filter(c=>talks(c)&&!used.has(c.n))).slice(0,1)){const k=K[told.length];cs[k]=c;raw.push(k+': I hardly knew some of them. I wanted to.')}
  raw.push(rnd(['H: Their chairs stay where they are. Nobody moves the chairs.','H: I left the light on by their doors. It can stay on.','H: That is a lot of flowers. I did not know we had that many flowers.']));
  return mk('grief',cs,raw,{f1:1,heavy:1,done:()=>{ns.forEach(n=>{const q=S.lost[n],c=(told.find(z=>z[0]===n)||[])[1];if(!q)return;q.sp=1;q.by=c?[c]:[];if(c)S.tend[c]=S.ck+2;note([n,...q.by],c?`${nm(n)} died, and ${nm(c)} missed them more than anyone.`:`${nm(n)} died.`,c&&sweet(c)===n?`${nm(c)} lost ${nm(n)}.`:c?`${nm(c)} misses ${nm(n)}.`:null,3,'gone|'+n,'sad',{open:true})})}})}
/* gone for more than one season: it goes deeper, not back to the start. Once a season, no new headline. */
function still(n){const q=S.lost[n],L=missers(n).filter(here),B=L.find(talks);if(!B)return null;const Q=L.find(c=>!talks(c));
  return mk('still',{B,...(Q?{C:Q}:{})},['B: '+(sweet(B.n)===n?STILLHEART:(G().SEA.num-q.s>1?STILL2:STILL)[style(B)]),Q?griefLine(Q,'C',n):null],{names:{A:nm(n)},f1:1,done:()=>{q.y=G().SEA.num}})}
/* the machine said no: whoever is closest says so, right there. At most two of them. */
function failed(z){load();const g=G(),out=[],used=new Set();for(const n of (z&&z.failed||[]).slice().sort((a,b)=>missers(b).length-missers(a).length)){if(out.length>=2)break;const L=missers(n).filter(c=>here(c)&&talks(c)&&!used.has(c.n)),B=L.find(c=>near(c.n,n))||L[0];if(!B||!(near(B.n,n)||feel(B.n,n)>=1.9))continue;used.add(B.n);const C=out.length?null:gentle(shuf(g.active())).find(c=>c!==B&&here(c)&&talks(c)&&met(c,B)),long=S.lost[n]&&S.lost[n].s<g.SEA.num-1,q=S.lost[n];
    const s=mk('stillno',{B,...(C?{C}:{})},['B: '+(sweet(B.n)===n?rnd(['I brought your scarf, {A}. I will hold on to it a bit longer.',STILLHEART]):long?rnd([(G().SEA.num%2?STILL2:STILL)[style(B)],...NOTYET[style(B)]]):rnd(NOTYET[near(B.n,n)?'heart':style(B)]||NOTYET.sweet)),C?'C: '+rnd(['Come on. We will come back together next time.','I will stand next to you when they try again.','You do not have to say anything. Come and sit with us.']):null,rnd(['H: We try again next season. I will keep the manual open.','H: It said no today. It did not say never. I read that page twice.','H: One try, once a season. I will be here for the next one, and so will the machine.'])],{names:{A:nm(n)},f1:1,big:0,bg:'recovery',done:()=>{S.tend[B.n]=S.ck+1;if(q)q.y=g.SEA.num}});if(s)out.push(s)}return out}
const NOTYET={heart:['I had a whole evening planned for when {A} walked out of there.','I practised what I would say to {A}. I will keep practising.'],shy:['I had my arms open already. For {A}.','I thought that if I looked away, it would work. It did not work.'],proud:['I saved {A} the second best seat. It can wait. I suppose that I can, too.','I do not cry. There is dust down here. Look at all this dust.'],grump:['Stupid machine. ... Try again. Please.','I got up early for this. I would get up early again.'],brainy:['I knew that it could say no. Knowing it did not help.','I read the manual as well. There is no page about this part.'],loud:['Come on, {A}! ... Come on. ... Please.','I had a welcome shout ready. It was going to be a big one.'],joker:['I had a joke ready for {A}. It is about a glue gun. I will save it.','I would say something funny now. Give me a minute.'],sweet:['I made {A} a welcome sign. I will keep it dry until next time.','We will be here next time, {A}. All of us. In the same spot.']};
/* the Loser Box and being stuck are much less of a tragedy */
function missLight(n,why){const L=missers(n).filter(c=>here(c)&&talks(c));if(!L.length)return null;const B=L[0],A=by(n);
  const raw=why==='box'?rnd([['B: Hello, {A}! Can you hear me in there? I am knocking! Knock back!','H: *a small knock comes from the box*'],['B: I slid a cookie under the lid of the Loser Box for {A}. I hope that they find it in the dark.'],['B: It is a bit dull with {A} in the box. Only a bit.'],['B: {A} has been in the box for a while now. I told them the news through the lid. They laughed at the bit about the soup.'],['B: I am saving my dessert for {A}. One for every episode. It is getting to be a very large pile.']]):rnd([['B: I went to visit {A} today. We waved. It was nice.'],['B: {A} is still stuck. I brought them a magazine.'],['B: {A} says hello, by the way. They are not going anywhere.']]);
  return mk('misslight',{B},raw,{names:{A:nm(n)},done:()=>pts(B.n,n,.3)})}
function reunion(n){const q=S.lost[n],A=by(n),B=(q.by||[]).map(by).find(c=>here(c)&&c!==A);const done=()=>{delete S.lost[n];S.tend[B.n]=0;bump(n,B.n,.5)};if(!B)return null;
  const lv=sweet(n)===B.n,a=talks(A),b=talks(B),D=q.why==='dim';let raw;
  if(!b){const C=a?null:shuf(G().active()).find(c=>here(c)&&talks(c)&&met(c,A));raw=[`=B: ${own(B,'hug',{B:n})||'*runs straight to {A}*'}`,a?'A: '+({grump:'All right. All right. ... Do not stop yet.',proud:'Of course I came back. ... You may hold on for a moment longer.',shy:'Oh! Hello! I missed you, too.',brainy:'That is the longest hug that I ever counted. Do not stop.',joker:'I should go away more often! I am joking. I am never doing that again.',loud:'I missed you! I missed you so much! Look at you!'}[style(A)]||'I missed you too. Every day. *holds on*'):null,C?'C: Look at the two of them. I am not crying. You are crying.':null];return mk('reunion',{A,B,...(C?{C}:{})},raw,{keep:['A'],f1:1,done:()=>{done();note([n,B.n],`${A.name} came back, and ${B.name} was overjoyed.`)}})}
  raw=lv?['B: You came back. You really came back.',a?'A: I heard you talking to me the whole time.':null,'B: I did not say anything out loud.',a?'A: I know.':null]:rel(B.n,n)<0?['B: Oh. It is you. I did not notice that you were gone.',a?'A: Somebody told me that you kept my chair free.':null,'B: Somebody talks too much.']:
    rnd([['B: {A}! You are back! I counted every episode!',a?'A: How many was it?':null,'B: Too many.'],['B: Do not ever do that again.',a?(D?'A: Fall into a portal? I will do my best.':'A: I did not do it on purpose.'):null,'B: I mean it. I ran out of tissues.'],['B: I had a whole speech ready for when you came back. I have forgotten all of it.',a?'A: Say the short one.':null,'B: Hello, {A}.'],['B: Hold still. Let me look at you.',a?'A: Do I look different?':null,'B: You look like you are here. That is all I wanted.']]);
  if(!a)raw.push('A: '+'');raw=raw.filter(r=>r&&r!=='A: ');
  return mk('reunion',{A,B},raw,{keep:['A'],f1:1,done:()=>{done();note([n,B.n],`${A.name} came back, and ${B.name} was overjoyed.`,lv?`${A.name} and ${B.name} are together again.`:null,4,'love|'+pk(n,B.n),'happy')}})}

/* ---------- another dimension ---------- */
@@DIMS@@
@@LURE@@
@@SWIRL@@
function portal(){const g=G(),sea=g.SEA,on=new Set(g.teams.flatMap(t=>t.chars.map(c=>c.n)));const arcs=window.CARCS&&CARCS.busy?CARCS.busy():new Set();
  const pool=shuf(g.active().filter(c=>here(c)&&talks(c)&&!on.has(c.n)&&!S.mad[c.n]&&!arcs.has(c.n)&&!tender(c.n)&&!(sea.bonk&&sea.bonk.n===c.n)));let A=null,B=null;
  for(const c of pool){const b=missers(c.n).find(x=>here(x)&&talks(x))||g.active().find(x=>x!==c&&talks(x)&&here(x)&&met(x,c));if(b){A=c;B=b;break}}if(!A)return null;
  const lu=(LURE.find(([t])=>tags(A.n).includes(t))||[0,'It is only a little hole. What is the worst that could happen?'])[1],d=rnd(DIMS.filter(q=>g.BGS[q[0]]!==undefined));if(!d)return null;
  const from=sea.ep,back=Math.min(from+(sea.eps-from>2&&P(.4)?3:2),sea.eps),nth=(S.pn||0)%4;
  const op=['H: Attention, everyone. There is a glowing hole in the floor. Please do not go near it.','H: Slight delay, everybody. There is a hole in the world again. It is next to the snacks.','H: Does anybody else hear humming? Oh. Oh no. It is one of those holes.','H: Nobody lean on that wall, please. It is not a wall today.'][nth],
   mid=['H: And {A} has left the dimension. Somebody write that down.','H: There goes {A}. All the way through.','H: And it has closed. With {A} on the other side.','H: Everybody step back. Further. That was {A}.'][nth];
  const sc=mk('portal',{A,B},[op,'A: '+lu,'B: {A}, no! Come back!',mid,'B: Can we get them back?',S.pn?'H: It opened again the last time. We wait, and we leave a light on.':'H: I do not know. We wait. And we leave a light on.'],
    {f1:1,heavy:1,sea:1,fg:(xs,s)=>{if(!s.gone){const x=xs.A;swirl(x+(x>480?70:-70),400,40)}else swirl(xs.A,400,Math.max(6,46-(performance.now()/1000-s.gone)*14))},
     done:()=>{S.pn=(S.pn||0)+1;sea.dim={n:A.n,bg:d[0],from,back};S.lost[A.n]={why:'dim',t:S.ck,s:sea.num};S.tend[B.n]=S.ck+2;note([A.n,B.n],`A portal opened, and ${A.name} was pulled into another dimension.`,`Nobody knows where ${A.name} is.`,5,'dim|'+A.n,'surprised',{open:true})}});
  if(sc)sc.lines[2].on=()=>{sc.gone=performance.now()/1000;sc.hide={A:360}};return sc}
function meanwhile(){const q=G().SEA.dim,A=by(q.n);if(!A)return null;const w=(DIMS.find(d=>d[0]===q.bg)||[0,'nothing makes sense'])[1],k=kindOf(q.n);
  const raw=loner(q.n)?['A: No voting. No shouting. No people at all.','A: *sighs happily*','A: I hope that nobody finds me.']:q.n==='Cactus'?['A: It is very quiet here. Good.','A: ... It is too quiet here.','A: Somebody could knock.']:S.mad[q.n]?MAD[k].alone:q.seen?rnd([['A: I said good night to everybody. Then I remembered.','A: I said it anyway.'],['A: Day two. Or day nine. The sky does not change here.','A: I wonder who has my chair.']]):['A: Hello? Is anybody here?','A: It is so strange here, and '+w+'.','A: They will come and get me soon. Any minute now.','A: ... Any minute now.'];
  return mk('meanwhile',{A},raw,{bg:q.bg,trip:true,cap:'Meanwhile, in another dimension',names:{P:petOf(q.n)},done:()=>{q.seen=(q.seen||0)+1}})}
function dimBack(){const sea=G().SEA,q=sea.dim,A=by(q.n);if(!A){sea.dim=null;return null}const fr=missers(q.n).find(c=>here(c)&&talks(c))||G().active().find(c=>c!==A&&here(c)&&talks(c));
  const quiet=loner(q.n),cs={A};if(fr)cs.B=fr;const mad=!!S.mad[q.n];
  return mk('dimback',cs,[rnd(['H: Everybody stand back! The hole is open again!','H: It is humming again. Something is coming through. Someone is coming through.','H: Quick, over here! The hole is back!']),fr?'B: {A}! You are home!':'',...(quiet?['A: Oh. Already?',fr?'B: You were gone for ages! Were you not lonely?':'','A: It was the best holiday of my life.']:mad?[...MAD[kindOf(q.n)].show]:[...rnd([['A: You waited for me! It felt like years!',fr?'B: It felt like that here, too.':''],['A: There was nobody there. I kept saving a seat for you anyway.',fr?'B: We saved one for you.':''],['A: Is it still the same season? Do I still have a chair?',fr?'B: You do. Nobody was allowed near it.':'']])]).filter(Boolean)],
    {f1:1,sea:1,names:{P:petOf(q.n)},fg:mad&&kindOf(q.n)==='pebble'?pebble:null,done:()=>{sea.dim=null;delete S.lost[q.n];S.alone[q.n]=0;if(mad)S.mad[q.n].t=1;if(fr)bump(q.n,fr.n,.5);note(fr?[q.n,fr.n]:[q.n],`${A.name} came home from the other dimension`+(quiet?', and slightly wished it had taken longer.':mad?', a little strange after so long alone.':'.'),mad?`${A.name} came home a little strange.`:`${A.name} is home again.`,mad?4:3,'dim|'+q.n,'happy')}})}

/* ---------- alone for too long ---------- */
/* show: somebody notices. alone: nobody is there to notice. cure: company helps. tic: slips into everyday lines */
@@MAD@@
const WIST={shy:'It is so quiet that I can hear myself worry.',proud:'I have nobody to be better than. It is less fun than I thought.',grump:'I told everybody to leave me alone. They were not supposed to do it.',brainy:'I have been talking to myself. I am running out of questions.',loud:'Hello! ... It echoes. I used to like that.',joker:'I told myself a joke. I saw the end coming.',sweet:'I saved a seat next to me. It is still saved.'};
@@MADBY@@
@@KIND@@
/* whoever goes a bit mad next does it differently from the last ones */
const newKind=n=>{const u=S.mku=(S.mku||[]),k0=kindOf(n),all=Object.keys(MAD),k=!u.slice(-3).includes(k0)?k0:all.find(k=>!u.slice(-3).includes(k))||k0;u.push(k);if(u.length>6)u.shift();return k};
const petOf=n=>['Gerald','Susan','Little Ted','Beatrice'][Math.floor(luck('pet'+n)*4)];
@@PEB@@
const fgFor=n=>kindOf(n)==='pebble'?pebble:null;
function madShow(n){const A=by(n),B=missers(n).concat(shuf(G().active())).find(c=>c!==A&&here(c)&&talks(c)&&met(c,A));if(!B)return null;return mk('mad',{A,B},MAD[kindOf(n)].show,{names:{P:petOf(n)},fg:fgFor(n),done:()=>{S.mad[n].t=1;note([n,B.n],`${A.name} had been alone for too long, and turned a little strange.`,`${A.name} has gone a little mad.`,4,'mad|'+n,'surprised',{open:true})}})}
function madCure(n){const A=by(n),B=gentle(missers(n).filter(c=>here(c)&&talks(c)&&c!==A).slice(0,5))[0]||gentle(shuf(G().active())).find(c=>c!==A&&here(c)&&talks(c)&&met(c,A));if(!B)return null;return mk('cure',{A,B},MAD[kindOf(n)].cure,{names:{P:petOf(n)},done:()=>{delete S.mad[n];S.alone[n]=0;bump(n,B.n,1);note([n,B.n],`${B.name} kept ${A.name} company, and ${A.name} felt like themselves again.`,`${B.name} helped ${A.name} feel better.`,4,'mad|'+n,'happy')}})}
function wist(n){const A=by(n),B=shuf(G().active()).find(c=>c!==A&&here(c)&&talks(c)&&met(c,A));if(!B||!talks(A))return null;return mk('wist',{A,B},['A: '+WIST[style(A)],rnd(['B: Is this seat taken?','B: Do you want some company?','B: Move over a bit. There.']),rnd(['A: No. Please. Sit down.','A: I was hoping that somebody would ask.'])],{done:()=>{S.wist[n]=S.ck;S.alone[n]=Math.max(0,(S.alone[n]||0)-1);bump(n,B.n,.4)}})}
/* alone in the Loser Box: only when the box holds nobody else */
function boxMad(n){const A=by(n);return mk('boxmad',{A},S.mad[n]?MAD[kindOf(n)].alone:['A: '+WIST[style(A)]],{bg:'elim',cap:'Meanwhile, in the Loser Box',names:{P:petOf(n)},done:()=>{if(S.mad[n])S.mad[n].b=1;S.wist[n]=S.ck}})}
/* a little of it slips out in whatever they say (called from stut in index.html; never in stories, grief or love) */
function tic(t,c){if(!S||!c||!S.mad[c.n]||!t||t.startsWith('*')||t.length>90||!P(.3))return t;return t+' '+rnd(MAD[kindOf(c.n)].tic).split('{P}').join(petOf(c.n))}

/* ---------- love ---------- */
@@SPARK@@
@@ASK@@
/* after a date that neither of them wanted to end */
const ASKD={shy:'A: {B}? About that evening. I keep thinking about it. I like you. There. I said it.',proud:'A: {B}. That evening. I have had many fine evenings. That was the only one that I would do again. I like you.',grump:'A: That date. It was all right. It was the best one. I like you, all right? Do not make me say it twice.',brainy:'A: I have gone over the evening with you, {B}, forty times. I cannot find a mistake in it. I like you.',loud:'A: {B}! I have not stopped smiling since our date! My face hurts! I like you!',joker:'A: I told everybody about our date, {B}. I left out the soup. I did not leave out that I like you.',sweet:'A: I kept the little candle from our table, {B}. I like you. I think that I did before the candle.'};
@@YES@@
@@NO@@
const NOA={shy:'A: Friends is good. I am going to go and look at a wall for a bit. A friendly wall.',proud:'A: Naturally. I was only checking.',grump:'A: Fine. Good. I am going for a walk. A long one.',brainy:'A: Understood. I will move you to the other list. It is also a good list.',loud:'A: Friends! Yes! I am all right! I am going to go and be all right over there!',joker:'A: Good. I had not written the wedding jokes yet.',sweet:'A: Friends is good. Friends is really good. Can I still have a hug?'};
const PAIR=[['A: I saved you the good seat.','B: That is your seat.','A: That is why it is the good one.'],['B: If you go in the Loser Box, I am mailing myself in after you.','A: That is not how mail works.','B: I will buy extra stamps.'],['B: You were very brave last time.','A: I was only brave because you were watching.','B: I had my eyes closed the whole time.'],['A: What are you thinking about?','B: You.','A: And what am I doing?','B: Asking me what I am thinking about.'],['B: Somebody left a flower on my chair.','A: Was it a good one?','B: It was a dandelion. It was perfect.','A: I know. I looked at a lot of dandelions.'],['A: Are you cold?','B: No.','A: Could you be a bit cold? I brought a blanket.','B: I am freezing.']],
 PAIRY=['A: We have been together for more than a season, and I still get nervous when you walk in.','B: I walk in slowly, so that you have time.'];
const wooable=c=>talks(c)&&c.n!=='Porcelain Doll';
const open=n=>S.love.some(l=>l.st>0&&l.st<9&&(l.a===n||l.b===n)),free=n=>!open(n);
@@OPP@@
function chem(a,b){if(a===b||family(a,b))return-9;const x=style(by(a)),y=style(by(b)),op=OPP.some(o=>o.includes(x)&&o.includes(y)&&x!==y)?.8:0;return(feel(a,b)+feel(b,a))/2+op+luck('chem'+pk(a,b))*3-1}
function pairsOf(L){const out=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i].n,b=L[j].n;if(met(L[i],L[j])&&!family(a,b)&&turned(a,b)&&!S.love.some(l=>pk(l.a,l.b)===pk(a,b)&&l.st===9))out.push([chem(a,b),a,b])}return out.sort((p,q)=>q[0]-p[0])}
/* a story in its low chapters is no time to fall in love; Sock waits until the story of the pair has ended */
const heartBusy=n=>n==='Sock'?arc(n)<6&&!(crush('Sock')):window.CARCS&&CARCS.isLead&&CARCS.isLead(n)&&arc(n)>=2&&arc(n)<5;
function becomeCouple(l){l.st=3;l.t=l.ct=S.ck;l.cs=G().SEA.num;S.love=S.love.filter(q=>q===l||q.st===3||q.st===9||![q.a,q.b].some(n=>n===l.a||n===l.b));bump(l.a,l.b,1);pts(l.a,l.b,3);note([l.a,l.b],`${nm(l.a)} and ${nm(l.b)} fell for each other.`,`${nm(l.a)} and ${nm(l.b)} fell in love.`,5,'love|'+pk(l.a,l.b),'happy')}
function askScene(l){const A=by(l.a),B=by(l.b),d=l.st===2,yes=d||feel(l.b,l.a)+luck('yes'+pk(l.a,l.b))*3>2.4;
  return mk('ask',{A,B},[...(d?[l.gone===l.a?'A: {B}? I had a long time to think, in the dark. I thought about our evening. I like you.':l.gone===l.b?'A: {B}. While you were gone, I kept thinking about our evening. I should have said it then. I like you.':ASKD[style(A)]]:ASK[style(A)]),...(yes?YES:NO)[style(B)],yes?'H: Well. That is going in the highlights.':NOA[style(A)]],{f1:1,heavy:1,fg:yes?hearts:null,done:()=>{if(yes)becomeCouple(l);else{l.st=9;l.t=S.ck;S.tend[l.a]=S.ck+2;bump(l.a,l.b,.5);note([l.a,l.b],`${A.name} confessed to liking ${B.name}. They decided to stay very good friends.`,`${B.name} only wants to be friends.`,3,'love|'+pk(l.a,l.b),'sad')}}})}
function loveScene(){const sea=G().SEA,ok=l=>[l.a,l.b].every(n=>here(by(n))&&!tender(n)),L=S.love.filter(l=>l.st===1||l.st===2);
  const ready=L.filter(l=>ok(l)&&(l.st===2?S.ck>l.t:phase(l.a,l.b)===3&&(sea.num>l.s||S.ck-l.t>=5)));
  if(ready.length)return askScene(ready.find(l=>l.st===2)||rnd(ready));
  const cp=S.love.filter(l=>l.st===3&&ok(l)&&S.ck-l.t>=3);if(cp.length&&P(.5)){const l=cp[Math.floor(Math.random()*cp.length)],yr=l.cs<sea.num&&S.ck-(l.ct||0)>=6&&l.y!==sea.num,k=yr?-1:(l.k=(l.k==null?Math.floor(Math.random()*PAIR.length):l.k+1)%PAIR.length);return mk('pair',{A:by(l.a),B:by(l.b)},yr?PAIRY:PAIR[k],{fg:hearts,done:()=>{l.t=S.ck;if(yr)l.y=sea.num}})}
  if(L.length>=2||sea.num<2&&!S.love.length&&sea.ep<4)return null;const pool=G().active().filter(c=>here(c)&&wooable(c)&&free(c.n)&&!tender(c.n)&&!heartBusy(c.n)),PR=pairsOf(pool).filter(q=>q[0]>2.2&&phase(q[1],q[2])>=2).slice(0,8);if(!PR.length)return null;
  let[,a,b]=rnd(PR);if(feel(b,a)>feel(a,b))[a,b]=[b,a];const A=by(a),C=shuf(pool).find(c=>c.n!==a&&c.n!==b&&met(c,A));if(!C)return null;
  return mk('spark',{A,C},SPARK[style(A)],{names:{B:nm(b)},done:()=>{S.love.push({a,b,st:1,s:sea.num,t:S.ck});note([a,b],`${A.name} started to have feelings for ${nm(b)}.`,`${A.name} has a crush on ${nm(b)}.`,3,'love|'+pk(a,b),'happy',{open:true})}})}
@@HEARTS@@

/* ---------- small turns in somebody's life: a flaw they work on, or something out of the blue ---------- */
@@TURN@@
function turnScene(){const sea=G().SEA,ok=n=>here(by(n))&&!tender(n),later=Object.keys(S.dev).filter(n=>{const d=S.dev[n];return!d.k&&d.s<sea.num&&ok(n)});const mate=A=>missers(A.n).find(c=>ok(c.n)&&talks(c)&&c!==A)||shuf(G().active()).find(c=>c!==A&&ok(c.n)&&talks(c)&&met(c,A));
  if(later.length){const n=rnd(later),d=S.dev[n],q=TURN.find(t=>t.id===d.id),A=by(n),B=mate(A);if(q&&B)return mk('later',{A,B},q.later,{done:()=>{d.k=1}})}
  if(S.devS===sea.num)return null;const arcs=window.CARCS&&CARCS.busy?CARCS.busy(1):new Set(),pool=shuf(G().active().filter(c=>ok(c.n)&&talks(c)&&!S.dev[c.n]&&!arcs.has(c.n)));
  const flaw=P(.5);for(const A of pool){const used=new Set(Object.values(S.dev).filter(d=>d.s>sea.num-4).map(d=>d.id)),L=TURN.filter(t=>!used.has(t.id)&&!(t.id==='spoons'&&A.n==='Spoon')&&(flaw?t.tags&&t.tags.some(x=>tags(A.n).includes(x)):!t.tags)),B=L.length&&mate(A);if(!B)continue;const q=rnd(L);
    return mk('turn',{A,B},q.on,{done:()=>{S.dev[A.n]={id:q.id,s:sea.num};S.devS=sea.num;note([A.n,B.n],q.t.replace('{A}',A.name),HEADT[q.id].replace('{A}',A.name),2,'turn|'+A.n,'happy');applyTurns()}})}return null}
const HEADT={praise:'{A} said something nice.',count:'{A} takes long walks now.',share:'{A} shared a snack.',brave:'{A} opened the creaky door.',secret:'{A} kept a secret.',lap:'{A} went for a run.',rule:'{A} broke a very small rule.',knit:'{A} took up knitting.',spoons:'{A} is afraid of soup spoons.',novel:'{A} is writing a book.',trombone:'{A} found a trombone.',cloud:'{A} is friends with a cloud.',early:'{A} saw a sunrise.'};
@@APPLY@@

/* ---------- once per episode: time together, time alone ---------- */
function tick(){const g=G(),sea=g.SEA,k=sea.num+'|'+sea.ep;if(S.tk===k)return;S.tk=k;S.ck++;
  const mix=[];g.teams.forEach(t=>t.chars.forEach((c,i)=>t.chars.slice(i+1).forEach(d=>{pts(c.n,d.n,.5);mix.push([c,d]);if(P(.4))bump(c.n,d.n,.1+Math.random()*.15)})));
  if(sea.ep>2&&window.MEET&&MEET.markMet)mix.forEach(p=>{if(!met(p[0],p[1]))MEET.markMet(p)});/* teammates get to know each other */
  /* and off screen nobody stays a stranger to everybody: whoever knows fewer than eight others meets one more now and then */
  if(sea.ep>2&&window.MEET&&MEET.markMet){const A=g.active();A.forEach(c=>{if(P(.4)&&A.filter(x=>x!==c&&met(x,c)).length<8){const o=shuf(A).find(x=>x!==c&&!met(x,c));if(o)MEET.markMet([c,o])}})}
  const dead=new Set(sea.dead||[]),box=(sea.elim||[]).filter(n=>!dead.has(n)),out={};
  /* somebody who came back and died again is lost again, and is mourned again */
  const rb=[...((sea.rez||{}).revived||[]),...((sea.rez||{}).glitched||[]).map(q=>q.n)],again=n=>{const q=S.lost[n];return!!q&&(!!q.back||q.s<sea.num&&rb.includes(n))};
  dead.forEach(n=>{if(by(n)&&(!(S.lost[n]&&S.lost[n].why==='dead')||again(n)))S.lost[n]={why:'dead',t:S.ck,s:sea.num}});
  S.love.forEach(l=>{if(l.st===1||l.st===2)[l.a,l.b].forEach(n=>{if(dead.has(n)||sea.dim&&sea.dim.n===n)l.gone=n})});
  for(const n in S.lost){const q=S.lost[n];if(q.why==='dead'&&dead.has(n)){if(q.back)delete q.back;continue}if(sea.dim&&sea.dim.n===n)continue;if(!here(by(n)))continue;if(!q.back){q.back=S.ck;S.news=S.news.filter(x=>x.k!=='gone|'+n&&!(x.k==='dim|'+n&&x.open))}else if(S.ck-q.back>2)delete S.lost[n];if(!q.sp&&q.why==='dead')delete S.lost[n]}
  if(sea.dim)out[sea.dim.n]=1;if(box.length===1)out[box[0]]=.5;if(sea.stuck&&!dead.has(sea.stuck))out[sea.stuck]=.5;
  /* somebody without a team whose every friend is gone is alone as well */
  G().active().forEach(c=>{if(out[c.n]||!talks(c)||loner(c.n))return;const F=cast().filter(x=>x!==c&&met(x,c)&&feel(c.n,x.n)>=2.2);if(!g.teams.some(t=>t.chars.includes(c))&&F.length&&!F.some(here)&&F.some(x=>dead.has(x.n)||(sea.dim&&sea.dim.n===x.n)))out[c.n]=.5});
  for(const n in out){if(!by(n)||!talks(by(n))||loner(n))continue;S.alone[n]=(S.alone[n]||0)+out[n];if(S.alone[n]>=(CLINGY.includes(n)?2:3)&&!S.mad[n])S.mad[n]={k:newKind(n),c:0}}
  for(const n in S.mad)if(!out[n]&&here(by(n)))S.mad[n].c=(S.mad[n].c||0)+1;/* company */
  for(const n in S.alone)if(!out[n]&&!S.mad[n]&&here(by(n)))delete S.alone[n];
  for(const n in S.tend)if(S.tend[n]<=S.ck)delete S.tend[n];
  save()}

/* after one of the first deaths nothing comes before the mourning, not even the vote results */
function early(){const sea=G().SEA;if(!sea||sea.ep<2)return[];load();const key=sea.num+'|'+sea.ep;tick();if(S.op===key)return[];const s=mourning((sea.dead||[]).filter(n=>S.lost[n]&&!S.lost[n].sp));return s?[s]:[]}
/* The big thing that opens this episode: one scene, or none. Asked after the vote results and launches. */
function opening(){const g=G(),sea=g.SEA;if(!sea||sea.ep<2)return[];load();const key=sea.num+'|'+sea.ep;const again=S.tk===key;tick();
  /* whoever is lost in the portal always comes home on time, whatever else happened */
  const hb=sea.dim&&(sea.ep>=sea.dim.back||sea.ep>=sea.eps)?dimBack():null,home=hb?[hb]:[];if(S.op===key)return home;
  if(sea.dimAt===undefined)sea.dimAt=P(.45)&&sea.eps-sea.ep>=3?sea.ep+Math.floor(Math.random()*2):0;
  if(dateDue())return[];
  const dead=sea.dead||[],box=(sea.elim||[]).filter(n=>!dead.includes(n)),C=[],A=f=>{const s=f();return s==='chat'?[]:s?[s]:null};let r;
  const fresh=dead.filter(n=>S.lost[n]&&!S.lost[n].sp&&!(sea.rez&&(sea.rez.failed||[]).includes(n)&&S.lost[n].s===sea.num)).sort((a,b)=>missers(b).length-missers(a).length);
  /* a death comes first, then the second half of a story, then somebody coming home */
  {const m=mourning(fresh);if(m)return home.concat(m)}/* always, and everybody in one scene */
  if(home.length)return home;
  if(window.CARCS&&(r=A(()=>CARCS.step(1))))return r;
  if(window.FIRSTS&&dead.some(n=>S.lost[n]&&S.lost[n].sp&&S.ck-S.lost[n].t>=2)&&(r=A(()=>{const L=gentle(shuf(g.active()).filter(c=>talks(c)&&here(c))),a=L[0],b=L.find(c=>c!==a&&met(a,c)),q=a&&b&&FIRSTS.laugh();return q?mk('laugh',{A:a,B:b},q.raw,{f1:1,done:q.done}):null})))return r;
  if(sea.dim){if(!(S.lost[sea.dim.n]||{}).sp&&(r=A(()=>grief(sea.dim.n,'dim'))))return r;if(P(.8)&&(r=A(meanwhile)))return r}
  else if(sea.dimAt===sea.ep&&!sea.soloOn&&(S.hv||0)<2&&(r=A(portal)))return r;
  const heavy=(S.hv||0)<2;/* after two heavy openings comes a light one */
  dead.filter(n=>S.lost[n]&&(S.lost[n].s<sea.num||S.lost[n].sp)&&S.lost[n].s<sea.num&&S.lost[n].y!==sea.num).forEach(n=>C.push([1.6,()=>still(n)]));
  Object.keys(S.lost).filter(n=>S.lost[n].back&&S.ck-S.lost[n].back<=2&&here(by(n))).forEach(n=>C.push([3.4,()=>reunion(n)]));
  Object.keys(S.mad).forEach(n=>{const m=S.mad[n],c=by(n);if(here(c)&&!tender(n))C.push(m.c>=2&&m.t?[3,()=>madCure(n)]:m.t?[0,()=>null]:[3.5,()=>madShow(n)])});
  if(box.length===1&&talks(by(box[0])||{})&&!loner(box[0])&&(S.alone[box[0]]||0)>=1&&S.ck-(S.wist[box[0]]||-9)>4)C.push([1.6,()=>boxMad(box[0])]);
  Object.keys(S.alone).filter(n=>S.alone[n]>=1&&!S.mad[n]&&here(by(n))&&S.ck-(S.wist[n]||-9)>5).forEach(n=>C.push([1.4,()=>wist(n)]));
  if(window.CARCS)C.push([11,()=>CARCS.step()]);C.push([2.2,()=>'chat']);/* and sometimes there is simply time to talk (lives.js) */
  if(heavy)C.push([2.6,loveScene]);C.push([1.5,turnScene]);if(box.length)C.push([.5,()=>missLight(rnd(box),'box')]);if(sea.stuck)C.push([.25,()=>missLight(sea.stuck,'stuck')]);
  const L=C.map(([w,f])=>[Math.random()**(1/Math.max(.001,w)),f]).sort((p,q)=>q[0]-p[0]);if(P(.85))for(const[,f]of L)if(r=A(f))return r;
  return[]}

/* After an event nobody died in: room for a story chapter or something small. One scene or none. */
function after(){const sea=G().SEA;if(!sea||sea.ep<2||sea.ep>=sea.eps)return[];load();/* right after a death there is no story */const raw=(sea.dead||[]).some(n=>S.lost[n]&&S.ck-S.lost[n].t<1);let r=!raw&&window.CARCS&&(CARCS.step(1,1)||P(.85)&&CARCS.step(0,1));if(r)return[r];const deep=(sea.dead||[]).some(n=>S.lost[n]&&S.ck-S.lost[n].t<2);if(deep||P(.65))return[];r=(P(.5)?loveScene():null)||turnScene();return r?[r]:[]}

/* ---------- Date Night: the player votes, then watches. It gets the opening to itself. ---------- */
@@PLACES@@
@@HELLO@@
@@MISHAP@@
@@ENDS@@
ENDS.ok.push(['B: You have soup on your chin.','A: You have had soup on your chin all evening.','B: Why did you not say?','A: I was enjoying myself.'],['A: I learned a lot about you tonight.','B: Such as?','A: You do not share dessert.','B: That is all there is to know.']);ENDS.bad.push(['B: I am going to walk home.','A: It is a long way.','B: That is what I like about it.'],['A: Well. Nobody was hurt.','B: The waiter was a little hurt.','A: Nobody was badly hurt.']);ENDS.great.push(['B: Look, the stars are out.','A: I have not looked up once.','B: What were you looking at?','A: ... The menu.'],['A: I saved the last bite for you.','B: I saved my last bite for you.','A: Then we both still have dessert.']);
const ENDSC={ok:[['A: The soup was cold.','B: The music stopped halfway.','A: Best night of the week.','B: Same time next season?'],['B: We did not say much tonight.','A: No.','B: I like that we do not have to.']],bad:[['A: So. The table fell over.','B: And then the waiter fell over the table.','A: You laughed so hard that you fell off the chair.','B: I would not have wanted to be there with anybody else.'],['B: That was a disaster.','A: It was our disaster.','B: Give me your hand. There is soup on it. I do not mind.']]};
@@TABLE@@
@@PCT@@
const HELLO2={shy:'I was less nervous this time. That lasted until the door.',proud:'I wore the same shine as last time. You liked it.',grump:'Same table. Same soup. I did not say that I mind.',brainy:'I still have four topics left over from last time.',loud:'We are doing it again! I told everybody! Twice!',joker:'I brought flowers this time. I only ate one.',sweet:'I kept the napkin from last time. Is that strange?'};
let DN=null;
function dateDue(){const g=G(),sea=g.SEA;load();if(!sea||sea.soloOn||sea.ep<3||sea.ep>=sea.eps||S.dn===sea.num||sea.dim&&sea.ep>=sea.dim.back)return false;if(sea.dn===undefined)sea.dn=3+(sea.eps>6?Math.floor(Math.random()*2):P(.5)?1:0);if(sea.ep<sea.dn)return false;
  /* not right after a death, or while the show is still in shock */
  if((sea.dead||[]).some(n=>S.lost[n]&&!S.lost[n].sp||S.lost[n]&&S.ck-S.lost[n].t<1)||tone()===0&&(sea.dead||[]).length)return false;return pickThree()!==null}
let P3=null;
function pickThree(){const g=G(),sea=g.SEA,k=sea.num+'|'+sea.ep;if(P3&&P3.k===k)return P3.v;P3={k,v:null};
  const pool=g.active().filter(c=>here(c)&&wooable(c)&&!S.mad[c.n]&&!tender(c.n)&&!(heartBusy(c.n)&&!sweet(c.n))),ok=(a,b)=>{const p=sweet(a),q=sweet(b);return(!p||p===b)&&(!q||q===a)};
  const all=pairsOf(pool).filter(q=>q[0]>.6&&ok(q[1],q[2])&&(phase(q[1],q[2])>=2||(S.pts[pk(q[1],q[2])]||0)>=1.5));/* nobody goes out with somebody they can't stand */if(all.length<3)return null;
  const out=[],used=new Set(),take=q=>{if(!q||used.has(q[1])||used.has(q[2]))return;used.add(q[1]);used.add(q[2]);out.push(q)};
  const kn=S.love.filter(l=>l.st>0&&l.st<9).map(l=>all.find(q=>pk(q[1],q[2])===pk(l.a,l.b))).filter(Boolean);take(rnd(kn.length?kn:[null]));take(rnd(all.slice(0,Math.max(3,all.length>>2))));for(const q of shuf(all)){if(out.length>=3)break;take(q)}
  return P3.v=out.length<3?null:out}
const DNO=[['H: Tonight is Date Night! The show is paying for one very small dinner.','H: You at home get to choose who goes. Choose wisely. Or do not. It is good television either way.'],['H: Put on something nice, everybody! It is Date Night again!','H: The table is set, and the waiter has promised to behave. All we need is two people. That is where you come in.'],['H: It is that time of the season. I have bought a candle.','H: Viewers, you decide who sits at the table. The rest of us will be hiding in the bushes.'],['H: Date Night! No points, no lava, no catapult. Only dinner.','H: You choose the couple. I will choose the soup.']];
function dateNight(cb){const g=G(),sea=g.SEA;if(!dateDue())return cb();const out=pickThree(),n=S.dnn||0;
  DN={c:shuf(out).map(q=>({a:q[1],b:q[2],chem:q[0]})),votes:[],cb,t:0,place:rnd(PLACES.filter(p=>g.BGS[p[0]]!==undefined))||['stage','Dinner on the stage','the stage'],aud:null};
  g.playStory([mk('dn',{},DNO[n%DNO.length],{bg:'stage',big:0,done:()=>{S.dnn=n+1}})],()=>g.go('datevote'))}
@@VOTE@@
function runDate(){const D=DN;if(!D)return;DN=null;const g=G(),q=D.c[D.pick],A=by(q.a),B=by(q.b),pl=D.place;
  const sw=sweet(q.a)===q.b,r=q.chem+(sw?1.5:0)+Math.random()*3-1,end=r>2.9?'great':r>.9?'ok':'bad',L=S.love.find(l=>l.st<9&&pk(l.a,l.b)===pk(q.a,q.b)),cs={A,B};
  const ph=phase(q.a,q.b),K=pk(q.a,q.b),again=(S.dd||{})[K];/* a second date remembers the first one */
  let a2=again?HELLO2[style(A)]:HELLO[style(A)],b2=again?HELLO2[style(B)]:HELLO[style(B)];if(style(A)===style(B)||!again&&ph>1&&P(.4)){const t=ph>1&&!again?own(B,ph===3?'s3':'s2',{B:q.a}):null;b2=t?'='+t:again?'Last time there was soup everywhere. I brought two napkins.':'I was hoping that you would say that. I did not know what to say either.'}
  const s1=mk('date1',{...cs},['H: '+pl[1]+', for {A} and {B}. Nobody look. Everybody is looking.','A: '+a2,b2[0]==='='?'=B: '+b2.slice(1):'B: '+b2],{bg:pl[0],trip:true,fg:table,big:0});
  const gift=again?null:own(A,2,{B:q.b}),th=again?null:own(B,14,{A:q.a}),s2=mk('date2',{...cs},[gift?'=A: '+gift:null,th?'=B: '+th:null,...MISHAP[(S.mh=((S.mh==null?Math.floor(Math.random()*MISHAP.length):S.mh)+1)%MISHAP.length)]],{bg:pl[0],fg:table,big:0});
  /* somebody with a crush on one of the two is not far away */
  const jl=S.love.find(l=>(l.st===1||l.st===2)&&![q.a,q.b].includes(l.a)&&[q.a,q.b].includes(l.b)&&here(by(l.a))),J=jl?by(jl.a):null;
  const s3=mk('date3',{...cs,...(J?{C:J}:{})},[...rnd(sw&&end!=='great'?ENDSC[end]:ENDS[end]),J?rnd(['C: I am not here. I was only passing by. Behind this bush. For an hour.','C: I am happy for them. I am. Is there any soup left?']):null],{bg:pl[0],fg:table,done:()=>{S.dn=g.SEA.num;(S.dd=S.dd||{})[K]={s:g.SEA.num,n:(again?again.n:0)+1,e:end};const n=`${A.name} and ${B.name}`,k='love|'+pk(q.a,q.b);pts(q.a,q.b,3);
    if(end==='great'){bump(q.a,q.b,1.2);if(sw){L.t=S.ck;note([q.a,q.b],`${n} had another wonderful date.`)}else if(L&&ph>1){becomeCouple(L);S.hist[S.hist.length-1].text=`${n} went on a date, and came back holding hands.`}else{S.love=S.love.filter(l=>!(l.st===1&&(l.a===q.a||l.a===q.b)));S.love.push({a:q.a,b:q.b,st:ph>1?2:1,s:g.SEA.num,t:S.ck});note([q.a,q.b],`${n} went on a date, and neither of them wanted it to end.`,`${n} had a perfect date.`,4,k,'happy',{open:true})}}
    else if(end==='ok'){bump(q.a,q.b,.6);note([q.a,q.b],`${n} went on a date, and came back `+(sw?'closer than ever.':'as good friends.'),sw?null:`${n} went on a date.`,2,k,'happy')}
    else{bump(q.a,q.b,sw?.3:-.3);note([q.a,q.b],`${n} went on a date. It was a disaster, with soup.`,sw?null:`${n} had a terrible date.`,3,k,'surprised')}}});
  s3.end={great:end==='great'};g.playStory([s1,s2,s3],D.cb)}
/* a new season: nobody stays behind in another dimension */
function season(prev){load();DN=null;P3=null;const p=prev&&prev.sea;/* somebody who died in the finale is mourned this season */if(p&&p.num)(p.dead||[]).forEach(n=>{if(by(n)&&!S.lost[n])S.lost[n]={why:'dead',t:S.ck,s:p.num}});save()}
/* the newest things that happened between contestants, same shape as CARCS.recap */
function recap(n=2){load();return S.hist.slice(-n).reverse().map(h=>({id:'bond',title:'Friends and hearts',who:h.who.slice(0,3),done:false,season:h.season,ep:h.ep,text:h.text,past:[]}))}
/* headlines for the news recap (recap.js): only the latest about each couple or person */
function news(){load();return S.news.map(({k,...n})=>({...n}))}

window.BONDS={_luck:luck,early,failed,near,closest,gentle,opening,after,dateDue,tic,dateNight,season,recap,news,missers,feel,rel,phase,rival,style,sweet,crush,tender,mourn,gain,loner,kindOf,chem,met,family,caption,mk,_scene:{grief,still,portal,meanwhile,dimBack,madShow,madCure,wist,boxMad,loveScene,askScene,turnScene,reunion,missLight},get S(){return load()},get DN(){return DN},_reset(){S=null;DN=null;P3=null}};
try{G().SCN.datevote=voteScene;applyTurns()}catch(e){console.error(e)}
})();
