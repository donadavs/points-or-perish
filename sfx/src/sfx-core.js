/* Points or Perish: sound effects. Everything is made in code with WebAudio,
   except a few real cat recordings (CC0 / public domain, see sfx/SOURCES.md) embedded below.
   API: SFX.attach(audioContext), SFX.play(name,{p,v,dur}), SFX.say(charName,text), SFX.char(charName,kind),
        SFX.radio.{start,end,crackle,bus,line}, SFX.volume(0..1), SFX.list().  Every play returns its length in seconds. */
(function(){
'use strict';
const CLIPS=window.__SFX_CLIPS||{};
let AC=null,BUS=null,NZ=null,VOL=1,RBUS=null;const BUF={};
try{const v=parseFloat(localStorage.getItem('pop_sfx_vol'));if(v>=0&&v<=1)VOL=v}catch(e){}
const R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],E=.0001;

function attach(ac){if(!ac||ac===AC)return;AC=ac;
  const m=AC.createGain();m.gain.value=VOL;const c=AC.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=6;c.attack.value=.003;c.release.value=.15;
  m.connect(c);c.connect(AC.destination);BUS=m;RBUS=null;
  NZ=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NZ.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  for(const k in CLIPS){const b64=CLIPS[k],bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    try{const pr=AC.decodeAudioData(u.buffer,b=>{BUF[k]=b},()=>{});pr&&pr.catch&&pr.catch(()=>{})}catch(e){}}}
function ensure(){if(!AC){try{attach(new (window.AudioContext||window.webkitAudioContext)())}catch(e){return false}}
  if(AC.state==='suspended'&&!(window.OfflineAudioContext&&AC instanceof OfflineAudioContext)){try{const r=AC.resume();r&&r.catch&&r.catch(()=>{})}catch(e){}}return true}

/* ---------- building blocks ---------- */
// gain envelope: attack a, hold h, exponential release to t+dur
function env(t,v,a,h,dur,dest){const g=AC.createGain();a=Math.max(.002,a);g.gain.setValueAtTime(E,t);g.gain.linearRampToValueAtTime(v,t+a);
  if(h>0)g.gain.setValueAtTime(v,t+a+h);g.gain.exponentialRampToValueAtTime(E,Math.max(t+a+h+.01,t+dur));g.connect(dest||BUS);return g}
function filt(type,f,q,t,f1,dur){const b=AC.createBiquadFilter();b.type=type;b.frequency.setValueAtTime(f,t);if(f1)b.frequency.exponentialRampToValueAtTime(f1,t+dur);b.Q.value=q==null?1:q;return b}
function lfo(param,rate,depth,t,dur,type){const l=AC.createOscillator(),g=AC.createGain();l.type=type||'sine';l.frequency.value=rate;g.gain.value=depth;l.connect(g);g.connect(param);l.start(t);l.stop(t+dur+.05);return l}
// oscillator. o: a,h, f:[type,freq,Q,freqEnd], vib:[rate,cents], am:[rate,depth], lin, dest, pts:[[time,freq],...]
function O(type,f0,f1,t,dur,v,o){o=o||{};const os=AC.createOscillator();os.type=type;os.frequency.setValueAtTime(f0,t);
  if(o.pts)o.pts.forEach(([dt,f])=>os.frequency.linearRampToValueAtTime(f,t+dt));
  else if(f1&&f1!==f0)(o.lin?os.frequency.linearRampToValueAtTime(f1,t+dur):os.frequency.exponentialRampToValueAtTime(f1,t+dur));
  if(o.det)os.detune.value=o.det;if(o.vib)lfo(os.detune,o.vib[0],o.vib[1],t,dur);
  let n=os;if(o.f){const b=filt(o.f[0],o.f[1],o.f[2],t,o.f[3],dur);n.connect(b);n=b}
  if(o.am){const ag=AC.createGain();ag.gain.value=1-o.am[1];lfo(ag.gain,o.am[0],o.am[1],t,dur,o.am[2]);n.connect(ag);n=ag}
  n.connect(env(t,v,o.a||.005,o.h||0,dur,o.dest));os.start(t);os.stop(t+dur+.05);return os}
// filtered noise. o: f:[type,freq,Q,freqEnd], a,h, am, rate, dest
function N(t,dur,v,o){o=o||{};const s=AC.createBufferSource();s.buffer=NZ;s.loop=true;if(o.rate)s.playbackRate.value=o.rate;
  let n=s;if(o.f){const b=filt(o.f[0],o.f[1],o.f[2],t,o.f[3],dur);n.connect(b);n=b}
  if(o.f2){const b=filt(o.f2[0],o.f2[1],o.f2[2],t,o.f2[3],dur);n.connect(b);n=b}
  if(o.am){const ag=AC.createGain();ag.gain.value=1-o.am[1];lfo(ag.gain,o.am[0],o.am[1],t,dur,o.am[2]);n.connect(ag);n=ag}
  n.connect(env(t,v,o.a||.003,o.h||0,dur,o.dest));s.start(t,Math.random()*1.5);s.stop(t+dur+.05);return s}
// recorded clip
function C(name,t,o){o=o||{};const b=BUF[name];if(!b)return 0;const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=o.rate||1;
  const g=AC.createGain();g.gain.value=.55*(o.v==null?1:o.v);let n=s;if(o.f){const f=filt(o.f[0],o.f[1],o.f[2],t);n.connect(f);n=f}n.connect(g);g.connect(o.dest||BUS);s.start(t);return b.duration/(o.rate||1)}
function echo(dest,dt,fb,wet){const i=AC.createGain(),d=AC.createDelay(2),f=AC.createGain(),w=AC.createGain();d.delayTime.value=dt;f.gain.value=fb;w.gain.value=wet;
  i.connect(dest);i.connect(d);d.connect(f);f.connect(d);d.connect(w);w.connect(dest);return i}
function shaper(dest,k){const w=AC.createWaveShaper(),n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.tanh(k*x)/Math.tanh(k)}w.curve=c;w.connect(dest);return w}
function formants(dest,list){const i=AC.createGain();list.forEach(([f,q,g])=>{const b=AC.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const gg=AC.createGain();gg.gain.value=g;i.connect(b);b.connect(gg);gg.connect(dest)});return i}
function clicks(t,dur,count,v,o){o=o||{};for(let k=0;k<count;k++){const tt=t+Math.random()*dur;N(tt,R(.008,.03),v*R(.3,1),{f:o.f||['bandpass',R(1500,4000),1],dest:o.dest})}return dur}
function bell(t,f,v,dur,dest){[[1,1],[2.76,.4],[5.4,.2],[8.93,.08]].forEach(([m,g])=>O('sine',f*m,0,t,dur/(m>2?m/1.5:1),v*g,{dest}));return dur}
function notes(type,list,t,step,v,o){list.forEach((f,k)=>O(type,f,0,t+k*step,(o&&o.len)||step*1.4,v,o));return list.length*step+((o&&o.len)||step)}
const NT=s=>440*Math.pow(2,(s-9)/12); // semitones from C4..: NT(0)=C4

/* ---------- the sounds. each: (t,p,v,o) -> seconds ---------- */
const S={};
const def=(names,fn)=>names.split(' ').forEach(n=>S[n]=fn);

// UI and game flow
def('click',(t,p,v)=>{O('square',900*p,1300*p,t,.035,.18*v);return .04});
def('select',(t,p,v)=>{O('triangle',660*p,0,t,.07,.25*v);O('triangle',990*p,0,t+.06,.1,.25*v);return .17});
def('back',(t,p,v)=>{O('triangle',700*p,420*p,t,.1,.25*v);return .1});
def('confirm',(t,p,v)=>notes('triangle',[NT(12)*p,NT(16)*p,NT(19)*p],t,.06,.22*v,{len:.18}));
def('error',(t,p,v)=>{O('square',180*p,0,t,.12,.15*v);O('square',180*p,0,t+.15,.18,.15*v);return .33});
def('tick',(t,p,v)=>{O('square',760*p,0,t,.025,.12*v);return .03});
def('tock',(t,p,v)=>{O('square',520*p,0,t,.03,.12*v);return .03});
def('coin point',(t,p,v)=>{O('square',988*p,0,t,.07,.12*v,{h:.05});O('square',1319*p,0,t+.07,.3,.12*v,{h:.05});return .37});
def('point_lose',(t,p,v)=>{O('square',392*p,0,t,.1,.12*v,{h:.05});O('square',262*p,0,t+.1,.3,.12*v,{h:.08});return .4});
def('count',(t,p,v)=>{O('sine',880*p,0,t,.16,.3*v,{h:.08});return .16});
def('go',(t,p,v)=>{O('sine',1760*p,0,t,.45,.3*v,{h:.25});O('square',880*p,0,t,.45,.06*v,{h:.25});return .45});
def('buzzer timeup',(t,p,v)=>{O('sawtooth',110*p,0,t,.8,.18*v,{h:.6,f:['lowpass',1400,1]});O('sawtooth',116*p,0,t,.8,.18*v,{h:.6,f:['lowpass',1400,1]});return .8});
def('whistle',(t,p,v)=>{O('sine',2300*p,0,t,.55,.22*v,{h:.35,vib:[38,90]});N(t,.5,.05*v,{f:['bandpass',2300,4],h:.3});return .55});
def('ding bell',(t,p,v)=>bell(t,1568*p,.25*v,1.3));
def('gong',(t,p,v)=>{[[110,1],[164,.6],[229,.5],[311,.3],[422,.2]].forEach(([f,g])=>O('sine',f*p,f*p*.985,t,2.6,.22*v*g,{vib:[3,8]}));N(t,.4,.08*v,{f:['lowpass',1500]});return 2.6});
def('drumroll',(t,p,v,o)=>{const d=o.dur||2;for(let x=0;x<d;x+=.045){const k=x/d;N(t+x+R(-.005,.005),.06,(.05+.2*k)*v,{f:['bandpass',1400*p,.8]});O('sine',140,90,t+x,.05,.05*k*v)}return d});
def('cymbal crash',(t,p,v)=>{N(t,1.6,.3*v,{f:['highpass',5000*p,.7]});N(t,.5,.15*v,{f:['bandpass',3000*p,1]});return 1.6});
def('reveal sting',(t,p,v)=>{S.cymbal(t,p,v*.8);notes('square',[NT(0),NT(4),NT(7)].map(f=>f*p),t,.0,.07*v,{len:.9,h:.4});O('sawtooth',NT(-12)*p,0,t,1,.08*v,{h:.4,f:['lowpass',1500]});return 1.2});
def('win fanfare',(t,p,v)=>{const n=[NT(7),NT(7),NT(7),NT(12)];[0,.12,.24,.4].forEach((dt,k)=>{O('square',n[k]*p,0,t+dt,k<3?.11:.9,.1*v,{h:k<3?.05:.5});if(k==3){O('square',NT(16)*p,0,t+dt,.9,.07*v,{h:.5});O('square',NT(19)*p,0,t+dt,.9,.07*v,{h:.5})}});return 1.3});
def('lose',(t,p,v)=>notes('triangle',[NT(7),NT(6),NT(5),NT(4)].map(f=>f*p),t,.22,.2*v,{len:.3}));
def('levelup sparkle',(t,p,v)=>{for(let k=0;k<8;k++)O('sine',(1200+k*180)*p,0,t+k*.04,.25,.08*v);return .6});
def('swap',(t,p,v)=>{O('sine',400*p,1200*p,t,.12,.15*v);O('sine',1200*p,400*p,t+.12,.12,.15*v);return .24});

// motion and hits
def('jump',(t,p,v)=>{O('square',320*p,640*p,t,.12,.08*v);return .12});
def('boing bounce',(t,p,v)=>{O('triangle',160*p,640*p,t,.32,.25*v,{vib:[16,120]});return .32});
def('whoosh throw',(t,p,v,o)=>{const d=o.dur||.32;N(t,d,.25*v,{a:d*.45,f:['bandpass',500*p,2,2400*p]});return d});
def('swish',(t,p,v)=>{N(t,.14,.2*v,{a:.05,f:['bandpass',1800*p,3,4000*p]});return .14});
def('bonk',(t,p,v)=>{O('sine',420*p,90*p,t,.16,.35*v);N(t,.03,.15*v,{f:['bandpass',2500,1]});O('square',1200*p,600*p,t,.05,.05*v);return .16});
def('thud land',(t,p,v)=>{O('sine',130*p,40*p,t,.25,.45*v);N(t,.12,.2*v,{f:['lowpass',500]});return .25});
def('slap hit',(t,p,v)=>{N(t,.07,.4*v,{f:['highpass',1200*p]});O('sine',220*p,80,t,.07,.2*v);return .08});
def('pop',(t,p,v)=>{O('sine',300*p,1100*p,t,.06,.3*v);N(t,.02,.1*v,{f:['highpass',3000]});return .07});
def('poof',(t,p,v)=>{N(t,.45,.3*v,{a:.02,f:['bandpass',900*p,.8,250*p]});return .45});
def('slip',(t,p,v)=>{O('sine',260*p,1300*p,t,.28,.2*v);O('sine',1300*p,500*p,t+.28,.15,.15*v);return .45});
def('splash',(t,p,v)=>{N(t,.7,.4*v,{a:.01,f:['lowpass',4500*p,.7,500]});for(let k=0;k<7;k++)O('sine',R(900,2500)*p,R(1800,3500)*p,t+R(.05,.5),.05,.06*v);return .7});
def('bloop bubble',(t,p,v)=>{O('sine',R(260,340)*p,R(800,1000)*p,t,.08,.3*v);return .09});
def('explosion blast boom',(t,p,v)=>{N(t,1.8,.7*v,{a:.005,h:.05,f:['lowpass',2500*p,.6,90]});O('sine',90*p,28,t,1,.7*v);N(t+.05,1,.15*v,{f:['bandpass',600,.5,150]});clicks(t+.1,.9,10,.12*v,{f:['lowpass',1200,1]});return 1.8});
def('crumble',(t,p,v,o)=>{const d=o.dur||1;clicks(t,d,Math.round(28*d),.35*v,{f:['lowpass',900*p,1]});N(t,d,.12*v,{a:.1,f:['lowpass',300*p]});return d});
def('crash',(t,p,v)=>{N(t,1,.4*v,{f:['bandpass',3000*p,.6]});[523,739,1047,1480].forEach(f=>O('triangle',f*p*R(.97,1.03),0,t,R(.4,.9),.05*v));clicks(t,.6,12,.2*v);return 1});
def('chomp eat',(t,p,v)=>{[0,.13].forEach(d=>{N(t+d,.07,.35*v,{f:['lowpass',900*p,2]});O('sine',180*p,90,t+d,.05,.2*v)});return .22});
def('gulp',(t,p,v)=>{O('sine',500*p,160*p,t,.12,.35*v);O('sine',300*p,120*p,t+.14,.1,.25*v);return .25});
def('engine',(t,p,v,o)=>{const d=o.dur||1.2;O('sawtooth',55*p,90*p,t,d,.16*v,{a:.05,h:d*.6,f:['lowpass',700],am:[28*p,.5,'square']});return d});
def('reel',(t,p,v,o)=>{const d=o.dur||.8;for(let x=0;x<d;x+=.035)O('square',2200*p,0,t+x,.012,.05*v);return d});
def('rope',(t,p,v)=>{N(t,.2,.18*v,{a:.08,f:['bandpass',700*p,2,1800*p]});O('sine',120,60,t+.18,.08,.3*v);return .26});
def('dizzy stars',(t,p,v)=>{for(let k=0;k<6;k++)O('sine',(k%2?2600:2100)*p,0,t+k*.12,.1,.08*v,{vib:[25,40]});return .8});
def('ouch',(t,p,v)=>{O('square',640*p,300*p,t,.15,.08*v);return .15});
def('hurt_small',(t,p,v)=>{S.slap(t,p,v);O('square',700*p,350*p,t+.03,.12,.06*v);return .16});
def('hurt_big',(t,p,v)=>{S.thud(t,p,v);clicks(t,.15,8,.35*v,{f:['bandpass',1200,1]});O('sawtooth',500*p,120*p,t,.3,.1*v,{f:['lowpass',1600]});S.dizzy(t+.25,p,v*.6);return 1});
def('burn sizzle',(t,p,v,o)=>{const d=o.dur||1;N(t,d,.22*v,{a:.05,f:['highpass',3500*p]});clicks(t,d,Math.round(20*d),.2*v,{f:['highpass',2000,1]});return d});
def('fire fwoosh',(t,p,v)=>{N(t,.9,.45*v,{a:.12,f:['lowpass',300*p,1,2400*p]});S.sizzle(t+.2,p,v*.6,{dur:.8});return 1});
def('electric buzz',(t,p,v,o)=>{const d=o.dur||.7;O('sawtooth',60*p,0,t,d,.18*v,{h:d*.7,am:[17,.8,'square'],f:['highpass',400]});O('square',120*p*1.02,0,t,d,.07*v,{h:d*.7,vib:[50,60]});clicks(t,d,Math.round(18*d),.25*v,{f:['highpass',3000,1]});return d});
def('zap',(t,p,v)=>{O('sawtooth',1800*p,90*p,t,.3,.18*v,{f:['bandpass',1500,1]});N(t,.25,.2*v,{f:['highpass',4000]});return .3});
def('fall_whistle',(t,p,v,o)=>{const d=o.dur||1.3;O('sine',2200*p,350*p,t,d,.18*v,{h:d*.8,a:.05});return d});
def('ploink',(t,p,v)=>{O('triangle',950*p,240*p,t,.14,.35*v);O('sine',240*p,0,t+.12,.25,.2*v,{vib:[14,80]});N(t,.03,.15*v,{f:['highpass',2500]});return .38});
def('squish',(t,p,v)=>{N(t,.3,.5*v,{a:.01,f:['lowpass',700*p,3,180]});O('sine',200*p,50,t,.25,.35*v);return .3});
def('gloop goo',(t,p,v)=>{for(let k=0;k<5;k++)O('sine',R(160,260)*p,R(500,700)*p,t+k*.09+R(0,.03),.1,.28*v);N(t,.5,.15*v,{f:['lowpass',400*p,4,150]});return .55});

// deaths (each one is a short sequence)
def('death_vaporize',(t,p,v)=>{O('sawtooth',1400*p,60*p,t,.6,.16*v,{f:['bandpass',900,1.5,3000]});N(t,.9,.25*v,{a:.04,f:['highpass',3000*p]});S.sparkle(t+.35,p*1.4,v*.6);return 1});
def('death_fall',(t,p,v,o)=>{const d=o.dur||1.3;S.fall_whistle(t,p,v,{dur:d});S.ploink(t+d,p,v);return d+.4});
def('death_squash',(t,p,v)=>{O('sine',220*p,330*p,t,.08,.12*v);S.squish(t+.08,p,v);clicks(t+.08,.12,6,.3*v,{f:['bandpass',1500,1]});O('triangle',700*p,90*p,t+.38,.3,.1*v);return .7});
def('death_toast',(t,p,v)=>{S.fwoosh(t,p,v);S.ding(t+1.05,p*.9,v*.7);return 2.2});
def('death_zap',(t,p,v)=>{S.zap(t,p,v);S.buzz(t+.05,p,v,{dur:.8});S.poof(t+.85,p,v*.6);return 1.3});
def('death_goo',(t,p,v)=>{S.gloop(t,p,v);O('sine',500*p,90*p,t+.45,.5,.18*v,{vib:[9,100]});return 1});
def('death_splash',(t,p,v)=>{S.fall_whistle(t,p,v*.7,{dur:.6});S.splash(t+.6,p,v*1.2);S.bloop(t+1.1,p,v*.6);S.bloop(t+1.25,p*1.2,v*.5);return 1.4});
def('death_blast',(t,p,v)=>{O('square',900*p,0,t,.05,.08*v);O('square',900*p,0,t+.18,.05,.08*v);O('square',900*p,0,t+.3,.05,.1*v);S.explosion(t+.4,p,v);return 2.2});
def('die',(t,p,v)=>{O('sawtooth',500*p,50*p,t,.6,.12*v,{f:['lowpass',2000]});return .6});

// crowd
function voices(t,d,n,v,base,fA,fB,o){o=o||{};const dest=formants(BUS,[[fA,6,1],[fB,8,.6]]);
  for(let k=0;k<n;k++){const f=base*R(.8,1.35),st=t+R(0,.15);O('sawtooth',f,f*(o.bend||1),st,d*R(.7,1),v/n,{a:R(.05,.2),h:d*.3,vib:[R(4,7),R(20,60)],dest})}return d}
def('cheer',(t,p,v)=>{const d=1.8;voices(t,d,10,.9*v,250*p,900,1400,{bend:1.15});N(t,d,.18*v,{a:.1,h:.8,f:['bandpass',1600,.6]});S.applause(t+.1,p,v*.6,{dur:d});
  for(let k=0;k<2;k++)O('sine',2600*p,3200*p,t+R(.2,.8),.5,.04*v,{lin:1});return d});
def('applause clap',(t,p,v,o)=>{const d=o.dur||1.8,n=Math.round(90*d);for(let k=0;k<n;k++){const tt=t+Math.random()*d,fade=1-Math.max(0,(tt-t)/d-.6)/.4;N(tt,R(.01,.03),.18*v*fade*R(.4,1),{f:['bandpass',R(1200,3500)*p,1.2]})}return d});
def('aww',(t,p,v)=>voices(t,1.4,9,.8*v,300*p,800,1150,{bend:.72}));
def('ooh',(t,p,v)=>voices(t,1.2,9,.8*v,240*p,450,800,{bend:1.25}));
def('boo',(t,p,v)=>voices(t,1.3,9,.9*v,140*p,380,700,{bend:.9}));
def('gasp',(t,p,v)=>{N(t,.35,.35*v,{a:.2,f:['bandpass',1100*p,2,2600*p]});return .35});
def('laugh',(t,p,v)=>{for(let k=0;k<5;k++)voices(t+k*.15,.12,6,.6*v*(1-k*.12),280*p*(1-k*.03),800,1300);return .8});

// resurrection machine
def('machine_start',(t,p,v)=>{O('sawtooth',45*p,380*p,t,2,.12*v,{a:.3,h:1.2,f:['lowpass',300,2,2500]});O('sine',60*p,0,t,2,.15*v,{h:1.5,am:[8,.4]});clicks(t,1.8,6,.15*v,{f:['bandpass',800,2]});return 2});
def('machine_charge',(t,p,v,o)=>{const d=o.dur||1.5;O('sine',200*p,1600*p,t,d,.14*v,{h:d*.8,am:[14,.6]});O('square',100*p,800*p,t,d,.03*v,{h:d*.8});return d});
def('machine_zap',(t,p,v)=>{S.electric(t,p*1.5,v,{dur:.5});S.zap(t+.1,p*1.2,v);return .6});
def('machine_revive revive',(t,p,v)=>{S.machine_zap(t,p,v*.7);const tt=t+.5;notes('triangle',[NT(12),NT(16),NT(19),NT(24),NT(28)].map(f=>f*p),tt,.09,.18*v,{len:.5});S.sparkle(tt+.4,p,v*.8);S.ding(tt+.5,p*1.3,v*.6);return 1.8});
def('machine_fail',(t,p,v)=>{S.buzzer(t,p,v);O('sawtooth',300*p,40*p,t+.5,1,.15*v,{am:[11,.9,'square'],f:['lowpass',1200]});S.poof(t+1.4,p*.7,v);return 1.9});
def('machine_hum',(t,p,v,o)=>{const d=o.dur||2;O('sawtooth',60*p,0,t,d,.07*v,{a:.2,h:d-.4,f:['lowpass',400]});O('sine',120*p,0,t,d,.08*v,{a:.2,h:d-.4,am:[3,.5]});return d});

// vote ceremony
def('vote_safe safe',(t,p,v)=>{notes('triangle',[NT(12),NT(16),NT(19)].map(f=>f*p),t,.1,.2*v,{len:.3});bell(t+.3,NT(24)*p,.15*v,1);return 1.2});
def('vote_out eliminated',(t,p,v)=>{const n=[NT(3),NT(2),NT(1),NT(0)].map(f=>f*p*.5);n.forEach((f,k)=>{const L=k<3?.42:1.3;O('sawtooth',f,k<3?0:f*.97,t+k*.48,L,.17*v,{a:.04,h:L*.6,f:['lowpass',900,3],vib:k<3?null:[5,35]})});return 3.2});
def('vote_tally',(t,p,v)=>{O('triangle',NT(19)*p,0,t,.12,.18*v);O('sine',NT(31)*p,0,t,.2,.06*v);return .2});
def('heartbeat',(t,p,v,o)=>{const n=o.n||3;for(let k=0;k<n;k++){const tt=t+k*.75;O('sine',70*p,40,tt,.14,.6*v);O('sine',60*p,35,tt+.2,.16,.45*v)}return n*.75});
def('tension',(t,p,v,o)=>{const d=o.dur||2.5;O('sine',NT(-24)*p,0,t,d,.18*v,{a:.5,h:d-1,am:[5,.5]});O('sine',NT(-23)*p,0,t,d,.1*v,{a:.5,h:d-1});O('triangle',NT(-6)*p,0,t,d,.04*v,{a:1,h:d-1.4,vib:[6,30]});return d});

// characters
const CAT_HAPPY=['cat_meow1','cat_meow2','cat_meow3','cat_meow4','cat_meow5','cat_meow6'],CAT_PLEAD=['cat_plead1','cat_plead2','cat_plead3','cat_plead4'],CAT_MRRP=['cat_mrrp1','cat_mrrp2'];
function synthMeow(t,p,v){O('sawtooth',480*p,0,t,.55,.12*v,{pts:[[.15,800*p],[.45,420*p]],a:.05,f:['bandpass',1300,2]});return .55}
def('cat_meow meow',(t,p,v,o)=>C(pick(o.sad?CAT_PLEAD:CAT_HAPPY),t,{rate:p*R(.96,1.04),v:.9*v})||synthMeow(t,p,v));
def('cat_mew',(t,p,v)=>C(pick(['cat_meow1','cat_meow3','cat_meow2']),t,{rate:1.22*p,v:.8*v})||synthMeow(t,p*1.3,v*.7));
def('cat_mrow',(t,p,v)=>C(pick(CAT_PLEAD),t,{rate:.92*p,v:.9*v})||synthMeow(t,p*.85,v));
def('cat_mrrp mrrp',(t,p,v)=>{const d=C(pick(CAT_MRRP),t,{rate:p*R(.95,1.08),v:.9*v});if(d)return d;
  O('sawtooth',420*p,640*p,t,.22,.12*v,{am:[30,.7],a:.02,f:['bandpass',1100,2]});return .22});
def('cat_purr purr',(t,p,v,o)=>{const d=o.dur||1.6;// purr: ~26 Hz pulses of breathy noise, in and out breaths
  [[0,d*.55,1],[d*.55,d*.45,.8]].forEach(([s,L,g])=>{N(t+s,L,.55*v*g,{a:L*.25,h:L*.4,f:['lowpass',380*p,1.5],am:[g>.9?26:24,.95,'triangle']});
    O('sine',26*2*p,0,t+s,L,.25*v*g,{a:L*.25,h:L*.4,am:[g>.9?26:24,.9]})});return d});
def('cat_hiss hiss',(t,p,v)=>{if(BUF.cat_hiss1&&Math.random()<.6)return C('cat_hiss1',t,{rate:p*R(.92,1.08),v:.9*v});
  N(t,.75,.45*v,{a:.03,h:.35,f:['highpass',2500*p,.7],f2:['peaking',5500*p,1]});N(t,.08,.3*v,{f:['bandpass',1500,1]});return .75});
def('cat_growl growl',(t,p,v,o)=>{const d=o.dur||1.1,f=95*p;// rough voiced growl with jitter, through a closed "rrr" formant
  const dest=formants(BUS,[[420*p,4,1],[900*p,5,.5],[2400*p,6,.15]]);O('sawtooth',f,f*.9,t,d,.5*v,{a:.12,h:d*.5,vib:[9,70],am:[22,.6,'sawtooth'],dest});
  O('sawtooth',f*1.5,f*1.4,t,d,.2*v,{a:.12,h:d*.5,vib:[13,90],dest});N(t,d,.12*v,{a:.12,h:d*.5,f:['bandpass',700*p,2],am:[22,.6]});return d});
// rubber duck
def('duck_quack quack',(t,p,v,o)=>{const L=o.big?.28:.18,f=(o.big?260:300)*p*R(.95,1.05),dest=formants(BUS,[[1000*p,5,1],[2300*p,7,.6],[3300*p,8,.25]]);
  O('sawtooth',f,f*.72,t,L,(o.big?.9:.7)*v,{a:.01,h:L*.35,dest});O('square',f*2,f*1.45,t,L,.15*v,{a:.01,h:L*.3,dest});return L});
def('duck_squeak squeak',(t,p,v)=>{const f=1700*p*R(.95,1.05);O('sine',f,0,t,.28,.25*v,{pts:[[.06,f*1.18],[.2,f*1.1],[.28,f*.88]],a:.02,h:.12,vib:[22,60]});
  O('triangle',f*2,0,t,.25,.05*v,{pts:[[.06,f*2.36],[.25,f*1.8]],a:.02,h:.1});N(t,.2,.05*v,{f:['bandpass',4000,2]});return .3});
// frog
function frogPulse(t,f,L,v,rate){const dest=formants(BUS,[[f*3,4,1],[f*6,6,.4]]);O('sawtooth',f,f*1.04,t,L,v,{a:.01,h:L*.6,am:[rate,.95,'square'],dest});return L}
def('frog_ribbit ribbit',(t,p,v,o)=>{const f=210*p*R(.95,1.05),r=o.long?3:1;let x=0;if(o.long){frogPulse(t,f*.9,.22,.9*v,34);x=.24}
  frogPulse(t+x,f,.11,.9*v,40);frogPulse(t+x+.15,f*1.12,.1,.9*v,40);return x+.26});
def('frog_croak croak',(t,p,v)=>{frogPulse(t,95*p*R(.95,1.05),.42,1.1*v,22);return .45});
def('frog_brrup',(t,p,v)=>{frogPulse(t,120*p,.16,v,30);O('sine',300*p,700*p,t+.16,.07,.25*v);return .24});
// pigeon
def('pigeon_coo coo',(t,p,v)=>{const f=430*p*R(.96,1.04),seg=[[0,.18,f,f*1.06],[.24,.4,f*.95,f*1.12],[.7,.22,f*1.05,f*.9]];
  seg.forEach(([s,L,a,b])=>{O('sine',a,0,t+s,L,.3*v,{pts:[[L*.5,b],[L,a*.97]],a:.05,h:L*.4,vib:[7,25],f:['lowpass',900]});O('sine',a*2,0,t+s,L,.05*v,{pts:[[L*.5,b*2]],a:.05,h:L*.3})});return .95});
def('wings flap',(t,p,v)=>{for(let k=0;k<6;k++)N(t+k*.09,.06,.3*v*(1-k*.1),{a:.02,f:['bandpass',900*p,1.5]});return .55});
// hamster
def('hamster_squeak',(t,p,v)=>{const n=1+Math.floor(Math.random()*3);for(let k=0;k<n;k++){const f=R(3200,4200)*p;O('sine',f,f*R(.85,1.15),t+k*.11,.07,.15*v,{vib:[40,80]})}return n*.11});
def('hamster_nibble nibble',(t,p,v)=>{for(let k=0;k<8;k++)N(t+k*.055+R(0,.01),.02,.25*v,{f:['bandpass',R(2500,4500)*p,3]});return .45});
def('wheel',(t,p,v,o)=>{const d=o.dur||1.2;for(let x=0;x<d;x+=.08)O('square',1500*p,0,t+x,.01,.05*v);O('sine',200*p,0,t,d,.05*v,{a:.1,h:d*.6,am:[12,.5]});return d});
// goldfish
def('goldfish_blub blub',(t,p,v)=>{const n=2+Math.floor(Math.random()*2);for(let k=0;k<n;k++)S.bloop(t+k*R(.1,.16),p*R(.85,1.2),v*.9);O('sine',140*p,110*p,t,.2,.12*v);return n*.15+.1});
def('bubbles',(t,p,v,o)=>{const d=o.dur||1;for(let k=0;k<Math.round(d*9);k++)S.bloop(t+Math.random()*d,p*R(.8,1.5),v*R(.3,.8));return d});
// shadow horse (a little eerie: echo tail)
def('horse_whinny whinny',(t,p,v)=>{const dest=echo(BUS,.23,.35,.4),fm=formants(dest,[[900*p,4,1],[1800*p,6,.5]]);
  O('sawtooth',650*p,0,t,1.2,.5*v,{pts:[[.15,950*p],[.7,700*p],[1.2,380*p]],a:.04,h:.5,vib:[11,180],dest:fm});
  O('sawtooth',660*p,0,t,1.2,.2*v,{pts:[[.15,960*p],[.7,690*p],[1.2,370*p]],a:.04,h:.5,vib:[13,150],dest:fm});return 1.6});
def('horse_snort snort',(t,p,v)=>{N(t,.32,.5*v,{a:.02,h:.1,f:['bandpass',550*p,1.2],am:[38,.7,'sawtooth']});N(t+.38,.12,.25*v,{f:['bandpass',900*p,1.5]});return .5});
def('hooves gallop',(t,p,v,o)=>{const d=o.dur||1;for(let x=0;x<d;x+=.36)[0,.07,.16].forEach(s=>{O('sine',250*p,110*p,t+x+s,.05,.3*v);N(t+x+s,.03,.12*v,{f:['bandpass',1800*p,2]})});return d});
// monsters
def('monster_growl',(t,p,v,o)=>{const d=o.dur||1.4,dst=shaper(BUS,3),f=formants(dst,[[350*p,3,1],[800*p,4,.5]]);
  O('sawtooth',55*p,48*p,t,d,.35*v,{a:.2,h:d*.4,vib:[7,90],dest:f});O('sawtooth',57*p,50*p,t,d,.35*v,{a:.2,h:d*.4,vib:[5,70],dest:f});
  N(t,d,.18*v,{a:.2,h:d*.4,f:['lowpass',500*p],am:[18,.6,'sawtooth']});return d});
def('monster_roar roar',(t,p,v)=>{const dst=shaper(BUS,4),f=formants(dst,[[600*p,2,1],[1200*p,3,.6]]);
  O('sawtooth',90*p,0,t,1.6,.45*v,{pts:[[.3,140*p],[1.6,70*p]],a:.12,h:.7,vib:[9,120],dest:f});N(t,1.6,.3*v,{a:.12,h:.7,f:['bandpass',700*p,1,400*p]});return 1.6});
def('monster_screech screech',(t,p,v)=>{O('sawtooth',1300*p,1900*p,t,.7,.15*v,{a:.03,h:.3,vib:[23,150],f:['highpass',900]});O('square',1340*p,1850*p,t,.7,.05*v,{a:.03,h:.3,vib:[31,200]});N(t,.6,.1*v,{f:['highpass',3000]});return .7});
def('monster_drone eerie',(t,p,v,o)=>{const d=o.dur||2.5;[NT(-24),NT(-23),NT(-18)].forEach((f,k)=>O('sine',f*p,f*p*R(.97,1.03),t,d,.12*v,{a:.6,h:d-1.2,vib:[R(.5,2),30]}));O('triangle',NT(6)*p,0,t+.4,d-.4,.03*v,{a:.5,h:d-1.5,vib:[5,50]});return d});
def('monster_stomp stomp',(t,p,v)=>{O('sine',60*p,30,t,.5,.8*v);N(t,.3,.3*v,{f:['lowpass',250]});clicks(t+.05,.3,5,.15*v,{f:['lowpass',800,1]});return .5});
def('creepy_giggle',(t,p,v)=>{const dest=echo(BUS,.18,.4,.5);for(let k=0;k<5;k++)O('triangle',(900-k*40)*p,0,t+k*.12,.08,.12*v,{vib:[30,60],dest});return 1});
// feather
def('feather_whoosh feather',(t,p,v)=>{N(t,.7,.14*v,{a:.3,f:['bandpass',600*p,1.5,1500*p]});N(t+.25,.5,.06*v,{a:.2,f:['bandpass',2500*p,2,900*p]});return .75});
def('sparkle twinkle',(t,p,v)=>{for(let k=0;k<6;k++)O('sine',R(2000,4200)*p,0,t+k*.06+R(0,.03),.22,.07*v);return .6});
// walkie-talkie
def('radio_on',(t,p,v)=>{N(t,.008,.5*v,{f:['highpass',1500]});N(t+.01,.13,.25*v,{f:['bandpass',2400*p,1.2],am:[60,.6,'square']});O('sine',1250*p,0,t+.15,.09,.15*v,{h:.05});return .26});
def('radio_off',(t,p,v)=>{O('sine',1250*p,0,t,.07,.13*v,{h:.04});O('sine',900*p,0,t+.08,.09,.13*v,{h:.05});N(t+.18,.35,.35*v,{a:.005,f:['bandpass',2600*p,1],am:[45,.7,'square']});N(t+.53,.008,.5*v,{f:['highpass',1500]});return .56});
def('radio_static static',(t,p,v,o)=>{const d=o.dur||R(.15,.45);N(t,d,.22*v,{a:.01,h:d*.5,f:['bandpass',R(1800,3200)*p,.9],am:[R(20,70),.8,'square']});clicks(t,d,Math.round(d*25),.25*v,{f:['highpass',2500,1]});return d});

/* ---------- character voices: turn listed sound words into sounds ---------- */
const WORDS={
 'Good Cat':[[/^h+s+/i,'cat_hiss'],[/^g+r+/i,'cat_growl'],[/^p+u+r+/i,'cat_purr'],[/^mrr*p|^prr/i,'cat_mrrp'],[/^mew/i,'cat_mew'],[/^mrow|^mrrow/i,'cat_mrow'],[/^m+e*o+w|^me+o+w|^miau|^nya/i,'cat_meow']],
 'Evil Cat':[[/^h+s+/i,'cat_hiss'],[/^g+r+/i,'cat_growl',{p:.8}],[/^p+u+r+/i,'cat_purr',{p:.85}],[/^mrr*p|^prr/i,'cat_mrrp',{p:.85}],[/^mew|^m+e*o+w|^mrow/i,'cat_meow',{p:.86,sad:1}]],
 'Rubber Duck':[[/^squ+e+a*k/i,'duck_squeak'],[/^QUACK/,'duck_quack',{big:1}],[/^qu+a+c*k/i,'duck_quack']],
 'Frog':[[/^r{2,}ibbit/i,'frog_ribbit',{long:1}],[/^ribbit/i,'frog_ribbit'],[/^cro+a*k/i,'frog_croak'],[/^b+r+u*p/i,'frog_brrup']],
};
function moodP(text){if(/!/.test(text))return 1.06;if(/\?\s*$/.test(text))return 1.08;if(/\.\.\./.test(text))return .9;return 1}
function say(name,text){if(!ensure())return 0;const W=WORDS[name];if(!W||!text)return 0;
  const clean=text.replace(/\*[^*]*\*/g,' ');const toks=clean.match(/[A-Za-z]+[!?.]*/g)||[];let t=AC.currentTime+.03,any=0;
  toks.slice(0,6).forEach(tok=>{const w=tok.replace(/[^A-Za-z]/g,'');const hit=W.find(([re])=>re.test(w));if(!hit)return;any=1;const o=Object.assign({},hit[2]||{});
    const p=(o.p||1)*moodP(tok)*(w===w.toUpperCase()&&w.length>2?1.05:1),v=w===w.toUpperCase()&&w.length>2?1.2:1;const fn=S[hit[1]];t+=fn(t,p*R(.97,1.03),v*VSCALE,o)+.08});
  return any?t-AC.currentTime:0}
let VSCALE=1;
/* flavour sounds for characters that aren't voiced with sounds, by kind: hurt, win, lose, idle, die, hello */
const CHAR={
 'Good Cat':{hurt:'cat_hiss',win:['cat_purr','cat_mrrp'],lose:'cat_mrow',idle:['cat_mrrp','cat_purr','cat_meow'],hello:'cat_mrrp',angry:'cat_growl'},
 'Evil Cat':{hurt:'cat_hiss',win:'cat_purr',lose:'cat_growl',idle:'cat_growl',hello:'cat_meow',angry:'cat_hiss',pitch:.85},
 'Rubber Duck':{hurt:'duck_squeak',win:'duck_quack',lose:'duck_squeak',idle:['duck_quack','duck_squeak'],hello:'duck_quack'},
 'Frog':{hurt:'frog_croak',win:'frog_ribbit',lose:'frog_croak',idle:['frog_ribbit','frog_brrup'],hello:'frog_ribbit'},
 'Pigeon':{hurt:'wings',win:'pigeon_coo',lose:'pigeon_coo',idle:['pigeon_coo','wings'],hello:'pigeon_coo'},
 'Hamster':{hurt:'hamster_squeak',win:'hamster_squeak',lose:'hamster_squeak',idle:['hamster_nibble','hamster_squeak'],hello:'hamster_squeak'},
 'Goldfish':{hurt:'goldfish_blub',win:'bubbles',lose:'goldfish_blub',idle:'goldfish_blub',hello:'goldfish_blub'},
 'Shadow Horse':{hurt:'horse_snort',win:'horse_whinny',lose:'horse_snort',idle:['horse_snort','hooves'],hello:'horse_whinny'},
 'Feather':{hurt:'feather_whoosh',win:['feather_whoosh','sparkle'],lose:'feather_whoosh',idle:'feather_whoosh',hello:'feather_whoosh',talk:'feather_whoosh'},
 'Grin':{hurt:'monster_screech',win:'creepy_giggle',lose:'monster_growl',idle:'creepy_giggle',hello:'creepy_giggle'},
 'Many Eyes':{hurt:'monster_screech',win:'monster_drone',lose:'monster_growl',idle:'monster_drone',hello:'monster_drone'},
 'Scribble':{hurt:'monster_screech',win:'monster_roar',lose:'monster_growl',idle:'monster_growl',hello:'monster_growl'},
 'Astronaut':{hello:'radio_on',idle:'radio_static'},
 monster:{hurt:'monster_screech',win:'monster_roar',lose:'monster_growl',idle:['monster_growl','monster_drone'],hello:'monster_growl',stomp:'monster_stomp'},
};
function charSound(name,kind,isMonster){const m=CHAR[name]||(isMonster?CHAR.monster:null);if(!m||!m[kind])return 0;const k=Array.isArray(m[kind])?pick(m[kind]):m[kind];return play(k,{p:m.pitch||1})}

/* ---------- walkie-talkie (Astronaut) ---------- */
// radio.bus(): connect voice blips here instead of the speakers for a radio sound. radio.line(): click, lines with static between, click.
function rbus(){if(!ensure())return null;if(RBUS)return RBUS;const hp=filt('highpass',380,.7,0),lp=filt('lowpass',2900,.9,0),pk=filt('peaking',1700,1.2,0);pk.gain.value=6;
  const sh=shaper(BUS,2.5);hp.connect(pk);pk.connect(lp);lp.connect(sh);RBUS=hp;return RBUS}
let crackleT=null;
function crackle(on){clearTimeout(crackleT);if(!on)return;const step=()=>{if(ensure())S.radio_static(AC.currentTime,1,.35,{dur:R(.04,.12)});crackleT=setTimeout(step,R(500,1400))};crackleT=setTimeout(step,R(300,800))}
// phrases: array of strings (or one string, split into sentences). speak(phrase,next) must call next() when that phrase is done.
function line(phrases,speak,done){if(typeof phrases==='string')phrases=phrases.match(/[^.!?]+[.!?]*\s*/g)||[phrases];let i=0,stopped=false;
  const fin=()=>{if(stopped)return;stopped=true;crackle(false);const d=play('radio_off');setTimeout(()=>done&&done(),d*1000)};
  const nx=()=>{if(stopped)return;if(i>=phrases.length)return fin();const ph=phrases[i++].trim();if(!ph)return nx();
    let called=false;speak(ph,()=>{if(called)return;called=true;if(i<phrases.length){const d=play('radio_static',{dur:R(.15,.35)});setTimeout(nx,d*1000+60)}else nx()})};
  const d=play('radio_on');crackle(true);setTimeout(nx,d*1000+80);return{stop(){if(!stopped){fin()}}}}

/* ---------- public API ---------- */
const GAIN={jump:3,ouch:3,whoosh:2,throw:2,swish:2.5,poof:2,feather_whoosh:2.5,feather:2.5,laugh:3,sparkle:2.5,twinkle:2.5,levelup:2.5,dizzy:2.5,stars:2.5,reel:3,wings:2,flap:2,creepy_giggle:2.5,crumble:2,wheel:3,hamster_nibble:2,nibble:2,horse_snort:2,snort:2,die:2,swap:2,tick:1.5,tock:1.5,click:1.5,applause:1.5,clap:1.5,machine_hum:2,cat_mrrp:1.3,mrrp:1.3};
function play(name,o){o=o||{};if(!ensure())return 0;const fn=S[name];if(!fn)return 0;try{return fn(AC.currentTime+(o.at||0)+.005,(o.p||1)*(o.exact?1:R(.96,1.04)),(o.v==null?1:o.v)*(GAIN[name]||1),o)||0}catch(e){return 0}}
function volume(v){if(v==null)return VOL;VOL=Math.max(0,Math.min(1,v));try{localStorage.setItem('pop_sfx_vol',VOL)}catch(e){}if(BUS)BUS.gain.value=VOL;return VOL}
window.SFX={attach,play,say,char:charSound,volume,list:()=>Object.keys(S),has:n=>!!S[n],ready:()=>!!AC&&Object.keys(BUF).length>=Object.keys(CLIPS).length,
  radio:{start:()=>play('radio_on'),end:()=>play('radio_off'),static:d=>play('radio_static',{dur:d}),crackle,bus:rbus,line},
  get ctx(){return AC}};
})();
