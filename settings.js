/* Season settings (see SETTINGS.md).
   Every new season has a home setting (Spooky Manor, Camp Kerfuffle, ...) or is a road trip.
   The cast arrives with a story reason, events come from the setting, and every move is told in a scene:
   - indoor events get an outside shot of the building first, or a walk down the hall from the last room;
   - "crazy" seasons have one detour to a weird place mid-season (with a scene going in and one getting out);
   - road trips have a travel scene before every stop.
   index.html calls window.SETTINGS from a few one-line hooks; if this file is missing, seasons work as before.
   Save: SEA.setting (inside the saved season) and pop_settings {hist:[ids]} (which settings were used lately). */
(function(){
const G=()=>window.__game;
const rnd=a=>a[Math.floor(Math.random()*a.length)];

/* ev: event id -> 0 (outdoors) or the name of the building it is inside.
   out: the outside bg. hang: extra hangout bgs for between-episode scenes.
   cal: real-world season this setting is more likely in.
   crazy: detours {ev, go (what goes wrong, at home), there (arriving), out (escaping), back (home again)} */
const SET={
camp:{name:'Camp Kerfuffle',out:'camp_grounds',hang:['forest','beach','cafeteria'],cal:'summer',
 ev:{gone_fishing:0,log_roll:0,mud_dive:0,three_legged_race:0,egg_spoon:0,swingset_launch:0,hammer_fling:0,count_critters:0,leaf_pile_leap:0,egg_hunt:0,water_balloon_toss:0,team_tug:0,relay_race:0,snowball_quiz:'Quiz Hut',jump_rope:'Rec Hall'},
 arrive:[
  ['H: Welcome to Camp Kerfuffle! My cousin owns it, and she gave us a very good price.','A: Why is it so cheap?','H: No reason! Please ignore the sign that says "Closed for Bears."','B: I like camp. Do we get s\'mores?','H: The winners get s\'mores. The losers get bug spray. In the face.'],
  ['H: This season we are roughing it! Cabins, canoes, and one very old outhouse.','A: Is there Wi-Fi?','H: There is a tree. You can talk to the tree.','B: Hello, tree! I think we\'re going to be friends.']],
 crazy:[
  {ev:'drain_escape',go:['H: Today\'s event is cancelled, because somebody knocked over my shrink ray in the shower block.','A: It went off! Everybody\'s getting smaller!','B: Why does the camp even have a shrink ray?'],
   there:['H: We are now the size of jellybeans, and we are in the camp bathtub. And someone just turned on the water.','A: The drain! It\'s pulling us in!'],
   out:['H: We made it out of the drain and the shrink ray wore off. I am never showering again.','A: Please shower again.'],back:['H: Back to Camp Kerfuffle! Let\'s pretend that never happened.']},
  {ev:'whale_sneeze',go:['H: Canoe trip! Everybody in the canoes. This lake is very calm and very normal.','A: Why is the lake looking at us?','B: Lakes don\'t have eyes. That\'s a whale!'],
   there:['H: Good news, we found the whale. Bad news, we found it from the inside.','A: It smells like old fish in here!'],
   out:['H: The whale sneezed us out across the lake and right onto the beach. Gesundheit, whale!','A: I\'m covered in whale snot. This is the best day of my life.'],back:['H: Back to camp! We are not going near that lake again.']},
  {ev:'cloud_hopper',go:['H: For our camp-out, I rented a hot air balloon!','A: Who is steering?','H: Nobody! That\'s what makes it an adventure!','B: We are going up. We are going way up!'],
   there:['H: We floated all the way up to the Cloud Kingdom. Watch your step, the floor is fluffy and not very solid.'],
   out:['H: We let the air out of the balloon and floated gently back down. Mostly gently.','A: I landed in a tree.'],back:['H: Welcome back to Camp Kerfuffle! Somebody get them out of that tree.']}]},
lodge:{name:'Frostbite Lodge',out:'ski_lodge',hang:['lobby','cafeteria'],cal:'winter',
 ev:{sled_slalom:0,snow_fort:0,snowball_quiz:'Lodge',ice_sumo:0,boulder_bluff:0,slingshot_gorge:0,cart_chicken:0,musical_chairs:'Lodge',hot_potato:'Lodge'},
 arrive:[
  ['H: Welcome to Frostbite Lodge! The show won a free ski weekend!','A: Did we read the fine print?','H: It said "weekend" in very big letters and "you must compete in deadly snow events" in very small letters.','B: I don\'t have a coat!','H: Then run fast. Running is warm.'],
  ['H: Grab your mittens, contestants. This season is on a mountain!','A: Is there hot chocolate in the lodge?','H: There is hot chocolate for the winners.','B: And for the losers?','H: Cold chocolate.']],
 crazy:[
  {ev:'gravity_flip',go:['H: Next event is just past this big snowbank.','A: Whoa! The snow is falling in! We\'re falling!','B: Why are we falling up?'],
   there:['H: We fell through the snowbank and came out somewhere upside down. The sky is down there now. Don\'t fall into it.'],
   out:['H: We found the door back. It was on the ceiling. Which was the floor.','A: My brain hurts.'],back:['H: Back at Frostbite Lodge. Right way up. I checked twice.']},
  {ev:'cloud_hopper',go:['H: Everybody on the ski lift! It goes to the very top of the mountain.','A: It\'s not stopping at the top!','B: It\'s still going! Into the clouds!'],
   there:['H: The ski lift took us all the way up to a kingdom made of clouds. No skis needed. Clouds are slippery enough.'],
   out:['H: We rode the ski lift back down. Backwards. While screaming.'],back:['H: Back at the lodge! Nobody touch that ski lift again.']}]},
fair:{name:'The Carnival of Chaos',out:'fairground',hang:['field','beach'],cal:'summer',
 ev:{pie_gallery:0,human_cannonball:'Big Top',juggle_jamboree:'Big Top',shell_game:0,bomb_boxes:'Gift Shop',explosive_bowling:'Bowling Tent',hoop_toss:0,wobble_plank:0,color_dash:0,count_critters:0,dance_off:'Big Top',team_tug:0},
 arrive:[
  ['H: Welcome to the Carnival of Chaos! This season, we are the main attraction!','A: People are paying to watch us?','H: Five tickets each. Ten if somebody explodes.','B: I hope it\'s me! I mean, I hope it\'s not me.'],
  ['H: The carnival is in town, and they hired us as the show!','A: Do we get free cotton candy?','H: You get free cotton candy if you win. You get thrown into the dunk tank if you lose.','B: Both of those sound sticky.']],
 crazy:[
  {ev:'flipper_frenzy',go:['H: I lost my lucky coin in the arcade pinball machine. Everybody go in after it.','A: Go in? How do we go in?','H: Squeeze!'],
   there:['H: We are inside the pinball machine! Watch out for the flippers. They have no manners.'],
   out:['H: Somebody hit tilt and the machine spat us all out. I got my coin back, too.'],back:['H: Back to the carnival! The pinball machine is now out of order. Our fault.']},
  {ev:'virus_dodge',go:['H: Let\'s try the new virtual reality ride at the arcade!','A: The headset is sparkling. Is it supposed to sparkle?','B: We\'re getting pulled into the screen!'],
   there:['H: That ride did not just show us a computer. It put us inside the computer. And there are viruses.'],
   out:['H: We closed the game and the computer spat us out. Please rate your ride from one to five stars.','A: Zero.'],back:['H: Back at the carnival! No more virtual reality.']}]},
food:{name:'The Great Food Festival',out:'food_fest',hang:['cafeteria','field'],
 ev:{bake_the_cake:'Kitchen Stadium',cake_tower:0,cake_eating_contest:0,hot_potato:'Kitchen Stadium',taco_tummy:'Hot Sauce Diner',jawbreaker_jailbreak:'Candy Vault',crumble_floor:0,pie_gallery:0,egg_spoon:0},
 arrive:[
  ['H: Welcome to the Great Food Festival! I am a judge here this year.','A: Then why are we here?','H: I told them you were my helpers. So help me win the trophy. With your bodies.','B: Does that mean we get to eat?','H: It means you get to be eaten if you lose. Kidding! Mostly.'],
  ['H: This season is all about food! Tacos! Cakes! Pies! Hot sauce!','A: I love food!','B: I am food.','H: Then please stay away from the hungry contestants.']],
 crazy:[
  {ev:'tummy_rafts',go:['H: Our special guest judge today is a very, very hungry food critic.','A: Why is he looking at us like that?','B: He\'s opening his mouth! Run!'],
   there:['H: The food critic gave us one star and then swallowed us. Welcome to his tummy. It is bubbly in here.'],
   out:['H: He hiccuped and we all came flying out. He gave us five stars on the way out.','A: I need a bath.'],back:['H: Back to the festival! Food critics are now banned.']},
  {ev:'counter_crossing',go:['H: The festival\'s giant cake was ordered by a real giant. He wants it delivered. By us.','A: Where does he live?','B: At the top of that beanstalk.'],
   there:['H: We climbed the beanstalk with the cake and ended up on the giant\'s kitchen counter. Use your inside voices.'],
   out:['H: We slid down the beanstalk before the giant noticed. He kept the cake. That\'s fine.'],back:['H: Back at the Great Food Festival! That was the best delivery of my life.']}]},
manor:{name:'Spooky Manor',out:'manor_outside',hang:['lobby','forest'],cal:'fall',
 ev:{haunted_candy:'Manor',monster_chase:'Manor',door_dash:'Manor',musical_chairs:'Manor',staring_contest:'Manor',museum_heist:'Manor',crybaby_bucket:'Manor',slam_the_doors:0,leaf_pile_leap:0,dig_down:0},
 arrive:[
  ['H: Great news! A long-lost uncle left me a mansion! I never met him, and nobody knows what happened to him.','A: That\'s not great news. That\'s scary news.','H: It has forty rooms, a ballroom, and a basement nobody has ever come back from.','B: I call the bedroom far away from the basement!'],
  ['H: This season, we are filming in Spooky Manor! It is only a little bit haunted.','A: How much is a little bit?','H: The ghosts only come out at night. And in the day. And when you say "ghost."','B: You just said "ghost"!','H: Oops.']],
 crazy:[
  {ev:'gravity_flip',go:['H: I found a strange door in the attic. It has a sign that says "Do not open."','A: So we won\'t open it, right?','H: Of course we will open it! It\'s good television!','B: Why is everything flipping over?'],
   there:['H: The door led to a world where everything is upside down. Even me. Especially me.'],
   out:['H: We climbed back through the attic door and nailed it shut. Twice.'],back:['H: Back in Spooky Manor! Which now feels very normal.']},
  {ev:'dino_dash',go:['H: Look what I found in the basement! A dusty old time machine!','A: Don\'t press anything!','H: I already pressed everything.','B: Everything is spinning!'],
   there:['H: The time machine took us sixty-five million years ago. Say hello to the dinosaurs. Do not let them say hello to you.'],
   out:['H: We jumped back into the time machine just in time. Get it? Time?','A: Please never say that again.'],back:['H: Home sweet haunted home!']}]},
city:{name:'Studio City',out:'city_street',hang:['lobby','cafeteria'],
 ev:{microgame_gauntlet:'TV Studio',parkour_run:0,hoop_toss:0,dance_off:'Disco Garage',sculpture_showdown:'Art Gallery',splat_portrait:'Paint Studio',color_dash:'Paint Factory',heavy_weather:0,cart_chicken:0,slam_the_doors:0,museum_heist:'Museum of Shiny Things',crybaby_bucket:'TV Studio'},
 arrive:[
  ['H: We made it to the big city! The show finally got a real TV studio!','A: Is it a big studio?','H: It used to be a broom closet. Now it\'s a big broom closet.','B: I\'m going to be famous!','H: You\'re going to be on TV. That\'s almost the same.'],
  ['H: Welcome to Studio City! Buildings! Taxis! Pigeons!','A: Why are we in the city?','H: Our ratings went up, so the network moved us downtown.','B: Our ratings went up? Wow!','H: Mostly because of all the explosions.']],
 crazy:[
  {ev:'virus_dodge',go:['H: Someone clicked the wrong button on the studio computer.','A: It was me. I wanted to see what the big red button did.','B: We\'re being downloaded!'],
   there:['H: We have been downloaded into the computer. Please wait while we load. And dodge the viruses.'],
   out:['H: Tech support pulled us out with a very long cable. Please don\'t click that button again.'],back:['H: Back in Studio City! Somebody unplug that computer.']},
  {ev:'flipper_frenzy',go:['H: We\'re filming in the arcade downstairs today. Do not touch the pinball machine.','A: Too late, I touched it!','B: It\'s pulling us in!'],
   there:['H: We are inside the pinball machine. Try not to land in the hole at the bottom.'],
   out:['H: Game over! The machine spat us out with a high score.'],back:['H: Back in Studio City. The arcade has asked us to leave.']}]},
boot:{name:'Boot Camp Badlands',out:'boot_camp',hang:['field'],
 ev:{host_says:0,jump_rope:'Gym of Grudges',dodgeball:'Dent Dome',tower_knockdown:0,coin_blocks:'Gym of Grudges',pit_of_pointy_things:0,lava_leap:0,dig_down:0,slingshot_gorge:0,boulder_bluff:0,wobble_plank:0,mud_dive:0,team_tug:0,relay_race:0},
 arrive:[
  ['H: Attention, contestants! You have all gone soft. Welcome to Boot Camp Badlands!','A: What do we do at boot camp?','H: You run. You jump. You don\'t complain.','B: I\'m already complaining.','H: Twenty push-ups!'],
  ['H: This season you train with me, in the Badlands. Nothing out here but rocks and danger.','A: And snacks?','H: Rocks, danger, and no snacks.','B: This is the worst season ever.']],
 crazy:[
  {ev:'moon_hop',go:['H: Today is astronaut training! Everybody sit in the rocket. It\'s only a pretend rocket.','A: Then why is it counting down?','B: Three, two, one... we\'re going up!'],
   there:['H: Turns out it was a real rocket. We are on the Moon. Bounce gently.'],
   out:['H: We found enough fuel to fly home. And it only cost all of next season\'s budget.'],back:['H: Back at boot camp! That was the best training ever.']},
  {ev:'dino_dash',go:['H: Today\'s lesson: survival in the wild. Very, very wild.','A: Why is the camp clock spinning backwards?','B: Why is everything going swirly?'],
   there:['H: The camp clock was a time machine. We are in dinosaur times. Run!'],
   out:['H: We fixed the clock and came back to the present. Mostly the present.'],back:['H: Back at Boot Camp Badlands! Drop and give me twenty dinosaur stomps.']}]},
road:{name:'The Big Road Trip',out:'show_bus',hang:['show_bus'],road:true,
 ev:{go_kart_grand_prix:0},
 arrive:[
  ['H: This season, we are going on a road trip! A new place every episode!','A: Where are we going?','H: Everywhere! Our tour bus has a full tank and a very confused driver.','B: Shotgun! I call the window seat!'],
  ['H: Pack your bags, contestants! This is the Big Road Trip season!','A: Who\'s driving the bus?','H: The bus is driving itself. I don\'t know how to stop it.','B: So we\'re just... going?','H: We are just going!']],
 first:['H: First leg of the trip: a go-kart race down Wiggly Mountain Road! The bus will meet us at the bottom.'],
 stops:[
  {ev:'runaway_train',bg:'wild_west',go:'Our bus took a wrong turn at a cactus. Next stop, the Wild West!',there:'A train is coming into town, and nobody is driving it!'},
  {ev:'quick_draw',bg:'wild_west',go:'Our bus ran out of gas next to a dusty old cowboy town. Yeehaw, I guess.',there:'The townsfolk challenged us to a showdown at high noon. With snacks.'},
  {ev:'dino_dash',bg:'dino_valley',go:'The bus driver pressed a button marked "Shortcut". It was a time machine.',there:'Welcome to dinosaur times! Do not pet anything.'},
  {ev:'moon_hop',bg:'the_moon',go:'We took a wrong turn at the rocket base and our bus went up. Way up.',there:'We parked the bus on the Moon. There is no gas station here.'},
  {ev:'treasure_dive',bg:'sunken_ship',go:'The bus drove off the end of the pier. Luckily it\'s also a submarine now.',there:'We sank right next to an old pirate ship. There might be treasure!'},
  {ev:'cloud_hopper',bg:'cloud_kingdom',go:'Our bus went over a very big bump and bounced into the sky.',there:'We landed in the Cloud Kingdom. Please do not jump off the edge.'},
  {ev:'dig_down',bg:'pyramids',go:'We followed a sign that said "Ancient Treasure, This Way". It was a long way.',there:'Here we are at the pyramids! There\'s gold underneath, if you dig.'},
  {ev:'hammer_fling',bg:'castle_court',go:'The bus went through a tunnel marked "The Middle Ages". We should have read that before.',there:'The king of this castle says we must compete in the royal games. Or else.'},
  {ev:'human_cannonball',bg:'big_top',go:'We parked next to a circus tent, and the ringmaster thought we were the new act.',there:'The crowd is waiting. Somebody get in the cannon.'},
  {ev:'water_balloon_toss',bg:'beach',go:'Beach day! The bus parked right on the sand.',there:'Last one to the water is a soggy sandwich!'},
  {ev:'gone_fishing',bg:'forest',go:'We stopped for a picnic next to a pond. A very murky pond.',there:'There are fish in there. Probably.'},
  {ev:'drain_escape',bg:'bathtub_sea',go:'We stopped at a motel. Somebody brought a shrink ray into the bathroom.',there:'We are the size of jellybeans, sailing in the motel bathtub. And the drain is open!'},
  {ev:'whale_sneeze',bg:'inside_whale',go:'We stopped for a boat tour. The boat got swallowed by a whale.',there:'We are inside the whale. It has a tickle in its nose.'}]}
};
const ORDER=Object.keys(SET);

/* the cast for a scene: two talking contestants who are still alive */
function talkers(){const g=G();let a=[];try{a=g.active().filter(c=>c&&!c.dead&&!g.VOICE[c.n]&&g.RULES[c.n]!=='emoji')}catch(e){}
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function mk(id,bg,raw,trip){const g=G(),t=talkers().filter(c=>!/^(hype|afterrez)$/.test(id)||!window.FIRSTS||!FIRSTS.green(c)),cs={};const L=[];/* newcomers wait until they are introduced */
  for(const r of raw){const w=r[0];let s=r.slice(3);const who=w==='H'?'host':w;
    if(who!=='host'){if(!cs[who]){const prev=Object.values(cs);let i=window.CAST?t.findIndex(c=>prev.every(p=>CAST.met(p,c))):0;if(i<0)i=0;const c=t.splice(i,1)[0];if(!c)continue;cs[who]=c}}/* prefer contestants who have met (cast.js) */
    s=s.replace(/\{([AB])\}/g,(m,k)=>cs[k]?cs[k].name:'everybody');
    L.push({who,say:who==='host'?(g.hostTx?g.hostTx(s):s):(g.stut?g.stut(s,cs[who]):s)})}
  if(!L.length)return null;return{id:'set:'+id,bg:g.BGS[bg]?bg:'stage',trip:!!trip,cs,lines:L}}

/* ---------- picking a setting for a new season ---------- */
function hist(){try{const h=JSON.parse(localStorage.getItem('pop_settings')||'{}')||{};h.hist=Array.isArray(h.hist)?h.hist:[];return h}catch(e){return{hist:[]}}}
function choose(S){const h=hist(),now=window.SEASONS&&SEASONS.now?SEASONS.now():null;
  const w=ORDER.map(id=>{const d=SET[id];let x=1;const i=h.hist.lastIndexOf(id);if(i>=0)x*=Math.min(1,(h.hist.length-i)/(ORDER.length-1))*.9+.02;
    if(now&&d.cal)x*=d.cal===now?3:(d.cal==='winter'||now==='winter')?.25:1;if(id==='road')x*=.9;return x});
  let r=Math.random()*w.reduce((a,b)=>a+b,0),id=ORDER[0];for(let i=0;i<ORDER.length;i++){r-=w[i];if(r<=0){id=ORDER[i];break}}
  const d=SET[id],st={id,v:1};
  if(d.road){st.shape='road';const pool=d.stops.slice().sort(()=>Math.random()-.5),used=new Set();st.stops=[];
    for(let ep=2;ep<S.eps;ep++){const s=pool.find(s=>!used.has(s.ev)&&!(SEAONLY[s.ev]&&SEAONLY[s.ev]!==now));if(!s)break;used.add(s.ev);st.stops.push({ep,ev:s.ev,bg:s.bg})}}
  else if(d.crazy&&Math.random()<.55){st.shape='crazy';const c=rnd(d.crazy);st.det={ep:Math.random()<.5?3:4,ev:c.ev}}
  else st.shape='home';
  h.hist.push(id);h.hist=h.hist.slice(-12);try{localStorage.setItem('pop_settings',JSON.stringify(h))}catch(e){}
  S.setting=st;return st}
const SEAONLY={sled_slalom:'winter',egg_hunt:'spring',water_balloon_toss:'summer',leaf_pile_leap:'fall'};

const on=S=>!!(S&&S.setting&&SET[S.setting.id]&&!S.done);
const D=S=>SET[S.setting.id];
const LE=()=>(window.POP&&POP.LOC_EVENTS)||{};
const evName=id=>{const f=G().EVENTS.find(f=>f().id===id);return f?f():{name:id.replace(/_/g,' '),where:''}};
const stopOf=(S,ep)=>(S.setting.stops||[]).find(s=>s.ep===ep);
const stopDef=ev=>SET.road.stops.find(s=>s.ev===ev);
const crazyDef=S=>S.setting.det&&(D(S).crazy||[]).find(c=>c.ev===S.setting.det.ev);
const destBg=ev=>LE()[ev]||(stopDef(ev)||{}).bg||null;

/* ---------- which event this episode plays ----------
   X: {ok(id) (in the game, not broken, not used this season, allowed today), least(ids), bday} */
function pick(S,X){if(!on(S))return null;const st=S.setting,d=D(S),ep=S.ep,fin=ep===S.eps;
  if(fin&&X.ok('glide_to_puddle_island'))return'glide_to_puddle_island';
  if(!fin&&X.bday&&S.cake!==X.bday.y&&X.ok('cake_eating_contest'))return'cake_eating_contest';
  /* holiday weeks (holidays.js) lean to themed events: told as a field trip when they're not in this setting */
  if(!fin){const hp=window.HOLIDAYS&&HOLIDAYS.favour&&HOLIDAYS.favour(id=>X.ok(id));if(hp)return hp}
  /* a guest judge's episode: the judge picks a judged event (told as a field trip if it isn't in this setting) */
  if(!fin&&X.judge){const j=X.judge();if(j&&X.ok(j))return j}
  if(st.shape==='road'){if(ep===1&&X.ok('go_kart_grand_prix'))return'go_kart_grand_prix';const s=stopOf(S,ep);if(s&&X.ok(s.ev))return s.ev;
    const L=d.stops.filter(s=>X.ok(s.ev)).map(s=>s.ev);if(L.length){const id=X.least(L);st.stops=(st.stops||[]).filter(s=>s.ep!==ep);st.stops.push({ep,ev:id,bg:stopDef(id).bg});return id}}
  /* the detour happens on its planned episode, or the next one if a judge took that one (never in the finale) */
  if(st.det&&(st.det.at===ep||(!st.det.done&&ep>=st.det.ep&&!fin))&&X.ok(st.det.ev)){st.det.done=true;st.det.at=ep;return st.det.ev}
  const pool=Object.keys(d.ev).filter(X.ok);if(pool.length)return X.least(pool);
  return null}

/* ---------- scenes ---------- */
function arrive(S){if(!S)return[];if(!S.setting)choose(S);const d=D(S);const out=[mk('arrive_'+S.setting.id,d.out,[rnd(['H: Okay, everybody on the bus! This season we\'re off to '+d.name+'.','H: Grab your bags, everyone. Next stop: '+d.name+'!']),...rnd(d.arrive)],true)];
  if(S.setting.shape==='road'&&d.first)out.push(mk('road_first','go_kart_grand_prix',d.first));return out.filter(Boolean)}
/* at the start of an episode (before team picks): coming back from a crazy detour */
function epOpen(S){if(!on(S))return[];const st=S.setting,c=crazyDef(S);
  if(c&&st.det.done&&st.det.at===S.ep-1){const bg=destBg(c.ev);return[mk('out_'+c.ev,bg,c.out),mk('back_'+st.id,D(S).out,c.back,true)].filter(Boolean)}
  if(S.ep>2&&(S.elim||[]).length>=2&&Math.random()<.3){const b=boxChat(S);if(b)return[b]}
  return[]}
/* recap.js retells a detour that went wrong */
const LOST={drain_escape:'The cast shrank and sailed a bathtub.',whale_sneeze:'A whale swallowed the whole cast.',cloud_hopper:'The cast got stuck in the clouds.',gravity_flip:'The whole world turned upside down.',flipper_frenzy:'The cast got trapped inside a pinball machine.',virus_dodge:'The cast got stuck inside a computer.',tummy_rafts:'The whole cast got eaten.',counter_crossing:'The cast climbed into a giant\'s kitchen.',dino_dash:'The cast traveled back to the dinosaurs.',moon_hop:'The cast got lost on the Moon.'};
function found(sc,ev){if(sc&&LOST[ev]){sc.recap=LOST[ev];sc.recapW=4}return sc}

/* right before the event: how we got here */
function before(S){if(!on(S))return[];S.setting.bf=S.ep;const st=S.setting,d=D(S),ep=S.ep,cur=S.used[S.used.length-1],prev=ep>1?S.used[S.used.length-2]:null;
  if(!cur)return[];const E=evName(cur),out=[];
  if(cur==='glide_to_puddle_island')return[mk('finale',d.out,['H: It\'s the finale! The winning team gets Puddle Island, so we\'re all flying there right now.','A: Flying? On what?','H: Gliders! Hold on tight and don\'t look down.'])].filter(Boolean);
  if(cur==='cake_eating_contest'&&st.id!=='food'){return[mk('party',d.out,['H: Quick change of plans! It\'s Soph\'s birthday, and we are all invited to the party.','A: Is there cake?','H: There is so much cake. That\'s the event.']),mk('party_there',G().BGS[cur]?cur:d.out,['H: Welcome to the party! Happy birthday, Soph!'],true)].filter(Boolean)}
  if(st.shape==='road'){if(ep===1)return[];const s=stopDef(cur);if(!s)return[mk('drive_'+cur,'show_bus',['H: Everybody back on the bus! Next stop: '+(E.where||'somewhere new')+'. Today\'s event is '+E.name+'.',...bus(0)])].filter(Boolean);
    return[mk('drive_'+cur,'show_bus',['H: Everybody back on the bus! '+s.go,...bus(1)]),mk('stop_'+cur,s.bg,['H: '+s.there],true)].filter(Boolean)}
  const c=crazyDef(S);if(c&&st.det.at===ep&&cur===c.ev){const bg=destBg(cur);
    return[mk('go_'+cur,d.out,c.go),found(mk('there_'+cur,bg,c.there,true),cur)].filter(Boolean)}
  /* an event from somewhere else (a guest judge's pick, for example): a field trip */
  if(!(cur in d.ev))return[mk('trip_'+cur,'show_bus',[rnd(['H: Field trip! Everybody on the bus. Today\'s event is '+E.name+', over at '+E.where+'.','H: Our guest judge picked today\'s event, so we\'re taking the bus to '+E.where+'.']),rnd(['A: Do we need a permission slip?','A: I get the window seat!','A: Are we there yet?'])])].filter(Boolean);
  /* inside or outside? establishing shots */
  const bld=d.ev[cur],pb=prev!=null&&prev in d.ev?d.ev[prev]:null,came=prev&&!(prev in d.ev);
  const nm=E.name,wh=(E.where||'').replace(/^The /,'the ');
  if(bld){if(pb&&pb===bld&&!came)out.push(mk('hall_'+cur,'hallway',[rnd(['H: Everybody follow me down the hall. Next room: '+wh+'!','H: This way, everybody. Down the hall to '+wh+'. No running! Okay, a little running.','H: Next door down, '+wh+'. Wipe your feet.']),rnd(['A: How many rooms does this place have?','A: I think I saw something move in that painting.','A: Are we lost?','A: I\'m counting the doors. I lost count.'])]));
    else out.push(mk('in_'+cur,d.out,[rnd(['H: Next up: '+nm+'! It\'s inside the '+bld+', so everybody in!','H: Everybody into the '+bld+'! Today\'s event is '+nm+'.','H: Follow me inside the '+bld+'. '+nm+' starts in five minutes!']),rnd(['A: Finally, somewhere with a roof.','A: I hope it\'s warm in there.','A: What\'s inside?','B: I\'ll hold the door!'])]))}
  else if(came&&!(st.det&&prev===st.det.ev))out.push(mk('return_'+cur,d.out,['H: Back at '+d.name+'! Next up: '+nm+', out at '+wh+'.']));
  else if(pb){out.push(mk('outside_'+cur,d.out,[rnd(['H: Everybody back outside! '+nm+' is out at '+wh+'.','H: Fresh air time! Next event is '+nm+', out at '+wh+'.']),rnd(['A: The sun! My eyes!','A: Fresh air! I missed you!'])]))}
  return out.filter(Boolean)}
/* where the group is right now (Dave): at the start of an episode, where the last event happened
   (or outside the setting); once they head off to the next event, at that event's place.
   Between-episode chats, team picks and hangouts are staged there. Stays the same for the whole stretch. */
function arena(S,id){const d=D(S);if(!id)return d.out;const L=LE();if(L[id])return L[id];const s=stopDef(id);if(S.setting.shape==='road'&&s)return s.bg;return G().BGS[id]?id:d.out}
function here(S){if(!on(S))return null;const st=S.setting,d=D(S),u=S.used||[],ep=S.ep;const k=ep+(st.bf===ep?'b':'a');
  if(st.hp&&st.hp.k===k&&G().BGS[st.hp.bg])return st.hp.bg;let bg;
  if(ep<1)bg=d.out;else if(st.bf===ep)bg=arena(S,u[u.length-1]);else{const prev=ep>1?u[u.length-2]:null;
    if(!prev||(st.det&&st.det.done&&st.det.at===ep-1))bg=d.out;
    else if(st.shape==='road')bg=Math.random()<.5?'show_bus':arena(S,prev);
    else bg=Math.random()<.7?arena(S,prev):d.out}
  if(!G().BGS[bg])bg=d.out;st.hp={k,bg};return bg}
function hang(S){return here(S)}
/* now and then the contestants in the Loser Box chat with each other (only the box is shown) */
const BOXCHAT=[
 ['A: Is anybody else in here?','B: It\'s me, {B}. Stop stepping on my face.','A: Sorry! It\'s very dark.','B: It\'s a box. Boxes are dark.'],
 ['A: {B}, I think the box is getting smaller.','B: Or we\'re getting bigger.','A: I had a big lunch.','B: I knew it.'],
 ['A: Knock knock.','B: Who\'s there?','A: Nobody. We\'re all in the Loser Box.','B: That\'s not a joke, that\'s just sad.'],
 ['A: Do you think they miss us out there?','B: I can hear them having fun. Without us.','A: Let\'s have our own fun. In here.','B: Doing what?','A: ...Sitting?'],
 ['A: I made a little window in the box with my elbow.','B: Can you see the show?','A: I can see a shoe.','B: Whose shoe?','A: I don\'t know. It\'s a nice shoe, though.'],
 ['A: When I get out of here, I\'m going to win everything.','B: You said that before they put you in here.','A: And I meant it both times!'],
 ['A: {B}, can you stop humming?','B: I\'m not humming. That\'s the box.','A: Boxes don\'t hum!','B: This one does. I\'ve been in here longer than you.']];
/* two contestants who haven't met yet, stuck in the box together */
const BOXNEW=[
 ['A: Hello? Is somebody else in here?','B: Yes. I\'m {B}. I don\'t think we\'ve met.','A: I\'m {A}. Nice to meet you. In the dark.','B: At least we have each other. And this smell.'],
 ['A: Ow! Was that your elbow?','B: Sorry! I\'m {B}. Who are you?','A: {A}. I\'m new to the box.','B: Welcome to the box. It\'s not great.'],
 ['B: Hi. I\'m {B}. What did you get voted out for?','A: I\'m {A}. I think I talked too much.','B: Well, you can talk to me. I\'ve got nowhere to be.']];
/* a living contestant sharing the box with a dead one (dead contestants who were voted out wait in the box for the Big Opening) */
const BOXDEAD=[['A: Hey, {B}? Can you scoot over? ...{B}? Oh. {B} is dead. Great. I\'m sharing a box with a dead {B}.'],
 ['A: {B}, are you awake? ...Right. Not awake. Very, very not awake.','A: The Resurrection Machine better work next season. You\'re a terrible roommate.'],
 ['A: Knock knock, {B}.','A: ...','A: Nobody ever answers in here.']];
function boxChat(S){const g=G();const dead=new Set(S.dead||[]);const all=(S.elim||[]).map(g.byName).filter(Boolean);
  const L=all.filter(c=>!dead.has(c.n)&&!g.VOICE[c.n]&&g.RULES[c.n]!=='emoji'),D=window.FIRSTS&&FIRSTS.tone()<2?[]:all.filter(c=>dead.has(c.n));
  if(L.length&&D.length&&(L.length<2||Math.random()<.3)){const cs={A:rnd(L),B:rnd(D)};
    return{id:'set:boxdead',bg:'elim',trip:true,box:true,cs,lines:rnd(BOXDEAD).map(r=>{const t=r.slice(3).replace(/\{B\}/g,cs.B.name);return{who:'A',say:g.stut?g.stut(t,cs.A):t}})}}
  if(L.length<2)return null;
  for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
  const M=(a,b)=>!window.CAST||CAST.met(a,b);let pr=null;for(const a of L){const b=L.find(b=>b!==a&&M(a,b));if(b){pr=[a,b];break}}const fam=!!pr;if(!pr)pr=[L[0],L[1]];const cs={A:pr[0],B:pr[1]};
  if(!fam&&window.MEET&&MEET.markMet)MEET.markMet(pr);
  const lines=rnd(fam?BOXCHAT:BOXNEW).map(r=>{const who=r[0];const t=r.slice(3).replace(/\{([AB])\}/g,(m,k)=>cs[k].name);return{who,say:g.stut?g.stut(t,cs[who]):t}});
  return{id:'set:boxchat',bg:'elim',trip:true,box:true,cs,lines}}
/* label on the event card: "The Glare Room, Spooky Manor" */
function where(S,ev){if(!on(S)||!ev)return ev&&ev.where;const st=S.setting,d=D(S);
  if(ev.id in d.ev&&!d.road)return ev.where+', '+d.name;return ev.where}
function name(S){return on(S)||(S&&S.setting&&SET[S.setting.id])?SET[S.setting.id].name:''}

/* ---------- the Big Opening (Dave): resurrections only happen at the start of a season ----------
   The Loser Box opens and last season's losers come out, then the Resurrection Machine gets one try at
   everyone who died last season (50% back, 15% glitched, 35% stays dead and sits out this season).
   The cast talks about it before and reacts after. */
const nm=c=>c.name;
function listOf(a){a=a.map(nm);return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]}
function hype(dead,losers){const g=G();if(!dead.length&&!losers.length)return[];
  const d=dead.length?rnd(dead):null,raw=[rnd(['H: Welcome to the big opening! The most exciting night of the year!','H: Before the new season starts, it\'s time for the Big Opening!','H: Lights! Cameras! It\'s the Big Opening!'])];
  if(losers.length)raw.push('H: First, we open the Loser Box and let out everybody who got voted off last season.');
  if(dead.length)raw.push('H: Then the Resurrection Machine gets one try at everyone who died last season. '+(dead.length===1?'That\'s '+nm(dead[0])+'.':'That\'s '+dead.length+' of them.'));
  /* no jokes about the machine while the cast is still shaken by the first deaths (firsts.js) */
  const FX=window.FIRSTS,calm=!FX||FX.tone()===2;if(dead.length)raw.push(rnd(calm?['A: I heard the machine only works half the time.','A: Is the machine plugged in this year?','A: I can\'t watch. Tell me when it\'s over.']:['A: I can\'t watch. Tell me when it\'s over.',...(FX&&!FX.S.rez?[]:['A: It worked before. It can work again.'])]));
  raw.push(d?rnd(['B: Come on, machine. Bring back '+nm(d)+'!','B: I miss '+nm(d)+'. Please work, please work.',calm?'B: If '+nm(d)+' comes back glitchy, I\'m not sitting next to them.':'B: I saved '+nm(d)+' a seat. Just in case.']):rnd(['B: I hope the Loser Box doesn\'t smell too bad.','B: Open it slowly. Their eyes need to get used to the light.']));
  if(dead.length)raw.push('H: And remember: if the machine doesn\'t work, you sit out the whole season. No pressure, machine.');
  return[mk('hype','stage',raw)].filter(Boolean)}
function boxOpen(losers){const g=G();if(!losers.length)return[];const t=losers.filter(c=>!g.VOICE[c.n]&&g.RULES[c.n]!=='emoji').sort(()=>Math.random()-.5),cs={},L=[];
  L.push({who:'host',say:g.hostTx?g.hostTx('Open the Loser Box! Everybody out!'):'Open the Loser Box! Everybody out!'});
  const say=['I\'m free! I can see the sky!','It smelled like old socks in there.','I made a friend in there. It was a spider.','Never again. Never again.','Did I miss anything? I missed everything.','I\'m back, and I\'m better than ever. Mostly the same, actually.'];
  const r0=Math.floor(Math.random()*6);['A','B','C'].forEach((k,i)=>{const c=t[i];if(!c)return;cs[k]=c;L.push({who:k,say:g.stut?g.stut(say[(i+r0)%6],c):say[i]})});
  /* the losers are still in the box (SEA.elim) until the lid opens on the first line after the host's */
  if(L[1])L[1].on=()=>{const S=g.SEA;if(S)S.elim=[]};
  L.push({who:'host',say:g.hostTx?g.hostTx(losers.length>3?'That\'s '+losers.length+' losers, out and free. Welcome back, everybody!':'Welcome back, '+listOf(losers)+'!'):'Welcome back!'});
  return[{id:'set:boxopen',bg:'elim',cs,lines:L}]}
function afterRez(z){const g=G(),by=g.byName;const gold=(z.gold||[]).filter(q=>by(q.n)),ok=(z.revived||[]).filter(n=>!gold.some(q=>q.n===n)).map(by).filter(Boolean),no=(z.failed||[]).map(by).filter(Boolean),gl=(z.glitched||[]).map(q=>by(q.n)).filter(Boolean);
  /* the very first time, firsts.js has its own scene; only the news about the Golden Buttons is left to tell */
  if(z.first)return z.tell?[mk('afterrez','recovery',['H: One more thing, about Golden Buttons. '+z.tell])].filter(Boolean):[];
  const raw=[];if(ok.length)raw.push('H: The machine worked for '+listOf(ok)+'! Welcome back to the land of the living!');
  if(gl.length)raw.push('H: '+listOf(gl)+(gl.length>1?' came back... a little glitchy. They\'ll be fine. Probably.':' came back... a little glitchy. It\'ll wear off. Probably.'));
  gold.forEach(q=>raw.push('H: '+nm(by(q.n))+(q.h===q.n?' is back thanks to their very own Golden Button!':q.h&&by(q.h)?' is back thanks to '+nm(by(q.h))+' and a Golden Button!':' is back thanks to your Golden Button!')));
  if(no.length)raw.push('H: Sorry, '+listOf(no)+'. The machine said no. You sit out this whole season and try again next time.');
  if(!raw.length)return[];if(z.tell)raw.push('H: One more thing, about Golden Buttons. '+z.tell);const sad=no.length&&(window.FIRSTS&&FIRSTS.tone()<2||window.BONDS&&no.some(c=>BONDS.closest(c.n)));/* somebody is waiting for them: BONDS.failed has said it, so no jokes here */
  if(sad)return[mk('afterrez','recovery',raw)].filter(Boolean);raw.push(no.length?rnd(['A: That\'s so sad. I\'ll wave at them from over here.','A: Poor '+nm(no[0])+'. See you next season!']):rnd(['A: Everybody made it! Group hug!','A: That machine is getting better!']));
  raw.push(rnd(['B: Okay. I\'m definitely not dying this season.','B: Can we start the season now? I\'m all excited.','B: Same time next year, machine.']));
  return[mk('afterrez','recovery',raw)].filter(Boolean)}
/* on the bus: a running joke for the first two trips of a season, and then something else. Quiet after one of the first deaths. */
function bus(there){const S=G().SEA;if(window.FIRSTS&&FIRSTS.sober())return[rnd(['A: Nobody is singing today.','A: There is an empty seat. Nobody is looking at it.','A: Can we drive slowly today?']),'H: '+rnd(['No. Not today.','We will take our time.'])];const n=S.busN=(S.busN||0)+1;
  if(n<3)return['A: Are we there yet?','H: '+(there?'We are there now.':'Yes. Get out.')];return BUS[(S.num+n)%BUS.length]}
const BUS=[['A: I am not going to ask.','H: Thank you.','A: ... But are we?'],['A: Who put a sandwich in the glove box?','H: That is my filing system.'],['A: I counted eleven trees.','H: There were twelve.'],['A: Can we stop? I need to stretch.','H: We have stopped. This is the stop.'],['H: You did not ask.','A: Ask what?','H: Never mind. I miss it when you ask.'],['A: The bus is making a new noise.','H: That is the radio.'],['A: Can I press the button?','H: That button opens the door.','A: Can I press it when we stop?','H: That is exactly when you can press it.']];
window.SETTINGS={SET,choose,pick,arrive,epOpen,before,hang,here,where,name,on,boxChat,hype,boxOpen,afterRez};
})();
