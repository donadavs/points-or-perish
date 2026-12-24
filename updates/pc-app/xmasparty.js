/* The Christmas party for Soph (Dave, 24 Dec 2026). It plays inside the Christmas message (scene `xmas` in index.html), just
   before "Love you Soph. Merry Christmas!": the first time after her first finished season, later from the Christmas button.
   Clipboard has a note from the person who made the game: everybody has to say Merry Christmas to the creator's daughter.
   The contestants react to that, each in their own way, then find out that Soph is the one who has been pressing the buttons.
   - Who is there: contestants who have joined and are still in the season. Those in the Loser Box ask to join in and are let out
     for five minutes. Anybody who is dead or missing is simply not there, and nobody mentions it (no word about the machine).
   - It never saves anything: pop_xmas is only set at the end of the message (xmasEnd). If this file fails, the message still plays.
   - TAKES has one line for every contestant. The other lists have lines for some, and `any` for the rest.
   - What they call her (Dave, 24 Dec): everybody has their own name for the player (captain, human, girl, Miss Soph...), not "Soph"
     every time. A new contestant needs a new name. At most one of the takes in a party uses her real name; the shout at the end always does.
   Text: normal case, except Whistle. The voices say "Sophie" for "Soph" (ttsSay1). */
(function(){
let C=null,S=null;
const TAKES={
 'Astronaut':'Mission control, I have been ordered to wish the captain a Merry Christmas. Captain, please tell me that you smiled. Over.',
 'Banana':'Merry Christmas, button girl! I had a whole joke ready, but they said just the sentence. The joke was very good.',
 'Battery':"Merry Christmas, superstar! I've been holding that in since the note came out! Can I do it again! Merry Christmas!",
 'Brick':'Merry... what was the other word? Christmas. Merry Christmas, girl. Phew. That was a heavy one.',
 'Bucket':"Merry Christ... *sniff* I'm sorry. It's just such a nice thing to be asked. Merry Christmas, sweet girl!",
 'Cactus':'Merry Christmas, you. That was not a hug. Nobody said anything about a hug.',
 'Calculator':'Merry Christmas, player number one. Chance that you just smiled: ninety-four percent. I would like the other six, please.',
 'Candle':"The creator's own daughter! And they ask me to speak! Merry Christmas, O shining star! I may never recover from this.",
 'Cheese':"Merry Christmas, big cheese! That means that you're the boss. They told me no puns, so that was my only one.",
 'Computer Monitor':'Merry Christmas, user. Please wait. ...Yes, that was all of it. They said that I could switch off after this.',
 'Domino':'Merry Christmas, first domino. You smile, then your family smiles, then the whole street. All part of the plan.',
 'Ember':"Merry Christmas, sunshine! They told me not to stand near the tree, so I'm waving from over here!",
 'Evil Cat':'I have been ordered to be nice. Me! Fine. Merry Christmas, human. Tell nobody. Mwa-ha-meow.',
 'Feather':'*floats down and makes a tiny bow, just for you*',
 'Frog':'Ribbit ribbit! Ribbit! *bows to the girl with the buttons*',
 'Glue Stick':"Nobody asked me first, and I'll remember that. But you didn't do it, kid. Merry Christmas.",
 'Goldfish':'Merry Christmas, new friend! ...Why is everybody looking at me? Oh, hello! Have we met? Merry Christmas, new friend!',
 'Good Cat':'Mrrp? Meow! Purrrr.',
 'Grin':"Merry Christmas, my friend behind the glass. They asked me for a smaller smile. I don't have a smaller smile.",
 'Hamster':'Mewwy Chwifmaf! *swallows* Sorry, my cheeks were full. Merry Christmas, cookie! I mean you. I was thinking about cookies.',
 'Hourglass':'Finally, my turn. Merry Christmas, young lady. There. Done in four seconds. Was that so hard, everybody?',
 'Kite':"Nobody tells me what to say. But I wanted to say it anyway, so it doesn't count. Merry Christmas, free spirit!",
 'Lamp':'Saying Merry Christmas to you was my idea. I just had it a bit after the note did. Merry Christmas, bright one!',
 'Magnet':"Merry Christmas, best friend! Can I stay here, right up close to the screen? I won't be any trouble.",
 'Many Eyes':'*every eye turns to the screen* I was told to say one nice thing. I have nine hundred. Merry Christmas, dear watcher!',
 'Marble':'So we just say it? Cool. Merry Christmas, dude. No pressure. Let the day roll.',
 'Mirror':'Merry Christmas, beautiful. Oh, sorry, I was talking to myself. Merry Christmas to you too, darling.',
 'Mug':'Merry Christmas Soph! Was that too fast? I had nine cups! I can do it slower! Merry! Christmas! Soph!',
 'Paperclip':"Merry Christmas, ma'am? Or miss? Is miss better? I really do hope that it's merry?",
 'Peanut':'Orders from a secret creator? Very suspicious. ...But you seem all right, mystery girl. Merry Christmas.',
 'Pigeon':"Merry Christmas, bread lady. You don't have any bread? Then I was only hoping. Merry Christmas anyway.",
 'Pizza Slice':'Merry Christmas, party animal! Now everybody dance! What do you mean, just the sentence?',
 'Plunger':'Merry Christmas, neighbor! Do you need help with anything? Wrapping? Unwrapping? How is your sink?',
 'Rubber Duck':'Quack! Quack quack! *squeaks as nicely as possible*',
 'Sandwich':"Merry Christmas, chef! What's for dinner at your house? Tell me slowly. Leave nothing out.",
 'Scissors':"This is awkward, and we are all bad at it. But I never say things that I don't mean. Merry Christmas, Soph.",
 'Scribble':'Merry. Merry. Christmas. S, O, P, H. I drew your name. One letter walked away. It is still your name.',
 'Shadow Horse':"*soft whinny* Don't be scared, little one. I only came to say Merry Christmas. I practiced it all night.",
 'Snow Globe':"It's always almost Christmas in here, snowflake. And now it finally is. Merry Christmas!",
 'Sock':'Merry Christmas, pal. If somebody gives you socks, please keep the two of them together. It matters.',
 'Spoon':"So you're the creator's daughter! Merry Christmas, dear. Come and find me later. I want to hear everything.",
 'Stamp':'Merry Christmas, Mrs. Soph. The form only had a box for Mrs. Checked, signed and approved.',
 'Sticker Sheet':'🎄🎁❤️ 👉😃 ⭐⭐⭐',
 'Sticky Note':'I wrote it down so that I would not forget. It says: Merry Christmas. Who was it for? Oh! It says: the nice girl!',
 'Tape Measure':'Merry Christmas, Sophia! I looked for the longest name that I could find for you, and I measured it. You get the long one.',
 'Teapot':'Good evening, Miss Soph. How very kind of you to have us on your screen. I wish you a most merry Christmas.',
 'Thimble':'Merry Christmas, sweet pea! Please walk near the tree, never eat the lights, and wear a warm hat!',
 'Toaster':"I don't do nice messages! Nobody can make me say... oh. She's right there. Um. Hi, champ. Merry Christmas.",
 'Toilet':'A throne does not usually take orders. But for you, Princess, I will make an exception. Merry Christmas.',
 'Toothbrush':'Merry Christmas, smiley! Eat all the candy that you like. Then come and see me. Two whole minutes.',
 'Traffic Cone':"I didn't see the point of this. Then I said it in my head. Merry Christmas, driver. That was the point.",
 'Trophy':"You're welcome, number one fan. Oh, I have to say it first? Merry Christmas. A greeting from me is basically first prize.",
 'TV':'And here we see the contestant, shy and a little sweaty, wishing the viewer at home a Merry Christmas. Remarkable.',
 'TV Remote':'Merry Christmas, Soph! No, Sophia! No, Miss Soph! Which one do you like? I can say all of them.',
 'Umbrella':"I was sure that I would get this wrong. Merry Christmas, um, lady. That was right? Now I'm really worried.",
 'Whistle':'MERRY CHRISTMAS, COACH! YOU ARE THE BEST COACH! NOBODY ELSE IS EVEN CLOSE!',
 'Wrench':"Merry Christmas, partner. If one of your presents comes apart, don't worry. That's the fun part."
};
/* "It's from the person who made this game." */
const MAKER={any:'Somebody made this game? All of it? Even me?',
 'Sock':"Somebody made us? Did they make two of everybody? I'm only asking.",
 'TV Remote':'Somebody made this game? On purpose? Or by accident? Which one is better?',
 'Toaster':'Somebody made this? Good! I want to talk to them about all the falling!',
 'Trophy':'The person who made me? I would like to congratulate them.',
 'Banana':"Wait, this is a game? I thought it was a show! I've been falling off things for a show!",
 'Peanut':'I knew it! I knew that there was somebody! I have been saying it since day one!',
 'Domino':"So there is a plan. And it isn't mine. I need to sit down.",
 'Umbrella':'Somebody made this? Then they could have made a bit less of it slippery.',
 'Calculator':'Somebody made this? That was the least likely answer on my list.',
 'Scissors':'Somebody made us? Then why are my legs just two lines?',
 'Mirror':'Whoever made me has wonderful taste.',
 'Thimble':'Somebody made this on purpose? Did anybody do a safety check? Nobody did a safety check.',
 'Stamp':'Somebody made this? Did they have a permit?',
 'Spoon':"Somebody made us, and I didn't know? I'm the one who tells people things!",
 'Paperclip':'Somebody made us? Is that good? Do we send a thank-you card?',
 'Battery':"Somebody made us! That is the biggest thing I've ever heard!",
 'Mug':'Somebody made all of us? When did they sleep? Did they sleep? How much coffee was it?',
 'Cactus':'Somebody made me? They gave me spikes, and now they want me to be friendly?',
 'Goldfish':"Somebody made this? That's amazing! Wait. Made what?",
 'Kite':"Somebody made this? So who's been holding the string?"};
/* "Her name is Soph." Clipboard's answer has to fit all of these. */
const WHO={any:"Who's Soph? Do we know a Soph?",
 'Toaster':"Who's Soph? Is she mad at us? Why would she be mad at us?",
 'Sock':"Soph. That's a nice name. Is she here?",
 'TV Remote':'Which Soph? Is there more than one? Should I be nervous?',
 'Trophy':'Does this Soph know who I am?',
 'Banana':'Is Soph the one who laughs when I fall over? I like her already.',
 'Peanut':'Soph? And how long has she been watching us?',
 'Hourglass':"Who's Soph, and how long is this going to take?",
 'Spoon':"Soph? Nobody has ever whispered that name to me. Who is she?",
 'Goldfish':"Who's Soph? Have I met her? Have I met anybody?",
 'Mirror':'Can Soph see me? Right now? And nobody told me?',
 'Umbrella':"Who's Soph? What if she doesn't like us?",
 'Magnet':'I like Soph already. Where is she?',
 'Thimble':"Where is this Soph? Is she sitting safely?"};
/* everybody has just turned round and seen her */
const HI={any:'Oh! Hello, player. So that was you.',
 'Sock':'Oh. Hi, you. I thought I could feel somebody there.',
 'Toaster':'She saw all of that? Even the yelling?',
 'Trophy':"So that's who has been watching me win.",
 'Banana':'So when somebody jumped, that was her? And when somebody did a little dance, that was also her?',
 'TV Remote':'Somebody else was pressing the buttons? That used to be my job.',
 'Domino':"So I'm not the one behind everything. Interesting. Hello, boss.",
 'Battery':"Hi, button presser! Hi! I can't see you very well, but hi!",
 'Teapot':"Good heavens, a guest! And I haven't even polished my lid. Hello, my dear.",
 'Thimble':'You got us over so many holes, brave girl. I had my eyes closed the whole time. Thank you.',
 'Pigeon':'That explains why we all kept going left.',
 'Cactus':'She was there all this time, and she never once tried to hug me. I like her.',
 'Umbrella':'She saw how we play, and she kept going?',
 'Peanut':'I told you all that we were being watched! ...Hi there, spy.',
 'Computer Monitor':'I know that feeling, user. People look at my screen all day too.'};
/* after "try to sound like you mean it" */
const HEART={any:'But we do mean it. She could have played anything, and she picked us.',
 'Sock':'I do mean it. It was nice, having somebody there the whole time.',
 'Toaster':"I do mean it! She's great! Don't tell anybody that I said so!",
 'Trophy':"I do mean it. I can't win anything until she presses start.",
 'TV Remote':"I've made up my mind, and I never do that. I mean it.",
 'Banana':'No joke this time. I mean it.',
 'Scissors':"I mean it. You would all know if I didn't.",
 'Cactus':"I mean it. I'll even stand near people while we say it.",
 'Traffic Cone':'I mean it. I checked. Twice.',
 'Peanut':"I looked for the trick. There isn't one. She's just nice.",
 'Umbrella':"I looked for something bad about her. I couldn't find anything.",
 'Domino':"This part isn't a plan. I just mean it.",
 'Bucket':"I mean it so much that I'm leaking."};
const NEXT=['Thank you. Next.','Good enough. Next, please.','That was... something. Next.'];
/* takes that use her real name (Scribble spells it) */
const REAL=/\bSoph|S, O, P, H/;
/* after a first take that calls her something else */
const NICK=['Her name is Soph. But all right. Next.',"That isn't what the note says, but I like it. Next.",'Good enough. Next, please.'];
const WORDLESS=["That's the best one so far.",'Now that was a proper Merry Christmas.'];

const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* who is around: from the season on screen, or else the saved one. guests = at the party, box = in the Loser Box */
function cast(){const sv=C.SEA()||(C.loadSea()||{}).sea||{},L=k=>Array.isArray(sv[k])?sv[k]:[],dead=L('dead'),el=L('elim'),away=[...L('bench'),sv.stuck,sv.dim&&sv.dim.n];
  const ok=C.ROSTER.filter(c=>!c.off&&!c.unjoined&&!dead.includes(c.n)&&!(C.SEA()&&c.dead)&&!away.includes(c.n));
  return{guests:ok.filter(c=>!el.includes(c.n)),box:ok.filter(c=>el.includes(c.n))}}
const everybody=()=>{const q=cast();return[...q.guests,...q.box]};

function script(q){
  const wordless=c=>!!C.VOICE[c.n]||C.RULES[c.n]==='emoji',plain=c=>!wordless(c)&&!C.RULES[c.n];/* `any` lines break the rules of Battery and Paperclip */
  const G=shuf(q.guests),talk=G.filter(c=>!wordless(c)),used=new Set(),L=[];
  const H=(say,o)=>L.push({who:'H',say:C.hostTx(say),...o});
  /* somebody with a line of their own first, then anybody who can say the general one. again: may already have spoken */
  const pick=(T,again)=>{for(const u of again?[0,1]:[0]){const P=talk.filter(c=>u||!used.has(c));const c=P.find(c=>T[c.n])||P.find(plain);if(c){used.add(c);return c}}return null};
  const line=(T,again,o)=>{const c=pick(T,again);if(c)L.push({who:c,say:T[c.n]||T.any,...o});return!!c};
  H('Everybody, come over here for a minute. I have a note here, and I have been told to read it out.');
  H("It's from the person who made this game.");
  if(line(MAKER))H("It's a lot to take in, I know. But there's more.");
  H('They want every one of us to say Merry Christmas to their daughter. Her name is Soph.');
  line(WHO);
  H("She's the one who has been pressing the buttons. This whole time. And she's right there.");
  L.push({who:null,say:'',look:1,wait:1.7});
  line(HI,false,{look:1});
  H('One at a time, please. Stand on the X, look at her, and say it.');
  /* the takes: Soph's own team first, one without words among them, the ones who have not spoken yet before the others */
  const mine=c=>C.teams()[0]&&C.teams()[0].chars.includes(c)?0:1,W=G.filter(wordless)[0];
  let T=talk.filter(c=>TAKES[c.n]).sort((a,b)=>(used.has(a)-used.has(b))||mine(a)-mine(b));
  /* one take with her real name is enough: the others with it only if there is nobody else */
  const named=c=>REAL.test(TAKES[c.n]),first=T.find(named),later=c=>named(c)&&c!==first;
  T=[...T.filter(c=>!later(c)),...T.filter(later)].slice(0,W?4:5);T=shuf(T);
  /* a contestant that is new to this file still says the sentence */if(!T.length&&talk[0])T=[talk[0]];
  if(W)T.splice(Math.min(2,T.length),0,W);
  const nx=shuf(NEXT);
  T.forEach((c,k)=>{used.add(c);L.push({who:c,say:TAKES[c.n]||'Merry Christmas, Soph!',take:1});if(c===W)H(WORDLESS[Math.floor(Math.random()*2)]);else if(k===0)H(TAKES[c.n]&&!REAL.test(TAKES[c.n])?NICK[Math.floor(Math.random()*NICK.length)]:nx.pop()||NEXT[0])});
  if(q.box.length){const b=q.box.find(c=>!wordless(c)&&plain(c))||null,one=q.box.length===1;
    if(b){L.push({who:b,box:1,say:one?'Can I say it too?':'Can we say it too?'});H("You're in the Loser Box.");L.push({who:b,box:1,say:"But it's Christmas!"})}
    H(b?'...Fine. Five minutes. Then back in you go, until the new season starts.':'And you in the Loser Box. Out you come. Five minutes, then back in until the new season starts.');L.push({who:null,say:'',open:1,wait:1.6})}
  H('Now all together. And please, try to sound like you mean it.');
  line(HEART,true);
  L.push({who:null,say:'Merry Christmas, Soph!',all:1,wait:3.4});
  H("There's one more line on the note. This one isn't from us.",{last:1});
  return L}

function start(cb){S=null;if(!C)return false;const q=cast();if(q.guests.length<3)return false;
  const L=script(q);if(!L.length)return false;
  S={L,i:-1,lt:0,hold:0,vdone:true,wait:0,t:0,out:0,q,cb,open:0,all:0,conf:[],pos:new Map(),replay:C.xmasSeen(),snow:Array.from({length:C.LOW()?50:110},()=>({x:Math.random()*C.W,y:Math.random()*C.H,v:30+Math.random()*60,r:1.5+Math.random()*3,p:Math.random()*6}))};
  /* places: two groups with a gap in the middle for the X */
  const n=q.guests.length,half=Math.ceil(n/2);q.guests.forEach((c,k)=>{const rt=k>=half,j=rt?k-half:k,m=rt?n-half:half,back=j%2,cols=Math.ceil(m/2),step=Math.min(78,200/Math.max(1,cols)),col=j>>1;
    S.pos.set(c,{x:rt?590+col*step+(back?step/2:0):370-col*step-(back?step/2:0),y:back?388:432,s:back?.58:.66,ph:k*.9})});
  q.box.forEach((c,k)=>{const m=q.box.length,step=Math.min(70,560/Math.max(1,m));S.pos.set(c,{x:C.W/2+20+(k-(m-1)/2)*step,y:508,s:.66,ph:k*1.3,box:k})});
  next();return true}
function next(){if(!S)return;C.voiceStop();S.i++;S.lt=0;S.hold=0;const l=S.L[S.i];if(!l){S.out=S.out||.001;return}
  const c=l.who==='H'?null:l.who;l.txt=c?C.applyRule(l.say,c):l.say;const words=l.txt.split(/\s+/).length,id=S.i,me=S;
  S.vdone=true;S.wait=l.wait||1.6+words*.4;
  if(l.look&&!l.who)C.sfx2('pop','pop');if(l.open){S.open=.001;C.sfx2('whoosh','pop')}
  if(l.all){S.all=.001;C.sfx2('applause','win');for(let k=0;k<(C.LOW()?50:110);k++)S.conf.push({x:Math.random()*C.W,y:-Math.random()*C.H*.7,v:90+Math.random()*130,r:Math.random()*6,c:['#e63946','#1f9e4a','#fff','#ffd23f'][k%4]})}
  if(!l.txt||l.all&&!l.txt)return;
  /* read aloud: the next line waits until this one has been heard */
  if(C.VMODE()==='tts'&&!(c&&(C.VOICE[c.n]||c.n==='Astronaut'))){S.vdone=false;const read=S.wait;S.wait=l.wait||1.4;C.ttsSay(c,l.txt,()=>{if(S===me&&S.i===id){S.vdone=true;if(S.lt<words*.2)S.wait=read}})}
  else C.voice(c,l.txt,'xp'+id)}
const talking=()=>!S.vdone||C.vBusy()||S.lt<Math.min(2.4,S.wait-.5);
function hat(c,x,y,s){const hy=C.hatY(c,x,y,s);C.santaHat(x,hy,s*(c.sz||1)*.95,Math.sin(C.T()*3+x)*.08)}
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};

/* one frame. Returns true while the party is on; false once it is over and the message can start */
function draw(dt){if(!S)return false;const g=C.g,W=C.W,H=C.H,T=C.T(),l=S.L[S.i]||null;S.t+=dt;S.lt+=dt;if(S.open)S.open+=dt;if(S.all)S.all+=dt;
  if(S.out){S.out+=dt;if(S.out>.7){S=null;C.voiceStop();return false}}
  C.xmasSky();C.xmasSnow(S.snow.slice(0,S.snow.length/3|0),dt,.7);
  C.xmasTree(70,392,1);C.xmasTree(W-60,396,.85);C.xmasGift(W-120,398,36,28,'#1f9e4a','#fff');
  const heads=new Map(),taker=l&&l.take?l.who:null,looking=!!(l&&l.look),shout=!!(l&&l.all);
  /* the Loser Box, with whoever is in it */
  const bx=742,by=404,bw=132,bh=92,opened=S.open>0,B=S.q.box;
  if(B.length){const sh=l&&l.box?Math.sin(T*30)*2:0;if(opened)C.loserBox(bx,by,bw,bh,{lab:20,open:true});else C.loserBox(bx+sh,by,bw,bh,{lab:20});if(!opened)C.xmasBow(bx+bw/2+sh,by-6)}
  /* the X */
  C.g.save();g.globalAlpha=.8;C.ln(W/2-20,488,W/2+20,506,7,'#e63946');C.ln(W/2+20,488,W/2-20,506,7,'#e63946');g.restore();
  const who=[...S.q.guests,...(opened?B:[])].map(c=>({c,p:S.pos.get(c)})).sort((a,b)=>a.p.y-b.p.y);
  const one=(c,p)=>{let x=p.x,y=p.y,s=p.s,pose='stand',mood='happy',me=l&&l.who===c;const ph=p.ph;
    if(p.box!=null){const f=ease((S.open-.1-p.box*.07)/.7);if(f<=0)return;x=bx+bw/2+(p.x-bx-bw/2)*f;y=by+20+(p.y-by-20)*f-Math.sin(Math.PI*f)*110;if(f<1)pose='jump'}
    /* walks out to the X for a take and back to its place afterwards */
    const goal=c===taker?1:0;p.w=(p.w||0)+Math.sign(goal-(p.w||0))*Math.min(Math.abs(goal-(p.w||0)),dt/.55);
    if(p.w>0){const f=ease(p.w);x+=(W/2-x)*f;y+=(498-y)*f;s+=(1.02-s)*f;if(p.w<1)pose='run'}
    let hop=0;if(shout){hop=Math.max(0,Math.sin(T*(shout?8:5)+ph))*(shout?20:12)*s;pose=hop>3?'jump':'cheer'}
    if(looking&&!l.who){mood='surprised';hop=S.lt<.35?Math.sin(S.lt/.35*Math.PI)*16*s:0}else if(looking&&!me)mood='surprised';
    else if(taker&&!me)mood='happy';if(me&&l.txt)mood=C.VOICE[c.n]?'happy':C.moodFor(l.txt.replace(/\*[^*]*\*/g,''));if(c.n==='Whistle')mood='happy';
    const dir=p.w>0&&p.w<1?((goal?W/2-p.x:p.x-W/2)>0?1:-1):p.x<W/2?1:-1;
    C.drawChar(c,x,y-hop,{s,pose,mood,dir,dead:false,talk:me&&talking()||shout,t:T+ph});hat(c,x,y-hop,s);heads.set(c,C.headOf(c,x,y-hop-10*s,s));
    if(looking&&!l.who&&S.lt>.1)C.txt('!',x,y-(c.h*(c.sz||1)+66)*s,26,'#ffd23f','center',5)};
  who.filter(q=>q.c!==taker).forEach(q=>one(q.c,q.p));
  /* Clipboard, with the note */
  const hx=150,hyy=446;C.host(hx,hyy,1,!!(l&&l.who==='H'&&talking()));const hh=C.hostHead(hx,hyy,1);C.santaHat(hx,hyy-54,.9,-.12);
  who.filter(q=>q.c===taker).forEach(q=>one(q.c,q.p));
  C.xmasLights(64);C.xmasBunting(0);
  S.conf=S.conf.filter(q=>q.y<H+20);S.conf.forEach(q=>{q.y+=q.v*dt;q.x+=Math.sin(T*2+q.r)*30*dt;g.fillStyle=q.c;g.fillRect(q.x,q.y,7,11)});
  C.xmasSnow(S.snow.slice(S.snow.length/3|0),dt,1);
  if(l&&l.txt&&!S.out){if(l.all){const s=C.opBack(S.lt/.5);if(s>0){g.save();g.translate(W/2,205);g.scale(s,s);g.rotate(Math.sin(T*2)*.02);C.txt(l.txt,0,0,70,'#ffd23f','center',11);g.restore()}}
    else{const c=l.who==='H'?null:l.who,hd=l.who==='H'?hh:l.box?{x:bx+bw/2,y:by-8}:heads.get(c)||{x:W/2,y:380};
      if(!(l.take&&S.pos.get(c).w<.9))C.sayBubble(c,l.txt,hd,{minY:100,...(l.take?{y:122}:l.who==='H'?{y:172}:{}),...(l.box?{kind:'whisper'}:{})})}}
  if(l&&!S.out){if(S.vdone&&S.lt>=S.wait&&!C.vBusy()){S.hold+=dt;if(S.hold>.45)next()}
    const tap=()=>{if(S&&!S.out&&S.lt>.4)next()};C.tapAll(tap);
    if(S.replay)C.skipBtn(()=>{if(S&&!S.out){S.out=.001}})}
  const f=S.out?Math.min(1,S.out/.6):S.t<.6?1-S.t/.6:0;if(f>0){g.fillStyle=`rgba(0,0,0,${f})`;g.fillRect(0,0,W,H)}
  return true}
window.XPARTY={attach:c=>{C=c},start,draw,everybody,TAKES,_script:()=>script(cast()),_s:()=>S};
})();
