/* Points or Perish: procedural music. Every song is composed in code from one house formula, so the app stays small.
   Menus get laid-back lounge tracks (swung, jazzy 9th chords, vibes/marimba/e-piano, brushes).
   Every event gets its own fast battle track: same formula, but its key, tempo, scale, chords, melody motifs,
   lead/bass/arp instruments, bass groove and drum beat come from a seed made from the event id, steered by a mood.
   API: MUSIC.attach(ctx) · MUSIC.play(id) · MUSIC.stop() · MUSIC.volume(v) · MUSIC.gate(on) · MUSIC.restart()
        MUSIC.tracks() · MUSIC.info(id) · MUSIC.render(offlineCtx,id,seconds)
   Volume is saved in localStorage as pop_music_vol. To re-roll one event's song, bump its seed in HINT below. */
(function(){
'use strict';
const M={},LS='pop_music_vol',LM='pop_music';
let ac=null,master=null,comp=null,rev=null,revIn=null,noise=null,WAVES={},cur=null,curId=null,timer=0,gateOn=true,hidden=false,duck=1;
let vol=(()=>{try{const v=parseFloat(localStorage.getItem(LS));return isNaN(v)?1:Math.max(0,Math.min(1,v))}catch(e){return 1}})();
/* settings button: on = menus full, events low (the default) · loud = everything full · low = everything low · off */
/* 1.37 (Dave: 'barely any difference between high, low and normal'): loud is about 6 dB over normal, low about 12 dB under */
const MODES={on:[1,.5],loud:[2,1.6],low:[.25,.14],off:[0,0]};
let mode=(()=>{try{const m=localStorage.getItem(LM);return MODES[m]?m:'on'}catch(e){return 'on'}})();
let talkN=0,talkUntil=0,talking=false,talkT=0;

/* ---------- seeded randomness ---------- */
const hash=s=>{let h=2166136261;for(let k=0;k<s.length;k++)h=Math.imul(h^s.charCodeAt(k),16777619);return h>>>0};
function rng(seed){let a=seed>>>0;const r=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  r.pick=arr=>arr[Math.floor(r()*arr.length)];r.range=(a,b)=>a+r()*(b-a);r.int=(a,b)=>a+Math.floor(r()*(b-a+1));r.chance=p=>r()<p;
  r.weighted=o=>{let s=0;for(const k in o)s+=o[k];let x=r()*s;for(const k in o){x-=o[k];if(x<=0)return k}return Object.keys(o)[0]};return r}

/* ---------- music theory ---------- */
const SCALES={major:[0,2,4,5,7,9,11],lydian:[0,2,4,6,7,9,11],mixo:[0,2,4,5,7,9,10],dorian:[0,2,3,5,7,9,10],minor:[0,2,3,5,7,8,10],harm:[0,2,3,5,7,8,11],phryg:[0,1,3,5,7,8,10]};
const Q={M:[0,4,7],m:[0,3,7],d:[0,3,6],sus4:[0,5,7],M7:[0,4,7,11],m7:[0,3,7,10],'7':[0,4,7,10],M9:[0,4,7,11,14],m9:[0,3,7,10,14],'9':[0,4,7,10,14],'6':[0,4,7,9],m6:[0,3,7,9],'7b9':[0,4,7,10,13]};
const c=(r,q)=>[r,q];
/* 4-chord loops, roots in semitones above the key's tonic */
const PROG={
 min:[[c(0,'m'),c(8,'M'),c(10,'M'),c(0,'m')],[c(0,'m'),c(0,'m'),c(8,'M'),c(10,'M')],[c(0,'m'),c(5,'m'),c(10,'M'),c(3,'M')],[c(0,'m'),c(8,'M'),c(5,'m'),c(7,'M')],
      [c(0,'m'),c(10,'M'),c(8,'M'),c(7,'M')],[c(0,'m'),c(3,'M'),c(10,'M'),c(5,'m')],[c(0,'m'),c(8,'M'),c(3,'M'),c(10,'M')],[c(0,'m'),c(5,'m'),c(0,'m'),c(7,'M')]],
 minB:[[c(8,'M'),c(10,'M'),c(0,'m'),c(7,'M')],[c(5,'m'),c(0,'m'),c(5,'m'),c(7,'M')],[c(3,'M'),c(10,'M'),c(8,'M'),c(7,'7')],[c(8,'M'),c(3,'M'),c(10,'M'),c(10,'sus4')],
      [c(5,'m'),c(10,'M'),c(3,'M'),c(8,'M')],[c(8,'M'),c(8,'M'),c(10,'M'),c(7,'M')],[c(3,'M'),c(5,'m'),c(8,'M'),c(7,'M')]],
 phryg:[[c(0,'m'),c(1,'M'),c(0,'m'),c(1,'M')],[c(0,'m'),c(1,'M'),c(10,'m'),c(0,'m')],[c(0,'m'),c(0,'m'),c(1,'M'),c(3,'M')]],
 dorian:[[c(0,'m'),c(5,'M'),c(0,'m'),c(5,'M')],[c(0,'m7'),c(10,'M'),c(5,'M'),c(0,'m7')],[c(0,'m7'),c(3,'M'),c(5,'M'),c(5,'M')]],
 spook:[[c(0,'m'),c(1,'M'),c(0,'m'),c(11,'d')],[c(0,'m'),c(8,'M'),c(2,'d'),c(7,'M')],[c(0,'m'),c(6,'d'),c(5,'m'),c(7,'7b9')],[c(0,'m'),c(3,'M'),c(1,'M'),c(7,'M')]],
 maj:[[c(0,'M'),c(7,'M'),c(9,'m'),c(5,'M')],[c(0,'M'),c(5,'M'),c(7,'M'),c(0,'M')],[c(0,'M'),c(10,'M'),c(5,'M'),c(0,'M')],[c(9,'m'),c(5,'M'),c(0,'M'),c(7,'M')],
      [c(0,'M'),c(2,'M'),c(5,'M'),c(0,'M')],[c(0,'M'),c(4,'m'),c(5,'M'),c(7,'M')],[c(0,'M'),c(8,'M'),c(10,'M'),c(0,'M')],[c(0,'M'),c(9,'m'),c(2,'m'),c(7,'M')]],
 majB:[[c(5,'M'),c(7,'M'),c(4,'m'),c(9,'m')],[c(8,'M'),c(10,'M'),c(0,'M'),c(0,'M')],[c(5,'M'),c(5,'m'),c(0,'M'),c(7,'7')],[c(2,'m'),c(5,'M'),c(7,'sus4'),c(7,'M')],
      [c(9,'m'),c(4,'m'),c(5,'M'),c(7,'M')],[c(5,'M'),c(0,'M'),c(5,'M'),c(7,'7')]],
 menu:[[c(0,'M9'),c(9,'m9'),c(2,'m9'),c(7,'9')],[c(5,'M9'),c(4,'m7'),c(2,'m9'),c(0,'M9')],[c(0,'M9'),c(2,'9'),c(5,'M9'),c(5,'m6')],
       [c(0,'M9'),c(5,'M9'),c(4,'m7'),c(9,'m9')],[c(2,'m9'),c(7,'9'),c(0,'M9'),c(9,'7')]],
 menuB:[[c(5,'M9'),c(7,'6'),c(4,'m7'),c(9,'m9')],[c(2,'m9'),c(7,'9'),c(4,'m7'),c(9,'7')],[c(5,'M9'),c(5,'m6'),c(0,'M9'),c(9,'7')],[c(10,'9'),c(5,'M9'),c(2,'m9'),c(7,'9')]]};

/* ---------- rhythm cells: 2 bars of 16ths each (sum 32). negative = rest ---------- */
const CELL={
 battle:[[6,6,4,6,6,4],[4,4,2,2,4,8,4,4],[2,2,2,2,4,4,12,-4],[6,6,4,8,4,2,2],[4,2,2,4,4,4,4,8],[12,2,2,12,2,2],[8,4,4,2,2,2,2,8],
   [-2,2,2,2,8,-2,2,2,2,8],[3,3,2,3,3,2,4,4,4,4],[6,2,4,4,6,2,8],[4,4,4,4,2,2,2,2,8],[2,4,2,4,4,2,4,2,8],[6,6,4,2,2,2,2,4,4]],
 battleCad:[[4,4,8,16],[6,6,4,12,-4],[2,2,4,8,16],[8,8,14,-2],[6,6,4,4,4,8]],
 lazy:[[-2,2,2,4,6,-4,4,8],[4,2,6,4,-4,2,2,8],[6,6,4,12,-4],[-4,2,2,4,4,8,-8],[2,2,2,6,6,4,-4,6],[-2,2,4,2,6,-2,2,2,2,8],[4,4,8,-4,2,2,8]],
 lazyCad:[[4,4,8,-4,12],[6,6,4,16],[-2,2,2,2,8,12,-4]]};

/* ---------- moods: the formula's dials ---------- */
const MOOD={
 menu:{bpm:[92,104],swing:[.58,.63],scales:['major','major','lydian'],progA:'menu',progB:'menuB',cells:'lazy',bars:[1,2],
  lead:['vibes','marimba','flute','ep'],lead2:['bell','marimba','flute'],bass:['bossa','walk','two'],bassI:['upright'],comp:[['epcomp'],['epcomp','vibpad'],['marimbaArp','epcomp']],drums:['bossa','lounge','shuffle'],kit:'soft',intro:['bell','none'],delay:.32,rev:.3},
 battle:{bpm:[150,172],scales:['minor','harm','minor','dorian'],progA:'min',progB:'minB',cells:'battle',bars:[1,1,2],
  lead:['pulse50','pulse25','saw','square','pulse25'],lead2:['pulse12','saw','pulse25'],bass:['oct','pump','gallop','synco','drive'],bassI:['pbass','sbass'],
  comp:[['arp16'],['pulse8'],['stabs','pad'],['arp16','pad'],['offbeat','arp16']],drums:['rock','drive','dbl','break'],kit:'battle',intro:['runUp','runDown','stabs','riser'],delay:.12,rev:.14},
 chase:{bpm:[170,188],scales:['minor','harm','phryg'],progA:'min',progB:'minB',cells:'battle',bars:[1],
  lead:['pulse25','square','saw'],lead2:['pulse12','pulse25'],bass:['drive','gallop','oct'],bassI:['pbass','sbass'],comp:[['arp16'],['arp16','pad'],['pulse8']],drums:['dbl','drive'],kit:'battle',intro:['runDown','riser'],delay:.1,rev:.12},
 heroic:{bpm:[142,164],scales:['major','mixo','lydian','major'],progA:'maj',progB:'majB',cells:'battle',bars:[1,2],
  lead:['saw','pulse50','pulse25'],lead2:['pulse12','saw'],bass:['oct','pump','walk8','synco'],bassI:['pbass','sbass'],comp:[['pad','arp16'],['stabs','pad'],['arp16'],['pulse8','pad']],drums:['rock','drive','dbl'],kit:'battle',intro:['runUp','stabs','fanfare'],delay:.12,rev:.16},
 silly:{bpm:[132,156],swing:[.5,.56],scales:['major','mixo'],progA:'maj',progB:'majB',cells:'battle',bars:[1,2],
  lead:['square','pulse12','pulse25'],lead2:['pulse25','square'],bass:['oompah','walk8','oct'],bassI:['tbass','pbass'],comp:[['offbeat'],['offbeat','arp16'],['pulse8']],drums:['march','rock'],kit:'battle',intro:['stabs','fanfare'],delay:.08,rev:.12},
 spooky:{bpm:[124,144],scales:['harm','phryg'],progA:'spook',progB:'phryg',cells:'battle',bars:[1,2],
  lead:['tri','pulse25','square'],lead2:['pulse12','tri'],bass:['synco','pump','drive'],bassI:['sbass','pbass'],comp:[['arp16','pad'],['arp16']],drums:['half','break'],kit:'battle',intro:['riser','runDown'],delay:.22,rev:.25},
 cool:{bpm:[112,128],swing:[.54,.58],scales:['dorian','minor','dorian'],progA:'dorian',progB:'minB',cells:'battle',bars:[1,2],
  lead:['square','saw','pulse25'],lead2:['pulse12','ep'],bass:['funk','synco'],bassI:['sbass','pbass'],comp:[['offbeat'],['epstab'],['offbeat','pad']],drums:['break','funk'],kit:'battle',intro:['stabs','riser'],delay:.2,rev:.16},
 western:{bpm:[150,172],scales:['minor','mixo','dorian'],progA:'min',progB:'minB',cells:'battle',bars:[1,2],
  lead:['pulse25','whistle','saw'],lead2:['pulse12','pulse25'],bass:['gallop','oompah'],bassI:['pbass','tbass'],comp:[['offbeat'],['arp16']],drums:['train'],kit:'battle',intro:['runDown','stabs'],delay:.18,rev:.2},
 space:{bpm:[122,140],scales:['lydian','dorian','mixo'],progA:'maj',progB:'dorian',cells:'battle',bars:[2],
  lead:['tri','pulse25','vibes'],lead2:['bell','pulse12'],bass:['pump','synco'],bassI:['sbass','tbass'],comp:[['arp16','pad'],['arp16']],drums:['half','rock'],kit:'battle',intro:['riser'],delay:.35,rev:.35},
 water:{bpm:[118,136],swing:[.5,.56],scales:['dorian','mixo','major'],progA:'dorian',progB:'majB',cells:'battle',bars:[1,2],
  lead:['marimba','pulse25','flute','tri'],lead2:['bell','pulse12'],bass:['synco','funk','pump'],bassI:['sbass','tbass'],comp:[['arp16'],['marimbaArp','pad'],['arp16','pad']],drums:['break','rock'],kit:'battle',intro:['riser','stabs'],delay:.28,rev:.28},
 snow:{bpm:[140,160],scales:['major','lydian','minor'],progA:'maj',progB:'majB',cells:'battle',bars:[1,2],
  lead:['pulse25','bell','pulse50'],lead2:['bell','pulse12'],bass:['oct','pump'],bassI:['pbass','tbass'],comp:[['arp16','pad'],['bellArp','pad']],drums:['rock','drive'],kit:'battle',sleigh:true,intro:['runUp','fanfare'],delay:.2,rev:.3}};

/* each event's mood. Anything not listed (new events) still gets a battle song from its id. */
const HINT={
 lava_leap:'battle',pit_of_pointy_things:'chase',crybaby_bucket:'silly',taco_tummy:'silly',jawbreaker_jailbreak:'chase',staring_contest:'spooky',quick_draw:'western',
 swingset_launch:'heroic',jump_rope:'silly',human_cannonball:'heroic',gone_fishing:'water',hot_potato:'chase',mud_dive:'silly',bake_the_cake:'silly',egg_spoon:'silly',
 musical_chairs:'silly',slam_the_doors:'chase',coin_blocks:'heroic',shell_game:'cool',count_critters:'cool',host_says:'silly',snowball_quiz:'snow',bomb_boxes:'spooky',
 ice_sumo:'snow',dodgeball:'battle',explosive_bowling:'battle',hoop_toss:'cool',slingshot_gorge:'heroic',pie_gallery:'silly',tower_knockdown:'battle',cake_tower:'silly',
 hammer_fling:'heroic',snow_fort:'snow',log_roll:'water',crumble_floor:'chase',color_dash:'heroic',monster_chase:'spooky',haunted_candy:'spooky',three_legged_race:'silly',
 parkour_run:'chase',door_dash:'chase',museum_heist:'cool',dig_down:'battle',dance_off:{mood:'cool',bpm:120,swing:.5,intro:'none'},microgame_gauntlet:'chase',
 go_kart_grand_prix:'heroic',moon_hop:'space',virus_dodge:'chase',flipper_frenzy:'cool',dino_dash:'battle',counter_crossing:'silly',gravity_flip:'space',tummy_rafts:'water',
 treasure_dive:'water',cloud_hopper:'heroic',runaway_train:'western',whale_sneeze:'water',drain_escape:'chase',sculpture_showdown:'cool',splat_portrait:'cool',juggle_jamboree:'silly',
 cake_eating_contest:'silly',sled_slalom:'snow',egg_hunt:'silly',water_balloon_toss:'water',leaf_pile_leap:'heroic',
 menu:{mood:'menu',key:5,bpm:96,seed:7},menu_team:{mood:'menu',key:0,bpm:102,seed:3},menu_collection:{mood:'menu',key:3,bpm:92,seed:11}};
const NAMES={menu:'Main menu',menu_team:'Team picking',menu_collection:'Collection'};
/* which game screens get which song; anything else is quiet */
/* these screens keep a menu song going (quieter, under the dialogue) if one is already playing */
const KEEP={story:1,debut:1,bonk:1};
/* the first-launch intro gets the main theme, kept low under the narration */
const DUCK={};
const SCENE={opening:'menu',title:'menu',recap:'menu',options:'menu',credits:'menu_collection',xmas:'menu',naming:'menu_team',draft:'menu_team',chooser:'menu_team',solopick:'menu_team',coll:'menu_collection',complete:'menu_collection'};

/* ---------- patterns ---------- */
/* bass: per bar, 16 chars. r root, o octave up, f fifth, t third, a approach to next root, b fifth below, - rest, = hold */
const BASS={oct:'r-o-r-o-r-o-r-o-',pump:'r-r-r-r-r-r-f-a-',gallop:'r-rrr-rrr-rrr-rr',synco:'r==r==o-r=r==f-a',drive:'rrorrrorrrorfofa',walk8:'r-t-f-o-f-t-r-a-',
 oompah:'r---f---r---b---',funk:'r==-o-rr-=r-f-oa',bossa:'r==f====r==f====',walk:'r===t===f===a===',two:'r=======f=====a-'};
/* drums: k kick, s snare, h hat, o open hat, r rim, b brush, x shaker, c clap */
const DRUM={
 rock:{k:'x-------x-x-----',s:'----x-------x---',h:'x-x-x-x-x-x-x-x-'},
 drive:{k:'x---x---x---x---',s:'----x-------x---',o:'--x---x---x---x-'},
 dbl:{k:'x-x---x-x-x---x-',s:'----x-------x---',h:'xxxxxxxxxxxxxxxx'},
 break:{k:'x-----x---x-----',s:'----x--x-x--x---',h:'x-xxx-x-x-xxx-x-'},
 half:{k:'x------x--x-----',s:'--------x-------',h:'x-x-x-x-x-x-x-x-'},
 march:{k:'x---x---x---x---',s:'--x---x---x---xx',h:'x-------x-------'},
 train:{k:'x-------x-------',s:'-xx--xx--xx--xxx',h:'x-x-x-x-x-x-x-x-'},
 funk:{k:'x-x----x--x-----',s:'----x--x-x--x--x',h:'x-xxx-xxx-xxx-xx'},
 bossa:{k:'x--x----x--x----',r:'x--x--x---x--x--',x:'x-x-x-x-x-x-x-x-'},
 lounge:{k:'x-------x-x-----',b:'----x-------x---',x:'x-x-x-x-x-x-x-x-'},
 shuffle:{k:'x-------x-------',c:'----x-------x---',h:'x-x-x-x-x-x-x-x-',r:'----------x-----'}};

/* ---------- composing ---------- */
function moodOf(id){const h=HINT[id];if(!h)return{mood:'battle'};return typeof h==='string'?{mood:h}:h}
function compose(id){
  const H=moodOf(id),P=MOOD[H.mood],r=rng(hash(id)+(H.seed||0)*7919);
  const S={id,mood:H.mood,ev:[],tonic:H.key!=null?H.key:r.int(0,11),bpm:H.bpm||Math.round(r.range(P.bpm[0],P.bpm[1])),
    swing:H.swing!=null?H.swing:P.swing?r.range(P.swing[0],P.swing[1]):.5,scale:r.pick(P.scales),barsPer:r.pick(P.bars)};
  const sc=SCALES[S.scale],T=S.tonic,minorish=sc[2]===3;
  let pA=r.pick(PROG[P.progA]),pB=r.pick(PROG[P.progB]);
  if(minorish&&P.progA==='maj')pA=r.pick(PROG.dorian);if(minorish&&P.progB==='majB')pB=r.pick(PROG.minB);
  if(!minorish&&(P.progA==='min'||P.progA==='spook'||P.progA==='dorian'))pA=r.pick(PROG.maj);if(!minorish&&(P.progB==='minB'||P.progB==='phryg'||P.progB==='dorian'))pB=r.pick(PROG.majB);
  if(S.scale==='phryg'&&r.chance(.6))pA=r.pick(PROG.phryg);
  S.lead=r.pick(P.lead);S.lead2=r.pick(P.lead2.filter(x=>x!==S.lead).concat(P.lead2[0]));S.bassI=r.pick(P.bassI);
  S.bassA=r.pick(P.bass);S.bassB=r.chance(.5)?S.bassA:r.pick(P.bass);S.compA=r.pick(P.comp);S.compB=r.pick(P.comp);
  S.drumA=r.pick(P.drums);S.drumB=r.chance(.6)?S.drumA:r.pick(P.drums);S.kit=P.kit;S.intro=H.intro||r.pick(P.intro);S.delay=P.delay;S.rev=P.rev;
  S.duty={pulse50:.5,pulse25:.25,pulse12:.125};
  const swingStep=s=>{const f=s%4;return S.swing>.5&&f===2?s+(S.swing-.5)*4:s};
  const add=(i,s,l,n,v)=>S.ev.push({s:swingStep(s),l,i,n,v});
  const BPC=16*S.barsPer;                                     // steps per chord
  const chordAt=(prog,step)=>{const ch=prog[Math.floor(step/BPC)%4];const root=(T+ch[0])%12;return{root,q:ch[1],pcs:Q[ch[1]].map(x=>(root+x)%12),iv:Q[ch[1]]}};
  /* chord-scale: the key's scale, with any chord tone that falls outside it swapped in for its clashing neighbours */
  const chordScale=ch=>{let pcs=sc.map(x=>(T+x)%12);for(const p of ch.pcs)if(!pcs.includes(p)){pcs=pcs.filter(q=>(q-p+12)%12!==1&&(p-q+12)%12!==1);pcs.push(p)}return pcs};
  const rangeOf=(pcs,lo,hi)=>{const a=[];for(let m=lo;m<=hi;m++)if(pcs.includes(m%12))a.push(m);return a};
  const nearestIdx=(arr,m)=>{let b=0;for(let k=1;k<arr.length;k++)if(Math.abs(arr[k]-m)<Math.abs(arr[b]-m))b=k;return b};

  /* ---- melody: motifs are rhythm + moves, re-fitted to each new chord (so they repeat as sequences) ---- */
  const cells=CELL[P.cells],cads=CELL[P.cells+'Cad'];
  const lazy=P.cells==='lazy';
  function makeMotif(){const rh=r.pick(cells);const shape=r.pick(['up','down','arch','valley','zig']);const n=rh.filter(x=>x>0).length;let k=0;
    const moves=rh.map(d=>{if(d<0)return null;const f=k++/Math.max(1,n-1);let dir=shape==='up'?1:shape==='down'?-1:shape==='arch'?(f<.5?1:-1):shape==='valley'?(f<.5?-1:1):(k%2?1:-1);
      if(r.chance(.15))dir=-dir;const sz=r.weighted({1:6,2:2.5,0:lazy?1.5:1,3:.7});return{dir,sz:+sz}});return{rh,moves}}
  function placeMotif(mo,prog,startStep,lo,hi,prev,lead,vel,endOn){
    let s=startStep,p=prev,first=true,out=[];const lastIdx=mo.rh.length-1-[...mo.rh].reverse().findIndex(x=>x>0);
    mo.rh.forEach((d,k)=>{if(d<0){s+=-d;return}const ch=chordAt(prog,s),strong=s%8===0||d>=6,mv=mo.moves[k];
      let pool=strong?rangeOf(ch.pcs.slice(0,lazy?5:3),lo,hi):rangeOf(chordScale(ch),lo,hi);if(!pool.length)pool=rangeOf(ch.pcs,lo,hi);
      let target=first?p:p+mv.dir*mv.sz*(strong?2:1.6);if(target>hi-2&&mv.dir>0)target=p-3;if(target<lo+2&&mv.dir<0)target=p+3;
      let idx=nearestIdx(pool,target);if(!first&&pool[idx]===p&&mv.sz>0){idx=Math.max(0,Math.min(pool.length-1,idx+(mv.dir||1)))}
      if(k===lastIdx&&endOn!=null){const e=rangeOf([(ch.root+endOn)%12],lo,hi);if(e.length)pool=e,idx=nearestIdx(e,p)}
      p=pool[idx];first=false;const len=d>=4?d*.92:d*.75;add(lead,s,len,p,vel*(s%16===0?1:s%4===0?.92:.82));out.push({s,d,n:p,ch});s+=d});return{p,out}}

  const L=lazy?{lo:62,hi:84}:{lo:65,hi:88};const center=lazy?72:r.int(72,76);
  const motA=[makeMotif(),makeMotif()],motB=[makeMotif(),makeMotif()];
  const secLen=8*16;let layout=[];      // body: A A' B B'
  function section(prog,mot,base,lift,closing,harm,leadI){
    let p=center+lift;const cad=r.pick(cads);const parts=[mot[0],mot[1],mot[0],{rh:cad,moves:cad.map(()=>({dir:-1,sz:1}))}];
    const notes=[];parts.forEach((mo,k)=>{const res=placeMotif(mo,prog,base+k*32,L.lo+lift,L.hi+lift,p,leadI,lazy?.85:1,k===3?(closing?0:7):null);p=res.p;notes.push(...res.out)});
    if(harm)notes.forEach(o=>{if(o.d<4)return;const pool=rangeOf(o.ch.pcs,o.n-9,o.n-3);if(pool.length)add('lead2',o.s,o.d*.9,pool[pool.length-1],.55)});}
  const leadB=r.chance(lazy?.6:.35)?'lead2':'lead';
  section(pA,motA,0,0,false,false,'lead');section(pA,motA,secLen,0,true,!lazy||r.chance(.5),'lead');
  section(pB,motB,2*secLen,lazy?2:3,false,false,leadB);section(pB,motB,3*secLen,lazy?2:3,true,!lazy,leadB);
  layout=[[pA,S.bassA,S.compA,S.drumA],[pA,S.bassA,S.compA,S.drumA],[pB,S.bassB,S.compB,S.drumB],[pB,S.bassB,S.compB,S.drumB]];

  /* ---- bass ---- */
  layout.forEach(([prog,pat],sec)=>{for(let bar=0;bar<8;bar++){const s0=sec*secLen+bar*16,ch=chordAt(prog,s0),nx=chordAt(sec%2===1&&bar===7?layout[(sec+1)%4][0]:prog,s0+16);
    let root=36+ch.root;if(root>45)root-=12;let nroot=36+nx.root;if(nroot>45)nroot-=12;
    const third=root+ch.iv[1],fifth=root+ch.iv[2];
    for(let k=0;k<16;k++){const cch=BASS[pat][k];if(cch==='-'||cch==='=')continue;let len=1;while(k+len<16&&BASS[pat][k+len]==='=')len++;
      const n=cch==='r'?root:cch==='o'?root+12:cch==='f'?fifth:cch==='t'?third:cch==='b'?fifth-12:(nroot>root?nroot-1:nroot+1);
      add('bass',s0+k,len*(lazy?.9:.8),n,(k%4===0?1:.8))}}});

  /* ---- chords / arps (voice-led) ---- */
  let lastV=null;const voicing=(ch,lo)=>{let tones=ch.iv.length>=5?ch.iv.slice(1,5):ch.iv.length===4?ch.iv:ch.iv.concat(12);let best=null,bs=1e9;
    for(let inv=0;inv<tones.length;inv++)for(let oc=-1;oc<=1;oc++){const v=tones.map((x,k)=>ch.root+x+(k<inv?12:0)+12*oc).map(x=>x+lo-(lo%12)).sort((a,b)=>a-b);
      if(v[0]<lo-2||v[0]>lo+9)continue;const sc2=lastV?v.reduce((a,x,k)=>a+Math.abs(x-(lastV[k]||x)),0):Math.abs(v[0]-lo);if(sc2<bs){bs=sc2;best=v}}return lastV=best||tones.map(x=>lo+x)};
  layout.forEach(([prog,,compSet],sec)=>{const s0=sec*secLen;for(let bar=0;bar<8;bar++){const sb=s0+bar*16,ch=chordAt(prog,sb);
    compSet.forEach(cp=>{
      if(cp==='pad'){if(sb%BPC===0){const v=voicing(ch,55);v.forEach(n=>add('pad',sb,BPC*.98,n,.5))}}
      else if(cp==='vibpad'){if(sb%BPC===0){voicing(ch,60).forEach(n=>add('vibes',sb,10,n,.32))}}
      else if(cp==='arp16'||cp==='bellArp'||cp==='marimbaArp'){const v=voicing(ch,lazy?60:62),ext=v.concat(v.map(x=>x+12));
        const step=cp==='marimbaArp'?2:1,up=(sec+bar)%2===0||cp!=='arp16';
        for(let k=0;k<16;k+=step){const idx=k/step;const len=ext.length,j=up?idx%len:(idx%(2*len-2)<len?idx%(2*len-2):2*len-2-idx%(2*len-2));
          add(cp==='arp16'?'arp':cp==='bellArp'?'bell':'marimba',sb+k,step*.8,ext[Math.min(j,len-1)],k%4===0?.75:.5)}}
      else if(cp==='pulse8'){const v=voicing(ch,57);for(let k=0;k<16;k+=2)v.forEach(n=>add('chip',sb+k,1.2,n,k%4===0?.6:.42))}
      else if(cp==='stabs'||cp==='epstab'){const v=voicing(ch,58),pt='x--x--x---x--x--';for(let k=0;k<16;k++)if(pt[k]==='x')v.forEach(n=>add(cp==='stabs'?'stab':'ep',sb+k,1.6,n,.55))}
      else if(cp==='offbeat'){const v=voicing(ch,60);for(let k=2;k<16;k+=4)v.forEach(n=>add('chip',sb+k,1.4,n,.55))}
      else if(cp==='epcomp'){const v=voicing(ch,57),pts=['x--x--x---x-----','x=====--x===--x-','---x---x--x---x-','x--x------x--x--'],pt=pts[(bar+(sec>1?1:0))%2?1:r.int(0,3)];
        for(let k=0;k<16;k++)if(pt[k]==='x'){let len=1;while(k+len<16&&pt[k+len]==='=')len++;v.forEach(n=>add('ep',sb+k,Math.max(1.5,len),n,.42))}}})}});

  /* ---- drums + fills ---- */
  layout.forEach(([,,,dk],sec)=>{const D=DRUM[dk];for(let bar=0;bar<8;bar++){const sb=sec*secLen+bar*16,fill=bar===7&&!lazy,fillB=bar===7&&lazy;
    for(const v in D)for(let k=0;k<16;k++){if(D[v][k]!=='x')continue;if(fill&&k>=8&&v!=='h')continue;if(fillB&&k>=12&&v==='k')continue;
      const acc=k%4===0?1:k%2===0?.8:.6;add(v==='h'&&dk==='dbl'?'h':v,sb+k,1,0,v==='h'?acc*(k%2?.55:.8):acc)}
    if(fill){const kind=(sec+bar)%2;for(let k=8;k<16;k++){if(kind===0)add('s',sb+k,1,0,.5+.5*(k-8)/8);else{add('tom',sb+k,1,[0,0,3,3,5,5,7,7][k-8],.85);if(k%2===0)add('k',sb+k,1,0,.8)}}}
    if(bar===0&&!lazy)add('cr',sb,1,0,sec===0||sec===2?1:.7);
    if(MOOD[S.mood].sleigh)for(let k=0;k<16;k++)add('x',sb+k,1,0,k%2?.4:.65)}});
  if(lazy){/* little sparkle answers at the end of phrases */for(let sec=0;sec<4;sec++){const sb=sec*secLen+7*16+8,ch=chordAt(layout[sec][0],sb),v=voicing(ch,79);v.forEach((n,k)=>add('bell',sb+k*1+(sec%2?2:0),3,n,.35))}}

  /* ---- intro (plays once) ---- */
  const intro=[],ia=(i,s,l,n,v)=>intro.push({s:swingStep(s),l,i,n,v});let introLen=0;
  const ch0=chordAt(pA,0),tonicHi=72+T>79?60+T:72+T,iv=voicing(ch0,60);
  if(S.intro==='runUp'||S.intro==='runDown'){introLen=32;const pool=rangeOf(sc.map(x=>(T+x)%12),60,86);const st=S.intro==='runUp'?0:pool.length-1;
    for(let k=0;k<16;k++){const n=pool[Math.max(0,Math.min(pool.length-1,S.intro==='runUp'?st+k:st-k))];ia('lead',k,.8,n,.7+k*.02)}
    for(let k=0;k<16;k+=2)ia('bass',k,1,36+((T+12)%12>9?T-12:T)%24+(k%4===2?12:0),.9);ia('k',0,1,0,1);ia('cr',0,1,0,.8);
    [16,19,22,26,28].forEach((k,j)=>{iv.forEach(n=>ia('stab',k,1.5,n,.75));ia('k',k,1,0,.9);ia('bass',k,1.5,36+T%12,1)});for(let k=28;k<32;k++)ia('s',k,1,0,.5+k%4*.15)}
  else if(S.intro==='stabs'||S.intro==='fanfare'){introLen=32;const hits=S.intro==='stabs'?[0,3,6,10,12,16,19,22,24,26,28,30]:[0,3,4,8,16,19,20,24];
    hits.forEach(k=>{iv.forEach(n=>ia(S.intro==='fanfare'?'pad':'stab',k,S.intro==='fanfare'?2.5:1.4,n+(k>=16&&S.intro==='stabs'&&k%4===2?0:0),.75));ia('k',k,1,0,.9);ia('bass',k,1.5,36+T%12,.9)});
    if(S.intro==='fanfare'){[[0,2],[3,1],[4,4],[8,8],[16,2],[19,1],[20,4],[24,8]].forEach(([k,l],j)=>ia('lead',k,l*.9,tonicHi+[0,0,4,7,7,7,12,12][j]-(sc[2]===3&&[2,3,4].includes(j)?1:0),.9))}
    for(let k=28;k<32;k++)ia('s',k,1,0,.6+(k-28)*.12)}
  else if(S.intro==='riser'){introLen=32;for(let k=0;k<32;k+=2)ia('bass',k,1.5,36+T%12+(k%4===2?12:0),.6+k/64);
    const ext=iv.concat(iv.map(x=>x+12));for(let k=0;k<32;k++)ia('arp',k,.8,ext[k%ext.length],.3+k/50);for(let k=16;k<32;k+=(k<24?2:1))ia('s',k,1,0,.3+(k-16)/24);ia('k',0,1,0,1)}
  else if(S.intro==='bell'){introLen=16;const ext=iv.concat(iv.map(x=>x+12));ext.forEach((n,k)=>ia('bell',k*1.5,4,n+12,.4));iv.forEach(n=>ia('ep',0,14,n,.4));ia('bass',0,14,36+T%12,.7)}
  S.intro=introLen?intro:[];S.introLen=introLen;S.len=4*secLen;
  S.ev.sort((a,b)=>a.s-b.s);S.intro.sort((a,b)=>a.s-b.s);S.notes=S.ev.length;
  S.leadDuty=S.duty[S.lead]||.5;S.lead2Duty=S.duty[S.lead2]||.25;return S}

/* ---------- synth ---------- */
const mtof=n=>440*Math.pow(2,(n-69)/12);
function pulseWave(d){const k='p'+d;if(WAVES[k])return WAVES[k];const N=40,re=new Float32Array(N),im=new Float32Array(N);for(let n=1;n<N;n++)re[n]=(2/(n*Math.PI))*Math.sin(n*Math.PI*d)*(1-n/N*.5);return WAVES[k]=ac.createPeriodicWave(re,im)}
function o(type,f,t,t1,dest,det){const x=ac.createOscillator();if(typeof type==='string')x.type=type;else x.setPeriodicWave(type);x.frequency.setValueAtTime(f,t);if(det)x.detune.value=det;x.connect(dest);x.start(t);x.stop(t1+.05);return x}
function gn(dest,v){const g=ac.createGain();g.gain.value=v==null?1:v;g.connect(dest);return g}
function adsr(g,t,a,peak,d,sus,t1,rel){const p=g.gain;p.setValueAtTime(0.0001,t);p.linearRampToValueAtTime(peak,t+a);p.setTargetAtTime(peak*sus,t+a,d);p.setValueAtTime(peak*sus*.98,Math.max(t+a,t1));p.setTargetAtTime(0.0001,Math.max(t+a,t1),rel);return t1+rel*5}
function pluck(g,t,peak,dec){const p=g.gain;p.setValueAtTime(0.0001,t);p.linearRampToValueAtTime(peak,t+.004);p.setTargetAtTime(0.0001,t+.004,dec);return t+dec*6}
function lp(dest,f,qv){const b=ac.createBiquadFilter();b.type='lowpass';b.frequency.value=f;b.Q.value=qv||.7;b.connect(dest);return b}
function nz(t,dur,dest,type,f,qv){const s=ac.createBufferSource();s.buffer=noise;const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=qv||.8;s.connect(b);b.connect(dest);s.start(t,Math.random()*.5);s.stop(t+dur+.05);return b}
function vib(x,t,f,depth,delay,end){if(end-t<.3)return;const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*depth,t+delay+.15);l.connect(lg);lg.connect(x.frequency);l.start(t);l.stop(end+.05)}

const INST={
 pulse(t,n,d,v,ch,duty){const f=mtof(n),g=gn(ch);const e=adsr(g,t,.006,v*.36,.12,.72,t+d,.04);const x=o(pulseWave(duty),f,t,e,g);vib(x,t,f,.012,.18,e)},
 square(t,n,d,v,ch){INST.pulse(t,n,d,v*.8,ch,.5)},
 tri(t,n,d,v,ch){const f=mtof(n),g=gn(ch);const e=adsr(g,t,.006,v*.9,.2,.85,t+d,.05);const x=o('triangle',f,t,e,g);vib(x,t,f,.014,.15,e);o(pulseWave(.125),f*2,t,e,gn(g,.08))},
 saw(t,n,d,v,ch){const f=mtof(n),fl=lp(ch,900,2);fl.frequency.setValueAtTime(900,t);fl.frequency.linearRampToValueAtTime(4200,t+.03);fl.frequency.setTargetAtTime(2200,t+.03,.15);
   const g=gn(fl);const e=adsr(g,t,.01,v*.32,.15,.8,t+d,.05);const a=o('sawtooth',f,t,e,g,-7),b=o('sawtooth',f,t,e,g,7);vib(a,t,f,.01,.2,e);vib(b,t,f,.01,.2,e)},
 whistle(t,n,d,v,ch){const f=mtof(n+12),g=gn(ch);const e=adsr(g,t,.03,v*.45,.2,.85,t+d,.06);const x=o('sine',f,t,e,g);vib(x,t,f,.02,.1,e);nz(t,d,gn(g,.04),'bandpass',f,6)},
 flute(t,n,d,v,ch){const f=mtof(n),g=gn(ch);const e=adsr(g,t,.04,v*.55,.2,.8,t+d,.08);const x=o('sine',f,t,e,g);vib(x,t,f,.008,.25,e);o('triangle',f*2,t,e,gn(g,.12));const b=gn(g,0);b.gain.setValueAtTime(.06*v,t);b.gain.setTargetAtTime(.012*v,t+.05,.05);nz(t,d,b,'bandpass',f*2,3)},
 vibes(t,n,d,v,ch){const f=mtof(n),g2=gn(ch,.85),g=gn(g2),dec=Math.min(1.6,.5+d*.12);const e=pluck(g,t,v*.8,dec/2.5);o('sine',f,t,e,g);const h=gn(g,0);h.gain.setValueAtTime(.25,t);h.gain.setTargetAtTime(0.0001,t,.05);o('sine',f*4,t,t+.4,h);
   const tr=ac.createOscillator(),tg=ac.createGain();tr.frequency.value=5.2;tg.gain.value=.25;tr.connect(tg);tg.connect(g2.gain);tr.start(t);tr.stop(e+.05)},
 marimba(t,n,d,v,ch){const f=mtof(n),g=gn(ch);const e=pluck(g,t,v*1.15,.2);o('sine',f,t,e,g);const h=gn(g,0);h.gain.setValueAtTime(.4,t);h.gain.setTargetAtTime(0.0001,t,.015);o('sine',f*3.93,t,t+.1,h);o('sine',f*.5,t,e,gn(g,.15))},
 bell(t,n,d,v,ch){const f=mtof(n),g=gn(ch);const e=pluck(g,t,v*.28,.3);o('sine',f,t,e,g);const h=gn(g,0);h.gain.setValueAtTime(.5,t);h.gain.setTargetAtTime(0.0001,t,.06);o('sine',f*2.76,t,t+.4,h);o('sine',f*5.4,t,t+.2,gn(h,.4))},
 ep(t,n,d,v,ch){const f=mtof(n),g=gn(ch);const sd=Math.max(.15,d);const e=adsr(g,t,.005,v*.42,.35,.35,t+sd,.12);const car=o('sine',f,t,e,g);
   const mg=ac.createGain();mg.gain.setValueAtTime(f*1.6,t);mg.gain.setTargetAtTime(f*.25,t,.12);o('sine',f,t,e,mg);mg.connect(car.frequency);
   const tine=gn(g,0);tine.gain.setValueAtTime(.18,t);tine.gain.setTargetAtTime(0.0001,t,.04);o('sine',f*7.1,t,t+.2,tine)},
 pad(t,n,d,v,ch){const f=mtof(n);const g=gn(ch);const e=adsr(g,t,.12,v*.14,.4,.8,t+d,.25);o('sawtooth',f,t,e,g,-9);o('sawtooth',f,t,e,g,9)},
 stab(t,n,d,v,ch){const f=mtof(n);const g=gn(ch);const e=adsr(g,t,.004,v*.2,.06,.35,t+d,.04);o('sawtooth',f,t,e,g,-5);o('sawtooth',f,t,e,g,5)},
 chip(t,n,d,v,ch){const f=mtof(n),g=gn(ch);const e=adsr(g,t,.003,v*.16,.05,.5,t+d,.03);o(pulseWave(.25),f,t,e,g)},
 arp(t,n,d,v,ch){const f=mtof(n),g=gn(ch);const e=pluck(g,t,v*.3,.05);o(pulseWave(.125),f,t,e,g)},
 pbass(t,n,d,v,ch){const f=mtof(n);const g=gn(ch);const e=adsr(g,t,.004,v*.42,.1,.7,t+d,.03);o(pulseWave(.5),f,t,e,g);o('sine',f,t,e,gn(g,.5))},
 sbass(t,n,d,v,ch){const f=mtof(n);const g=gn(ch);const e=adsr(g,t,.003,v*.34,.12,.6,t+d,.03);o('sawtooth',f,t,e,g);o('sine',f,t,e,gn(g,.55))},
 tbass(t,n,d,v,ch){const f=mtof(n),g=gn(ch);const e=adsr(g,t,.004,v*.7,.15,.8,t+d,.03);o('triangle',f,t,e,g);o(pulseWave(.25),f,t,e,gn(g,.12))},
 upright(t,n,d,v,ch){const f=mtof(n),g=gn(ch);const e=adsr(g,t,.006,v*.42,.18,.45,t+d,.06);o('sine',f,t,e,g);o('triangle',f,t,e,gn(g,.6));const th=gn(g,0);th.gain.setValueAtTime(.3,t);th.gain.setTargetAtTime(0.0001,t,.02);o('triangle',f*2,t,t+.1,th)},
 /* drums: rendered once into sample buffers (cheap to play back on phones) */
 k(t,n,d,v,ch,kit){hit(kit==='soft'?'ks':'k',t,v,ch)},s(t,n,d,v,ch){hit('s',t,v,ch)},h(t,n,d,v,ch){hit('h',t,v,ch)},o(t,n,d,v,ch){hit('o',t,v,ch)},cr(t,n,d,v,ch){hit('cr',t,v,ch)},
 tom(t,n,d,v,ch){hit('tom'+n,t,v,ch)},c(t,n,d,v,ch){hit('c',t,v,ch)},r(t,n,d,v,ch){hit('r',t,v,ch)},b(t,n,d,v,ch){hit('b',t,v,ch)},x(t,n,d,v,ch){hit('x',t,v,ch)}};
function biq(type,f,Q,sr){const w=2*Math.PI*f/sr,cs=Math.cos(w),al=Math.sin(w)/(2*Q);let b0,b1,b2;const a0=1+al,a1=-2*cs,a2=1-al;
  if(type==='lp'){b0=(1-cs)/2;b1=1-cs;b2=b0}else if(type==='hp'){b0=(1+cs)/2;b1=-(1+cs);b2=b0}else{b0=al;b1=0;b2=-al}
  let x1=0,x2=0,y1=0,y2=0;return x=>{const y=(b0*x+b1*x1+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=x;y2=y1;y1=y;return y}}
const DRUMS={};
function drumBuf(k){if(DRUMS[k])return DRUMS[k];const sr=ac.sampleRate,E=Math.exp,R=()=>Math.random()*2-1;
  const mk=(dur,fn)=>{const n=Math.floor(dur*sr),b=ac.createBuffer(1,n,sr),d=b.getChannelData(0);let ph=0;for(let i=0;i<n;i++){const t=i/sr;d[i]=fn(t,f=>{ph+=2*Math.PI*f/sr;return ph})}return b};
  const att=(t,a)=>Math.min(1,t/a);let B;
  if(k==='k'){const hp=biq('hp',3000,.7,sr);B=mk(.4,(t,P)=>Math.sin(P(48+122*E(-t/.03)))*.7*E(-t/.08)*att(t,.004)+hp(R())*.25*E(-t/.006))}
  else if(k==='ks'){B=mk(.4,(t,P)=>Math.sin(P(55+65*E(-t/.04)))*.4*E(-t/.07)*att(t,.004))}
  else if(k==='s'){const bp=biq('bp',2000,.6,sr);B=mk(.32,(t,P)=>bp(R())*1.1*E(-t/.055)*att(t,.002)+(2/Math.PI*Math.asin(Math.sin(P(160+50*E(-t/.03)))))*.25*E(-t/.035))}
  else if(k==='h'){const hp=biq('hp',8000,.8,sr);B=mk(.08,t=>hp(R())*.13*E(-t/.012))}
  else if(k==='o'){const hp=biq('hp',7000,.8,sr);B=mk(.45,t=>hp(R())*.11*E(-t/.07))}
  else if(k==='cr'){const hp=biq('hp',5000,.8,sr);B=mk(2.2,t=>hp(R())*.16*E(-t/.45))}
  else if(k.startsWith('tom')){const n=+k.slice(3);B=mk(.4,(t,P)=>Math.sin(P(110-n*5+(150-n*9)*E(-t/.06)))*.55*E(-t/.07)*att(t,.003))}
  else if(k==='c'){const bp=biq('bp',1300,1.2,sr);B=mk(.3,t=>{let e=0;for(const z of[0,.011,.022])if(t>=z)e+=.5*E(-(t-z)/.012);if(t>=.022)e+=.4*E(-(t-.022)/.06);return bp(R())*e})}
  else if(k==='r'){const bp=biq('bp',2500,2,sr);B=mk(.06,(t,P)=>(Math.sin(P(1650))*.6+bp(R())*1.5)*.3*E(-t/.012))}
  else if(k==='b'){const bp=biq('bp',3500,.5,sr);B=mk(.4,t=>bp(R())*.32*(t<.03?t/.03:E(-(t-.03)/.07)))}
  else if(k==='x'){const hp=biq('hp',6500,.8,sr);B=mk(.15,t=>hp(R())*.22*(t<.012?t/.012:E(-(t-.012)/.025)))}
  return DRUMS[k]=B}
/* bell-like voices (marimba, bells, vibes, e-piano, chip arps) are rendered once per pitch into sample buffers
   and replayed, instead of building 3-6 live oscillators per note; much lighter on phones */
const SAMPLED={marimba:[.9,1.15],bell:[1.4,.28],vibes:[2,.8],ep:[2.2,.42],arp:[.35,.3],chip:[.5,.16],pbass:[1.6,.42],sbass:[1.6,.34],tbass:[1.6,.7],upright:[1.6,.42]};
const HELD={ep:.12,chip:.04,vibes:.04,pbass:.03,sbass:.03,tbass:.03,upright:.06};
const NOTEBUF={};let nbCount=0;const pending=[];
function noteKey(i,n){return i+n}
function noteBuf(inst,n){const k=noteKey(inst,n);if(NOTEBUF[k])return NOTEBUF[k];
  if(nbCount>6e6){for(const q in NOTEBUF)delete NOTEBUF[q];nbCount=0}
  const sr=ac.sampleRate,f=mtof(n),dur=SAMPLED[inst][0],N=Math.floor(dur*sr),b=ac.createBuffer(1,N,sr),d=b.getChannelData(0),E=Math.exp,S=Math.sin,TP=2*Math.PI;
  const hm=Math.max(1,Math.min(30,Math.floor(sr/2.2/f),/bass/.test(inst)?Math.floor(2600/f):99));
  const pulse=(duty)=>{const co=[];for(let h=1;h<=hm;h++)co.push((2/(h*Math.PI))*Math.sin(h*Math.PI*duty)*(1-h/(hm+1)*.5));return ph=>{let x=0;for(let h=0;h<co.length;h++)x+=co[h]*Math.cos((h+1)*ph);return x}};
  const pw=inst==='arp'?pulse(.125):inst==='chip'||inst==='tbass'?pulse(.25):inst==='pbass'?pulse(.5):null;
  const saw=ph=>{let x=0;for(let h=1;h<=hm;h++)x+=Math.sin(h*ph)/h*(1-h/(hm+1)*.3);return x*.6};
  for(let i=0;i<N;i++){const t=i/sr,a=Math.min(1,t/.004),w=TP*f*t;let x=0;
    if(inst==='marimba')x=S(w)*E(-t/.2)+.4*S(3.93*w)*E(-t/.015)+.15*S(.5*w)*E(-t/.2);
    else if(inst==='bell')x=E(-t/.3)*(S(w)+.5*E(-t/.06)*S(2.76*w)+.2*E(-t/.06)*S(5.4*w));
    else if(inst==='vibes')x=E(-t/.45)*(S(w)+.25*E(-t/.05)*S(4*w))*(1+.25*S(TP*5.2*t))*.85;
    else if(inst==='ep'){const beta=.25+1.35*E(-t/.12),env=.35+.65*E(-t/.35);x=env*S(w+beta*S(w))+.18*E(-t/.04)*S(7.1*w);if(t>1.6)x*=Math.max(0,1-(t-1.6)/.6)}
    else if(inst==='arp')x=pw(w)*E(-t/.05);
    else if(inst==='chip')x=pw(w)*(.5+.5*E(-t/.05))*Math.max(0,1-t/.5);
    else if(inst==='pbass')x=(pw(w)+.5*S(w))*(.7+.3*E(-t/.1));
    else if(inst==='sbass')x=(saw(w)+.55*S(w))*(.6+.4*E(-t/.12));
    else if(inst==='tbass')x=((2/Math.PI)*Math.asin(S(w))+.12*pw(w))*(.8+.2*E(-t/.15));
    else if(inst==='upright')x=(S(w)+.6*(2/Math.PI)*Math.asin(S(w))+.3*E(-t/.02)*(2/Math.PI)*Math.asin(S(2*w)))*(.45+.55*E(-t/.18));
    d[i]=x*a}
  nbCount+=N;return NOTEBUF[k]=b}
function playNote(inst,t,n,d,v,ch){const s=ac.createBufferSource();s.buffer=noteBuf(inst,n);const g=gn(ch,0);const pk=v*SAMPLED[inst][1];
  g.gain.setValueAtTime(pk,t);if(HELD[inst]){const end=t+Math.max(inst==='ep'?.15:.05,d);g.gain.setValueAtTime(pk,end);g.gain.setTargetAtTime(0.0001,end,HELD[inst]);s.connect(g);s.start(t);s.stop(Math.min(t+SAMPLED[inst][0],end+.6))}
  else{s.connect(g);s.start(t)}}
for(const k in SAMPLED)INST[k]=((k)=>(t,n,d,v,ch)=>playNote(k,t,n,d,v,ch))(k);
/* render a song's notes ahead of time, a few at a time, so the first play of each pitch never stalls */
function queueSong(S){for(const e of S.intro.concat(S.ev)){let i=e.i;if(i==='lead'||i==='lead2'){i=i==='lead'?S.lead:S.lead2}if(i==='bass')i=S.bassI;if(SAMPLED[i]&&!NOTEBUF[noteKey(i,e.n)])pending.push([i,e.n])}}
function prerender(ms){const t0=performance.now();while(pending.length&&performance.now()-t0<ms){const[i,n]=pending.shift();noteBuf(i,n)}}
function hit(k,t,v,ch){const s=ac.createBufferSource();s.buffer=drumBuf(k);const g=gn(ch,v);s.connect(g);s.start(t)}

/* channel levels / pan / reverb send per voice */
const MIX={lead:[.9,0,.25,1],lead2:[.62,-.35,.3,1],bass:[.8,0,.04,0],pad:[.8,.3,.4,0],stab:[.75,-.2,.2,0],chip:[.8,.35,.15,0],arp:[.8,-.4,.25,1],ep:[.8,.25,.3,0],vibes:[.7,-.3,.35,0],
 marimba:[.75,-.3,.25,0],bell:[.6,.4,.45,1],k:[.9,0,.03,0],s:[.7,.05,.18,0],h:[.6,.3,.05,0],o:[.5,.3,.08,0],cr:[.5,-.2,.2,0],tom:[.7,-.1,.15,0],c:[.6,.1,.2,0],r:[.55,-.15,.15,0],b:[.6,.15,.2,0],x:[.55,.35,.08,0]};

function setupBus(){
  master=ac.createGain();master.gain.value=vol*vol*.9;comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=8;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.18;
  comp.connect(master);master.connect(ac.destination);
  const len=Math.floor(ac.sampleRate*.9),ir=ac.createBuffer(2,len,ac.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)}
  rev=ac.createConvolver();rev.buffer=ir;revIn=gn(rev,.9);const rl=lp(comp,5000);rev.connect(rl);
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const nd=noise.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1}

const CUT={pulse:3400,square:3400,chip:3800,arp:4200,pad:1500,stab:2400,pbass:1500,sbass:1000,tbass:2400,upright:1100,tri:6000};
function chanCut(v,S){if(v==='lead'||v==='lead2'){const nm=v==='lead'?S.lead:S.lead2;return CUT[nm.startsWith('pulse')?'pulse':nm]||0}if(v==='bass')return CUT[S.bassI]||0;return CUT[v]||0}
function Player(S,dest){
  const P={S,out:gn(dest,1),ch:{},stepDur:60/S.bpm/4,i:0,loop:-1,ii:0,stopped:false};
  const dl=ac.createDelay(1);dl.delayTime.value=Math.min(.9,P.stepDur*3);const fb=gn(dl,S.delay*1.1);dl.connect(fb);const dlo=lp(P.out,3000);dl.connect(dlo);fb.connect(dlo);
  for(const v in MIX){const m=MIX[v],g=ac.createGain();g.gain.value=M._solo&&!M._solo.includes(v)?0:m[0];const pn=ac.createStereoPanner?ac.createStereoPanner():null;const cut=chanCut(v,S);let o2=P.out;if(cut){o2=lp(P.out,cut)}if(pn){pn.pan.value=m[1];g.connect(pn);pn.connect(o2)}else g.connect(o2);
    const sd=gn(revIn,m[2]*S.rev*3);g.connect(sd);if(m[3]){g.connect(gn(dl,S.delay))}P.ch[v]=g}
  P.voice=e=>{const i=e.i,ch=P.ch[i]||P.ch.lead;
    if(i==='lead'||i==='lead2'){const name=i==='lead'?S.lead:S.lead2;const duty=i==='lead'?S.leadDuty:S.lead2Duty;if(name.startsWith('pulse'))return['pulse',duty];return[name]}
    if(i==='bass')return[S.bassI];return[i]};
  P.play=(e,t)=>{const[name,duty]=P.voice(e),dur=e.l*P.stepDur,fn=INST[name];if(!fn)return;try{fn(t,e.n,dur,e.v,P.ch[e.i]||P.ch.lead,name==='k'?S.kit:duty)}catch(err){}};
  P.start=(t0)=>{P.t0=t0;P.introEnd=t0+S.introLen*P.stepDur;P.loop=S.introLen?-1:0;P.i=0};
  P.sched=(until)=>{const sd=P.stepDur;for(let guard=0;guard<4000;guard++){let e,t;
      if(P.loop<0){e=S.intro[P.i];if(!e){P.loop=0;P.i=0;continue}t=P.t0+e.s*sd}
      else{e=S.ev[P.i];if(!e){P.loop++;P.i=0;continue}t=P.introEnd+(P.loop*S.len+e.s)*sd}
      if(t>until)return;P.i++;if(t<ac.currentTime-.03)continue;P.play(e,t)}};
  P.stop=(fade)=>{P.stopped=true;const t=ac.currentTime;P.out.gain.cancelScheduledValues(t);P.out.gain.setValueAtTime(P.out.gain.value,t);P.out.gain.linearRampToValueAtTime(0,t+fade);setTimeout(()=>{try{P.out.disconnect()}catch(e){}},fade*1000+1500)};
  return P}

const SONGS={};function song(id){return SONGS[id]||(SONGS[id]=compose(id))}
function tick(){if(!ac)return;if(pending.length)prerender(6);if(talkN>0&&performance.now()-talkT>20000)talkN=0;const tk=talkN>0||performance.now()<talkUntil;if(tk!==talking){talking=tk;applyGain(tk?.12:.5)}if(!cur)return;if(ac.state!=='running')return;cur.sched(ac.currentTime+.3)}
function applyGain(f){if(!master)return;const t=ac.currentTime,lvl=MODES[mode][curId&&!curId.startsWith('menu')?1:0],v=hidden?0:vol*vol*.3*lvl*(gateOn?1:0)*duck*(talking?.5:1);master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(v,t+(f||.15))}

M.attach=ctx=>{if(ac===ctx)return;ac=ctx;setupBus();if(!timer)timer=setInterval(tick,40);if(curId){const id=curId;curId=null;M.play(id)}};
M.play=(id,opt)=>{opt=opt||{};if(!id){M.stop();return}if(id===curId&&!opt.restart)return;curId=id;if(!ac)return;if(cur)cur.stop(opt.fade!=null?opt.fade:.6);
  gateOn=true;applyGain(.05);const S=song(id);pending.length=0;queueSong(S);prerender(25);cur=Player(S,comp);cur.start(ac.currentTime+(opt.restart?.02:.08));tick()};
M.stop=(fade)=>{curId=null;if(cur){cur.stop(fade==null?.8:fade);cur=null}};
M.restart=()=>{if(curId)M.play(curId,{restart:true,fade:.05})};
M.gate=on=>{on=!!on;if(on===gateOn)return;gateOn=on;applyGain(on?.08:.05)};
M.volume=v=>{if(v==null)return vol;vol=Math.max(0,Math.min(1,v));try{localStorage.setItem(LS,String(vol))}catch(e){}applyGain(.1);return vol};
M.mode=m=>{if(m==null)return mode;if(MODES[m]){mode=m;try{localStorage.setItem(LM,m)}catch(e){}applyGain(.1)}return mode};
/* the game calls this while someone is talking: music drops to half and comes back after */
M.talk=on=>{if(on)talkT=performance.now();talkN=Math.max(0,talkN+(on?1:-1));if(!on&&talkN===0)talkUntil=Math.max(talkUntil,performance.now()+250);tick()};
M.talkFor=secs=>{talkUntil=Math.max(talkUntil,performance.now()+secs*1000+250);tick()};
M.scene=(sc,evId)=>{if(KEEP[sc]&&curId&&curId.startsWith('menu')){duck=1;applyGain(.4);return}duck=DUCK[sc]||1;const id=sc==='intro'||sc==='play'?evId:SCENE[sc];if(id)M.play(id);else M.stop();applyGain(.3)};
M.current=()=>curId;
M.tracks=(eventIds)=>['menu','menu_team','menu_collection'].concat(eventIds||Object.keys(HINT).filter(k=>!k.startsWith('menu')));
M.info=id=>{const S=song(id);const NN=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];return{id,name:NAMES[id],mood:S.mood,key:NN[S.tonic]+' '+S.scale,bpm:S.bpm,lead:S.lead,bass:S.bassA+'/'+S.bassI,drums:S.drumA+(S.drumB!==S.drumA?'/'+S.drumB:''),comp:S.compA.join('+'),intro:S.introLen?'yes':'no',
  seconds:Math.round((S.len+S.introLen)*60/S.bpm/4)}};
M.render=(ctx,id,secs)=>{ac=ctx;setupBus();master.gain.value=.9*.55*.55;const P=Player(song(id),comp);P.start(.05);P.sched(secs);return P};
M._compose=compose;M._gain=()=>master?master.gain.value:null;M._solo=null;
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{hidden=document.hidden;applyGain(.2)});
window.MUSIC=M})();
