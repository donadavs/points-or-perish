/* Narrator (Dave, 16 Dec 2026, v1.31): a deep man's voice reads out the how-to-play text that nobody said out loud before:
   the event card (what the event is about, which buttons to press), who-plays picks, team picks, naming the team, votes,
   the Golden Button choice and the debut vote. Characters and the host keep their own lines; this only adds the instructions.
   - Voice: the 'Narrator' profile in index.html (vprof/voiceFor): the deepest male voice, pitched down. Same voice as the intro.
   - Lines go through voice(), so they queue behind anyone already talking and are said once per screen.
   - Pressing any button cuts the narrator short (vNarCut in index.html), so instructions never slow the game down.
   - Nothing during play itself: the voice queue can lag, and a late "JUMP NOW" would be wrong.
   Hooks: wraps SCN.whoplays, intro, chooser, naming, vote, tokask, solopick and debut. No other game code is changed. */
(function(){
const G=window.__game;if(!G||!G.SCN||typeof G.voice!=='function')return;
const SCN=G.SCN,NAR={n:'Narrator',nar:1},LOG=[];
/* the game's own state lives inside its script block, so read it through window.__game */
const V=k=>G[k];
const say=(text,key)=>{if(!text)return;try{G.voice(NAR,text,'nar:'+key);if(LOG[LOG.length-1]!==text){LOG.push(text);if(LOG.length>60)LOG.shift()}}catch(e){console.error(e)}};
const wrap=(name,fn)=>{const o=SCN[name];if(!o)return;SCN[name]=function(dt){o.apply(this,arguments);try{fn(dt)}catch(e){console.error(e)}}};
const cpu=()=>V('mode')==='cpu';
const tap=()=>V('TOUCH')?'tap':'click';
const dot=s=>{s=String(s||'').trim();return !s||/[.!?]$/.test(s)?s:s+'.'};

/* An event's controls, as something to say. Built from its help line, with the key names swapped for the
   on-screen buttons on a phone. */
function controls(e,touch=V('TOUCH')){
  const act=typeof e.act==='string'&&e.act?e.act.toLowerCase():'';
  let h=String((e.help&&e.help[0])||'').replace(/^P1:\s*/,'').replace(/\s*\(([^)]*?)[.!]?\)/g,', $1').replace(/\s+\/\s+/g,' or ').replace(/\bA\/D\b/g,'A and D')
    .replace(/(^|, |\. )(A and D|W or Space|W|A|D) (?=[a-z])(?!or\b)/g,'$1use $2 to ');
  if(!h)return e.moves&&act?`Move left and right, and press ${act}.`:act?`Press ${act}.`:'Move left and right.';
  if(touch){const btnN=act?`the ${act} button`:'the action button';
    h=h.replace(/\bW or Space\b/g,btnN).replace(/\bA\/D\b|\bA and D\b/g,'the left and right arrows')
     .replace(/\bW\b/g,btnN).replace(/\bA\b/g,'the left arrow').replace(/\bD\b/g,'the right arrow');
    h=dot(h);if(act&&!e.moves&&act!=='fly')h+=' Anywhere on the screen works too.'}
  else{h=dot(h);if(e.moves)h+=' The arrow keys work too.'}
  return h.replace(/\s*·\s*/g,', ').replace(/\s*=\s*/g,' is ').replace(/,\s*([.!?])/g,'$1').replace(/\s+/g,' ').trim().replace(/(^|[.!?] )([a-z])/g,(m,p,c)=>p+c.toUpperCase())}

/* the event's story text is read once per episode: on the who-plays screen if there is one, otherwise on the event card */
let blurbDone='';
const evKey=e=>`${V('SEA')&&V('SEA').num}|${V('SEA')&&V('SEA').ep}|${e.id}`;
const about=e=>`Next up: ${e.name}. ${dot(e.blurb)}`;

wrap('whoplays',()=>{const W2=V('WP');if(!W2||!W2.e)return;const e=W2.e,both=W2.pick[0]&&W2.pick[1],i=both?-1:W2.turn,human=i>=0&&(V('mode')==='2p'||i===0);
  if(V('sceneT')>.3&&blurbDone!==evKey(e)){blurbDone=evKey(e);
    say(about(e)+(human?` Now pick who plays for your team. ${tap()==='tap'?'Tap':'Click'} a teammate, or ${tap()} Pick for me.`:''),'wp')}});

wrap('intro',()=>{if(!V('ev')||V('sceneT')<.2)return;const k=evKey(V('ev')),first=blurbDone!==k;blurbDone=k;
  const turns=V('ev').turns?(cpu()?' Teams take turns: you go first, then watch the computer go.':' Teams take turns.'):'';
  const goT=V('TOUCH')?'Tap Go when you\'re ready.':'Press Go, or Enter, when you\'re ready.';
  say((first?about(V('ev'))+' ':`${V('ev').name}. `)+'How to play: '+controls(V('ev'))+turns+' '+goT,'ev')});

/* team picks: said once per pick-session, on the player's first turn */
const chSaid=new WeakSet();
wrap('chooser',()=>{if(!V('CH')||chSaid.has(V('CH')))return;if(!(V('mode')==='2p'||V('CH').turn===0)||V('sceneT')<.4)return;chSaid.add(V('CH'));
  const T=V('TOUCH')?'Tap':'Click',sc=V('TOUCH')?'Use the arrows to see everyone.':'Use the arrows, or the arrow keys, to see everyone.';
  say(V('CH').refill?`Someone was boxed! ${T} a contestant to bring them onto your team as a replacement. ${sc}`:`Pick your team! ${T} a contestant to put them on your team, then take turns with the computer. ${sc}`,'ch')});

wrap('solopick',()=>{if(!V('SP')||!cpu()||V('SP').turn!==0||V('SP').pick&&V('SP').pick[0]||V('sceneT')<.4)return;
  say(`Every object for themselves! ${V('TOUCH')?'Tap':'Click'} the contestant you want to play as this episode.`,'sp')});

wrap('naming',()=>{if(!V('NM')||V('NM').picked||V('NM').t<.4)return;
  say(`Name your team! ${V('TOUCH')?'Tap':'Click'} a name you like, or ${tap()} New ideas for more.`,'nm'+V('NM').i)});

wrap('vote',()=>{if(!V('ELIM')||!V('ELIM').human||V('sceneT')<.4)return;
  say(`${V('TOUCH')?'Tap':'Click'} the teammate you want to send to the Loser Box, or ${tap()} Let Clipboard pick.`,'vt')});

wrap('tokask',()=>{if(!V('TA')||V('TA').t<.4)return;
  say(`${V('mode')==='2p'?`Player ${V('TA').i+1} has`:'You have'} a Golden Button! Use it now to bring someone back from the Loser Box onto your team, or keep it ${V('SEA')&&(V('SEA').rez||V('SEA').machKnown)?'for a vote, or for the Resurrection Machine':'to save somebody at a vote'}. ${V('TOUCH')?'Tap':'Click'} the one you want to bring back, or ${tap()} Keep the button.`,'tok')});

wrap('debut',()=>{if(!V('DB')||V('DB').ph!=='vote')return;
  say(`Viewers are voting! ${V('TOUCH')?'Tap':'Click'} your favorite to vote for them, or ${tap()} Skip my vote.`,'db')});

window.POP_NARRATOR={controls,say,log:LOG};
})();
