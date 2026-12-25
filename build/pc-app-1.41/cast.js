/* The cast grows over time (Dave), plus season rule twists.
   - A new player starts with 20 contestants. Every later season brings exactly four newcomers until everyone has joined. Nobody votes on them.
   - Season 1 has no newcomers: the first four are the reward for getting to season 2.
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
const START=20,NEWS=4,MUST=['Banana','Sock','TV Remote','Toaster','Trophy','Battery','Good Cat','Evil Cat'];/* the first-launch intro shows these */

let C=null;
function legacyPlayer(){try{if(localStorage.getItem('pop_season'))return true;const m=JSON.parse(localStorage.getItem('pop_meet')||'{}')||{};return(m.n||0)>0||(m.mix||0)>0}catch(e){return false}}
function load(){if(C)return C;try{C=JSON.parse(localStorage.getItem('pop_cast')||'null')}catch(e){C=null}
  if(C&&typeof C==='object'){C.joined=C.joined&&typeof C.joined==='object'?C.joined:{};
   /* who has already introduced themselves (1.34): saves from before count everyone who has joined, once Meet the Cast has played */
   if(!C.intro||typeof C.intro!=='object'){C.intro={};if(C.s1||C.legacy)Object.keys(C.joined).forEach(n=>C.intro[n]=1);save()}return C}
  const R=G().ROSTER.filter(c=>!c.off);
  if(legacyPlayer()){C={v:1,legacy:1,joined:{},s1:1,intro:{}};R.forEach(c=>{C.joined[c.n]=0;C.intro[c.n]=1})}
  else{C={v:1,legacy:0,joined:{},s1:0,intro:{}};starters(R).forEach(c=>C.joined[c.n]=1)}
  save();return C}
function save(){try{localStorage.setItem('pop_cast',JSON.stringify(C))}catch(e){}}
function starters(R){const g=G(),talk=c=>!g.VOICE[c.n]&&g.RULES[c.n]!=='emoji';
  const must=R.filter(c=>MUST.includes(c.n)),rest=shuf(R.filter(c=>!MUST.includes(c.n)));
  const out=must.slice();for(const c of rest){if(out.length>=START)break;if(!talk(c)&&out.filter(x=>!talk(x)).length>=3)continue;out.push(c)}return out}
/* who is in the game right now: unjoined contestants are left out of active() */
function apply(){const J=load().joined;G().ROSTER.forEach(c=>{c.unjoined=!c.off&&!(c.n in J)})}
const joined=c=>c&&(c.n in load().joined);
/* joined in season 2 or later (not a starter, not from before this update) */
const isNew=c=>{const v=c&&load().joined[c.n];return typeof v==='number'&&v>1};

/* ---------- meeting record (shared with meet.js, pop_meet.met) ---------- */
function met(a,b){if(!a||!b||a===b)return true;const J=load().joined;if(load().legacy&&J[a.n]===0&&J[b.n]===0)return true;if(old(a)&&old(b))return true;
  return!!(window.MEET&&MEET.met&&MEET.met(a,b))}
/* here before this season began: two of those are no strangers any more, whether they ever talked or not */
const old=c=>{const j=load().joined[c&&c.n],s=G().SEA;return typeof j==='number'&&!!s&&s.num>1&&j<s.num};
/* all contestants in a scene's cast know each other (host and the Loser Box don't count) */
function familiar(cs){const L=Object.values(cs||{}).filter(Boolean);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(!met(L[i],L[j]))return false;return true}
function markMet(list){if(window.MEET&&MEET.markMet)MEET.markMet(list)}

/* ---------- the start of a season ---------- */
/* returns the contestants to introduce this season, and marks newcomers as joined */
function season(S){const c=load(),R=G().ROSTER.filter(x=>!x.off);
  /* season 1 can start twice, when the game was closed before the first team pick: still no newcomers then */
  if(!c.s1||S&&S.num<=1){c.s1=1;save();apply();return{first:true,list:R.filter(joined)}}
  /* the same for a later season: its newcomers were already chosen */
  const cur=R.filter(x=>S&&c.joined[x.n]===S.num);if(cur.length){apply();return{first:false,list:cur}}
  const left=shuf(R.filter(x=>!joined(x)));if(!left.length){apply();return{first:false,list:[]}}
  const news=left.slice(0,NEWS);news.forEach(x=>c.joined[x.n]=S&&S.num||1);save();apply();
  return{first:false,list:news}}
/* introductions happen once per contestant (Dave, 1.34): the first-launch intro, a debut pitch, Meet the Cast or a meet circle */
const introduced=c=>!!(c&&load().intro&&load().intro[c.n]);
function markIntro(list){const I=load().intro||(C.intro={});let ch=0;(list||[]).forEach(c=>{if(c&&!I[c.n]){I[c.n]=1;ch=1}});if(ch)save()}
const introOf=c=>window.MEET&&MEET.introOf?MEET.introOf(c):`Hi! I'm ${c.name}.`;
const reactOf=(c,x)=>window.MEET&&MEET.reactOf?MEET.reactOf(c,x):`Nice to meet you, ${x.name}!`;
const talks=c=>!G().VOICE[c.n]&&G().RULES[c.n]!=='emoji';
function line(who,s,cs){const g=G(),c=cs[who];return{who,say:who==='host'?(g.hostTx?g.hostTx(s):s):(g.stut?g.stut(s,c):s)}}
/* "Meet the Cast": small groups of two or three, each saying hello, then a reaction or two */
const OPEN1=['Welcome to the very first season of Points or Perish! Before anything else, let\'s meet the cast. Everybody say who you are!','Contestants! You\'re all strangers right now. Let\'s fix that. Introduce yourselves!'];
const NEXT=['Lovely. Next!','Thank you! Who\'s next?','Great. Keep them coming!','Okay! Next pair!','Moving along!'];
const CLOSE1=['That\'s everybody! Now you all know each other. Sort of.','Wonderful. I\'ve forgotten all your names already. Let\'s go!'];
const OPENN=n=>[`We have ${n} brand new contestant${n>1?'s':''} this season! Come on out and say hello.`,`Everybody, meet the new faces! ${n} of them, still in their wrapping.`];
const VET=['Welcome! Watch out for the Loser Box.','Oh, a new one! Hi, {X}! Don\'t stand near me during events.','Hi, {X}! I\'ve been here since season one. Ask me anything.','Fresh meat! I mean, welcome, {X}!','Hi, {X}. It\'s dangerous here. You\'ll love it.'];
function introScenes(info,bg){const all=info.list.filter(Boolean),L=info.first?all.filter(c=>!introduced(c)):all;/* newcomers always say hello */if(!info.first)markIntro(all);if(!L.length)return[];const out=[];const vets=G().active().filter(c=>!L.includes(c)&&talks(c)&&!c.dead);
  const groups=[];const q=shuf(L);while(q.length)groups.push(q.splice(0,info.first?(q.length===4?2:3):2));
  groups.forEach((gr,gi)=>{const cs={},lines=[],keys=['A','B','C'];gr.forEach((c,i)=>cs[keys[i]]=c);
    if(gi===0)lines.push(line('host',info.first?rnd(OPEN1):rnd(OPENN(L.length)),cs));else if(!info.first&&Math.random()<.5)lines.push(line('host',rnd(NEXT),cs));
    gr.forEach((c,i)=>lines.push(line(keys[i],introOf(c),cs)));
    /* first impressions: someone in the group reacts to someone else */
    const sp=gr.filter(talks);if(!info.first&&gr.length>1&&sp.length){const a=sp[0],b=gr.find(x=>x!==a);lines.push(line(keys[gr.indexOf(a)],reactOf(a,b),cs));
      if(Math.random()<.5&&talks(b))lines.push(line(keys[gr.indexOf(b)],reactOf(b,a),cs))}
    if(!info.first&&vets.length&&Math.random()<.8){const v=rnd(vets),k='D';cs[k]=v;lines.push(line(k,rnd(VET).split('{X}').join(gr[0].name),cs));markMet([v,gr[0]])}
    markMet(gr);
    if(gi===groups.length-1&&info.first)lines.push(line('host',rnd(CLOSE1),cs));
    /* season 1: a group counts as introduced once it has been on screen */
    if(info.first)lines[lines.length-1].on=()=>markIntro(gr);
    out.push({id:'cast:intro',bg:bg||'lobby',cs,lines,meet:true})});
  return out}

/* season 1, right before the first team pick: how the show works, in short (Dave) */
const HOW=['Here is how it works. You pick a team, and every episode one of your teammates plays an event.','Win events to score points. After six episodes, the team with the most points wins the season!','That is all you need to know. Time to pick your team!'];
function howScene(bg){return{id:'cast:how',bg:bg||'lobby',cs:{},lines:HOW.map(s=>line('host',s,{}))}}

/* ---------- season rule twists (Dave: most new seasons have new rules) ---------- */
const RULESET={
 classic:{name:'Classic Rules',say:['Same rules as always! Win events, score points, and don\'t get voted off.'],react:['Finally, something normal.','Classic. I like classic.'],more:[['No twist? I do not trust it.','That is the twist.'],['I know these rules! I know all of them!','There are two of them.'],['Good. I only just learned the old ones.','They are the old ones.']]},
 double_back:{name:'Double Trouble',say:['New rule! In the second half of the season, every event is worth double points.','So if you\'re losing, don\'t give up. If you\'re winning, also don\'t give up.'],react:['Double points? I\'m saving my energy until then.','So the first half doesn\'t matter?','It matters a little.']},
 two_out:{name:'Two Out',say:['New rule! Every time a team votes, two contestants have to go, not one.','Look at the person next to you. Now look at the other one.'],react:['Two? That\'s twice as many!','I\'d better be nice to everybody. Starting now.']},
 long_season:{name:'Long Haul',say:['New rule! This season has eight episodes, not six.','More events, more danger, more fun. For me.'],react:['Eight? My legs already hurt.','More episodes means more chances to win!']},
 no_ties:{name:'No Ties',say:['New rule! No more ties. If an event ends in a tie, nobody gets points.','So try to actually win. Please.'],react:['No participation stickers?','Harsh. Fair, but harsh.']},
 underdog:{name:'Underdog Bonus',say:['New rule! Whichever team is behind gets one bonus point every time they win an event.','I love a comeback. Ratings love a comeback.'],react:['So losing is good now?','Losing is never good. But now it\'s a little less bad.']}
};
const RIDS=Object.keys(RULESET);
/* pick this season's rule: season 1 is classic; later seasons usually get a twist, never the same one twice in a row */
function pickRule(S,prevRule){if(!S)return'classic';if(S.num<=1)return'classic';if(Math.random()<.2)return'classic';
  const L=RIDS.filter(r=>r!=='classic'&&r!==prevRule);return rnd(L)}
function applyRule(S){if(S.rule==='long_season')S.eps=8}
function ruleScene(S,bg){const R0=RULESET[S.rule]||RULESET.classic,R=R0.more&&S.num>1?{...R0,react:R0.more[S.num%R0.more.length]}:R0,cs={},t=G().active().filter(c=>talks(c)&&!c.dead);const sp=shuf(t);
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

/* ---------- early dialogue (Dave): when the usual scenes are for friends, two contestants who haven't met get acquainted ----------
   Fills a story slot that the who-has-met gate left empty. Playing one counts as those two meeting. */
const STR={
 any:[
  ['A: Hi. I don\'t think we\'ve met. I\'m {A}.','B: {B}. Nice to meet you, I think.','A: So... do you come here often?','B: Only when a game show kidnaps me.'],
  ['A: Excuse me, you\'re {B}, right?','B: That\'s me! And you are...?','A: {A}. I\'ve seen you around, but we never talked.','B: Well, now we have. That was easy!'],
  ['A: Hello! I\'m {A}. What\'s your name?','B: {B}.','A: That\'s a nice name.','B: Thanks. Yours is... also a name.'],
  ['B: Hey. You look nervous.','A: I\'m {A}. I always look like this.','B: I\'m {B}. I always look like this.','A: We should stick together. Probably.'],
  ['A: Sorry, did I take your spot? I\'m {A}.','B: That\'s fine. I\'m {B}. There are plenty of spots.','A: Cool. Cool cool cool.'],
  ['A: I\'m {A}. What\'s your strategy?','B: My strategy is to not tell strangers my strategy.','A: Smart. I\'m {A}, by the way. Oh wait, I said that.','B: I\'m {B}. Now we\'re not strangers. Still not telling you.'],
  ['B: Hi! I\'m {B}. Want to be friends?','A: We just met!','B: That\'s how friends start!','A: ...Okay. I\'m {A}. Friends. On trial.'],
  ['A: Do you know what\'s going on?','B: No idea. I\'m {B}, and I never know what\'s going on.','A: I\'m {A}. Same here. Nice to meet you!']],
 pre_event:[
  ['A: Hi, I\'m {A}. Have you ever done this event before?','B: I\'m {B}. Nope. Have you?','A: Nope.','B: Great. Good luck, new friend!'],
  ['B: Excuse me, which way is the start line? I\'m {B}, by the way.','A: {A}. I think it\'s over there. Or over there.','B: Let\'s just follow the screaming.'],
  ['A: I\'m so nervous I forgot my own name. Oh wait, it\'s {A}.','B: I\'m {B}. Breathe in. Breathe out.','A: Thanks, {B}. You\'re nice for a stranger.']],
 post_event:[
  ['A: Hey, that was wild! I\'m {A}, by the way.','B: {B}. Did you see me out there?','A: I saw something out there. Was that you?','B: Sadly, yes.'],
  ['B: Nice job out there! I\'m {B}.','A: Thanks! I\'m {A}. I have no idea what I did.','B: Neither do I. But it looked good.']],
 season_start:[
  ['A: First day! I\'m {A}. Is this your first season too?','B: I\'m {B}. Every season feels like my first.','A: Let\'s survive this together.','B: Deal. Unless we\'re on different teams.'],
  ['B: Hi, I\'m {B}. I like your... everything.','A: Thanks? I\'m {A}. I like your... face.','B: I don\'t have a face.','A: I like it anyway!']],
 post_elimination:[
  ['A: That was a scary vote. I\'m {A}, by the way. I don\'t think we\'ve talked.','B: {B}. Let\'s make sure it\'s not us next time.','A: Deal.']]
};
const PH_OK=new Set(['between','season_start','pre_event','post_event','team_comp','after_team_pick','post_elimination','pre_finale','picking']);
function strangers(phases,n){const ph=phases.find(p=>PH_OK.has(p));if(!ph||n<1)return[];const g=G(),out=[];
  const t=shuf(g.active().filter(c=>talks(c)&&!c.dead&&!(g.SEA&&(g.SEA.elim||[]).includes(c.n))));
  const taken=new Set();
  for(let k=0;k<n;k++){let pr=null;for(const a of t){if(taken.has(a))continue;const b=t.find(b=>b!==a&&!taken.has(b)&&!met(a,b));if(b){pr=[a,b];break}}if(!pr)break;
    pr.forEach(c=>taken.add(c));const cs={A:pr[0],B:pr[1]};const L=(STR[ph]&&Math.random()<.6?STR[ph]:STR.any);const raw=rnd(L);
    const lines=raw.map(r=>{const w=r[0];const s=r.slice(3).replace(/\{([AB])\}/g,(m,k2)=>cs[k2].name);return line(w,s,cs)});
    markMet(pr);out.push({id:'cast:strangers',phase:ph,cs,lines})}
  return out}
window.CAST={old,load,apply,joined,isNew,strangers,met,familiar,season,introScenes,howScene,introduced,markIntro,RULESET,pickRule,applyRule,ruleScene,points,outs,ruleName,_reset(){C=null;localStorage.removeItem('pop_cast')}};
try{apply()}catch(e){}
})();
