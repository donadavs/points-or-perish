/* Character stats (Dave, 1.30): every contestant has Strength, Speed, Cunning and Focus, from 1 to 5.
   - Every contestant's four stats add up to about 12, so nobody is simply the best; each is good at something.
   - Events read them with POP.stat(i,k) (participant i, 1..5) and POP.sb(i,k,amt) (a multiplier from 1-amt at 1
     to 1+amt at 5, exactly 1 at 3). Stats make the event genuinely easier (wider timing windows, slower meters,
     earlier warnings, more push), never just a rescaled outcome, and the boost stays modest so skill matters most.
   - Which stats help in each event lives in EV below. It is never shown in the game: the player has to work it out.
   - Before each event the team picks who plays (index.html, scene 'whoplays'); the CPU picks for its own team
     with STATS.cpuPick, which leans on EV.
   Stats are fixed per character, so nothing is saved. */
(function(){
const K=['str','spd','cun','foc'];
const LABEL={str:'Strength',spd:'Speed',cun:'Cunning',foc:'Focus'};
const COL={str:'#e63946',spd:'#ffb703',cun:'#8338ec',foc:'#2a9d8f'};
/*             str spd cun foc */
const S={
 'Sock':           [2,3,3,4],
 'Mug':            [3,4,2,3],
 'Toaster':        [4,3,2,3],
 'TV Remote':      [2,4,3,3],
 'Computer Monitor':[2,2,5,3],
 'TV':             [4,1,4,3],
 'Battery':        [3,5,1,3],
 'Cheese':         [3,3,3,3],
 'Teapot':         [3,2,3,4],
 'Domino':         [2,3,5,2],
 'Kite':           [1,5,2,4],
 'Thimble':        [4,2,2,4],
 'Stamp':          [3,2,3,4],
 'Banana':         [2,4,4,2],
 'Spoon':          [2,3,5,2],
 'Toothbrush':     [2,3,2,5],
 'Umbrella':       [3,3,2,4],
 'Plunger':        [5,2,2,3],
 'Rubber Duck':    [2,3,3,4],
 'Traffic Cone':   [4,1,3,4],
 'Paperclip':      [2,3,4,3],
 'Cactus':         [4,2,3,3],
 'Lamp':           [2,2,4,4],
 'Sandwich':       [3,3,3,3],
 'Hourglass':      [2,4,2,4],
 'Tape Measure':   [2,2,3,5],
 'Scissors':       [3,4,2,3],
 'Candle':         [1,3,4,4],
 'Magnet':         [5,2,2,3],
 'Brick':          [5,2,1,4],
 'Whistle':        [2,5,2,3],
 'Feather':        [1,4,3,4],
 'Glue Stick':     [3,2,4,3],
 'Mirror':         [2,3,3,4],
 'Pizza Slice':    [3,4,2,3],
 'Trophy':         [4,3,3,2],
 'Wrench':         [5,2,3,2],
 'Marble':         [2,5,1,4],
 'Bucket':         [4,2,3,3],
 'Calculator':     [1,2,5,4],
 'Snow Globe':     [2,2,3,5],
 'Peanut':         [2,4,4,2],
 'Sticker Sheet':  [2,3,3,4],
 'Sticky Note':    [3,4,1,4],
 'Frog':           [3,5,2,2],
 'Pigeon':         [2,5,2,3],
 'Hamster':        [3,5,1,3],
 'Goldfish':       [2,4,2,4],
 'Good Cat':       [2,4,3,3],
 'Evil Cat':       [2,4,5,1],
 'Toilet':         [5,1,3,3],
 'Astronaut':      [3,2,4,3],
 'Porcelain Doll': [1,2,4,5],
 'Old Radio':      [2,2,5,3],
 'Music Box':      [2,2,3,5],
 'Empty Coat':     [3,3,3,3],
 'Scribble':       [3,5,3,1],
 'Grin':           [3,3,5,1],
 'Shadow Horse':   [4,5,1,2],
 'Many Eyes':      [2,1,4,5],
 'Waffle Knight':  [4,3,2,3],
 'Disco Pickle':   [2,4,2,4],
 'Captain Mitten': [3,3,4,2],
 'Sir Sprinkles':  [3,3,3,3],
 'Bulb Shark':     [4,4,2,2],
 'Rainbow Sponge': [3,2,3,4],
 'Ember':          [2,5,3,2],
};
/* which stats help in each event (hidden from the player). First listed matters most. */
const EV={
 bake_the_cake:['spd','foc'], bomb_boxes:['cun'], cake_eating_contest:['str','cun'], cake_tower:['foc'],
 cloud_hopper:['spd','foc'], coin_blocks:['cun','spd'], color_dash:['spd','str'], count_critters:['foc'],
 counter_crossing:['cun','spd'], crumble_floor:['foc','str'], crybaby_bucket:['str'], dance_off:['foc'],
 dig_down:['str','cun'], dino_dash:['spd','str'], dodgeball:['str','foc'], door_dash:['cun','str'],
 drain_escape:['str','spd'], egg_hunt:['cun','spd'], egg_spoon:['foc','spd'], explosive_bowling:['foc'],
 flipper_frenzy:['foc','spd'], go_kart_grand_prix:['cun','spd'], gone_fishing:['foc','cun'], gravity_flip:['cun'],
 hammer_fling:['str','foc'], haunted_candy:['cun','spd'], hoop_toss:['foc'], host_says:['cun'],
 hot_potato:['foc','str'], human_cannonball:['foc'], ice_sumo:['str'], jawbreaker_jailbreak:['str','foc'],
 juggle_jamboree:['spd','foc'], jump_rope:['foc'], lava_leap:['spd','str'], leaf_pile_leap:['foc'],
 log_roll:['str','foc'], microgame_gauntlet:['foc','str'], monster_chase:['spd','cun'], moon_hop:['cun'],
 mud_dive:['foc'], museum_heist:['cun','spd'], musical_chairs:['spd','cun'], parkour_run:['spd','str'],
 pie_gallery:['foc'], pit_of_pointy_things:['str'], quick_draw:['spd'], relay_race:['spd','str'],
 runaway_train:['spd','foc'], sculpture_showdown:['foc','str'], shell_game:['cun'], slam_the_doors:['spd','cun'],
 sled_slalom:['spd','str'], slingshot_gorge:['foc'], snow_fort:['str','cun'], snowball_quiz:['cun'],
 splat_portrait:['cun','foc'], staring_contest:['foc'], swingset_launch:['foc','cun'], taco_tummy:['str'],
 team_tug:['str'], three_legged_race:['foc','str'], tower_knockdown:['foc'], treasure_dive:['spd','str'],
 tummy_rafts:['cun','foc'], virus_dodge:['spd','foc'], water_balloon_toss:['foc'], whale_sneeze:['str','cun'],
 boulder_bluff:['str','cun'], heavy_weather:['spd','cun'], cart_chicken:['cun','foc'], wobble_plank:['foc','str'], glide_to_puddle_island:['foc','str'],
};
/* a character the table doesn't know yet (a new joiner) still gets a fixed, fair set adding up to 12 */
function guess(n){let h=0;for(const ch of String(n))h=(h*31+ch.charCodeAt(0))>>>0;const v=[3,3,3,3];
  for(let k=0;k<2;k++){const a=h%4;h=Math.floor(h/4);let b=h%4;h=Math.floor(h/4);if(b===a)b=(a+1)%4;if(v[a]<5&&v[b]>1){v[a]++;v[b]--}}return v}
function of(c){if(!c)return{str:3,spd:3,cun:3,foc:3};const n=c.n||c.name;const v=S[n]||guess(n);return{str:v[0],spd:v[1],cun:v[2],foc:v[3]}}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* tests can force stats: POP.__statForce=[{str:5,...},{...}] */
function stat(i,k){const f=window.POP&&POP.__statForce;if(f&&f[i]&&f[i][k]!=null)return f[i][k];const p=window.POP&&POP.P&&POP.P[i];return of(p&&p.c)[k]||3}
const sv=(i,k)=>(stat(i,k)-3)/2;                       /* -1 .. +1 */
const sb=(i,k,amt)=>1+amt*sv(i,k);                     /* 1-amt .. 1+amt */
const cs=(c,k)=>of(c)[k]||3;
/* how well a character fits an event, for the CPU's pick */
function fit(c,id){const L=EV[id]||[];if(!L.length)return 0;const s=of(c);return L.reduce((a,k,j)=>a+s[k]*(j?0.6:1),0)}
/* CPU: usually the best fit, sometimes a so-so one, never a dead one */
function cpuPick(list,id){const A=list.filter(c=>c&&!c.dead);if(!A.length)return list[0];
  const sk=window.POP&&POP.AI&&POP.AI.skill!=null?POP.AI.skill:.5;
  const sc=A.map(c=>({c,v:fit(c,id)+Math.random()*(2.6-1.6*sk)})).sort((a,b)=>b.v-a.v);return sc[0].c}

/* drawing: four labelled bars. Uses the game's own helpers through window.__game. */
function panel(c,x,y,w,o={}){const G=window.__game;if(!G||!c)return;const{shp,rr,txt}=G;const s=of(c),rowH=o.rowH||22,lab=o.small?13:15;
  if(!o.bare){const bh=(o.title===false?10:34)+rowH*4+8+(o.foot?18:0);shp(rr(x,y,w,bh,12),'#fffdf5',3);if(o.title!==false)txt(c.name,x+w/2,y+18,18,'#111','center');if(o.foot)txt(o.foot,x+w/2,y+bh-14,13,'#777','center')}
  const y0=y+(o.bare?0:o.title===false?10:34),lw=o.small?62:76,bw=(w-lw-20)/5;
  K.forEach((k,r)=>{const yy=y0+r*rowH;txt(LABEL[k],x+10,yy+rowH/2,lab,'#333','left');
   for(let p=0;p<5;p++){const bx=x+10+lw+p*bw;shp(rr(bx,yy+4,bw-3,rowH-8,4),p<s[k]?COL[k]:'#e5e1d6',p<s[k]?2:1.5)}})}
/* a small strip of four coloured pips under a name, for crowded screens */
function pips(c,x,y,sz=4){const G=window.__game;if(!G||!c)return;const{shp,ell}=G;const s=of(c);
  K.forEach((k,r)=>{for(let p=0;p<s[k];p++)shp(ell(x-20+p*(sz*2+1),y+r*(sz*2+1),sz,sz,6),COL[k],0)})}

window.STATS={K,LABEL,COL,S,EV,of,fit,cpuPick,panel,pips,cs};
function attach(){if(!window.POP)return setTimeout(attach,50);Object.assign(POP,{stat,sv,sb,cstat:cs,STATS:window.STATS})}
attach();
})();
