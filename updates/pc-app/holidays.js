/* U.S. holidays for Points or Perish (Dave, 14 Dec 2026).
   Near each holiday (by the device date) the title screen gets a banner and themed decorations, the first title visit in
   each holiday window per year plays a short cast celebration (scene `holiday`), a button replays it, and episodes lean
   toward a themed event. Seen flags are saved as pop_holidays = {"<holiday id>":"<year>"} (a new key; see SAVES.md).
   Soph's own Christmas message (scene `xmas`) is separate and still plays once after her first finished season, any date.
   Her birthday (30 June to 10 July) comes first: on a day when both are live, the birthday party plays and the holiday
   scene waits for the next launch. Index.html wires it up from the "Seasons" block: HOLIDAYS.attach(ctx) once,
   HOLIDAYS.title() on the title screen, HOLIDAYS.favour(ok) in seaPick. Testing: ?date=2027-11-25, ?holiday=halloween. */
(function(){
let C=null,HS=null,played=false,bdayFirst=false;/* bdayFirst: the birthday party played this launch, so the holiday scene waits for the next one */const P=()=>window.POP;
const D=(y,m,d)=>new Date(y,m,d);
const nthDow=(y,m,dow,n)=>{const f=D(y,m,1),off=(dow-f.getDay()+7)%7;return D(y,m,1+off+7*(n-1))};
const lastDow=(y,m,dow)=>{const l=D(y,m+1,0);return D(y,m,l.getDate()-((l.getDay()-dow+7)%7))};
const add=(d,n)=>D(d.getFullYear(),d.getMonth(),d.getDate()+n);
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return D(y,mo-1,da)}
/* each holiday: window(y) -> [first day, last day]; order = priority when two overlap */
const HOL=[
 {id:'newyear',name:"New Year's",win:y=>[D(y-1,11,31),D(y,0,2)],ban:y=>`Happy New Year ${y}!`,sky:['#0b1033','#2b2d6e'],gnd:'#3a3f7a',night:1,fx:'fireworks',hat:1,col:['#ffd23f','#c0c0c0','#ff6b9d','#4cc9f0'],
  say:y=>`Three, two, one... Happy New Year! Welcome to ${y}, everybody!`,cap:y=>`Happy New Year! Hello, ${y}!`,ev:['juggle_jamboree','dance_off','human_cannonball']},
 {id:'mlk',name:'Martin Luther King Jr. Day',win:y=>{const d=nthDow(y,0,1,3);return[add(d,-2),d]},ban:()=>'Happy Martin Luther King Jr. Day!',sky:['#ffb88c','#ffe5b4'],gnd:'#8fd35a',calm:1,fx:'doves',col:['#ffd23f','#ffffff'],
  say:()=>`Today we celebrate Doctor Martin Luther King Junior, and his dream of fairness and kindness for everyone.`,cap:()=>'Dr. King dreamed of fairness and kindness for everyone.',ev:['three_legged_race']},
 {id:'valentine',name:"Valentine's Day",win:y=>[D(y,1,10),D(y,1,14)],ban:()=>"Happy Valentine's Day!",sky:['#ffc2d6','#ffe5ec'],gnd:'#ff8fab',fx:'hearts',col:['#ff4d6d','#ff8fab','#ffffff','#c9184a'],
  say:()=>`Happy Valentine's Day! Everybody, give your best friend a big hug. Gently.`,cap:()=>"Happy Valentine's Day! Hugs for everyone!",ev:['dance_off','musical_chairs','three_legged_race']},
 {id:'presidents',name:"Presidents' Day",win:y=>{const d=nthDow(y,1,1,3);return[add(d,-2),d]},ban:()=>"Happy Presidents' Day!",sky:['#7ad3f7','#d7f0ff'],gnd:'#8fd35a',fx:'flags',col:['#e63946','#ffffff','#1d3557'],
  say:()=>`Happy Presidents' Day! For one day only, I am the president of this show. Oh wait, I already am.`,cap:()=>"Happy Presidents' Day!",ev:['host_says']},
 {id:'stpatrick',name:"St. Patrick's Day",win:y=>[D(y,2,14),D(y,2,17)],ban:()=>"Happy St. Patrick's Day!",sky:['#9fe2ff','#e0fbe0'],gnd:'#38b000',fx:'shamrocks',col:['#38b000','#70e000','#ffffff','#ffd23f'],
  say:()=>`Happy Saint Patrick's Day! Wear something green, or a leprechaun will pinch you!`,cap:()=>"Happy St. Patrick's Day! Wear green!",ev:['coin_blocks','dig_down','shell_game']},
 {id:'easter',name:'Easter',win:y=>{const e=easter(y);return[add(e,-3),add(e,1)]},ban:()=>'Happy Easter!',sky:['#cdeffd','#fff1f8'],gnd:'#a6e07a',fx:'petals',col:['#ffc8dd','#bde0fe','#caffbf','#fdffb6','#d0bfff'],
  say:()=>`Happy Easter! The Easter Bunny hid eggs all over the set. Finders keepers!`,cap:()=>'Happy Easter! Go find those eggs!',ev:['egg_hunt','egg_spoon']},
 {id:'mothers',name:"Mother's Day",win:y=>{const d=nthDow(y,4,0,2);return[add(d,-2),d]},ban:()=>"Happy Mother's Day!",sky:['#ffd6e8','#fff0f6'],gnd:'#a6e07a',fx:'hearts',col:['#ff8fab','#ffc8dd','#c77dff','#ffffff'],
  say:()=>`Happy Mother's Day! A big thank you to every mom out there. You're the real champions.`,cap:()=>"Happy Mother's Day! Thanks, moms!",ev:['bake_the_cake','cake_tower']},
 {id:'memorial',name:'Memorial Day',win:y=>{const d=lastDow(y,4,1);return[add(d,-2),d]},ban:()=>'Memorial Day',sky:['#bde0fe','#e7f3ff'],gnd:'#8fd35a',calm:1,fx:'flags',col:['#e63946','#ffffff','#1d3557'],
  say:()=>`Today is Memorial Day. We remember the brave people who served, and we say thank you.`,cap:()=>'We remember the brave people who served. Thank you.',ev:['egg_spoon','three_legged_race']},
 {id:'juneteenth',name:'Juneteenth',win:y=>[D(y,5,18),D(y,5,19)],ban:()=>'Happy Juneteenth!',sky:['#ffd6a5','#fff1d6'],gnd:'#8fd35a',fx:'confetti',col:['#e63946','#2a9d8f','#ffd23f','#111111'],
  say:()=>`Happy Juneteenth! Today we celebrate freedom, together.`,cap:()=>'Happy Juneteenth! Celebrating freedom together.',ev:['dance_off','three_legged_race']},
 {id:'fathers',name:"Father's Day",win:y=>{const d=nthDow(y,5,0,3);return[add(d,-2),d]},ban:()=>"Happy Father's Day!",sky:['#9fd8ff','#e3f4ff'],gnd:'#8fd35a',fx:'confetti',col:['#1982c4','#8ac926','#ffca3a','#ffffff'],
  say:()=>`Happy Father's Day! A big thank you to every dad. Yes, even the ones with the terrible jokes.`,cap:()=>"Happy Father's Day! Thanks, dads!",ev:['gone_fishing','hammer_fling']},
 {id:'july4',name:'Fourth of July',win:y=>[D(y,6,2),D(y,6,5)],ban:()=>'Happy Fourth of July!',sky:['#0b1033','#24346e'],gnd:'#2d6a4f',night:1,fx:'fireworks',col:['#e63946','#ffffff','#4361ee'],
  say:()=>`Happy Fourth of July! Fireworks, hot dogs, and nobody gets launched out of a cannon today. Probably.`,cap:()=>'Happy Fourth of July! Ooooh! Aaaah!',ev:['human_cannonball','water_balloon_toss','swingset_launch']},
 {id:'labor',name:'Labor Day',win:y=>{const d=nthDow(y,8,1,1);return[add(d,-2),d]},ban:()=>'Happy Labor Day!',sky:['#7ad3f7','#d7f0ff'],gnd:'#8fd35a',fx:'confetti',col:['#e63946','#ffffff','#1d3557'],
  say:()=>`Happy Labor Day! A day off for everyone who works so hard. Except me. I'm still hosting.`,cap:()=>'Happy Labor Day! Picnic time!',ev:['three_legged_race','egg_spoon','gone_fishing']},
 {id:'halloween',name:'Halloween',win:y=>[D(y,9,25),D(y,9,31)],ban:()=>'Happy Halloween!',sky:['#1d1135','#4a2c6d'],gnd:'#3c2a4d',night:1,fx:'bats',col:['#ff9f1c','#111111','#9d4edd'],
  say:()=>`Happy Halloween! Trick or treat! Who's ready for spooky snacks?`,cap:()=>'Happy Halloween! Trick or treat!',ev:['haunted_candy','monster_chase','museum_heist']},
 {id:'veterans',name:'Veterans Day',win:y=>[D(y,10,10),D(y,10,11)],ban:()=>'Veterans Day',sky:['#bde0fe','#e7f3ff'],gnd:'#8fd35a',calm:1,fx:'flags',col:['#e63946','#ffffff','#1d3557'],
  say:()=>`Today is Veterans Day. Thank you to everyone who has served.`,cap:()=>'Thank you to everyone who has served.',ev:[]},
 {id:'thanksgiving',name:'Thanksgiving',win:y=>{const d=nthDow(y,10,4,4);return[add(d,-3),add(d,1)]},ban:()=>'Happy Thanksgiving!',sky:['#ffd6a5','#fff1d6'],gnd:'#c8702a',fx:'leaves',col:['#e85d04','#f48c06','#ffba08','#9d0208'],
  say:()=>`Happy Thanksgiving! I'm thankful for all of you. And for pie. Mostly pie.`,cap:()=>'Happy Thanksgiving! What are you thankful for?',ev:['pie_gallery','taco_tummy','bake_the_cake']},
 {id:'christmas',name:'Christmas',win:y=>[D(y,11,20),D(y,11,26)],ban:()=>'Merry Christmas!',sky:['#0b1d3a','#2c4f8c'],gnd:'#f4f8ff',night:1,fx:'snow',hat:2,col:['#e63946','#1f9e4a','#ffffff','#ffd23f'],
  say:()=>`Merry Christmas, everybody! Ho ho ho! Presents for everyone!`,cap:()=>'Merry Christmas, everyone!',ev:['snow_fort','snowball_quiz','sled_slalom','ice_sumo']}];
function today(){return C&&C.seaDate?C.seaDate():new Date()}
/* the live holiday, if any: {h, y (label year)} */
function now(){const f=location.search.match(/[?&]holiday=([a-z0-9]+)/);const d=today(),dd=D(d.getFullYear(),d.getMonth(),d.getDate());
  if(f){const h=HOL.find(h=>h.id===f[1]);if(h)return{h,y:d.getFullYear()+(h.id==='newyear'&&d.getMonth()===11?1:0)}}
  /* no holidays at all until the first season is finished and Soph's Christmas message has been seen (Dave) */
  if(C&&C.xmasSeen&&!C.xmasSeen())return null;
  /* when two overlap, the first one not yet celebrated this year wins, so neither is skipped */
  const live=[];for(const h of HOL)for(const y of [d.getFullYear(),d.getFullYear()+1]){const[a,b]=h.win(y);if(dd>=a&&dd<=b)live.push({h,y})}
  const sn=seen();return live.find(x=>sn[x.h.id]!==String(x.y))||live[0]||null}
function seen(){try{const o=JSON.parse(localStorage.getItem('pop_holidays')||'{}');return o&&typeof o==='object'?o:{}}catch(e){return{}}}
function mark(id,y){const o=seen();o[id]=String(y);try{localStorage.setItem('pop_holidays',JSON.stringify(o))}catch(e){}}
/* decorations */
function bunting(y,cols,n=20){const p=P(),g=p.g,W=p.W,sw=W/n;g.strokeStyle='#5a3b1a';g.lineWidth=3;g.beginPath();g.moveTo(0,y+10);g.lineTo(W,y+10);g.stroke();
  for(let k=0;k<n;k++){const x=k*sw+sw/2,sway=Math.sin(p.T*2+k)*3;p.shp([[x-sw/2+4,y+10],[x+sw/2-4,y+10],[x+sway,y+10+sw*.75]],cols[k%cols.length],2)}}
function heart(x,y,s,col){const g=P().g;g.fillStyle=col;g.beginPath();g.moveTo(x,y+s*.9);g.bezierCurveTo(x-s*1.4,y-s*.1,x-s*.6,y-s*1.1,x,y-s*.35);g.bezierCurveTo(x+s*.6,y-s*1.1,x+s*1.4,y-s*.1,x,y+s*.9);g.fill()}
function shamrock(x,y,s,col){const g=P().g;g.fillStyle=col;for(let k=0;k<3;k++){const a=-Math.PI/2+k*2*Math.PI/3;g.beginPath();g.arc(x+Math.cos(a)*s*.55,y+Math.sin(a)*s*.55,s*.5,0,7);g.fill()}g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+s*.3,y+s*1.2);g.stroke()}
function flag(x,y,s){const p=P();p.ln(x,y,x,y-60*s,3,'#555');const w=46*s,h=30*s,t=p.T;for(let k=0;k<7;k++){const yy=y-60*s+k*h/7;p.g.fillStyle=k%2?'#fff':'#e63946';p.g.fillRect(x,yy+Math.sin(t*4+k)*1.5,w,h/7+1)}p.g.fillStyle='#1d3557';p.g.fillRect(x,y-60*s,w*.42,h*.55)}
function bat(x,y,s){const g=P().g,f=Math.sin(P().T*14+x)*.5;g.fillStyle='#111';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-14*s,y-12*s*(1+f),x-26*s,y-2*s);g.quadraticCurveTo(x-14*s,y+2*s,x,y+4*s);g.quadraticCurveTo(x+14*s,y+2*s,x+26*s,y-2*s);g.quadraticCurveTo(x+14*s,y-12*s*(1+f),x,y);g.fill()}
function pumpkin(x,y,s){const p=P();p.shp(p.ell(x,y-20*s,30*s,22*s,14),'#ff9f1c',3);p.shp(p.ell(x,y-20*s,12*s,22*s,10),null,2);p.shp(p.rr(x-3*s,y-50*s,6*s,10*s,2),'#2d6a4f',2);
  p.shp([[x-14*s,y-26*s],[x-6*s,y-26*s],[x-10*s,y-32*s]],'#111',0);p.shp([[x+6*s,y-26*s],[x+14*s,y-26*s],[x+10*s,y-32*s]],'#111',0);p.shp([[x-14*s,y-14*s],[x+14*s,y-14*s],[x,y-8*s]],'#111',0)}
function egg(x,y,s,col){const p=P();p.shp(p.ell(x,y-16*s,12*s,16*s,14),col,2.5);p.ln(x-10*s,y-16*s,x+10*s,y-14*s,2,'#fff')}
function pie(x,y,s){const p=P();p.shp(p.ell(x,y,46*s,14*s,16),'#d4a373',3);p.shp(p.ell(x,y-4*s,40*s,10*s,16),'#e76f51',2);for(let k=-2;k<=2;k++)p.ln(x+k*14*s,y-12*s,x+k*12*s,y+4*s,2,'#d4a373')}
/* particles: deterministic from the clock, so no state is needed */
function particles(fx,cols,n,alpha=1){const p=P(),g=p.g,W=p.W,H=p.H,T=p.T;g.save();g.globalAlpha=alpha;
  for(let k=0;k<n;k++){const x=((k*83+Math.sin(T*.9+k)*28+T*22)%W+W)%W,y=((k*61+T*48)%(H+40))-20,c=cols[k%cols.length];
   if(fx==='hearts')heart(x,y,7+(k%3)*2,c);else if(fx==='shamrocks')shamrock(x,y,7+(k%3)*2,k%2?'#38b000':'#70e000');
   else if(fx==='snow'){g.fillStyle='#fff';g.beginPath();g.arc(x,y,1.5+(k%3),0,7);g.fill()}
   else if(fx==='leaves'||fx==='petals'){g.fillStyle=c;g.beginPath();g.ellipse(x,y,6,3,T*2+k,0,7);g.fill()}
   else if(fx==='bats'){if(k%3===0)bat((x*1.3)%W,60+(k*47)%240+Math.sin(T*2+k)*12,.8)}
   else if(fx==='doves'){if(k%4===0){const dx=((k*190+T*60)%(W+120))-60,dy=80+(k*37)%140;g.fillStyle='#fff';g.beginPath();g.ellipse(dx,dy,12,6,0,0,7);g.fill();g.beginPath();g.ellipse(dx-2,dy-6,8,4*(1+Math.sin(T*10+k)),-.5,0,7);g.fill()}}
   else if(fx!=='fireworks'&&fx!=='flags'){g.fillStyle=c;g.fillRect(x,y,7,11)}}
  g.restore()}
function fireworks(L,dt,cols,rate){const p=P(),g=p.g,W=p.W;if(Math.random()<dt*rate)L.push({x:120+Math.random()*(W-240),y:70+Math.random()*170,t:0,c:cols[Math.floor(Math.random()*cols.length)],n:14+Math.floor(Math.random()*8)});
  for(let i=L.length-1;i>=0;i--){const f=L[i];f.t+=dt;if(f.t>1.4){L.splice(i,1);continue}const r=f.t*110,a=Math.max(0,1-f.t/1.4);g.fillStyle=f.c;g.globalAlpha=a;
   for(let k=0;k<f.n;k++){const an=k/f.n*Math.PI*2;g.beginPath();g.arc(f.x+Math.cos(an)*r,f.y+Math.sin(an)*r+f.t*f.t*30,3,0,7);g.fill()}g.globalAlpha=1}}
const TFW=[];
/* title screen: banner, decorations, replay button; plays the scene once per holiday window per year */
function title(){if(!C)return;const H0=now();if(!H0)return;const p=P(),{h,y}=H0,b=C.bday&&C.bday();
  const dt=1/60;if(h.fx==='fireworks')fireworks(TFW,dt,h.col,.9);else particles(h.fx,h.col,C.LOW()?12:26,.9);
  if(h.fx==='flags'){flag(30,330,.8);flag(C.menuX-80,330,.8)}if(h.id==='halloween'){pumpkin(60,400,.9);pumpkin(C.menuX-60,400,.8)}if(h.id==='easter'){egg(52,404,1,'#ffc8dd');egg(80,408,.8,'#bde0fe');egg(C.menuX-60,404,1,'#caffbf')}
  if(h.id==='thanksgiving')pie(C.menuX-70,400,.9);if(h.fx==='hearts')heart(C.menuX-60,300,22,'#ff4d6d');if(h.fx==='shamrocks')shamrock(C.menuX-60,300,22,'#38b000');
  if(!b){bunting(0,h.col);const g=p.g;g.save();g.translate(C.menuX/2,36);g.rotate(Math.sin(p.T*1.6)*.015);g.font=`26px ${p.FONT}`;const s=h.ban(y),bw=g.measureText(s).width+40;p.shp(p.rr(-bw/2,-19,bw,38,14),'#fffdf5',3);p.txt(s,0,1,26,h.calm?'#1d3557':'#e63946','center');g.restore()}
  else{const g=p.g;g.font=`20px ${p.FONT}`;const s=h.ban(y),bw=g.measureText(s).width+30;p.shp(p.rr(C.menuX/2-bw/2,58-14,bw,28,12),'#fffdf5',2.5);p.txt(s,C.menuX/2,59,20,h.calm?'#1d3557':'#e63946','center')}
  C.titleBtn(icon(h)+' '+h.name.replace("Martin Luther King Jr. Day",'MLK Day'),()=>{const home=()=>C.go('title');C.audioOn();start(H0,h.id==='christmas'&&C.xmasSeen()?()=>C.startXmas(home):home)},'#fff3b0');
  if(!HS&&!played&&!C.busy()&&seen()[h.id]!==String(y)&&C.sceneT()>.5&&(!navigator.webdriver||/[?&]holiday=/.test(location.search))){if(b&&!C.bdaySeen(b.y)){bdayFirst=true;return}if(bdayFirst)return;start(H0,()=>C.go('title'))}}
const W=()=>P().W;
const isXmas=()=>{const n=now();return!!(n&&n.h.id==='christmas')};
function icon(h){return{newyear:'🎆',mlk:'🕊️',valentine:'💖',presidents:'🇺🇸',stpatrick:'☘️',easter:'🐣',mothers:'💐',memorial:'🇺🇸',fathers:'👔',juneteenth:'🎉',july4:'🎆',labor:'🧺',halloween:'🎃',veterans:'🇺🇸',thanksgiving:'🦃',christmas:'🎄'}[h.id]||'🎉'}
function start(H0,cb){C.voiceStop();played=true;const pool=C.ROSTER.filter(c=>!c.off).sort(()=>Math.random()-.5);HS={...H0,t:0,cb,cast:pool.slice(0,8),said:0,fw:[]};C.go('holiday')}
function end(){if(!HS)return;C.voiceStop();mark(HS.h.id,HS.y);const f=HS.cb;HS=null;f()}
function scene(dt){const p=P();if(!HS){C.go('title');return}const S=HS,h=S.h,g=p.g,Wd=p.W,Hd=p.H,T=p.T;S.t+=dt;const t=S.t;
  const gr=g.createLinearGradient(0,0,0,Hd);gr.addColorStop(0,h.sky[0]);gr.addColorStop(1,h.sky[1]);g.fillStyle=gr;g.fillRect(0,0,Wd,Hd);
  if(h.night)for(let k=0;k<40;k++){g.fillStyle=`rgba(255,255,230,${.4+.6*Math.abs(Math.sin(T*1.5+k))})`;g.fillRect((k*137.5)%Wd,(k*71.3)%260,2.5,2.5)}
  if(!h.night){p.cloud(130,90);p.cloud(760,70,.9)}
  p.hills(360,18,h.gnd,2,0);p.shp([[-10,420],[Wd+10,420],[Wd+10,Hd+10],[-10,Hd+10]],h.gnd,3);
  if(h.fx==='fireworks')fireworks(S.fw,dt,h.col,2.2);
  if(h.id==='christmas'&&C.xmasTree){C.xmasTree(90,420,.9);C.xmasTree(Wd-90,424,.8);if(C.xmasGift){C.xmasGift(180,424,40,30,'#e63946','#ffd23f');C.xmasGift(Wd-180,424,36,28,'#1f9e4a','#fff')}}
  if(h.fx==='flags'){flag(40,420,1);flag(Wd-90,420,1)}if(h.id==='halloween'){pumpkin(70,430,1.1);pumpkin(Wd-70,430,1)}
  if(h.id==='easter')[[60,'#ffc8dd'],[100,'#bde0fe'],[Wd-70,'#caffbf'],[Wd-110,'#fdffb6']].forEach(([x,c])=>egg(x,436,1.1,c));
  if(h.id==='thanksgiving'){p.shp(p.rr(Wd/2-160,436,320,16,4),'#8d5524',3);pie(Wd/2-70,436,.9);pie(Wd/2+70,436,.9)}
  if(h.id==='stpatrick'){g.lineWidth=14;['#e63946','#ff9f1c','#ffd23f','#38b000','#4361ee','#7b2cbf'].forEach((c,k)=>{g.strokeStyle=c;g.beginPath();g.arc(Wd-140,420,150-k*13,Math.PI,2*Math.PI);g.stroke()});p.shp(p.ell(Wd-50,428,40,22,14),'#111',3);for(let k=0;k<5;k++)p.shp(p.ell(Wd-70+k*10,410-(k%2)*6,8,6,8),'#ffd23f',1.5)}
    /* the cast: two rows, bouncing unless it's a calm day */
  const L=S.cast,rows=[[436,.85],[518,1]],per=Math.ceil(L.length/2);
  rows.forEach(([y,s],r)=>{const R=L.slice(r*per,(r+1)*per),gap=(r?820:700)/Math.max(1,R.length),x0=Wd/2-(R.length-1)*gap/2;
    R.forEach((c,k)=>{const ph=k*.9+r*1.7,hop=h.calm?0:Math.max(0,Math.sin(T*5+ph))*12*s,x=x0+k*gap+(h.calm?0:Math.sin(T*1.6+ph)*6),yy=y-hop;
      p.drawChar(c,x,yy,{s,pose:h.calm?'stand':hop>3?'jump':Math.sin(T*3+ph)>0?'cheer':'stand',mood:'happy',dead:false,dir:x<Wd/2?1:-1,t:T+ph});
      const hy=c.photo?yy-c.h*s*(c.sz||1)+5*s:C.headOf(c,x,yy,s).y+10*s;
      const I=itemFor(c,h,true);if(I)drawItem(I,x,hy,s*(c.sz||1)*.95,x<Wd/2?1:-1,h.calm?0:Math.sin(T*3+ph)*.12)})});
  if(h.fx!=='fireworks'&&h.fx!=='flags')particles(h.fx,h.col,C.LOW()?20:45);
  if(!h.calm)bunting(0,h.col);
  if(t>.6&&!S.said){S.said=1;C.sfx2(h.calm?'chime':'fanfare',h.calm?'pop':'win');C.voice(null,h.say(S.y),'hol'+h.id)}
  const p1=C.opBack((t-.3)/.6);g.save();g.translate(Wd/2,120);g.scale(p1,p1);g.rotate(h.calm?0:Math.sin(T*1.8)*.02);if(p1>0){const s=h.ban(S.y);g.font=`64px ${p.FONT}`;const sz=Math.min(70,Math.floor(64*820/Math.max(1,g.measureText(s).width)));p.txt(s,0,0,sz,h.calm?'#fff':'#ffd23f','center',10)}g.restore();
  if(t>1.2){const s=h.cap(S.y);g.font=`26px ${p.FONT}`;const w=Math.min(Wd-80,g.measureText(s).width+60);p.shp(p.rr(Wd/2-w/2,196,w,52,16),'#fffdf5',3);p.txt(s,Wd/2,222,26,'#111')}
  if(t<.6){g.fillStyle=`rgba(0,0,0,${1-t/.6})`;g.fillRect(0,0,Wd,Hd)}
  if(t>3){C.btn('Continue ▶',Wd-200,Hd-62,180,46,end,true,'#fff');C.setPrimary(end)}}
/* episodes: during a holiday window, about 1 episode in 2 picks one of its themed events if it hasn't been played this season */
function favour(ok){const H0=now();if(!H0||!H0.h.ev.length||Math.random()>=.5)return null;const L=H0.h.ev.filter(ok);return L.length?L[Math.floor(Math.random()*L.length)]:null}

/* ---------- hats and little clothing items ----------
   During a holiday about 1 contestant in 3 wears a themed item (the same ones all window long). Mirror is the show's fashion
   lover: a new colourful outfit every day and every episode, all year round. Drawn by drawChar through HOLIDAYS.wear. */
const ITEMS={newyear:'party',valentine:'hearts',presidents:'tophat_usa',stpatrick:'tophat_green',easter:'bunny',mothers:'flowers',fathers:'cap',
  july4:'tophat_usa',labor:'cap',halloween:['witch','pumpkin'],thanksgiving:'pilgrim',christmas:['santa','antlers'],juneteenth:'party'};
const BRIGHT=['#ff595e','#ffca3a','#8ac926','#1982c4','#6a4c93','#ff6b9d','#00f5d4','#f15bb5','#fee440','#9b5de5','#ff924c','#ffffff'];
const FASHION=['beret','tophat','bow','beanie','cowboy','tiara','sunhat','flowers','cap','party','headband'];
const FAN='Mirror';
function hsh(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function itemFor(c,h,all){
  if(c.n===FAN){const d=today(),S=C&&C.SEA&&C.SEA(),k=hsh(d.toDateString()+'|'+(S?S.num*100+S.ep:0));
    return{k:FASHION[k%FASHION.length],a:BRIGHT[(k>>>4)%BRIGHT.length],b:BRIGHT[((k>>>9)%(BRIGHT.length-1)+1+(k>>>4)%BRIGHT.length)%BRIGHT.length],bow:(k>>>14)%3===0,bc:BRIGHT[(k>>>17)%BRIGHT.length]}}
  if(!h)return null;const it=ITEMS[h.id];if(!it)return null;const k=hsh(c.n+h.id);if(!all&&k%3)return null;
  return{k:Array.isArray(it)?it[k%it.length]:it,a:h.col[k%h.col.length],b:h.col[(k+1)%h.col.length]}}
function drawItem(I,x,y,s,dir,tilt){const p=P(),g=p.g,shp=p.shp,ell=p.ell,rr=p.rr,ln=p.ln;g.save();g.translate(x,y);g.rotate(tilt||0);g.scale(s*(dir<0?-1:1),s);
  switch(I.k){
   case 'party':shp([[-12,0],[12,0],[0,-34]],I.a,2.5);ln(-7,-10,6,-14,2,'#fff');ln(-4,-20,4,-23,2,'#fff');shp(ell(0,-36,5,5,8),I.b,2);break;
   case 'santa':shp([[-13,0],[13,0],[18,-24],[4,-30]],'#e63946',2.5);shp(rr(-16,-5,32,10,5),'#fff',2.5);shp(ell(19,-24,6,6,10),'#fff',2.5);break;
   case 'antlers':for(const sx of[-1,1]){ln(sx*8,0,sx*16,-26,3.5,'#8d5524');ln(sx*13,-17,sx*24,-22,3,'#8d5524');ln(sx*15,-24,sx*10,-34,3,'#8d5524')}break;
   case 'bunny':for(const sx of[-1,1]){shp(ell(sx*9,-20,7,20,12),'#fff',2.5);shp(ell(sx*9,-20,3,13,10),'#ffafcc',0)}shp(rr(-16,-4,32,6,3),I.a,2);break;
   case 'hearts':g.strokeStyle='#111';g.lineWidth=2;g.beginPath();g.arc(0,8,17,Math.PI*1.1,Math.PI*1.9);g.stroke();for(const sx of[-1,1]){ln(sx*10,-6,sx*14,-22,2,'#111');heart(sx*14,-26,8,I.a)}break;
   case 'tophat_green':case 'tophat_usa':case 'tophat':case 'pilgrim':{const col=I.k==='tophat_green'?'#38b000':I.k==='pilgrim'?'#222':I.k==='tophat_usa'?'#1d3557':I.a,band=I.k==='tophat_green'?'#ffd23f':I.k==='pilgrim'?'#444':I.k==='tophat_usa'?'#e63946':I.b;
    shp(rr(-18,-6,36,7,3),col,2.5);shp(rr(-11,-30,22,25,3),col,2.5);shp(rr(-11,-12,22,6,0),band,1.5);
    if(I.k==='pilgrim')shp(rr(-5,-13,10,8,1),'#ffd23f',1.5);if(I.k==='tophat_green')shamrock(0,-22,5,'#70e000');if(I.k==='tophat_usa'){g.fillStyle='#fff';g.font='10px sans-serif';g.textAlign='center';g.fillText('★',0,-18)}break}
   case 'witch':shp(ell(0,-2,22,5,14),'#3c096c',2.5);shp([[-11,-3],[11,-3],[8,-26],[16,-38],[2,-28]],'#3c096c',2.5);shp(rr(-11,-8,22,5,0),'#ff9f1c',1.5);break;
   case 'pumpkin':shp(ell(0,-10,15,11,12),'#ff9f1c',2.5);shp(ell(0,-10,5,11,8),null,1.5);shp(rr(-2,-25,4,6,1),'#2d6a4f',1.5);break;
   case 'flowers':for(let k=0;k<5;k++){const ax=-16+k*8,ay=-2-Math.sin(k/4*Math.PI)*5;const col=k%2?I.a:(I.b||'#fff');for(let q=0;q<5;q++){const an=q/5*Math.PI*2;g.fillStyle=col;g.beginPath();g.arc(ax+Math.cos(an)*3,ay+Math.sin(an)*3,2.6,0,7);g.fill()}g.fillStyle='#ffd23f';g.beginPath();g.arc(ax,ay,1.8,0,7);g.fill()}break;
   case 'cap':shp([[-14,0],[14,0],[12,-12],[0,-17],[-12,-12]],I.a,2.5);shp(ell(16,-1,12,4,10),I.b,2);shp(ell(0,-17,3,2,6),I.b,1);break;
   case 'beret':shp(ell(-3,-6,18,8,14),I.a,2.5);shp(rr(-1,-16,3,5,1),I.a,1.5);break;
   case 'bow':shp([[2,-4],[18,-14],[18,4]],I.a,2.5);shp([[2,-4],[-14,-14],[-14,4]],I.a,2.5);shp(ell(2,-5,4,4,8),I.b,2);break;
   case 'beanie':shp([[-14,0],[14,0],[12,-12],[0,-18],[-12,-12]],I.a,2.5);shp(rr(-15,-5,30,7,3),I.b,2);shp(ell(0,-20,5,5,8),I.b,2);break;
   case 'cowboy':shp(ell(0,-2,24,5,14),I.a,2.5);shp([[-11,-3],[11,-3],[10,-18],[0,-14],[-10,-18]],I.a,2.5);shp(rr(-11,-7,22,4,0),I.b,1.5);break;
   case 'tiara':shp([[-13,0],[13,0],[10,-10],[5,-4],[0,-14],[-5,-4],[-10,-10]],'#ffd23f',2);shp(ell(0,-9,3,3,8),I.a,1.5);break;
   case 'sunhat':shp(ell(0,-2,28,6,16),I.a,2.5);shp(ell(0,-8,13,9,12),I.a,2.5);shp(rr(-13,-8,26,4,0),I.b,1.5);break;
   case 'headband':g.strokeStyle=I.a;g.lineWidth=5;g.beginPath();g.arc(0,10,16,Math.PI*1.1,Math.PI*1.9);g.stroke();shp(ell(10,-4,6,6,10),I.b,2);break}
  if(I.bow){shp([[-14,-2],[-24,-9],[-24,5]],I.bc,2);shp([[-14,-2],[-4,-9],[-4,5]],I.bc,2)}
  g.restore()}
let NC={t:-1,v:null};
function nowC(){const t=P().T;if(NC.t!==t){NC.t=t;NC.v=now()}return NC.v}
const SKIPSC=new Set(['holiday','xmas','bday']);
function wear(c,x,y,o){if(!C||o.kit||(o.dead??c.dead)||o.mood==='dead'||c.kitDeath)return;if(SKIPSC.has(C.scene()))return;
  const H0=c.n===FAN?null:nowC();if(c.n!==FAN&&!H0)return;const I=itemFor(c,H0&&H0.h,false);if(!I)return;
  const s=(o.s||1),hy=c.photo?y-c.h*s*(c.sz||1)+5*s:C.headOf(c,x,y,s).y+10*s;
  if(c.n===FAN&&!c.photo)fanExtras(c,x,y,s*(c.sz||1),o.dir||1,I);
  drawItem(I,x,hy,s*(c.sz||1)*.9,o.dir||1,c.n===FAN?-.12*(o.dir||1):0)}
/* Mirror's extra pieces: a bead necklace or a bow tie in the day's colours, and some days sunglasses */
function fanExtras(c,x,y,s,dir,I){const p=P(),g=p.g,top=y-(36+c.h)*s-3,k=hsh(I.k+I.a+I.b),T=p.T;
  const ny=top+c.h*s*.99;if(k%2){for(let q=0;q<7;q++){const a=Math.PI*(.15+q*.7/6);g.fillStyle=[I.a,I.b,I.bc||'#fff'][q%3];g.beginPath();g.arc(x+Math.cos(a)*16*s,ny-10*s+Math.sin(a)*9*s,3.2*s,0,7);g.fill();g.strokeStyle='#111';g.lineWidth=1;g.stroke()}}
  else{p.shp([[x,ny],[x-12*s,ny-7*s],[x-12*s,ny+7*s]],I.b,2);p.shp([[x,ny],[x+12*s,ny-7*s],[x+12*s,ny+7*s]],I.b,2);p.shp(p.ell(x,ny,3.5*s,3.5*s,8),I.a,1.5)}
  if(k%3===0){const ey=top+c.h*s*.45+(c.fy||0)*s,ex=x+(c.fx||0)*s*dir;p.shp(p.rr(ex-17*s,ey-6*s,14*s,11*s,4*s),'#111',2,true,I.a);p.shp(p.rr(ex+3*s,ey-6*s,14*s,11*s,4*s),'#111',2,true,I.a);p.ln(ex-3*s,ey-2*s,ex+3*s,ey-2*s,2,I.a)}}
function attach(ctx){C=ctx;C.SCN.holiday=scene}
/* the holiday on now counts as celebrated this year, so its scene doesn't start by itself */
const markNow=()=>{const n=now();if(n)mark(n.h.id,n.y)};
window.HOLIDAYS={attach,markNow,title,isXmas,favour,now,wear,itemFor,drawItem,list:HOL,easter,seen,get playing(){return!!HS}};
})();
