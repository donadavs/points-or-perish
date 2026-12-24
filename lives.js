/* Talking to each other (Dave, Dec 2026: "at minimum 60 x 59 x types of interactions, one per scene type at least, plus history,
   like 3 phases, everyone should have a hobby, mini lives outside the games").
   Any contestant can talk to any other, both ways round, in every kind of scene. The words come from
     people.js   who they are: six traits, openers, answers, last words
     people2.js  their home and what they are up to there, the three stages of knowing somebody, a line for every kind of scene
     people3.js  hobbies      people4.js  team names, welcoming somebody out of the box
     pairs.js    scenes written by hand for contestants with a history
     banter.js   talking over the event that was just played, with a teammate (banter() below)
   Who talks to whom (Dave, 24 Dec 2026: teammates, most of all the ones who just competed, not two random people): mates() and hot().
   A's opener is in A's voice and about B's own traits, the answer is B's own, so every pair, every direction and every type differs.
   scene(phases,...) is asked first by pickScenes in index.html and takes about half of the slots; the older story scenes keep the rest.
   Who talks: pairs that like each other or have not had this talk yet come first. A line comes back after 12 episodes at the earliest.
   Save: pop_lives = {v, p:{A:{B:bits of the talks they have had}}, u:{"name:line":episode}, h:{name:{i (project step),s (season)}},
     c:{name:how many "know each other well" talks}, w:{pair scene number:episode}}. Read with defaults, never cleared. */
(function(){
const G=()=>window.__game,rnd=a=>a[Math.floor(Math.random()*a.length)],P=p=>Math.random()<p;
/* ---------- the books ---------- */
const parse=src=>{const o={};let k=null;(src||'').split('\n').forEach(l=>{l=l.trim();if(!l)return;if(l[0]==='#'){k=l.slice(1).trim();o[k]=[]}else if(k)o[k].push(l)});return o};
const P1=parse(window.PEOPLE_SRC),P2=parse(window.PEOPLE2_SRC),P3=parse(window.PEOPLE3_SRC),P4=parse(window.PEOPLE4_SRC),P5=parse(window.BANTER_SRC),PAIRS=[];
{let k=null;(window.PAIRS_SRC||'').split('\n').forEach(l=>{l=l.trim();if(!l)return;if(l[0]==='#'){const[a,b]=l.slice(1).split('|').map(x=>x.trim());PAIRS.push(k={a,b,L:[]})}else if(k)k.L.push(l)})}
['PEOPLE_SRC','PEOPLE2_SRC','PEOPLE3_SRC','PEOPLE4_SRC','PAIRS_SRC','BANTER_SRC'].forEach(k=>delete window[k]);
const T={};for(const n in P1){const[hab,love,fear,skill,obj,peeve]=P1[n][0].split('|').map(x=>x.trim()),[home,bg,proj]=((P2[n]||[''])[0]).split('|').map(x=>x.trim()),[hobby,did]=((P3[n]||[''])[0]).split('|').map(x=>x.trim());
  T[n]=Object.assign({hab,love,fear,skill,obj,peeve,home,bg,proj,hobby,did},(window.PEOPLE_FIX||{})[n]||{})}
const split=(t,i)=>((t||'').split(' / ')[i]||'').trim();
/* where = [book, line, half]: 'a3' people.js line 3, 'b9' the opener of people2 line 9, 'B9' the answer, 'c1' people3, 'd0'/'D0'/'d1' people4, 'e0'..'e7' banter (line 0-3, first or second half) */
function text(n,w){const k=w[0],i=+w.slice(1);if(k==='a')return(P1[n]||[])[i];if(k==='b'||k==='B'){const t=(P2[n]||[])[i];return i>=9?split(t,k==='B'?1:0):t}if(k==='c')return(P3[n]||[])[i];if(k==='e')return split((P5[n]||[])[i>>1],i&1);const t=(P4[n]||[])[i];return i===0?split(t,k==='D'?1:0):t}
const ALIAS={s1:'b6',s2:'b7',s3:'b8',hug:'d1'};
/* n's own line, said to somebody ({A} or {B} = their name, the traits are theirs too) */
function say(n,slot,o={}){const w=typeof slot==='number'?'a'+slot:ALIAS[slot]||slot;let t=text(n,w);if(!t)return null;const to=o.B||o.A,q=T[to]||{},nm=to&&G().byName(to)?G().byName(to).name:to||'';
  if(w==='a6')t=t.replace('{peeve}',q.did||q.peeve);
  t=t.replace(/\{(\w+)\}/g,(m,k)=>k==='A'||k==='B'?nm:q[k]!=null?q[k]:m);return /\{\w+\}/.test(t)?null:t.replace(/(^|[.!?] )([a-z])/g,(m,a,b)=>a+b.toUpperCase())}

/* What changes about somebody once their long story (arcs.js) is that far. t = traits, a/b/c = lines of people.js, people2.js, people3.js, no = lines they do not use any more */
const AWAY='Pigeon';/* no visits while the story runs: the home is what it is about */
const GROWN={
 'Frog':[{from:0,t:{love:'a big bowl of vegetable soup'},no:['a3','a26','b12']}],
 'Pigeon':[{from:6,t:{home:'window ledge that smells of toast'},b:{4:'Coo! Come up, {A}! Mind the crumbs! You can see everybody from here!'}}],
 'Traffic Cone':[{from:3,t:{home:'spot next to the old bench'}}],
 'Glue Stick':[{from:6,t:{obj:'list of everybody who made them laugh'},b:{1:'I am sticking in the photographs. I put them in order of the alphabet. It looked wrong.'}}],
 'Tape Measure':[{from:6,t:{hab:'say the exact number out loud'},a:{13:'Because it is true, and it still fits. Look!'},no:['e0','e5']}],
 'Magnet':[{from:6,t:{hab:'sit very still with open arms'},a:{13:'If I sit still, people come over! It is the best trick that I know!'},no:['e6']}],
 'Spoon':[{from:6,t:{hab:'listen without telling anybody',love:'somebody who pulls up a chair'},a:{13:'It is manners, dear. And people stay for so much longer.'},no:['e0','e4','e7']}],
 'Hamster':[{from:6,t:{hab:'leave the pantry open',peeve:'a locked cupboard'},a:{13:'If it is open, somebody always comes in! That is better than a snack!'}}],
 'Hourglass':[{from:6,t:{fear:'a day with nobody in it'},no:['a15']}],
};
const LINESET={a:P1,b:P2,c:P3},off=new Set();
function grown(){if(!window.CARCS||!CARCS.stage)return;for(const n in GROWN)for(const r of GROWN[n])if(!r.on&&CARCS.stage(n)>=r.from){r.on=1;Object.assign(T[n]||{},r.t||{});for(const k in LINESET)for(const i in r[k]||{})if(LINESET[k][n])LINESET[k][n][i]=r[k][i];(r.no||[]).forEach(w=>off.add(n+':'+w.toLowerCase()))}}

/* ---------- save ---------- */
let S=null;
function load(){if(S)return S;try{S=JSON.parse(localStorage.getItem('pop_lives')||'null')}catch(e){S=null}if(!S||typeof S!=='object'||Array.isArray(S))S={v:1};for(const k of ['p','u','h','c','w'])if(!S[k]||typeof S[k]!=='object')S[k]={};return S}
function save(){try{localStorage.setItem('pop_lives',JSON.stringify(S))}catch(e){}}
const ck=()=>BONDS.S.ck||0,REST=12;
const had=(a,b)=>((S.p[a]||{})[b]||0);

/* ---------- the kinds of talks between any two ---------- */
/* id, lines (who+where), when. st = stage of knowing each other, f = how much A likes B */
const TALK=[
 ['hello',['Ab6','Bb6','Aa1','Ba13'],q=>!q.k],
 ['habit',['Aa1','Ba13','Aa28'],q=>1],['present',['Aa2','Ba14'],q=>q.f>0],['fear',['Aa3','Ba15','Aa28'],q=>1],['teach',['Aa4','Ba16','Aa24'],q=>1],['borrow',['Aa5','Ba17','Aa25'],q=>1],
 ['slip',['Aa6','Ba18','Aa26'],q=>q.st>1],['dream',['Aa11','Ba19','Aa27'],q=>q.st>1&&!q.r],['secret',['Aa12','Ba20'],q=>q.st>1&&q.f>1&&!q.r],
 ['along',['Aa8','Ba21'],q=>q.st>1&&q.f>1.4&&!q.r],['trust',['Aa9','Ba22'],q=>q.st>2&&q.f>1.8&&!q.r],['tease',['Aa10','Ba23'],q=>q.r||q.st>2&&q.f<0],
 ['warm',['Ab7','Bb7'],q=>q.st===2&&!q.r&&q.f>0],['close',['Ab8','Bb8'],q=>q.st===3&&!q.r&&q.f>2.4&&q.g>2.4&&(S.c[q.a]||0)<3&&(S.c[q.b]||0)<3],
 ['hobby',['Ac1','|A little later','Bc2','Ac3'],q=>q.st>1&&!q.r]];
const BIT={};TALK.forEach((t,i)=>BIT[t[0]]=1<<i);
const KINDS=TALK.length;
/* Sock's best line waits until the search for the pair is over */
/* what they are hiding is no secret any more once their long story has begun */
const blocked=(n,w)=>off.has(n+':'+w.toLowerCase())||w==='a12'&&window.CARCS&&CARCS.stage&&CARCS.stage(n)>=0||n==='Sock'&&w==='b8'&&window.CARCS&&CARCS.stage&&CARCS.stage('Sock')<4||(S.u[n+':'+w]!=null&&ck()-S.u[n+':'+w]<REST);
/* people who only watched the machine; the answers of all the others are about coming back themselves */
const LOOK=['Mug','Toaster','TV Remote','Computer Monitor','TV','Battery','Domino','Thimble','Stamp','Spoon','Toothbrush','Umbrella','Plunger','Evil Cat'];

/* ---------- building a scene ---------- */
function line(k,n,w,o){const g=G(),t=say(n,w,o);if(!t)return null;return{who:k,say:g.RULES[n]==='emoji'?g.emojiSafe(t):o.tic?BONDS.tic(t,g.byName(n)):t}}
function build(id,A,B,seq,o={}){const cs={A,...(B?{B}:{})},out=[[]],used=[];let cap=[o.cap||null];
  for(const q of seq){if(q[0]==='|'){out.push([]);cap.push(q.slice(1));continue}const k=q[0],w=q.slice(1),me=k==='A'?A:B,to=k==='A'?B:A;if(blocked(me.n,w))return null;const l=line(k,me.n,w,{B:to?to.n:null,tic:o.tic});if(!l)return null;if(window.FIRSTS&&!FIRSTS.okText(l.say))return null;out[out.length-1].push(l);used.push(me.n+':'+w)}
  used.forEach(u=>S.u[u]=ck());
  const L=out.map((lines,i)=>{const s={id:'life:'+id,bg:o.bg||G().hang(),cs:{...cs},lines};for(const k in s.cs)if(!lines.some(l=>l.who===k)&&!B)delete s.cs[k];if(o.trip)s.trip=true;if(cap[i])s.fg=()=>BONDS.caption(cap[i]);return s});
  const end=L[L.length-1].lines;end[end.length-1].on=()=>{try{if(o.done)o.done();if(B){MEETm([A,B]);BONDS.gain(A.n,B.n,1,o.like!=null?o.like:.15)}save()}catch(e){console.error(e)}};
  if(o.recap){L[0].recap=o.recap;L[0].recapW=2}return L}
const MEETm=cs=>window.MEET&&MEET.markMet&&MEET.markMet(cs);
const here=c=>c&&!c.dead&&G().active().includes(c)&&T[c.n]&&!c.glitch;
const info=(A,B)=>({a:A.n,b:B.n,st:BONDS.phase(A.n,B.n),f:BONDS.feel(A.n,B.n),g:BONDS.feel(B.n,A.n),r:BONDS.rival(A.n,B.n),k:BONDS.met(A,B)});
/* one conversation between two of these: new talks and good friends first */
function talk(L,o={}){L=L.filter(c=>here(c)&&!BONDS.tender(c.n));const C=[];
  for(const A of L)for(const B of L){if(A===B||o.ok&&!o.ok(A,B))continue;const q=info(A,B),m=had(A.n,B.n),met=BONDS.met(A,B);
    for(const t of TALK){if(!met&&t[0]!=='hello'||t[0]==='hobby'&&o.short||!t[2](q))continue;const seen=m&BIT[t[0]];if(seen&&(t[0]==='hello'||t[0]==='close'||t[0]==='warm'))continue;
      let w=(o.hot&&(o.hot.includes(A)||o.hot.includes(B))?3:1)*(seen?.12:1)*(1+Math.max(0,Math.min(4,q.f))*.6)*(t[0]==='close'||t[0]==='warm'?5:t[0]==='tease'||t[0]==='hobby'?1.6:t[0]==='hello'?.35:1);C.push([Math.random()**(1/w),A,B,t])}}
  C.sort((a,b)=>b[0]-a[0]);
  for(const[,A,B,t]of C.slice(0,40)){const r=build(t[0],A,B,t[1],{...o,tic:!['close','warm','hello'].includes(t[0]),like:t[0]==='tease'?.05:t[0]==='slip'?.05:t[0]==='present'||t[0]==='trust'?.3:.15,
      recap:t[0]==='close'?`${A.name} and ${B.name} became close friends.`:null,done:()=>{(S.p[A.n]=S.p[A.n]||{})[B.n]=had(A.n,B.n)|BIT[t[0]];if(t[0]==='close'){S.c[A.n]=(S.c[A.n]||0)+1;S.c[B.n]=(S.c[B.n]||0)+1}}});if(r)return r}
  return[]}
/* a scene written by hand for two who have a history */
function pair(L){const C=PAIRS.map((q,i)=>[i,q,G().byName(q.a),G().byName(q.b)]).filter(([i,q,a,b])=>L.includes(a)&&L.includes(b)&&here(a)&&here(b)&&BONDS.met(a,b)&&!BONDS.tender(a.n)&&!BONDS.tender(b.n)&&!(q.a==='Sandwich'&&q.b==='Hamster'&&window.CARCS&&CARCS.stage('Sandwich')>=6)&&!(S.w[i]!=null&&ck()-S.w[i]<45));if(!C.length)return[];
  const nw=C.filter(q=>S.w[q[0]]==null),[i,q,A,B]=rnd(nw.length?nw:C),g=G(),cs={A,B};const lines=q.L.map(l=>{const k=l[0],t=l.slice(3);return k==='H'?{who:'host',say:g.hostTx(t)}:{who:k,say:g.RULES[cs[k].n]==='emoji'?g.emojiSafe(t):t}});
  if(window.FIRSTS&&lines.some(l=>!FIRSTS.okText(l.say)))return[];S.w[i]=ck();lines[lines.length-1].on=()=>{MEETm([A,B]);BONDS.gain(A.n,B.n,1.5,.2);save()};return[{id:'life:pair',bg:g.hang(),cs,lines}]}
/* a day off: at home, or visiting. One step of somebody's project a season. The people with a long story finish that first. */
const poss=n=>n+(/s$/.test(n)?"'":"'s");
const step=n=>{const h=S.h[n]||{i:0,s:0},sea=G().SEA.num;return h.i<3&&h.s<sea&&!(window.CARCS&&CARCS.homeWaits&&CARCS.homeWaits(n))?h.i+1:0};
function home(L,when='Day off'){const g=G(),O=L.filter(c=>here(c)&&!BONDS.tender(c.n)&&!(c.n===AWAY&&window.CARCS&&CARCS.stage(c.n)>=0&&CARCS.stage(c.n)<6)&&T[c.n].bg&&g.BGS[T[c.n].bg]).map(c=>[(step(c.n)?1:0)+Math.random(),c]).sort((a,b)=>b[0]-a[0]).slice(0,8);
  for(const[,B]of O){const st=step(B.n),V=L.filter(c=>c!==B&&here(c)&&!BONDS.tender(c.n)&&BONDS.met(c,B)&&BONDS.phase(c.n,B.n)>1&&BONDS.feel(c.n,B.n)>1).sort(()=>Math.random()-.5)[0],o={bg:T[B.n].bg,trip:true,cap:when+', at '+poss(B.name)+' home',done:()=>{if(st)S.h[B.n]={i:st,s:g.SEA.num}}};
    const r=V&&P(.8)?build('visit',V,B,['Bb4','Ab5',...(st?['Bb'+st]:[]),'Aa28'],o):st?build('home',B,null,['Ab'+st],o):null;if(r)return r}
  return[]}
/* "opener / answer" lines for one kind of scene */
function duo(id,a,b,i,o={}){for(let n=0;n<30;n++){const A=rnd(a),B=rnd(b);if(!A||!B||A===B||!here(A)||!here(B)||!BONDS.met(A,B)||BONDS.tender(A.n)&&!o.sad||o.ok&&!o.ok(A,B))continue;const r=build(id,A,B,['Ab'+i,'BB'+i],o);if(r)return r}return[]}

/* ---------- teammates ---------- */
/* who just played the last event, if they are still around */
const hot=()=>(G().P||[]).map(q=>q.c).filter(here);
const mates=(A,B)=>G().teams.some(t=>t.chars.includes(A)&&t.chars.includes(B));
/* the event that just ended, talked over by somebody who played it and a teammate. Mostly in the player's own team. Not after a death.
   busy = the contestants of a story scene that follows right after: not the same two again. */
function banter(busy=[]){const g=G(),sea=g.SEA,r=g.ev&&g.ev.result;if(!sea||sea.soloOn||!r||!window.BONDS||window.FIRSTS&&FIRSTS.sober()||g.P.some(q=>q.c&&q.c.dead))return[];load();grown();BONDS.S;
  const w=r.winner>=0?r.winner:-1,own=P(g.demoState.get().mode==='cpu'?.65:.5)?0:1;
  for(const i of [own,1-own]){const C=g.P[i]&&g.P[i].c;if(!here(C)||!g.teams[i].chars.includes(C)||busy.includes(C)||BONDS.tender(C.n))continue;
    const M=g.teams[i].chars.filter(c=>c!==C&&here(c)&&!BONDS.tender(c.n)&&!busy.includes(c)).map(c=>[Math.random()**(1/(1+Math.max(0,Math.min(4,BONDS.feel(C.n,c.n))))),c]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
    for(const m of M){let s=null;
      if(!BONDS.met(C,m))s=talk([C,m],{short:1});/* two who never met say hello first */
      else if(w<0)s=duo('after',[m],[C],13,{ok:sayable});
      else{const me=w===i?0:1,says=(n,q)=>/\b(we|i|you) (won|lost)\b/i.test(text(n,q)||''),/* not both of them announcing the result, if there is another line */
          pick=(n,k,no)=>{const F=[2*k,2*k+1].sort(()=>Math.random()-.5).map(q=>'e'+q).filter(q=>!blocked(n,q));return no&&F.find(q=>!says(n,q))||F[0]},t=pick(m.n,2+me),c=t&&pick(C.n,me,says(m.n,t));if(!c||!t)continue;
        s=build('banter',C,m,P(.5)?['A'+c,'B'+t]:['B'+t,'A'+c])}
      if(s&&s.length){s.forEach(q=>{if(!q.trip&&g.bgFor)q.bg=g.bgFor('post_event')});return s}}}
  return[]}
/* B's answer may talk about winning or losing: only if that is what happened */
function sayable(A,B){const g=G(),r=g.ev&&g.ev.result,w=r&&r.winner>=0?r.winner:-1,t=text(B.n,'B13')||'',i=g.P.findIndex(q=>q.c===B);return!(/\b(won|win|first place|victory)\b/i.test(t)&&i!==w)&&!(/\b(lost|lose|second place)\b/i.test(t)&&(w<0||i===w))}

/* ---------- which scene now? ---------- */
const SHARE={between:.8,team_comp:.7,season_start:.6,picking:.5,after_team_pick:.6,team_naming:.55,pre_event:.5,mid_event:.35,post_event:.5,post_elimination:.45,early_return:.6,resurrection:.5,pre_finale:.5,season_end:.5};
function scene(phases,n,ev){const ph=phases[0],g=G(),sea=g.SEA;if(!sea||!window.BONDS||!(ph in SHARE)||!P(SHARE[ph]))return[];load();grown();BONDS.S;const L=g.active().filter(here),tm=g.teams.map(t=>t.chars.filter(here)),any=()=>rnd(tm.filter(t=>t.length>1))||[],team=p=>{const t=P(p)?any():[];return t.length?t:L};
  const at=r=>{(r||[]).forEach(s=>{if(g.bgFor&&!s.trip)s.bg=g.bgFor(ph)});return r||[]},old=c=>{try{return(CAST.load().joined[c.n]||0)<sea.num}catch(e){return true}};
  switch(ph){
   case'between':{const t=team(.85),o={hot:hot()};let r=[];if(P(.35))r=pair(t);if(!r.length&&P(.3))r=home(t);if(!r.length)r=talk(t,o);return r.length?r:talk(L,o)}
   case'team_comp':{const t=any();let r=P(.35)?pair(t):[];return r.length?r:talk(t)}
   case'season_start':{if(sea.num<2)return[];const o=L.filter(old);if(P(.5)){const r=home(o,'Over the break');if(r.length)return r}return at(duo('start',o,o,9))}
   case'picking':case'after_team_pick':{const t=any();return at(duo('teams',t,t,10))}
   case'team_naming':{const t=(g.NM&&tm[g.NM.i])||tm[0]||[];for(let k=0;k<12;k++){const A=rnd(t),B=rnd(t);if(!A||A===B||!BONDS.met(A,B))continue;const r=build('name',A,B,['Ad0','BD0']);if(r)return at(r)}return[]}
   case'pre_event':{if(sea.soloOn)return[];const t=any();return at(duo('before',t,t,11))}
   case'mid_event':{const p=g.P.map(q=>q.c).filter(here);const r=P(.7)?duo('mid',tm.flat(),p,12,{ok:mates}):[];return r.length?r:p.length===2?duo('mid',p,p,12):[]}
   case'post_event':{const r=g.ev&&g.ev.result,w=r&&r.winner>=0?r.winner:-1,p=g.P.map(q=>q.c).filter(here);if(sea.ep<sea.eps&&!sea.soloOn&&w>=0&&P(.35)&&tm[1-w].length>1)return at(duo('vote',tm[1-w],tm[1-w],14));
     return at(duo('after',tm.flat(),p,13,{ok:(A,B)=>mates(A,B)&&sayable(A,B)}))}
   case'post_elimination':return at(out(sea.lastOut));
   case'early_return':{const B=g.byName(sea.lastRet);return here(B)?at(solo(BONDS.missers(B.n).concat(L).find(c=>here(c)&&c!==B&&BONDS.met(c,B)),B,'d1')):[]}
   case'resurrection':return at(back());
   case'pre_finale':return sea.soloOn?[]:at((t=>duo('finale',t,t,17))(team(.7)));
   case'season_end':{const t=team(.7);return at(duo('end',t,t,18,{ok:A=>!(/lost nobody/i.test(text(A.n,'b18')||'')&&(sea.dead||[]).length)}))}}
  return[]}
function solo(A,B,w){if(!A)return[];const s=build('one',A,B,['A'+w]);if(s)s.forEach(q=>q.cs={A,B});return s||[]}
/* somebody was just voted out: only from those who miss them, and a death is something else (firsts.js, bonds.js) */
function out(n){load();const g=G(),c=g.byName(n);if(!c||(g.SEA.dead||[]).includes(n))return[];const M=BONDS.missers(n).filter(x=>here(x)&&x!==c);if(!M.length)return[];return duo('out',M.slice(0,2),M.length>1?M.slice(0,5):g.active(),15,{sad:1})}
/* the machine has run, and it brought somebody back */
function back(){const g=G(),z=g.SEA.rez;if(!z)return[];const bk=[...(z.revived||[]),...(z.glitched||[]).map(q=>q.n)];if(!bk.length)return[];const L=g.active().filter(c=>here(c)&&!bk.includes(c.n)&&!(window.FIRSTS&&FIRSTS.green(c))),r=duo('machine',L,L.filter(c=>LOOK.includes(c.n)),16);if(!r.length)return[];
  const R=bk.map(g.byName).find(c=>c&&!c.glitch&&!LOOK.includes(c.n)&&T[c.n]);if(R&&(!window.FIRSTS||FIRSTS.tone()>0)&&!blocked(R.n,'B16')){const l=line('C',R.n,'B16',{B:r[0].cs.A.n});if(l){const e=r[0].lines[1];r[0].cs.C=R;l.on=e.on;delete e.on;r[0].lines.push(l);S.u[R.n+':B16']=ck()}}return r}

window.LIVES={scene,banter,mates,say,out,talk,pair,home,duo,TALK,T,PAIRS,KINDS,text,get S(){return load()},_reset(){S=null}};
})();
