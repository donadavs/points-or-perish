/* Points or Perish: "Getting to know each other" (meet.js, v1.24)
 *
 * In a player's first few plays the cast is still meeting. The first season that starts
 * after this file arrives opens with a Meet & Greet mixer in the Hotel Lobby (before teams are
 * picked): the host tells everyone to mingle, a round of introductions, then two pairs say hello.
 * After that, each episode opens with one more getting-to-know-you scene (sometimes two),
 * until MEET.EPS episodes have had one. Then the phase is over for good.
 * Players who already played before this update get the phase on their next plays too.
 *
 * Scenes are ordinary story scenes (playStory), so they are voiced, tap to continue, and Skip
 * works. A crowd of the rest of the cast mingles in the background (hook `sc.bk` in the story
 * renderer) and a "Meet & Greet" banner hangs at the top.
 *
 * Content: INTRO (every contestant introduces themselves in character), PAIRS (hand-written
 * first meetings built on clashing personalities), TPL (tag-based meetings for any two
 * contestants who haven't met), CIRCLE (round of introductions). Pairs who have met are
 * remembered, so nobody "meets" twice and the least-introduced contestants come first.
 *
 * Save: localStorage `pop_meet` = {v, n (episodes with a meet), mix (mixers shown), met{"A|B":1},
 * cnt{name:times}, seen{sceneId:1}}. Read with defaults; never cleared.
 * Hooks in index.html: newSeason (MEET.open), startEpisode2 (MEET.step), story renderer (sc.bk).
 */
(function(){
/* the game's code lives in a block, so reach it through window.__game */
const G=()=>window.__game,W=960,FONT='"Patrick Hand","Comic Sans MS",cursive',now=()=>performance.now()/1000;
const HANGS=['field','beach','forest','cafeteria','lobby'];
const EPS=10; // episodes that get a meet scene after the opening mixer

/* ---------- every contestant's own introduction ---------- */
const INTRO={
 "Sock":["Hi. I'm Sock. I lost my other half in the dryer. Still looking.","I'm Sock. I'm soft, I'm warm, and I'm very, very lonely."],
 "Mug":["I'm Mug! I've had four coffees! Is that a lot? It feels like a lot!","Mug here! I hold hot drinks and I hold grudges against decaf!"],
 "Toaster":["I'm Toaster. I make toast and I make trouble.","Name's Toaster. If anything catches fire today, it wasn't me. Probably."],
 "TV Remote":["Hi, I'm TV Remote! Or should I say... no, that's right. TV Remote.","I'm TV Remote. Some of my buttons don't do anything. Don't press them."],
 "Computer Monitor":["Computer Monitor. I was mid-update when they brought me here. Forty percent.","I'm Computer Monitor. I'd like to be switched off, if that's an option."],
 "TV":["And here, in the wild, we find TV. That's me. I narrate things.","Good evening. I am TV. Tonight's programme: all of you."],
 "Battery":["I'm Battery and I am fully charged, baby!","Battery! That's me! I never run out! Well, I sometimes run out!"],
 "Cheese":["I'm Cheese! I'm a little cheesy, but you'll grate to know me!","Cheese here! Don't be blue, I'm a real Gouda friend!"],
 "Teapot":["Good afternoon. I'm Teapot. Biscuit, anyone?","Teapot, delighted. I believe every problem can be solved with a nice cup of tea."],
 "Domino":["Domino. I like plans. Long plans. With lots of steps.","I'm Domino. Push me and everyone else falls over. Remember that."],
 "Kite":["Hey, I'm Kite! I go wherever the wind goes, man.","Kite! No strings attached. Well, one string. Don't hold it."],
 "Thimble":["Hi, I'm Thimble. Have you all done a safety check? I brought a checklist.","I'm Thimble. I protect fingers. I'd protect all of you if you let me."],
 "Stamp":["Stamp. Official business only. Please form an orderly line.","I am Stamp. I have approved my own introduction. Welcome."],
 "Banana":["I'm Banana! Careful, I'm a little slippery! Ha!","Banana here! Want to hear a joke? Too late, I'm already peeling!"],
 "Spoon":["Hiii, I'm Spoon! I know everything about everyone. Ask me anything!","I'm Spoon. I stir the soup, and I stir the drama."],
 "Toothbrush":["Hello, I'm Toothbrush. Have you all brushed today? Twice?","I'm Toothbrush. Please don't touch me unless you're a tooth."],
 "Umbrella":["Hi. I'm Umbrella. I'm here in case things go badly. They usually do.","Umbrella. I keep you dry. Nobody ever thanks me."],
 "Plunger":["Hi! I'm Plunger! If anything gets stuck, I'm your guy!","Plunger here! I like helping. And unblocking. Mostly helping!"],
 "Rubber Duck":["Quack! *squeaks happily and waves a wing*","Quack quack! *does a little bath-time spin*"],
 "Traffic Cone":["Hey. Traffic Cone. I mostly stand still. I'm good at it.","I'm Traffic Cone. My job is telling people to go around. Go around me."],
 "Paperclip":["Hi, I'm Paperclip? I hold things together? Mostly myself?","I'm Paperclip? Sorry, is this where the contestants go?"],
 "Cactus":["Cactus. Don't hug me. I'm serious.","I'm Cactus. I like dry weather and being left alone."],
 "Lamp":["I'm Lamp. I'm the brightest one here. That's not bragging, it's wattage.","Lamp. I also speak fluent emoji, sticker and beep. You're welcome."],
 "Sandwich":["I'm Sandwich. Chill guy. Please stop looking at me like that.","Sandwich here. I'm not lunch. I'm a contestant. There's a difference."],
 "Hourglass":["Hourglass. Talk faster. I'm running out of sand.","I'm Hourglass, and you've just wasted three seconds of my life."],
 "Tape Measure":["Tape Measure. I measure everything. Including how much better I am.","I'm Tape Measure. You're about fifty-two centimetres tall. I checked."],
 "Scissors":["Scissors. I tell the truth. Sometimes it cuts.","I'm Scissors. I don't do small talk. I cut it short."],
 "Candle":["I. Am. CANDLE! And tonight... I SHINE!","Candle, darling! Actor, star, and a little bit flammable!"],
 "Magnet":["Hi! I'm Magnet! Can I be your best friend? Can I be everyone's best friend?","I'm Magnet! I'm very attached to people! Literally!"],
 "Brick":["Brick. Me strong. Me heavy. Me... Brick.","Hello! I'm Brick! I like walls! I am part of walls!"],
 "Whistle":["HI! I'M WHISTLE! SORRY! I DON'T HAVE AN INDOOR VOICE!","WHISTLE HERE! I'M SO EXCITED TO MEET EVERYBODY!"],
 "Feather":["*floats down softly and does a tiny, graceful bow*","*drifts in a slow circle, then lands without a sound*"],
 "Glue Stick":["Glue Stick. I remember every name. And every wrong.","I'm Glue Stick. Once I stick to an idea, I never let go."],
 "Mirror":["Hello, I'm Mirror. Don't worry, you can look at me. Everyone does.","Mirror here. Gorgeous, shiny, and not at all vain. Look at me."],
 "Pizza Slice":["Pizza Slice! Let's get this party started! Who wants a slice? Not of me!","I'm Pizza Slice! Every day is a party if you bring the cheese!"],
 "Trophy":["Trophy. You may have heard of me. I'm what everyone here wants.","I'm Trophy. Champion. Gold. Winner. Mostly winner."],
 "Wrench":["Wrench. If it's broken, I'll fix it. If it's not, I'll check it anyway.","I'm Wrench. Handy, reliable, and a little bit tight."],
 "Marble":["Hey, I'm Marble. I roll with it, you know?","Marble. Round, smooth, totally chill, dude."],
 "Bucket":["*sniff* I'm Bucket. I collect rain. And tears. Mostly tears.","Hi, I'm Bucket. Please don't kick me. People always kick buckets."],
 "Calculator":["Calculator. My chance of winning is ninety-eight point six percent.","I'm Calculator. I did the maths on all of you. It was very easy maths."],
 "Snow Globe":["Hello, I'm Snow Globe. There's a tiny peaceful world inside me. Please don't shake it.","I'm Snow Globe. If you're ever stressed, just watch my snow for a while."],
 "Peanut":["Peanut. Don't tell anyone my name. They're listening.","I'm Peanut. And I know what's really in the cafeteria loaf."],
 "Sticker Sheet":["🌟👋😄","👋✨🥰🎉"],
 "Sticky Note":["Hi! I'm Sticky Note! I wrote my name on myself so I won't forget it!","I'm Sticky Note! At least, it says so right here!"],
 "Frog":["Ribbit! *hops in a happy circle*","Ribbit ribbit! *sticks out its tongue and catches a fly*"],
 "Pigeon":["Coo! I'm Pigeon! Is anybody holding bread?","Pigeon! I'm from the city. I eat chips off the ground. Coo!"],
 "Hamster":["I'm Hamster! I've got six snacks in my cheeks right now! Seven!","Hamster! I run on a wheel all night! Wanna race?"],
 "Astronaut":["Astronaut, reporting for duty. Over.","This is Astronaut. I've been to space. It's very big. Over."],
 "Goldfish":["Hi! I'm Goldfish! I'm new here! ...Wait, am I?","I'm Goldfish! I love making new friends! Every few seconds!"],
 "Toilet":["I am Toilet. Royalty. Every house has a throne, and it's me.","Toilet, at your service. Please knock first."],
 "Evil Cat":["I am Evil Cat. Bow before me. Or don't. I'll remember.","Evil Cat. My plans are perfect. You will all be my minions."],
 "Good Cat":["Mrrp! Purrrr.","Meow! Mrrp!"],
 "Grin":["Hello. I'm Grin. I'm always smiling. Always.","I'm Grin. Don't worry. Everything is fine. *grins wider*"],
 "Many Eyes":["Hello! I'm Many Eyes! I see you! I see all of you! You all look lovely!","I'm Many Eyes! I'm a monster, but a friendly one! Eye promise!"],
 "Scribble":["*scribbles a wobbly smiley face in the air*","Hrrrk... I'm... SCRIBBLE! *draws a crooked star*"],
 "Shadow Horse":["Hello, friends. I am Shadow Horse. I only look scary.","I'm Shadow Horse. I live in the dark, but I'm very gentle."],
 "Ember":["Hi! I'm Ember! I'm a campfire! Gather round, everyone!","Ember here! I'm warm, I'm bright, and I'm very excited!"],
 "Porcelain Doll":["Hello. I'm Porcelain Doll. Would you like to play? Forever?","I'm Porcelain Doll. I've been sitting on a shelf for a very long time."],
 "Old Radio":["*kzzt* ...this is... Old Radio... coming to you... live... *kzzt*","*kzzt* Old Radio here. I pick up stations that don't exist."],
 "Music Box":["Hello. I'm Music Box. Would you like a song? It's a little spooky.","*plays three soft notes* I'm Music Box. Nice to meet you."],
 "Empty Coat":["*the empty coat gives a slow, polite little wave with one sleeve*"]
};
/* first-meeting reactions, by the speaker's personality */
const REACT=[
 [["cheerful","sunny","party","cheerleader","hyper"],["I like you already, {X}!","Friends? Yes? Friends!","{X}! Best day ever!","We're going to have so much fun, {X}!"]],
 [["kind","helper"],["Lovely to meet you, {X}. Shout if you need anything.","Welcome, {X}. I'm glad you're here."]],
 [["grumpy","disagreeable","loner"],["Hm. You'll do, {X}.","Great. Another one.","Okay. Hi. Bye."]],
 [["honest"],["Honestly, {X}? Not bad."]],
 [["gloomy","sad","lonely"],["Oh. Hi, {X}. Please don't vote me out.","Nice to meet you, {X}. I think."]],
 [["scared","anxious"],["H-hi, {X}. You're not going to explode, are you?","Hi, {X}! Are you dangerous? Sorry. Hi!"]],
 [["smug","vain","show-off","posh"],["Charmed, I'm sure, {X}.","Pleasure, {X}. You may tell people you met me."]],
 [["nerd","brainy","rules"],["Fascinating, {X}. I'm making a note.","Noted, {X}. Filed under: new friends."]],
 [["villain","schemer"],["Interesting, {X}. Very... useful.","{X}. I'll remember you."]],
 [["creepy","monster"],["I'll be watching, {X}. In a friendly way.","Welcome, {X}. Welcome. Welcome."]],
 [["chill","calm","free","free spirit","lazy"],["Cool, cool. Hey, {X}.","Nice. Chill vibes, {X}."]],
 [["dumb","simple","forgetful"],["Hi, {X}! I forgot what you said, but hi!"]],
 [["hungry","snacky"],["Nice to meet you, {X}! Do you have snacks?"]],
 [["dramatic","loud"],["{X}! What an entrance!","{X}! I will remember this moment forever!"]],
 [["paranoid"],["{X}. Hmm. Who sent you?"]],
 [["competitive"],["{X}. Good to know my competition."]]
];

/* ---------- hand-written first meetings (A and B by name; H = host) ---------- */
const PAIRS=[
 {id:"toaster_teapot",cast:["Toaster","Teapot"],lines:["B: How do you do? I'm Teapot. Biscuit?","A: I'm Toaster. I'd rather have toast. I'd rather make toast. I'd rather make it explode.","B: Gosh. Perhaps a calming cup of chamomile?","A: Does it explode?","B: It absolutely does not.","A: Then no thanks."]},
 {id:"battery_cone",cast:["Battery","Traffic Cone"],lines:["A: Hi! I'm Battery! What's your name? Do you like running? I love running!","B: Traffic Cone. I like standing.","A: Standing! Wow! Like, really fast standing?","B: No. Slow standing. The slowest.","A: That's amazing! Teach me!","B: Step one. Stop talking."]},
 {id:"pigeon_toothbrush",cast:["Pigeon","Toothbrush"],lines:["A: Coo! Hi! I'm Pigeon! I found this chip on the floor! Want half?","B: Please put that down. Where has it been?","A: The floor!","B: I'm Toothbrush. And I need to lie down.","A: Me too! On the floor?","B: No."]},
 {id:"mirror_scissors",cast:["Mirror","Scissors"],lines:["A: Hello, I'm Mirror. I'm sure you've noticed how shiny I am.","B: Scissors. You've got a smudge.","A: A what?","B: Top left. Looks like a thumbprint.","A: Why would you tell me that?","B: Because it's true. Nice to meet you."]},
 {id:"calc_brick",cast:["Calculator","Brick"],lines:["A: Greetings. I'm Calculator. What's seven times eight?","B: Brick!","A: No. Fifty-six.","B: Fifty-six Brick!","A: ...I'll be honest, you're hard to calculate.","B: Brick is very hard. Thank you!"]},
 {id:"goldfish_hourglass",cast:["Goldfish","Hourglass"],lines:["A: Hi! I'm Goldfish! Who are you?","B: Hourglass. Nice to meet you. Moving on.","A: Hi! I'm Goldfish! Who are you?","B: You just asked me that!","A: Did I? Wow, you must be really memorable!","B: I'm running out of sand and patience."]},
 {id:"note_goldfish",cast:["Sticky Note","Goldfish"],lines:["A: Hi! I'm Sticky Note!","B: Hi! I'm Goldfish! Have we met?","A: I don't think so! Let me check my notes. ...My notes say no!","B: Great! Hi! I'm Goldfish!","A: Hi! I'm Sticky Note! Have we met?","H: This could go on for a while."]},
 {id:"magnet_cactus",cast:["Magnet","Cactus"],lines:["A: Hi hi hi! I'm Magnet! Let's be best friends! Hug?","B: Cactus. No hug.","A: Small hug?","B: I am covered in spikes.","A: *hugs Cactus anyway* Ow. Totally worth it!","B: ...Nobody's ever done that before."]},
 {id:"sock_magnet",cast:["Sock","Magnet"],lines:["A: Hi. I'm Sock. I lost my pair in the dryer.","B: Oh no! I'm Magnet! I'll stick with you!","A: You'd do that? For me?","B: I stick with everyone! But mostly you, now!","A: *sniff* I think I found my pair.","B: Yay! *clang*"]},
 {id:"cats",cast:["Evil Cat","Good Cat"],lines:["H: Let's all meet each other! You two, introduce yourselves.","A: We've met. We share a basket.","B: Mrrp! Purrrr.","A: Stop that. I am plotting.","B: Purrrr.","A: ...Fine. Thirty more seconds of purring. Then plotting."]},
 {id:"banana_glue",cast:["Banana","Glue Stick"],lines:["A: Hi, I'm Banana! Shake my hand! *it's a joke buzzer*","B: Glue Stick. That buzzed.","A: Ha! Gotcha!","B: I'm writing that down. I'll remember it forever.","A: Forever? It was a little buzz!","B: Forever."]},
 {id:"kite_stamp",cast:["Kite","Stamp"],lines:["A: Hey! I'm Kite! Let's just float around and see what happens!","B: Stamp. Did you fill in form 27B before floating?","A: There's a form?","B: There is always a form.","A: Can I fill it in later? While floating?","B: ...Denied."]},
 {id:"candle_cone",cast:["Candle","Traffic Cone"],lines:["A: I am Candle! The star of this season! The flame of this show!","B: Hey. Traffic Cone.","A: Is that all? Where's your passion? Your fire?","B: Left it at home.","A: Then I shall shine for both of us!","B: Cool. I'll be over here."]},
 {id:"peanut_calc",cast:["Peanut","Calculator"],lines:["A: Psst. I'm Peanut. Did you know the moon is fake?","B: Calculator. It isn't. I've calculated it.","A: That's exactly what a fake calculator would say!","B: I am a real calculator.","A: Prove it. What's two plus two?","B: Four. Ugh."]},
 {id:"trophy_tape",cast:["Trophy","Tape Measure"],lines:["A: Trophy. I'm the tallest, shiniest contestant here.","B: Tape Measure. You're thirty-one centimetres.","A: Thirty-one tall centimetres.","B: I'm two metres if you pull me out.","A: That's cheating!","B: That's measuring."]},
 {id:"plunger_toilet",cast:["Plunger","Toilet"],lines:["A: Hi! I'm Plunger! I help!","B: I am Toilet. Royalty. And you stay over there.","A: But we're a team! We go together!","B: We do not go together. We have never gone together.","A: We've gone together lots!","H: Okay, let's move on. Quickly."]},
 {id:"hamster_sandwich",cast:["Hamster","Sandwich"],lines:["A: Hi! I'm Hamster! You smell amazing!","B: Sandwich. Please step back.","A: Can I just have a little nibble? To say hello?","B: That is not how we say hello.","A: It's how hamsters say hello!","B: Then I'm saying goodbye."]},
 {id:"hamster_cheese",cast:["Hamster","Cheese"],lines:["B: Hi! I'm Cheese! You look like a real gouda friend!","A: Hamster! You look like a real snack!","B: Ha! ...Wait.","A: *drools*","B: I think I'll be brie-f. Bye!","A: Come back! I just want a cheek-full!"]},
 {id:"whistle_feather",cast:["Whistle","Feather"],lines:["A: HI! I'M WHISTLE! WHAT'S YOUR NAME?","B: *floats silently*","A: SORRY, I DIDN'T CATCH THAT!","B: *floats a little further away*","A: I LIKE YOU! YOU'RE A GREAT LISTENER!","H: Feather has asked me to tell you that Feather would like some quiet."]},
 {id:"whistle_teapot",cast:["Whistle","Teapot"],lines:["B: Good afternoon, I'm Teapot. Lovely to meet you.","A: HI TEAPOT! I'M WHISTLE!","B: Oh my. Do you whistle when you're boiling too?","A: I WHISTLE ALL THE TIME!","B: How... wonderful. Perhaps a little quieter?","A: THIS IS MY QUIET!"]},
 {id:"umbrella_pizza",cast:["Umbrella","Pizza Slice"],lines:["B: Hi! Pizza Slice! Party time!","A: Umbrella. It's going to rain on your party.","B: Then we'll have a pool party!","A: It might thunder.","B: Disco lights!","A: ...I hate how you do that."]},
 {id:"umbrella_duck",cast:["Umbrella","Rubber Duck"],lines:["A: Hi, I'm Umbrella. Ugh, it looks like rain.","B: Quack! *flaps its wings with joy*","A: Are you... happy about rain?","B: Quack quack quack! *splashes in a puddle*","A: That's the opposite of my whole job.","H: I think you two are going to be very confusing friends."]},
 {id:"lamp_calc",cast:["Lamp","Calculator"],lines:["A: Lamp. Brightest one here.","B: Calculator. Smartest one here.","A: I'm brighter than you.","B: I'm a hundred and twelve percent smarter than you.","A: That's not a real percentage.","B: It is for me."]},
 {id:"spoon_glue",cast:["Spoon","Glue Stick"],lines:["A: Hiii, I'm Spoon! Did you hear what Toaster said about Teapot?","B: Glue Stick. No. What did Toaster say?","A: Nothing! I made it up! But you were interested!","B: I'll remember you did that.","A: Everyone says that!","B: I'll remember that too."]},
 {id:"spoon_toaster",cast:["Spoon","Toaster"],lines:["A: Hi! I'm Spoon! I heard you set off three fire alarms this morning!","B: Toaster. It was four.","A: Ooh! Tell me everything!","B: There was bread. And then there was no bread. Only fire.","A: This is the best gossip!","B: It wasn't gossip. It was breakfast."]},
 {id:"marble_hourglass",cast:["Marble","Hourglass"],lines:["A: Hey, I'm Marble. What's up, dude?","B: Hourglass. Hurry up and tell me something useful.","A: Sometimes I just roll somewhere and see where I end up.","B: That's the least useful thing I've ever heard!","A: Thanks, man.","B: It wasn't a compliment!"]},
 {id:"mug_cone",cast:["Mug","Traffic Cone"],lines:["A: Hi! I'm Mug! Want a coffee? I've had six!","B: Traffic Cone. I don't drink coffee. I'm already as awake as I'll ever be.","A: Which is how awake?","B: Barely.","A: I could pour some on you!","B: Please don't."]},
 {id:"astro_peanut",cast:["Astronaut","Peanut"],lines:["A: Astronaut. I've been to the moon. Over.","B: Peanut. No, you haven't.","A: I have photos. Over.","B: Photos can be faked.","A: I brought back a moon rock. Over.","B: That's a regular rock. I've seen regular rocks."]},
 {id:"domino_evil",cast:["Domino","Evil Cat"],lines:["A: Domino. I have a plan to win.","B: Evil Cat. I have a plan to win.","A: My plan is better.","B: My plan has a laser.","A: ...Does your plan need a partner?","B: Everyone is my partner. Then my minion."]},
 {id:"grin_mirror",cast:["Grin","Mirror"],lines:["B: Hello, I'm Mirror. Take a good long look at me.","A: I'm Grin. *grins into Mirror*","B: Aaah! Who is that?","A: That's me.","B: It's still in my reflection! Get it out!","A: I'll be in there forever now. *grins*"]},
 {id:"grin_goodcat",cast:["Grin","Good Cat"],lines:["A: Hello. I'm Grin. Everyone runs away from me.","B: Mrrp?","A: You're... not running. You're sniffing me.","B: Purrrrr.","A: And now you're curling up next to me.","A: *the grin goes a little softer* Oh.","H: Well, that's adorable. And deeply unsettling."]},
 {id:"eyes_peanut",cast:["Many Eyes","Peanut"],lines:["A: Hello! I'm Many Eyes! I see you, Peanut!","B: You know my name? Who told you?","A: It's on your name tag!","B: That's how they get you. Name tags.","A: Don't worry! I watch everyone! For safety!","B: That's the scariest thing anyone's ever said."]},
 {id:"eyes_paperclip",cast:["Many Eyes","Paperclip"],lines:["B: Hi, I'm Paperclip? Um, are those all eyes?","A: Yes! Hello! Every single one is happy to meet you!","B: Every single one?","A: *all the eyes blink one after another*","B: That's... actually kind of pretty?","A: Aww! *all the eyes go teary*"]},
 {id:"horse_bucket",cast:["Shadow Horse","Bucket"],lines:["B: *sniff* Oh no, a monster. I knew this would happen.","A: Hello, Bucket. Don't be afraid. I'm Shadow Horse.","B: You're very dark and very tall.","A: And very good at carrying sad buckets. Hop on.","B: *rides on Shadow Horse's back* ...This is the best day of my life.","A: Then I'm glad I met you."]},
 {id:"scribble_wrench",cast:["Scribble","Wrench"],lines:["B: Wrench. You look broken. Want me to fix you?","A: *scribbles angrily* NOT... BROKEN!","B: You're all wobbly lines.","A: *draws a perfect circle, then scribbles on it*","B: Huh. That's on purpose?","A: ART!"]},
 {id:"globe_toaster",cast:["Snow Globe","Toaster"],lines:["A: Hello, I'm Snow Globe. There's a calm little winter village inside me.","B: Toaster. I'm very hot.","A: Please don't stand too close. My snow is getting nervous.","B: I'm not doing anything!","A: The tiny villagers are building a wall.","B: Unbelievable."]},
 {id:"lamp_stickers",cast:["Lamp","Sticker Sheet"],lines:["B: 👋😄🌟","A: Sticker Sheet says: hello, nice to meet you, you seem like a star.","B: 🤔💡","A: And: are you a lamp or a giant light bulb.","B: 😂","A: That was a laugh. I didn't need to translate that one."]},
 {id:"tv_monitor",cast:["TV","Computer Monitor"],lines:["A: Ah. Another screen. Hello. I'm TV.","B: Computer Monitor. Please don't narrate me.","A: The monitor, shy and pale, retreats into its screensaver.","B: I said don't.","A: Remarkable creatures, monitors. Very grumpy.","B: Shutting down now."]},
 {id:"remote_tv",cast:["TV Remote","TV"],lines:["A: Hi! I'm TV Remote! I think I'm supposed to control you?","B: Good luck with that. I'm TV.","A: Let's see... Channel up! No, down! No, wait. Volume!","B: You have now changed my channel eleven times.","A: Sorry! I can't decide! Do you like nature shows?","B: I am the nature show."]},
 {id:"thimble_banana",cast:["Thimble","Banana"],lines:["A: Hi, I'm Thimble. Safety first! Please mind the floor.","B: Banana! Don't worry, I would never leave a peel lying around.","A: Thank you. That's very responsible.","B: *drops a peel*","A: You just said you wouldn't!","B: I said I would never! I didn't say I wouldn't now!"]},
 {id:"thimble_scissors",cast:["Thimble","Scissors"],lines:["B: Scissors. Hey.","A: Hi, I'm Thimble! Um. You're very pointy.","B: Yeah. Comes with the job.","A: Could you maybe walk with your blades closed? For safety?","B: ...Sure. Since you asked nicely.","A: Wow. Thank you! Nobody ever listens to me!"]},
 {id:"ember_candle",cast:["Ember","Candle"],lines:["A: Hi! I'm Ember! Ooh, another flame! Hello, cousin!","B: I am Candle! And you are standing very close to my wax!","A: Sorry! I'm just so excited!","B: Excitement is heat, darling! Heat is melting!","A: *steps back* Better?","B: Better. ...You do have a lovely glow, though."]},
 {id:"ember_globe",cast:["Ember","Snow Globe"],lines:["A: Hi! I'm Ember! I'm a campfire!","B: I'm Snow Globe. I'm a winter village.","A: Your village looks cold! Want me to warm it up?","B: Please don't. It's meant to be snowy.","A: Toasty marshmallows for everyone in there?","B: ...The villagers say maybe just one marshmallow."]},
 {id:"frog_pigeon",cast:["Frog","Pigeon"],lines:["A: Ribbit!","B: Coo!","A: Ribbit ribbit?","B: Coo coo! Coo!","A: *nods wisely*","H: I have no idea what just happened, but I think they're friends now."]},
 {id:"hourglass_note",cast:["Hourglass","Sticky Note"],lines:["B: Hi! I'm Sticky Note! I'm writing down everyone's name!","A: Hourglass. Write faster.","B: H... O... U... how do you spell Hourglass?","A: The way it sounds!","B: Got it! O-W-E-R... wait, I ran out of note.","A: Aaargh."]},
 {id:"cheese_scissors",cast:["Cheese","Scissors"],lines:["A: Hi! I'm Cheese! I'm feta than ever to meet you!","B: Scissors. That pun was bad.","A: How about this one? You look sharp!","B: That one was okay.","A: Ha! I'll get you to laugh by the end of the season!","B: You can try. Brie my guest."]},
 {id:"brick_marble",cast:["Brick","Marble"],lines:["A: Hi! Brick!","B: Hey dude. Marble.","A: You round!","B: Yeah. You're square.","A: Brick square! Marble round!","B: Whoa. That's deep, man."]},
 {id:"paperclip_hourglass",cast:["Paperclip","Hourglass"],lines:["A: Hi? I'm Paperclip? Sorry, am I in the right place?","B: Hourglass. Yes. Stop apologising, it takes too long.","A: Sorry?","B: You did it again!","A: Sorry! I mean... not sorry? Is that worse?","B: *sand drains faster*"]},
 {id:"kite_feather",cast:["Kite","Feather"],lines:["A: Hey! I'm Kite. You float too? Nice!","B: *drifts up beside Kite*","A: Wanna catch the next breeze together?","B: *does a slow loop-the-loop*","A: Whoa. That was beautiful, man.","H: Two floaty contestants. I'll need a longer net."]},
 {id:"glue_magnet",cast:["Glue Stick","Magnet"],lines:["B: Hi! I'm Magnet! I stick to people I like!","A: Glue Stick. I stick to people I don't like. Until they apologise.","B: So we're both sticky!","A: In very different ways.","B: Let's stick together!","A: ...Fine. But I'm keeping a list."]},
 {id:"toilet_mirror",cast:["Toilet","Mirror"],lines:["A: I am Toilet. You may call me Your Majesty.","B: I'm Mirror. Everyone already calls me Gorgeous.","A: I have a throne.","B: You are a throne.","A: Exactly. Royalty.","B: I'm not sure that's how royalty works."]},
 {id:"trophy_scissors",cast:["Trophy","Scissors"],lines:["A: Trophy. I've won forty-seven contests.","B: Scissors. Name one.","A: The Shiniest Trophy Contest.","B: Who else was in it?","A: ...Just me.","B: Thought so."]},
 {id:"stamp_banana",cast:["Stamp","Banana"],lines:["A: Stamp. Name and purpose, please.","B: Banana! Purpose: fun!","A: Fun is not on the list of approved purposes.","B: Then add it to the list!","A: I'll need it in writing. In triplicate.","B: *writes fun three times and adds a smiley face*"]},
 {id:"plunger_cactus",cast:["Plunger","Cactus"],lines:["A: Hi! I'm Plunger! Need help with anything?","B: Cactus. No.","A: Anything at all? I'm really good at unsticking things!","B: I'm not stuck. I'm just a cactus.","A: Can I water you?","B: ...Okay. A little bit."]},
 {id:"wrench_plunger",cast:["Wrench","Plunger"],lines:["A: Wrench. I fix things.","B: Plunger! I fix things too!","A: I fix pipes.","B: I unblock pipes!","A: ...So we're rivals.","B: Or a team! A pipe team!"]},
 {id:"battery_feather",cast:["Battery","Feather"],lines:["A: Hi! I'm Battery! What's your name? Do you like running?","B: *floats peacefully*","A: Do you like jumping?","B: *floats peacefully in the other direction*","A: Wow! You're so calm! How do you do that?","H: I think the answer is: not being you, Battery."]},
 {id:"mug_feather",cast:["Mug","Feather"],lines:["A: Hi! I'm Mug! Wow, you're so light!","B: *lands gently on Mug's rim*","A: You can stay there! I'll be very still!","B: *settles in*","A: ...Okay, I can't be still! I've had five coffees!","B: *gets launched into the air*"]},
 {id:"toothbrush_sock",cast:["Toothbrush","Sock"],lines:["B: Hi. I'm Sock. Do you want to be friends?","A: I'm Toothbrush. When were you last washed?","B: I came out of the dryer this morning.","A: Oh! You're clean! That changes everything!","B: Is that a yes?","A: That's a yes. A clean yes."]},
 {id:"candle_scissors",cast:["Candle","Scissors"],lines:["A: I am Candle! The light of this show!","B: Scissors. Your wick's crooked.","A: My wick? My beautiful, artistic wick?","B: Want me to trim it?","A: Nobody touches the wick!","B: Okay. It's still crooked."]},
 {id:"bucket_scissors",cast:["Bucket","Scissors"],lines:["A: *sniff* Hi, I'm Bucket. Everyone always kicks me.","B: Scissors. That's rough.","A: You're not going to kick me?","B: No. I'll tell you the truth, though: you're a pretty good bucket.","A: Really?","B: I don't lie. It's the one thing I'm good at."]},
 {id:"teapot_toothbrush",cast:["Teapot","Toothbrush"],lines:["A: How do you do? I'm Teapot. Cup of tea?","B: Toothbrush. Is it sugary?","A: Two lumps, naturally.","B: Then I'll be seeing you after the tea. With a brush.","A: How very thorough.","B: Twice a day. No exceptions."]},
 {id:"pizza_cactus",cast:["Pizza Slice","Cactus"],lines:["A: Party! I'm Pizza Slice! Are you coming to the party?","B: Cactus. What party?","A: The party I'm throwing right now! Woo!","B: That's just you shouting.","A: And you're invited!","B: ...Is there pizza?"]},
 {id:"doll_bucket",cast:["Porcelain Doll","Bucket"],lines:["A: Hello, Bucket. I'm Porcelain Doll. Would you like to play a game?","B: *sniff* What kind of game?","A: A tea party. You'll be the guest. Forever.","B: Forever is a very long time for a tea party.","A: I have plenty of tea.","B: I'll... think about it. Far away."]},
 {id:"radio_peanut",cast:["Old Radio","Peanut"],lines:["A: *kzzt* ...they're listening... *kzzt*","B: I knew it! Who? Who's listening?","A: *kzzt* ...everyone... at home... *kzzt*","B: The audience! It was the audience all along!","A: *kzzt* ...hello, audience...","B: Finally. Someone who gets it."]},
 {id:"musicbox_globe",cast:["Music Box","Snow Globe"],lines:["A: Hello. I'm Music Box. Would you like a song?","B: I'm Snow Globe. Yes, please. My villagers love music.","A: *plays a slow, twinkly, slightly spooky tune*","B: Oh. The snow is dancing.","A: It always does. Eventually.","B: That was a lovely song. And only a little bit scary."]},
 {id:"coat_sock",cast:["Empty Coat","Sock"],lines:["B: Hi. I'm Sock. Everyone says you're spooky.","A: *the coat kneels down to Sock's height*","B: You're actually very warm.","A: *wraps a sleeve around Sock*","B: *sniff* I think you're my friend now.","H: Empty Coat: creepy, quiet, and the best hugger on the show."]}
];

/* ---------- tag-based first meetings for any two contestants who haven't met ---------- */
const TPL=[
 {id:"t_sun_grump",A:["cheerful","sunny","hyper","party","cheerleader"],B:["grumpy","gloomy","disagreeable","loner","lazy"],lines:["A: Hi hi hi! I'm {A}! Who are you?","B: {B}. I'm not a hugger.","A: *hugs {B} anyway*","B: ...Noted.","A: Best friends!","B: {B.intro}"]},
 {id:"t_forget",A:["forgetful"],lines:["A: Hi! I'm {A}!","B: Hi, {A}. {B.intro}","A: Nice to meet you! I'm {A}!","B: ...You said that already.","A: Did I? Well, nice to meet you again!","B: {B.react}"]},
 {id:"t_scared_creepy",A:["scared","anxious","sad"],B:["creepy","monster"],lines:["B: Hello, {A}...","A: Aaaah! ...Oh. Sorry. Hi.","B: {B.intro}","A: Oh. You're actually kind of nice?","B: Most monsters are. We just have bad lighting.","A: Want to sit together at lunch?","B: I'd love that."]},
 {id:"t_smug_honest",A:["smug","vain","show-off","posh"],B:["honest","grumpy","disagreeable"],lines:["A: {A.intro}","B: {B}. That's a lot of talking about yourself.","A: I have a lot to talk about.","B: Uh huh.","A: You'll come round. Everyone does.","B: Doubt it."]},
 {id:"t_hungry",A:["hungry","snacky"],lines:["A: Hi! I'm {A}! Are you edible?","B: What? No! I'm {B}!","A: Oh. Sorry. You looked a bit like a snack.","B: I do not look like a snack.","A: A little bit like a snack.","B: {B.react}"]},
 {id:"t_nerd_dumb",A:["nerd","brainy"],B:["dumb","simple","chill"],lines:["A: {A.intro}","B: Hi! I'm {B}! What's a percent?","A: It's... a part of a hundred.","B: Whoa. Which hundred?","A: Any hundred!","B: That's so many hundreds."]},
 {id:"t_drama_chill",A:["dramatic","loud"],B:["chill","calm","lazy","free spirit"],lines:["A: {A.intro}","B: Cool. I'm {B}.","A: Cool? Just cool? That was my best introduction!","B: It was pretty good, yeah.","A: *sobs dramatically* Thank you!","B: Okay, buddy."]},
 {id:"t_scheme_kind",A:["schemer","villain"],B:["kind","helper","cheerful","sunny"],lines:["A: Psst. {B}. I'm {A}. Want to join my alliance?","B: Ooh! An alliance! What's it for?","A: Winning. And maybe... a little bit of evil.","B: Can it be a nice alliance instead?","A: ...What would a nice alliance even do?","B: Snacks and high fives!"]},
 {id:"t_comp_comp",A:["competitive","show-off"],B:["competitive","show-off","smug"],lines:["A: {A}. Firm handshake.","B: {B}. Firmer handshake.","A: *squeezes harder*","B: *squeezes even harder*","H: Okay, the handshake is over! Let go of each other!","A: I won that."]},
 {id:"t_loud_calm",A:["loud","hyper"],B:["calm","chill","dreamy"],lines:["A: HI! I'M {A.up}! NICE TO MEET YOU!","B: Hello. {B.intro}","A: SORRY! I'M ALWAYS THIS LOUD!","B: That's okay. Breathe with me.","A: *breathes* ...Hi. I'm {A}.","B: There you go."]},
 {id:"t_gossip",A:["gossip","schemer"],lines:["A: Hi, {B}! I'm {A}. Have you met {C} yet?","B: Not yet. Why?","A: Oh, no reason. I just heard {C} snores. Loudly.","B: Really?","A: No idea! But now we've got something to talk about!","B: {B.react}"]},
 {id:"t_help_scared",A:["helper","kind"],B:["scared","anxious","sad","gloomy","lonely"],lines:["A: Hi! I'm {A}. You look a little nervous.","B: {B.intro}","A: Well, if you need anything at all, you just ask me.","B: Really? Anything?","A: Anything!","B: Could you stand in front of me during the dangerous events?"]},
 {id:"t_cheer_sad",A:["cheerleader","cheerful"],B:["sad","gloomy","lonely"],lines:["A: Give me a {B}! Give me a smile!","B: Um. Hi. {B.intro}","A: Go {B}! Go {B}! You can do it!","B: Do what?","A: Anything!","B: ...That's actually kind of nice."]},
 {id:"t_rules_joke",A:["rules","posh","clean","picky","neat freak"],B:["jokey","prankster","joker"],lines:["A: {A.intro}","B: Nice to meet you! Pull my finger!","A: I absolutely will not.","B: Aw. Okay, knock knock!","A: ...Who's there?","B: {B}! Nice to meet you!"]},
 {id:"t_para",A:["paranoid"],lines:["A: Name?","B: Um. {B}.","A: That's exactly what someone named {B} would say.","B: Because I'm named {B}.","A: Hmm. I'll allow it. For now. I'm {A}.","B: {B.react}"]},
 {id:"t_plain1",lines:["A: Hi! I'm {A}. {A.intro2}","B: Nice to meet you! {B.intro}","A: {A.react}","B: {B.react}"]},
 {id:"t_plain2",lines:["B: Oh, hi! I don't think we've met. {B.intro}","A: {A.intro}","B: {B.react}"]}
];
/* host lines */
const MIX_OPEN=["Before anyone gets picked for a team, I want you all to mingle! Say hello! Make friends! Some of you will be voting each other out later, so not too many friends.","Welcome to the Meet and Greet! Grab a name tag, grab a snack, and go say hello to someone you don't know yet.","Okay, contestants! You can't vote someone off if you don't know their name. So: mingle! Go!"];
const MIX_MORE=["Some of you still haven't met each other. Mingle! That's an order!","Quick Meet and Greet before we pick teams! There are still a lot of strangers in this room."];
const MIX_CLOSE=["Okay! Mingling time is over! Let's pick some teams!","Lovely. Everyone's friends. Now let's go ruin that by picking teams.","That's enough hellos. Name tags off. Game faces on!"];
const CIRCLE_OPEN=["Quick round of introductions! Name, and one fun fact. {A}, you first.","Let's go round the room. Introduce yourselves! {A}, go.","Introductions, please! {A}, you're up."];
const CIRCLE_END=["Lovely. I've forgotten all of that already. Moving on!","Thank you. I've written that all down. Mostly the names.","Great! You're all very... unique."];

/* ---------- save ---------- */
let M=null;
function load(){if(M)return M;try{M=JSON.parse(localStorage.getItem('pop_meet')||'{}')||{}}catch(e){M={}}
  M.v=M.v||1;M.n=M.n||0;M.mix=M.mix||0;M.met=M.met||{};M.cnt=M.cnt||{};M.seen=M.seen||{};return M}
function save(){try{localStorage.setItem('pop_meet',JSON.stringify(M))}catch(e){}}
const pk=(a,b)=>[a,b].sort().join('|');
const met=(a,b)=>!!load().met[pk(a.n,b.n)];
const cnt=c=>load().cnt[c.n]||0;
function markMet(list){load();list.forEach(c=>{M.cnt[c.n]=(M.cnt[c.n]||0)+1});for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++)M.met[pk(list[i].n,list[j].n)]=1}

/* ---------- building scenes ---------- */
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const tagsOf=c=>(G().TAGS[c.n]||[]);
const hasTag=(c,t)=>!t||tagsOf(c).some(x=>t.includes(x));
const talks=c=>!G().VOICE[c.n]&&G().RULES[c.n]!=='emoji';
function introOf(c,k){const L=INTRO[c.n];if(L&&L.length)return k!=null?L[k%L.length]:rnd(L);return `I'm ${c.name}. ${c.win||''}`.trim()}
function reactOf(c,x){for(const[t,L]of REACT)if(tagsOf(c).some(q=>t.includes(q)))return rnd(L).split('{X}').join(x.name);return rnd(["Nice to meet you, {X}!","Hi, {X}! Welcome!"]).split('{X}').join(x.name)}
const o_=(cs,k)=>cs[k==='A'?'B':'A']||cs[k]||{name:'there'};
function fill(s,cs){return s.replace(/\{([ABC])(?:\.(\w+))?\}/g,(m,k,f)=>{const c=cs[k];if(!c)return'';if(!f)return c.name;
  /* someone who already introduced themselves just says hello, not their whole introduction again (1.34) */
  if((f==='intro'||f==='intro2')&&introd(c))return f==='intro'?`Hi, ${o_(cs,k).name}! I'm ${c.name}.`:'';
  if(f==='intro')return introOf(c);if(f==='intro2'){const L=INTRO[c.n]||[];return(L[1]||L[0]||c.win||'').replace(/^(Hi|Hello|Hey)[,!.]? /,'')}
  if(f==='up')return c.name.toUpperCase();if(f==='react'){const o=cs[k==='A'?'B':'A'];return reactOf(c,o||c)}return''})}
function mk(id,cs,raw,bg){const lines=[];raw.forEach(r=>{const w=r[0],s=r.slice(3);const who=w==='H'?'host':w;if(who!=='host'&&!cs[who])return;
    let t=fill(s,cs);if(!t.trim())return;const c=cs[who];if(c&&!talks(c)&&!/^\*/.test(t)&&G().VOICE[c.n]==='silent')t='*'+t.replace(/\*/g,'')+'*';
    lines.push({who,say:c?G().stut(t,c):t})});
  const sc={id:'meet:'+id,bg:bg||meetBg(),cs:Object.fromEntries(Object.entries(cs).filter(([k])=>raw.some(r=>r[0]===k))),lines,meet:true,bk:crowd,fg:banner};
  return sc}
let BGQ=null,LASTBG='';
function meetBg(){if(BGQ)return BGQ;{const S=G().SEA,h=window.SETTINGS&&S&&SETTINGS.here&&SETTINGS.here(S);if(h&&G().BGS[h])return h}const o=HANGS.filter(h=>h!==LASTBG&&G().BGS[h]);LASTBG=o.length?rnd(o):'lobby';return LASTBG}
/* two who were both here last season are past saying hello */
const past=L=>!!(window.CAST&&CAST.old)&&L.every(c=>CAST.old(c));
function pool(){try{return G().active().filter(c=>c&&!c.dead)}catch(e){return[]}}

function pickPair(chars,taken){const have=new Set(chars.map(c=>c.n));load();
  const opts=PAIRS.filter(p=>!M.seen[p.id]&&p.cast.every(n=>have.has(n)&&!taken.has(n))&&!past(p.cast.map(G().byName))).map(p=>{const cs=p.cast.map(G().byName);return{p,cs,s:cs.reduce((a,c)=>a+cnt(c),0)+(met(cs[0],cs[1])?5:0)+Math.random()*1.5}}).sort((a,b)=>a.s-b.s);
  if(!opts.length)return null;const o=opts[0];M.seen[o.p.id]=1;markMet(o.cs);return mk(o.p.id,{A:o.cs[0],B:o.cs[1]},o.p.lines)}
function pickTpl(chars,taken){const free=chars.filter(c=>!taken.has(c.n));if(free.length<2)return null;load();
  const order=shuf(free).sort((a,b)=>cnt(a)-cnt(b));
  const tpls=shuf(TPL.filter(t=>!M.seen[t.id]||t.id.startsWith('t_plain'))).sort((a,b)=>(M.seen[a.id]?1:0)-(M.seen[b.id]?1:0)||(a.id.startsWith('t_plain')?1:0)-(b.id.startsWith('t_plain')?1:0));
  for(const t of tpls){for(const a of order){if(!hasTag(a,t.A))continue;if(t.A&&!talks(a))continue;
      const b=order.find(b=>b!==a&&hasTag(b,t.B)&&!met(a,b)&&!past([a,b])&&talks(b)&&(t.A||talks(a)));if(!b)continue;
      let c=null;if(t.lines.some(l=>l.includes('{C}'))){c=order.find(x=>x!==a&&x!==b);if(!c)continue}
      M.seen[t.id]=(M.seen[t.id]||0)+1;markMet([a,b]);const cs={A:a,B:b};if(c)cs.C=c;
      const sc=mk(t.id+':'+a.n+'|'+b.n,cs,t.lines);if(c)delete sc.cs.C;return sc}}
  return null}
const introd=c=>!!(window.CAST&&CAST.introduced&&CAST.introduced(c));
function circle(chars,taken,n=3){const free=shuf(chars.filter(c=>!taken.has(c.n)&&!introd(c))).sort((a,b)=>cnt(a)-cnt(b)).slice(0,n);if(free.length<2)return null;
  const cs={};const keys=['A','B','C','D'];free.forEach((c,i)=>cs[keys[i]]=c);
  const raw=['H: '+rnd(CIRCLE_OPEN)];free.forEach((c,i)=>{const k=keys[i];if(i)raw.push('H: '+rnd(['Thank you. {K}?','Okay! {K}, your turn.','Next! {K}.','Lovely. {K}, go.']).replace('{K}','{'+k+'}'));raw.push(k+': '+introOf(c))});
  const r=free.find((c,i)=>i>0&&talks(c));if(r){const kr=keys[free.indexOf(r)];raw.push(kr+': '+reactOf(r,free[0]))}
  raw.push('H: '+rnd(CIRCLE_END));markMet(free);window.CAST&&CAST.markIntro&&CAST.markIntro(free);
  const fillAll=s=>s.replace(/\{([ABCD])\}/g,(m,k)=>cs[k]?cs[k].name:'');
  const sc=mk('circle',cs,raw.map(fillAll));sc.cs=cs;return sc}
function one(chars,taken,kind){const order=kind==='pair'?[pickPair,pickTpl]:kind==='tpl'?[pickTpl,pickPair]:[pickPair,pickTpl];
  for(const f of order){const s=f(chars,taken);if(s){Object.values(s.cs).forEach(c=>taken.add(c.n));return s}}return null}

/* ---------- drawing: the mingling crowd and the banner ---------- */
function crowd(xs,sc){if(!sc.crowd){const inS=new Set(Object.values(sc.cs).map(c=>c.n));const L=shuf(pool().filter(c=>!inS.has(c.n))).slice(0,G().LOW?6:10);
    sc.crowd=L.map((c,i)=>({c,x:250+(i+.5)*(W-290)/L.length+(Math.random()-.5)*30,ph:Math.random()*6,dir:i%2?-1:1}))}
  const{drawChar,shp,rr,txt,g}=G(),T=now();const sp=[];sc.crowd.forEach((m,i)=>{const x=m.x+Math.sin(T*.4+m.ph)*14,talk=((T*.5+m.ph)%3)<1.2;
    drawChar(m.c,x,408,{s:.62,dead:false,pose:'stand',talk,mood:'happy',dir:m.dir});if(talk&&i%3===0)sp.push([x,408-(m.c.h||60)*.62-18,i])});
  sp.forEach(([x,y,i])=>{const w=['Hi!','Hello!','Oh hi!','Nice to meet you!','Hey!'][i%5];g.font=`15px ${FONT}`;const bw=g.measureText(w).width+16;shp(rr(x-bw/2,y-13,bw,24,10),'#fffdf5',2);txt(w,x,y-1,15,'#333')})}
function banner(){const{shp,rr,txt}=G();const w=260,x=W/2-w/2,y=3;shp(rr(x,y,w,30,13),'#ff6b9d',3);txt('Meet & Greet',W/2,y+16,20,'#fff','center',4);
  for(let k=0;k<7;k++){const fx=x-70+k*(w+140)/6,c=['#ffd23f','#4cc9f0','#80ed99','#ff6b9d'][k%4];if(fx>x-10&&fx<x+w+10)continue;shp([[fx-12,10],[fx+12,10],[fx,30]],c,2)}}

/* ---------- the phase ---------- */
/* newcomers (cast.js) keep the phase going until they have met a few people */
const fresh=()=>pool().filter(c=>window.CAST&&CAST.isNew&&CAST.isNew(c)&&cnt(c)<2);
function active_(){const m=load();return m.n<EPS||fresh().length>0}
const MEET={
 EPS,INTRO,PAIRS,TPL,
 on:active_,
 /* season start (before teams are picked): the mixer */
 open(){if(!active_())return[];const m=load();const chars=pool();if(chars.length<4)return[];const taken=new Set();BGQ='lobby';/* season start: everyone is still at the lobby, before the trip to the setting */
  const out=[];const first=m.mix===0&&!(G().SEA&&G().SEA.num>1);/* season 1 opens without a mixer since 1.41 */
  const scs=[];const ci=G().SEA&&G().SEA.castIntro?null:circle(chars,taken,3);/* no second round of introductions right after Meet the Cast */if(ci){Object.values(ci.cs).forEach(c=>taken.add(c.n));scs.push(ci)}
  for(let k=0;k<(first?2:1);k++){const s=one(chars,taken,k?'tpl':'pair');if(s)scs.push(s)}
  if(!scs.length){BGQ=null;return[]}
  scs[0].lines.unshift({who:'host',say:rnd(first?MIX_OPEN:MIX_MORE)});
  scs[scs.length-1].lines.push({who:'host',say:rnd(MIX_CLOSE)});
  scs.forEach(s=>{s.bg=BGQ;if(!s.lines.some(l=>l.who==='host'))0});out.push(...scs);
  BGQ=null;m.mix++;if(G().SEA)G().SEA.meetMix=1;save();return out},
 /* start of an episode: one more getting-to-know-you scene (sometimes two) */
 step(){if(!active_())return[];const m=load();const S=G().SEA;if(S&&S.ep===1&&S.meetMix)return[];const chars=pool();if(chars.length<2)return[];
  const taken=new Set(),out=[];BGQ=meetBg();
  const kinds=m.n%3===2?['circle']:[m.n%2?'tpl':'pair'];if(m.n<6&&Math.random()<.3)kinds.push('tpl');
  kinds.forEach(k=>{const s=k==='circle'?circle(chars,taken,3):one(chars,taken,k);if(s){if(k==='circle')Object.values(s.cs).forEach(c=>taken.add(c.n));s.bg=BGQ;out.push(s)}});
  BGQ=null;if(out.length){m.n++;save()}return out},
 /* testing/debug */
 met:(a,b)=>met(a,b),markMet:list=>{markMet(list);save()},introOf:c=>introOf(c),reactOf:(c,x)=>reactOf(c,x),
 _state:()=>load(),_reset(){M={};save();M=null}
};
window.MEET=MEET;
})();
