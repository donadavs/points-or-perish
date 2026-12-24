/* The first times (Dave, Dec 2026).
   - THE FIRST DEATHS shock everybody. Nobody jokes about a death until nearly the whole cast are veterans who have seen
     contestants go and come back many times. After that only newcomers, friends and sweethearts are shaken.
   - THE LOSER BOX is shown for the first time in season 1, at the first elimination. Before that nobody mentions it.
   - THE RESURRECTION MACHINE is a secret until the first season opening after somebody has died. Until then nobody
     mentions it, and nobody expects the dead to come back.
   Save: pop_firsts = {v, deaths, rez, box, mach, p:{name:{d (deaths seen), r (returns seen)}}, k:[deaths already counted]}.
     A save from before this file works out from its season number what its cast has seen. Read with defaults, never cleared.
   Old text is kept out by okText()/okScene(); say(), pickScenes(), startArc(), playStory() and the commentary ask it. */
(function(){
const G=()=>window.__game;
/* a random one that has not been used lately (the last 90 lines are remembered), so nothing comes back too soon */
const hs=x=>{let h=7;for(const c of JSON.stringify(x))h=(h*31+c.charCodeAt(0))|0;return(h>>>0).toString(36)};
function rnd(a){const w=a.length>1&&(typeof a[0]==='string'||Array.isArray(a[0])&&typeof a[0][0]==='string');if(!w)return a[Math.floor(Math.random()*a.length)];load();const L=S.rl=Array.isArray(S.rl)?S.rl:[],k=a.map(hs),n=k.map(h=>L.lastIndexOf(h)),m=Math.min(...n),C=a.map((x,i)=>i).filter(i=>n[i]===m),i=C[Math.floor(Math.random()*C.length)];L.push(k[i]);if(L.length>90)L.splice(0,L.length-90);return a[i]}
const VD=8,VR=5;/* a veteran has seen this many deaths and returns */
let S=null;
function load(){if(S)return S;let o=null;try{o=JSON.parse(localStorage.getItem('pop_firsts')||'null')}catch(e){}
  if(!o||typeof o!=='object'||Array.isArray(o)){o={v:1,deaths:0,rez:0,box:0,mach:0,p:{},k:[]};let sv=null,J={};try{sv=JSON.parse(localStorage.getItem('pop_season')||'null')}catch(e){}try{J=(JSON.parse(localStorage.getItem('pop_cast')||'{}')||{}).joined||{}}catch(e){}
    const s=sv&&sv.sea,n=s&&s.num||0;
    if(n>1){o.box=o.mach=1;o.deaths=4*(n-1);o.rez=3*(n-1);const seen=j=>Math.max(0,n-Math.max(1,j||1));for(const c in J)o.p[c]={d:seen(J[c])*4,r:seen(J[c])*2};o.old=n}
    else if(n===1){o.deaths=(s.dead||[]).length;o.box=(s.elim||[]).length||s.ep>1?1:0;o.k=(s.dead||[]).map(x=>'1|'+s.ep+'|'+x)}}
  if(!o.p||typeof o.p!=='object')o.p={};if(!Array.isArray(o.k))o.k=[];['deaths','rez','box','mach'].forEach(k=>o[k]=+o[k]||0);return S=o}
const save=()=>{try{localStorage.setItem('pop_firsts',JSON.stringify(S))}catch(e){}};
const per=n=>{load();return S.p[n]||(S.old&&!joinedLate(n)?{d:4*(S.old-1),r:2*(S.old-1)}:{d:0,r:0})};
function joinedLate(n){try{const J=CAST.load().joined;return (J[n]||0)>1}catch(e){return false}}
const vet=n=>{const q=per(n);return q.d>=VD&&q.r>=VR},rookie=n=>per(n).r<1;/* has never seen anybody come back */
const known=()=>!!load().mach,box=()=>!!load().box;
/* 0: the first deaths, the show stops. 1: still sad every time. 2: nearly everybody is a veteran. */
function tone(){load();if(S.deaths<3||!S.rez)return 0;const A=G().active();if(!A.length)return 1;return A.filter(c=>vet(c.n)).length>=A.length*.8?2:1}

const listed=L=>{const a=L.map(c=>c.name);return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]};
/* ---------- keeping old lines out until their time ---------- */
/* Retired (the checkers, Dec 2026): the box already opens at the Big Opening, and nobody needs a tour after the debut and the reveal.
   The after-event scenes about a death that never played (see KIND and VETS) go too, so the Collection can be completed. */
const RETIRED=['season_end_box','x3_se_box_open','x3_ss_machine_tour','x3_ss_box_tour'];
/* somebody died in this episode */
const today=()=>{load();const s=G().SEA;return!!s&&S.k.some(k=>k.startsWith(s.num+'|'+s.ep+'|'))};
/* the show stays quiet after one of the first deaths, until the event of the next episode is over: no gags, no old joke scenes */
const sober=()=>{load();const s=G().SEA;return!!(S.sob&&s&&S.sob===s.num)};
const wake=()=>{load();if(S.sob){delete S.sob;save()}};
const revealNow=()=>{load();const s=G().SEA;return!!(s&&S.base===s.num)};
/* contestants without words are never cast into somebody else's sentence */
function okVoice(sc,cs){const g=G();return!(sc.lines||[]).some(l=>{const c=cs[l.who],r=(sc.roles||{})[l.who]||{};if(!c||!g.VOICE[c.n]||r.name||r.name_in)return false;const s=String(l.say).replace(/\*[^*]*\*/g,'').trim();return!!s&&!/^\{\w+\.\w+\}$/.test(s)})}
const MACH=/resurrect|reviv|recovery cent|back from the dead|back to life|glue gun|unsquish/i,MACH2=/\bmachine\b/i,OTHER=/vending|washing|pinball|time machine|coffee|claw|snack machine|arcade|candy|gum|slot machine|popcorn|fog machine|snow machine|ice cream|copy machine|espresso|bubble machine|tilt/i;
const DEATH=/\b(die[ds]?|dying|dead|death\w*|deadly|perish(ed|es)?|afterlife|funeral|flattened|squished|ghost of)\b/i,IDIOM=/dead (tired|end|battery|batteries|serious|silent|quiet|heat|centre|center|line)|batteries? (is|are) dead|die laughing|dying to/gi;
const BOX=/loser box|catapult|out of the box|in the box|into the box|\bthe lid\b/i;
const clean=t=>String(t).replace(/Points or Perish/g,'').replace(IDIOM,'');
function okText(t,o={}){if(typeof t!=='string')return true;const x=clean(t);if(!known()&&(MACH.test(x)||(MACH2.test(x)&&!OTHER.test(x))))return false;if(!box()&&BOX.test(x))return false;if(!o.death&&tone()<2&&DEATH.test(x))return false;return true}
/* a scene from the story pool: sc has lines and roles, maybe a phase and a background */
/* a line that names somebody who has not joined the show yet */
let strK='',strR=null;const stranger=sc=>{const L=G().ROSTER.filter(c=>c.unjoined&&!c.off).map(c=>c.n),k=L.join('|');if(k!==strK){strK=k;strR=k?new RegExp('\\b('+k+'|'+k.toUpperCase()+')\\b'):null}return!!strR&&strR.test((sc.lines||[]).map(l=>l&&l.say||'').join(' '))};
function okScene(sc){if(!sc)return true;if(stranger(sc))return false;if(/^x\d_recap/.test(sc.id||'')&&G().SEA&&G().SEA.ep<2)return false;/* nothing to look back on yet */if(sc.id==='x3_recap_next'&&(G().seenN?G().seenN(sc.id):0)>0)return false;if(sc.id==='x3_recap_box_count'&&G().SEA&&(G().SEA.elim||[]).length<4)return false;if(sc.id==='x3_se_recovery_empty'&&G().SEA&&(G().SEA.dead||[]).length)return false;
  if((sc.lines||[]).some(l=>/\{(lead_team|trail_team)\}/.test(l&&l.say||''))&&G().teams&&G().teams.length===2&&G().teams[0].score===G().teams[1].score)return false;/* nobody is ahead */
  if(Object.values(sc.roles||{}).some(r=>r&&r.state==='not_revived')&&(tone()<2||window.BONDS&&((G().SEA.rez||{}).failed||[]).some(n=>BONDS.closest(n))))return false;/* a joke about a machine that said no: only for somebody nobody is waiting for */
  const L=(sc.lines||[]).map(l=>l&&l.say||''),t=L.join(' '),rz=sc.phase==='resurrection';if(!known()&&(rz||sc.bg==='recovery'||Object.values(sc.roles||{}).some(r=>r&&/reviv|glitch/.test(r.state||''))))return false;
  const dd=Object.values(sc.roles||{}).some(r=>r&&r.state==='died');if(dd)return known()&&(KIND.includes(sc.id)&&tone()>0||VETS.includes(sc.id)&&tone()===2);return okText(t,{death:rz})}
/* The old after-event scenes about a death never played: their "died" role was never found. Read and sorted by the feelings reader (Dec 2026):
   in most of them the dead contestant chats along, so only these are used. KIND fits friends and visits, VETS needs a cast that is used to it. */
const KIND=['x4_fu_grin_horse_died','x4_fu_feather_brick_died','x3_rc_bucket_cat','x3_rc_magnet_sock','x3_rc_cats','x3_rc_goodcat','x3_rc_duck','x3_rc_frog','x3_rc_feather','x3_rc_horse_watch','x3_rc_teapot','x3_rc_thimble','x3_rc_manyeyes','x3_rc_visit_hours'];
const VETS=['x3_rc_cot_tour','x3_rc_balloon','x3_rc_nurse','x3_rc_wrench_cot','x3_rc_hamster','x3_rc_spoon','x3_rc_tv_doc','x3_rc_monitor','x3_rc_cone_hourglass','x4_fu_died_unfinished'];
/* a joke about a death never comes from a newcomer, or from somebody who loved them */
function okCast(cs,died){if(!died||!died.length||tone()<2||!Object.values(cs||{}).some(c=>c&&died.includes(c)))return true;return!Object.values(cs||{}).some(c=>c&&!died.includes(c)&&(rookie(c.n)||died.some(d=>window.BONDS&&BONDS.feel(c.n,d.n)>=3)))}
const pool=a=>{if(!Array.isArray(a)||a.length<1||typeof a[0]!=='string')return a;const b=a.filter(t=>okText(t));return b.length?b:a.map(plain)};
/* when every choice breaks a secret: say it without the secret */
function plain(t){if(typeof t!=='string'||okText(t))return t;if(!box())t=t.replace(/(someone|somebody|one of you) is going to the Loser Box/gi,'$1 is going home').replace(/,? (and )?(don't|do not) get voted into the Loser Box/gi,', and try not to get voted off').replace(/into the Loser Box( you go)?/gi,'off the team').replace(/to the Loser Box/gi,'home').replace(/from the Loser Box/gi,'from a vote').replace(/the Loser Box/gi,'the vote');
  if(!known())t=t.replace(/[^.!?]*\b(Resurrection Machine|machine|Recovery Center|reviv\w*|Glue Gun)\b[^.!?]*[.!?]+/gi,'').trim()||'I do not know what to say.';return t}
/* the last net, for scenes that are already built (playStory). Lines that do something are never dropped. */
function net(list){return(list||[]).map(q=>{if(!q||q.f1||!q.lines)return q;const id=q.id||'',rz=q.phase==='resurrection'||/^set:(hype|afterrez)|^(x3_)?re?z/.test(id),bad=q.lines.filter(l=>!okText(l.say,{death:rz}));if(!bad.length)return q;
    /* scenes that do something (introductions, rules, the box opening) keep going without the line, the rest is left out whole */
    if(q.meet||/^(cast|set|tok|bond|carc)/.test(id)||q.lines.some(l=>l.on)){const ok=q.lines.filter(l=>l.on||!bad.includes(l));if(!ok.length)return null;q.lines=ok;q.lines.forEach(l=>{if(bad.includes(l))l.say=plain(l.say)});return q}
    return null}).filter(Boolean)}
/* the Collection: what nobody knows yet stays a surprise */
function hush(e){if(e.seen)return;if((!known()&&/resurrect|reviv|glitch|recovery|not revived/i.test(e.title+' '+e.req))||(!box()&&/loser box|voted out|rejoin|catapult/i.test(e.title+' '+e.req))){e.title='A surprise';e.req='Keep playing to find out.';e.hush=1}}

/* ---------- somebody dies ---------- */
function count(dead){load();const s=G().SEA,out=[];(dead||[]).forEach(c=>{const k=s.num+'|'+s.ep+'|'+c.n;if(S.k.includes(k))return;S.k.push(k);if(S.k.length>80)S.k.shift();out.push(c);S.deaths++;G().active().forEach(x=>{if(x!==c){const q=per(x.n);S.p[x.n]={d:q.d+1,r:q.r}}})});if(out.length)save();return out}
/* what Clipboard says on the results card */
const QUIP=['{d}? ... {d}, you can get up now.','Stop the clock. Stop everything. {d} is not moving.','No. No, no, no. Not {d}.'],QUIP1=['We lost {d} today. I am going to need a minute.','That is the part of this job I will never like. Goodbye, {d}.','{d} did not make it. Everybody take a breath.','I had a joke here. I crossed it out. We will miss you, {d}.'];
const quip=c=>rnd(tone()===0?QUIP:QUIP1).split('{d}').join(listed(c));
const SHOCK={shy:['Why is {D} not getting up? Somebody help them get up.','I had my eyes shut. I had my eyes shut, and now I do not want to open them.'],proud:['This is a game. Nobody is supposed to. It is only a game.','I had something clever to say. It is gone.'],grump:['Get up, {D}. This is not funny. Get up.','I was mean to {D} this morning. About a spoon.'],brainy:['I keep going over it. There has to be a step that I missed.','I had a chart for everything. I did not have a chart for this.'],loud:['Somebody do something! Why is nobody doing anything?','I cannot shout. I have never not been able to shout.'],joker:['Good one, {D}. You can stop now. ... {D}?','I do not have a joke. I looked for one. There is nothing there.'],sweet:['We said that we would have lunch after this. {D} and me.','{D} was just here. {D} was just standing here.']};
const LOVE=['I was going to tell {D} something tonight. I had practised it.','You promised me that you would be careful, {D}. You promised.'];
const FRIEND=['{D} is my friend. I have not finished being friends with {D}.','We were in the middle of a game, {D} and me. I am not putting the pieces away.','I still have the cup that {D} lent me. I was going to give it back tomorrow.','I had so much more to tell {D}. Small things. All of them were small things.','Somebody has to tell me that this is not happening. {D}?','I am going to sit here next to {D} for a while. You can all go on ahead.','Who is going to save me a seat now?'];
const QUIET={'Good Cat':'*lies down beside {D}, and does not make a sound*','Frog':'*sits very still. Does not ribbit*','Rubber Duck':'*nudges {D} with its beak. Nudges again. Takes off its hat*','Feather':'*lands on {D}, and stays*','Empty Coat':'*lays one sleeve over {D}*','Sticker Sheet':'😶💔'};
const VET=['Is it your first time? Come here. You do not have to look.','It does not get easy. It gets a little less loud. Hold my hand.','I know. I know. I remember my first one as well.'];
const VETM=['The machine gets a try at the start of next season. I have seen it work. I have also seen it not work.','There is a chance that they come back. It is only a chance. We hope anyway.','I have seen somebody walk out of that machine and ask for lunch. Hold on to that.','I have seen the machine say no, and then the next season I saw it say yes.','We will all stand by that machine together. Whatever it says.'];
/* for somebody who has not seen the machine work and fail many times */
const HOPEM=['There is a chance that they come back. It is only a chance. We hope anyway.','We will all stand by that machine together. Whatever it says.','The machine gets a try at the start of next season. Until then, I am staying right here.'];
const NEW=['Is {D} ... Is that real? Nobody told me that this could be real.','I only got here this season. I had just learned how to say hello to {D}.'];
/* for two or more: were, are, friends */
const fill=(t,D)=>(/ and /.test(D)?t.replace(/\{D\} was\b/g,'{D} were').replace(/\b([Ii])s \{D\}/g,(m,i)=>(i==='I'?'Are':'are')+' {D}').replace(/\{D\} is my friend\b/g,'{D} are my friends').replace(/\{D\} is\b/g,'{D} are'):t).replace(/\{D\}/g,D);
/* somebody who only joins this season and hasn't been introduced yet: silent until the introductions */
const green=c=>{const s=G().SEA;return!!(s&&!s.ep&&s.num>1&&window.CAST&&CAST.load&&CAST.load().joined[c.n]===s.num)};
function people(dead){const g=G(),A0=g.active().filter(c=>!dead.includes(c)&&!c.dead&&!green(c)),A1=A0.filter(c=>!window.CAST||dead.some(d=>CAST.met(c,d))),A=A1.length>2?A1:A0,B=window.BONDS,f=c=>B?Math.max(...dead.map(d=>B.feel(c.n,d.n)+(B.sweet&&B.sweet(c.n)===d.n?20:0)+(B.near&&B.near(c.n,d.n)?14:0))):0;return A.map(c=>[f(c)+Math.random()*.3,c]).sort((p,q)=>q[0]-p[0])}
const can=c=>!G().VOICE[c.n]&&G().RULES[c.n]!=='emoji';
const styl=c=>window.BONDS?BONDS.style(c):'sweet';
function sayer(cs,D,used){const g=G();return(k,t)=>{t=fill(t,D);if(used.has(t))return null;used.add(t);return{who:k==='H'?'host':k,say:k==='H'?t:can(cs[k])?g.stut(t,cs[k],1):QUIET[cs[k].n]?(g.RULES[cs[k].n]==='emoji'?g.emojiSafe(QUIET[cs[k].n]):fill(QUIET[cs[k].n],D)):g.stut(t,cs[k],1)}}}
const feelLine=(c,dead)=>{const B=window.BONDS;if(B&&dead.some(d=>B.near(c.n,d.n)))return rnd(LOVE);return B&&dead.some(d=>B.feel(c.n,d.n)>=2.6)?rnd(FRIEND):rnd(SHOCK[styl(c)])};
const meetAll=L=>{if(window.MEET&&MEET.markMet)MEET.markMet(L.filter(Boolean))};
/* the scene right after the event, or null when life goes on (nearly everybody a veteran, and nobody close) */
function death(dead){dead=(dead||[]).filter(Boolean);if(!dead.length)return null;load();const g=G(),n0=S.deaths,t0=tone(),fresh=count(dead);if(!fresh.length)return null;if(t0===0){S.sob=g.SEA.num;save()}const L=people(dead);if(!L.length)return null;
  const D=listed(dead),two=dead.length>1,used=new Set(),talk=L.filter(q=>can(q[1])).map(q=>q[1]),B=L[0][1],cs={B},sp=sayer(cs,D,used),rest=talk.filter(c=>c!==B);let raw=[];
  const C=rest.find(c=>styl(c)!==styl(B))||rest[0],E=rest.find(c=>c!==C);if(C)cs.C=C;if(E)cs.D=E;
  if(n0===0){raw=['H: That is the end of the event. '+(two?'You two can get up now.':'{D}, you can get up now.'),'H: ... {D}?',['B'],['C'],'H: This is not in my notes. None of this is in my notes.',E?['D']:null,E?'D: '+(two?'Are they going to be all right?':'Is {D} going to be all right?'):null,'H: I do not think so. I am so sorry, everybody.',can(B)?'B: Then we are keeping '+(two?'their seats':'their seat')+'. Nobody sits there. Not ever.':'C: We are keeping '+(two?'their seats':'their seat')+'. Nobody sits there. Not ever.','H: No music tonight. Everybody stay close together.']}
  else if(t0===0){raw=[n0===1?'H: Not again. Please, not again.':'H: I said to myself that it would not happen today.',['B'],['C'],n0===1&&C?'C: I thought that the last time was the only time.':null,known()?'H: The machine downstairs can try, next season. It worked before. I am holding on to that.':'H: I will write {D} on the wall, next to the others. So that nobody forgets.',E?'D: Can we just sit here for a bit?':null,'H: Take as long as you need.']}
  else{const R=L.map(q=>q[1]).find(c=>rookie(c.n)&&can(c)),close=L[0][0]>=(t0===2?3.4:2.4),V=talk.find(c=>c!==R&&vet(c.n));
    if(R&&(t0===1||V)){cs.B=R;for(const k of ['C','D'])delete cs[k];const F=close&&B!==R?B:null;if(F)cs.D=F;if(V&&V!==F)cs.C=V;raw=['B: '+rnd(NEW),cs.C?'C: '+rnd(VET):'H: I am sorry. Nobody ever knows how to say it on the first day.',cs.D?['D']:null,cs.C&&known()?'C: '+rnd(VETM):null]}
    else if(close){delete cs.D;raw=[['B'],C?'C: '+rnd(['Come and sit with us.','I am here. I am not going anywhere.','I liked them too. Everybody did.','Lean on me. I am not doing anything else today.','I do not know what to say. So I am only going to stand next to you.','Tell me something about them. Anything. I am listening.']):null,known()&&C?'C: '+rnd(vet(C.n)?VETM:HOPEM):null]}
    else if(t0===1&&Math.random()<.7){delete cs.D;raw=['H: '+rnd(['Hats off for {D}, everybody. If you have a hat.','That was {D}. We will leave the light on for them.','I will put {D} on the list for the machine. At the very top.']),['B'],['C']]}
    else return null}
  const used2=[];raw.filter(Boolean).forEach(r=>{if(Array.isArray(r)){const c=cs[r[0]];if(!c)return;for(let i=0;i<5;i++){const l=sp(r[0],feelLine(c,dead));if(l){used2.push(l);break}}}else{const k=r[0];if(k!=='H'&&!cs[k])return;const l=sp(k,r.slice(3));if(l)used2.push(l)}});
  if(!used2.length)return null;Object.keys(cs).forEach(k=>{if(!used2.some(l=>l.who===k))delete cs[k]});
  /* two lines in a row from the same one are joined */
  for(let i=used2.length-1;i>0;i--)if(used2[i].who===used2[i-1].who&&!/\?$/.test(used2[i-1].say)&&!/^\*|\*$/.test(used2[i].say+used2[i-1].say)&&(used2[i].say+used2[i-1].say).length<170){used2[i-1].say+=' '+used2[i].say;used2.splice(i,1)}
  const q={id:'first:death'+Math.min(n0,3),f1:1,bg:g.ev&&g.BGS[g.ev.id]?g.ev.id:'stage',cs,lines:used2};if(n0===0){q.recap=`${D} died, and nobody knew what to do.`;q.recapW=5}
  if(n0===0)used2[0].on=()=>{try{window.MUSIC&&MUSIC.stop(1.5)}catch(e){}};/* no music for the very first one */
  used2[used2.length-1].on=()=>{meetAll([...Object.values(cs),...dead]);if(window.BONDS)BONDS.mourn(Object.values(cs).map(c=>c.n),dead.map(c=>c.n))};return q}

/* an episode after the first death was mourned: is it all right to laugh again? Lines for bonds.js, once ever. */
function laugh(cs){load();if(S.laugh||!S.deaths||tone()>0)return null;return{raw:['A: *laughs* Oh. Sorry. I did not mean to laugh.','B: What was funny?','A: I remembered something silly. And then I remembered the rest.','B: I think that we are allowed to laugh. I think that we have to.','A: Then listen. There was this pickle ...'],done(){S.laugh=1;save()}}}

/* ---------- the Loser Box, season 1 ---------- */
function boxDebut(){load();if(S.box||!G().SEA||!(G().SEA.pend&&G().SEA.pend.names.length))return[];const g=G(),t=g.active().filter(c=>can(c)&&!c.dead).sort(()=>Math.random()-.5).slice(0,2),cs={};if(t[0])cs.A=t[0];if(t[1])cs.B=t[1];const sp=sayer(cs,'',new Set());
  const L=['H: The votes are in. Before I read them out, there is somebody you have not met yet. Well. Something.','A: What is under that sheet?','H: This is the Loser Box. Whoever gets the fewest votes goes in there, and stays in there until the season is over.','B: Is there a window?','H: There is a lid.','A: Does it have to be called that?','H: I had it printed already. And that over there is the catapult. That is how you get in.',...(sober()?['H: I know. It is a lot, after what happened. I put a blanket in there, and a small lamp.']:['B: You are not serious.','H: I am always serious about the catapult.'])].map(r=>r[0]!=='H'&&!cs[r[0]]?null:sp(r[0],r.slice(3))).filter(Boolean);
  (L[2]||L[1]).on=()=>{S.box=1;save()};L[L.length-1].on=()=>{S.box=1;save();meetAll(Object.values(cs))};return[{id:'first:box',f1:1,bg:'elim',cs,lines:L,recap:'Clipboard showed everyone the Loser Box.',recapW:3}]}

/* ---------- the Resurrection Machine, the first season opening after somebody has died ---------- */
function reveal(dead){load();if(S.mach||!dead.length)return null;const g=G(),L=people(dead).map(q=>q[1]).filter(can),D=dead.map(c=>c.name),d0=D.length>1?D.slice(0,-1).join(', ')+' and '+D[D.length-1]:D[0],cs={};if(L[0])cs.A=L[0];if(L[1])cs.B=L[1];const sp=sayer(cs,d0,new Set());
  const raw=['H: Before we start the new season, come with me. Down the stairs. Mind the last one, it is missing.','A: Clipboard, there is no downstairs.','H: There is. I found the door over the break. I was looking for somewhere quiet, because I kept thinking about {D}.','B: What is that? Under all that dust?','H: It was here before we were. It came with a manual. I have read it eleven times.','A: What does it say on the front?','H: It says, Resurrection Machine.','B: That is not a real thing. Is it?','H: I do not know. It is very old, and it hums. But if there is any chance that {D} could come back, I would like to press the button.','A: Press it. Please. Press it.','H: Everybody hold on to somebody.'].map(r=>r[0]!=='H'&&!cs[r[0]]?null:sp(r[0],r.slice(3))).filter(Boolean);
  S.base=g.SEA.num;S.peek=0;const pk=raw.find(l=>/dust/.test(l.say));if(pk)pk.on=()=>{S.peek=1};const open=()=>{S.mach=1;S.reveal=1;S.peek=1;save();meetAll(Object.values(cs))};raw[raw.length-1].on=open;return{id:'first:machine',f1:1,bg:'recovery',cs,lines:raw,recap:'Clipboard found a Resurrection Machine in the basement.',recapW:5}}
/* what it looks like before anybody knows: the box waits under a sheet, and the machine stands in a dark basement */
const base=()=>{load();const s=G().SEA;return!S.mach||!!(s&&s.num===S.base&&!s.ep)};
const place=k=>k==='recovery'&&base()?'The Basement':null;
function sheet(x,y,w,h){const{shp,ln}=G();const L=[[x,y+14],[x+w*.3,y],[x+w*.72,y+5],[x+w,y+16]];for(let k=8;k>=0;k--)L.push([x-8+(w+16)*k/8,y+h-(k%2?14:0)]);shp(L,'#e9e4f0',4);[.2,.45,.7,.88].forEach((q,i)=>ln(x+w*q,y+26+i*5,x+w*q-6+i*4,y+h-26,2,'#c3bad3'))}
const cover=()=>{if(!box())sheet(622,272,248,166)};
function basement(){const{g,shp,rr,ell,ln}=G();g.fillStyle='#39404f';g.fillRect(0,0,960,540);for(let y=0;y<430;y+=36)for(let x=(y/36)%2*36-36;x<960;x+=72){g.fillStyle=(x+y)%5?'#424a5b':'#3d4555';g.fillRect(x+2,y+2,68,32)}
  g.fillStyle='#2a2f3b';g.fillRect(0,430,960,110);ln(0,430,960,430,4,'#1d212a');ln(0,56,960,56,12,'#6b7280');ln(250,56,250,0,12,'#6b7280');for(let k=0;k<5;k++)shp(rr(30+k*34,430-(5-k)*46,46,(5-k)*46,2),'#5b4a3f',3);
  ln(480,0,480,96,3,'#111');shp(ell(480,110,14,16,12),'#ffe9a8',2);g.save();g.globalAlpha=.12;g.fillStyle='#ffe9a8';g.beginPath();g.moveTo(480,100);g.lineTo(900,540);g.lineTo(240,540);g.fill();g.restore();
  shp(rr(690,180,190,250,10),'#8b9098',3);shp(ell(785,260,50,50,16),'#5f8794',3);shp(rr(716,196,138,20,4),'#c9b458',2);for(let k=0;k<3;k++)shp(ell(720+k*30,400,8,8,8),S.mach?['#06d6a0','#ffd23f','#f25f5c'][k]:'#5c6068',2);
  if(!S.mach&&!S.peek)sheet(672,160,228,276);else if(!S.mach){g.fillStyle='#b9b4a855';for(let k=0;k<26;k++)g.fillRect(694+(k*53)%180,186+(k*37)%236,9,3)}}
/* the very first time it is switched on, the first one it tries comes back */
const lucky=i=>i===0&&!!load().reveal&&!S.rez;
function rez(z){load();const back=[...(z.revived||[]),...(z.glitched||[]).map(q=>q.n)];const first=!!S.reveal&&!S.rez;if(back.length){S.rez+=back.length;/* the box is open before the machine runs, so everybody sees it */G().ROSTER.filter(c=>!c.off&&!c.unjoined&&!(z.failed||[]).includes(c.n)).forEach(x=>{const q=per(x.n);S.p[x.n]={d:q.d,r:q.r+back.length}})}delete S.reveal;S.mach=1;save();
  if(!first||!back.length)return null;const g=G(),A=g.byName(back[0]),L=people([A]).map(q=>q[1]).filter(c=>can(c)&&!back.includes(c.n)),cs={A};if(L[0])cs.B=L[0];if(L[1])cs.C=L[1];const sp=sayer(cs,A.name,new Set()),no=(z.failed||[]).map(n=>g.byName(n)).filter(Boolean);
  const out=['B: {D}? Is that you? Is it really you?',can(A)?'A: Why is everybody crying? How long was I asleep?':'','C: You were not asleep.','H: It worked. I pressed a button, and it worked. I need to sit down.',back.length>1?'H: And look who else is here! '+listed(back.slice(1).map(n=>g.byName(n)).filter(Boolean))+'!':'','B: You are never, ever doing that again.',can(A)?'A: What did I do?':'',no.length?'H: It did not work for '+listed(no)+'. Not yet. The manual says one try, once a season. We will try again.':'H: The manual says one try, once a season. So please. All of you. Be careful anyway.'].filter(Boolean).map(r=>{const k=r[0];if(k==='A')return{who:'A',say:g.stut(r.slice(3),A)};return k!=='H'&&!cs[k]?null:sp(k,r.slice(3))}).filter(Boolean);
  if(out.length)out[out.length-1].on=()=>meetAll(Object.values(cs));return{id:'first:back',f1:1,bg:'recovery',cs,lines:out,recap:`${A.name} came back to life!`,recapW:5}}

/* ---------- commentary: what a duo says when somebody dies, before anybody is used to it ---------- */
const CMD=[['{dead}? {dead}!','They are not getting up.'],['Oh no. Oh no, {dead}.','I do not want to talk any more. Can we stop talking?'],['Somebody stop the event! {dead} is hurt!','I think that it is worse than hurt.'],['I cannot see. Is {dead} all right?','No. I do not think so.']];
const cmDeath=()=>tone()<2?rnd(CMD):null;
/* the names of everybody who died today */
const todayNames=()=>{const s=G().SEA,p=s.num+'|'+s.ep+'|';return listed(load().k.filter(k=>k.startsWith(p)).map(k=>G().byName(k.slice(p.length))).filter(Boolean))};
window.FIRSTS={todayNames,green,today,sober,wake,revealNow,okVoice,close(){load();S.base=0;save()},base,place,cover,basement,hush,laugh,load,known,box,tone,vet,rookie,okText,okScene,okCast,pool,plain,net,quip,death,boxDebut,reveal,lucky,rez,cmDeath,get S(){return load()},_reset(){S=null}};
{const D=window.STORY_DATA;if(D&&D.scenes)D.scenes=D.scenes.filter(s=>!RETIRED.includes(s.id)&&(!Object.values(s.roles||{}).some(r=>r&&r.state==='died')||KIND.includes(s.id)||VETS.includes(s.id)))}
try{load();if(S.old||localStorage.getItem('pop_season'))save()}catch(e){console.error(e)}
})();
