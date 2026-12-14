/* The cast grows over time (Dave), plus season rule twists.
   - A new player starts with 20 contestants. Every later season brings 3 to 5 newcomers until everyone has joined.
   - Season 1 opens with "Meet the Cast": everyone introduces themselves in small groups, with a little banter
     (first impressions), which counts as those pairs meeting. Later seasons introduce only the newcomers.
   - Familiar conversations only happen between contestants who have met (CAST.familiar, used by castRoles and
     the commentators). Players from before this update keep everyone, and everyone they had counts as met.
   - Most seasons have a rule twist, explained by the host after the intros (CAST.rule*).
   Save: pop_cast {v, legacy, joined:{name:season it joined (0 = before this update)}, s1 (season 1 intro done)}.
   SEA.rule holds the season's rule id. Read with defaults, never cleared (SAVES.md). */
(function(){
const G=()=>window.__game;
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const START=20,MUST=['Banana','Sock','TV Remote','Toaster','Trophy'];/* the first-launch intro shows these */

let C=null;
function legacyPlayer(){try{if(localStorage.getItem('pop_season'))return true;const m=JSON.parse(localStorage.getItem('pop_meet')||'{}')||{};return(m.n||0)>0||(m.mix||0)>0}catch(e){return false}}
function load(){if(C)return C;try{C=JSON.parse(localStorage.getItem('pop_cast')||'null')}catch(e){C=null}
  if(C&&typeof C==='object'){C.joined=C.joined&&typeof C.joined==='object'?C.joined:{};return C}
  const R=G().ROSTER.filter(c=>!c.off);
  if(legacyPlayer()){C={v:1,legacy:1,joined:{},s1:1};R.forEach(c=>C.joined[c.n]=0)}
  else{C={v:1,legacy:0,joined:{},s1:0};starters(R).forEach(c=>C.joined[c.n]=1)}
  save();return C}
function save(){try{localStorage.setItem('pop_cast',JSON.stringify(C))}catch(e){}}
function starters(R){const g=G(),talk=c=>!g.VOICE[c.n]&&g.RULES[c.n]!=='emoji';
  const must=R.filter(c=>MUST.includes(c.n)),rest=shuf(R.filter(c=>!MUST.includes(c.n)));
  const out=must.slice();for(const c of rest){if(out.length>=START)break;if(!talk(c)&&out.filter(x=>!talk(x)).length>=3)continue;out.push(c)}return out}
/* who is in the game right now: unjoined contestants are left out of active() */
function apply(){const J=load().joined;G().ROSTER.forEach(c=>{c.unjoined=!c.off&&!(c.n in J)})}
const joined=c=>c&&(c.n in load().joined);

/* ---------- meeting record (shared with meet.js, pop_meet.met) ---------- */
function met(a,b){if(!a||!b||a===b)return true;const J=load().joined;if(load().legacy&&J[a.n]===0&&J[b.n]===0)return true;
  return!!(window.MEET&&MEET.met&&MEET.met(a,b))}
/* all contestants in a scene's cast know each other (host and the Loser Box don't count) */
function familiar(cs){const L=Object.values(cs||{}).filter(Boolean);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(!met(L[i],L[j]))return false;return true}
function markMet(list){if(window.MEET&&MEET.markMet)MEET.markMet(list)}

/* ---------- the start of a season ---------- */
/* returns the contestants to introduce this season, and marks newcomers as joined */
function season(S){const c=load(),R=G().ROSTER.filter(x=>!x.off);
  if(!c.s1){c.s1=1;save();apply();return{first:true,list:R.filter(joined)}}
  const left=shuf(R.filter(x=>!joined(x)));if(!left.length){apply();return{first:false,list:[]}}
  const n=Math.min(left.length,3+Math.floor(Math.random()*3)),news=left.slice(0,n);news.forEach(x=>c.joined[x.n]=S&&S.num||1);save();apply();
  return{first:false,list:news}}
const introOf=c=>window.MEET&&MEET.introOf?MEET.introOf(c):`Hi! I'm ${c.name}.`;
const reactOf=(c,x)=>window.MEET&&MEET.reactOf?MEET.reactOf(c,x):`Nice to meet you, ${x.name}!`;
const talks=c=>!G().VOICE[c.n]&&G().RULES[c.n]!=='emoji';
function line(who,s,cs){const g=G(),c=cs[who];return{who,say:who==='host'?(g.hostTx?g.hostTx(s):s):(g.stut?g.stut(s,c):s)}}
/* "Meet the Cast": small groups of two or three, each saying hello, then a reaction or two */
const OPEN1=['Welcome to the very first season of Points or Perish! Before anything else, let\'s meet the cast. Everybody say who you are!','Contestants! You\'re all strangers right now. Let\'s fix that. Introduce yourselves!'];
const NEXT=['Lovely. Next!','Thank you! Who\'s next?','Great. Keep them coming!','Okay! Next pair!','Moving along!'];
const CLOSE1=['That\'s everybody! Now you all know each other. Sort of.','Wonderful. I\'ve forgotten all your names already. Let\'s go!'];
const OPENN=n=>[`We have ${n} brand new contestant${n>1?'s':''} this season! Come on out and say hello.`,`Everybody, meet the new faces! ${n} of them, fresh and not dead yet.`];
const VET=['Welcome! Watch out for the Loser Box.','Oh, a new one! Hi, {X}! Don\'t stand near me during events.','Hi, {X}! I\'ve been here since season one. Ask me anything.','Fresh meat! I mean, welcome, {X}!','Hi, {X}. It\'s dangerous here. You\'ll love it.'];
function introScenes(info,bg){const L=info.list.filter(Boolean);if(!L.length)return[];const out=[];const vets=G().active().filter(c=>!L.includes(c)&&talks(c)&&!c.dead);
  const groups=[];const q=shuf(L);while(q.length)groups.push(q.splice(0,q.length===3||q.length===4&&Math.random()<.5?Math.min(3,q.length):2));
  groups.forEach((gr,gi)=>{const cs={},lines=[],keys=['A','B','C'];gr.forEach((c,i)=>cs[keys[i]]=c);
    if(gi===0)lines.push(line('host',info.first?rnd(OPEN1):rnd(OPENN(L.length)),cs));else if(Math.random()<.5)lines.push(line('host',rnd(NEXT),cs));
    gr.forEach((c,i)=>lines.push(line(keys[i],introOf(c),cs)));
    /* first impressions: someone in the group reacts to someone else */
    const sp=gr.filter(talks);if(gr.length>1&&sp.length){const a=sp[0],b=gr.find(x=>x!==a);lines.push(line(keys[gr.indexOf(a)],reactOf(a,b),cs));
      if(Math.random()<.5&&talks(b))lines.push(line(keys[gr.indexOf(b)],reactOf(b,a),cs))}
    if(!info.first&&vets.length&&Math.random()<.8){const v=rnd(vets),k='D';cs[k]=v;lines.push(line(k,rnd(VET).split('{X}').join(gr[0].name),cs));markMet([v,gr[0]])}
    markMet(gr);
    if(gi===groups.length-1&&info.first)lines.push(line('host',rnd(CLOSE1),cs));
    out.push({id:'cast:intro',bg:bg||'lobby',cs,lines,meet:true})});
  return out}

/* ---------- season rule twists (Dave: most new seasons have new rules) ---------- */
const RULESET={
 classic:{name:'Classic Rules',say:['Same rules as always! Win events, score points, and don\'t get voted into the Loser Box.'],react:['Finally, something normal.','Classic. I like classic.']},
 double_back:{name:'Double Trouble',say:['New rule! In the second half of the season, every event is worth DOUBLE points.','So if you\'re losing, don\'t give up. If you\'re winning, also don\'t give up.'],react:['Double points? I\'m saving my energy until then.','So the first half doesn\'t matter?','It matters a LITTLE.']},
 two_out:{name:'Two Out',say:['New rule! Every time a team votes, TWO contestants go into the Loser Box.','The Loser Box is getting crowded. Get comfy.'],react:['TWO? That\'s twice as many!','I\'d better be nice to everybody. Starting now.']},
 long_season:{name:'Long Haul',say:['New rule! This season has EIGHT episodes, not six.','More events, more danger, more fun. For me.'],react:['Eight? My legs already hurt.','More episodes means more chances to win!']},
 no_ties:{name:'No Ties',say:['New rule! No more ties. If an event ends in a tie, NOBODY gets points.','So try to actually win. Please.'],react:['No participation stickers?','Harsh. Fair, but harsh.']},
 underdog:{name:'Underdog Bonus',say:['New rule! Whichever team is behind gets one bonus point every time they win an event.','I love a comeback. Ratings love a comeback.'],react:['So losing is GOOD now?','Losing is never good. But now it\'s a little less bad.']}
};
const RIDS=Object.keys(RULESET);
/* pick this season's rule: season 1 is classic; later seasons usually get a twist, never the same one twice in a row */
function pickRule(S,prevRule){if(!S)return'classic';if(S.num<=1)return'classic';if(Math.random()<.2)return'classic';
  const L=RIDS.filter(r=>r!=='classic'&&r!==prevRule);return rnd(L)}
function applyRule(S){if(S.rule==='long_season')S.eps=8}
function ruleScene(S,bg){const R=RULESET[S.rule]||RULESET.classic,cs={},t=G().active().filter(c=>talks(c)&&!c.dead);const sp=shuf(t);
  const lines=[line('host',S.num<=1?'Now, the rules!':'Now, this season\'s rules!',cs)];R.say.forEach(s=>lines.push(line('host',s,cs)));
  const A=sp.find(a=>true),B=sp.find(b=>b!==A&&met(A,b));if(A){cs.A=A;lines.push(line('A',R.react[0],cs))}if(B&&R.react[1]){cs.B=B;lines.push(line('B',R.react[1],cs))}if(R.react[2])lines.push(line('host',R.react[2],cs));
  return{id:'cast:rules',bg:bg||'stage',cs,lines,rules:S.rule}}
/* points and votes */
function points(S,pts,res,teams){if(!S||!S.rule)return pts;let p=pts.slice();
  if(S.rule==='double_back'&&S.ep>Math.ceil(S.eps/2))p=p.map(x=>x*2);
  if(S.rule==='no_ties'&&res&&res.winner===-1)p=p.map(()=>0);
  if(S.rule==='underdog'&&res&&res.winner>=0&&teams&&teams[res.winner].score<teams[1-res.winner].score)p[res.winner]+=1;
  return p}
function outs(S,n,tm){if(S&&S.rule==='two_out')return Math.min(2,tm.chars.length-1);return n}
function ruleName(S){return S&&S.rule&&RULESET[S.rule]?RULESET[S.rule].name:''}

window.CAST={load,apply,joined,met,familiar,season,introScenes,RULESET,pickRule,applyRule,ruleScene,points,outs,ruleName,_reset(){C=null;localStorage.removeItem('pop_cast')}};
})();
