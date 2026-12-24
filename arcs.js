/* Character arcs (Dave, Dec 2026): stories where somebody grows, told over at least four seasons each.
   - Every arc has a lead and a friend who sees it through with them (fixed for that arc once picked).
     Three chapters of two scenes, one chapter per season at the most, then a short epilogue a season later.
   - Everybody has one: the first twelve are below, the others are texts in arcs2.js, arcs3.js and arcs4.js.
   - Up to five arcs run at once, and contestants in the player's team tend to go first. An episode (from episode 2) has at most one arc scene before the event, and one from another story after it. The second scene of a
     chapter opens the very next episode if it can. A new chapter needs a season change after the last one ended.
   - If the lead or the friend is dead or in the Loser Box, the arc waits. Only when the friend is gone for two whole
     seasons does someone else step in: the lead tells them the story first, and MEMO lines name the old friend.
   - alt = lines for one friend only ('scene.line', counted from 0), so the friend sounds like themselves.
   - What happened to the lead last season matters: a chapter opens differently if they were voted out or won.
   - When an arc is finished the lead has changed for good: some of their usual lines are replaced (AFTER).
   - The older, shorter side stories (STORY.arcs, pop_arcs) carry on as before.
   Save: pop_carcs = {v, arcs:{id:{i (next scene), b (friend), s (season this chapter began), n (order last moved),
     w (season the friend was first missing), o (the friend before this one), e (episode key), log:[[scene, season, episode, friend]]}}, n, prev:{num,out,win}}.
     A scene only counts once its last line has been shown. Read with defaults, never cleared (SAVES.md).
   Used by the recap: CARCS.recap(n), see the bottom of the file.
   Writing rules: no all caps, no abbreviations; the scenes can happen anywhere (they use the current hangout). */
(function(){
const G=()=>window.__game;
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const WANT=5,EPI=6;

/* A = the lead, B = the friend, H = the host. "=A:" says the line exactly as written (no speech quirk).
   ch: chapter names. s: the seven scenes, t = what the recap says about it. box / won: how a new chapter opens
   if the lead was voted out, or was on the winning team, last season. */
const ARCS=[
{id:'sock',memo:{'4.2':'A: It looked so sad. So I told it what {O} once told me. That somebody saved it a seat.'},lead:'Sock',title:'One of a Pair',friends:['Shadow Horse','Magnet','Bucket','Teapot'],
 alt:{Bucket:{'2.4':'B: Oh, Sock. *sniff* Come here. I have room.','3.2':'B: *sniff* You missed breakfast. I saved you a seat. I always save you a seat.'},Teapot:{'3.2':'B: You missed breakfast, dear. Your cup is still warm. I always keep you a seat.'},Magnet:{'3.2':'B: You missed breakfast! I sat on two chairs, so that nobody could take yours! I do it every day!'}},
 boxAlt:{2:['A: They came to visit me. Through the lid of the box. I heard them before I saw them.']},wonAlt:{2:['A: We won last season. I hardly noticed. I was looking at the calendar.'],4:['A: We won last season, and I looked at the crowd, and I was not searching for anyone.']},
 ch:['The Letter','The Other Sock','A Whole Sock','Lost and Found'],
 box:['A: I had a lot of time to think in the Loser Box. It is very dark in there. Like a dryer.'],
 won:['A: We won last season, and I still looked for my pair in the crowd.'],
 s:[
 {l:['A: {B}, a letter came for me. An actual letter.','B: Who is it from?','A: "Dear Sock. I have the same stripes as you. I think I am your other half."','B: Sock! That is what you have been looking for!','A: I know. So why are my toes shaking?','B: You only have one toe.','A: It is shaking a lot.'],
  t:'Sock got a letter from a stranger with the very same stripes.'},
 {l:['A: I wrote back eleven times. I only sent one.','B: What did you say?','A: "Yes, please. When can we meet?"','B: That is perfect. And?','A: We meet as soon as this season is over. What if I am not what they hoped for?','B: Then they will be missing out on a very good sock.'],
  t:'Sock wrote back, and agreed to meet the other sock at last.'},
 {l:['B: Sock! You met your pair! How did it go?','A: They were really nice. Same stripes. Same little hole.','B: So why do you look like that?','A: They already have a pair. They found somebody else years ago. They just wanted to say hello.','B: Oh, Sock.','A: I looked my whole life for one sock, {B}. And I was not even lost to them. I was just over.'],
  t:'Sock finally met the other sock, who had found a new pair years ago.'},
 {l:['B: There you are. Everyone has been looking for you.','A: Why? I am half of nothing now.','B: You missed breakfast. I saved you a seat. I always save you a seat.','A: You do?','B: Every single morning.','A: I spent so long looking for somebody far away. I never noticed who was sitting next to me.'],
  t:'Sock wanted to hide from everyone, until {B} said there had been a saved seat every morning.'},
 {l:['A: {B}, look what I found under the stage. One glove. All by itself.','B: Somebody must have lost it.','A: It looked so sad. So I told it what you told me. That somebody saved it a seat.','B: What is that box for?','A: Lost things. Buttons, keys, one earring. Nobody should have to wait alone.','B: Sock, did you just start a club?','A: I think I did.'],
  t:'Sock started a club for lost things, so that nobody would have to wait alone.'},
 {l:['A: Another letter came. There is room in their drawer. They asked me to move in.','B: Oh. That is what you always wanted. When do you leave?','A: I already answered. I said thank you, and I said no.','B: You said no?','A: I used to think I was half of something. But I am not a half, {B}. I am a whole sock.','B: The best one I know.','A: And I already have a seat at breakfast.'],
  t:'The other sock offered Sock a home. Sock stayed, and decided to be a whole sock instead of half a pair.'},
 {l:['A: The Lost and Found Club has nineteen members now!','B: Nineteen? How many of them can talk?','A: Two. But they are all great listeners. Here, I made you something.','B: A patch? With your stripes on it?','A: Now we match. We do not have to. I just wanted to.'],
  t:'The Lost and Found Club kept growing, and Sock gave {B} a patch with matching stripes.'}],
 after:{pick_me:'Pick me! I am not looking for my other half any more. I am looking for a team!',win:['Nineteen lost things are cheering for me right now!','Look at that. One whole sock did that!'],lose:['We lost. But I know where to find my friends.','That is okay. Somebody saved me a seat.'],returned:['I am back! Did the club miss me?'],revive:['Back! And still a whole sock!'],picked:['A team! I will save everyone a seat!']}},

{id:'toaster',lead:'Toaster',title:'Low Heat',friends:['Brick','Teapot','Bucket','Thimble'],
 alt:{Brick:{'1.5':'B: Then Brick will not tell. Brick and Toaster will fix it together.','3.6':'B: That was not a mistake. That was Toaster being a wall. A good wall.'},Bucket:{'0.5':'B: *sniff* People are a bit scared to sit near you. I was. For one hour.'}},
 ch:['Too Hot','Too Cold','Just Warm','Breakfast'],
 box:['A: They voted me out last season. I did not even yell about it. I yelled about something else.'],
 won:['A: We won last season! I was so happy that I set fire to the confetti.'],
 s:[
 {l:['A: Who moved my chair? Who touched my table? I will find out, and I will pop!','B: Nobody touched it, Toaster.','A: Then why am I the only one sitting here?','B: Well. Last week you shouted at the soup.','A: The soup knows what it did!','B: People are a bit scared to sit near you.','A: Oh. All of them?'],
  t:'Toaster found out why nobody ever sat at the same table: everyone was scared of the shouting.'},
 {l:['A: {B}, read this. I found it stuck to the bottom of me.','B: "Warning. This toaster runs too hot. Please return it to the factory."','A: That is me. I am a mistake with a plug.','B: It is only a sticker.','A: It is an official sticker! They knew I was broken before I even got out of the box!','B: Then we keep it between us. And we work on it together.'],
  t:'Toaster found a factory warning sticker, and started to believe that being angry meant being broken.'},
 {l:['B: Good morning, Toaster. Are you feeling all right?','A: I am completely fine. I have decided never to be angry again.','B: Your toast is still bread.','A: It is calm toast.','B: It is cold, Toaster.','A: Nobody is scared of cold.'],
  t:'Toaster gave up being angry completely, and went cold.'},
 {l:['H: {B}, your breakfast is cancelled. Budget cuts.','B: Oh. All right. I suppose I was not that hungry.','A: Now wait just one minute! {B} has been up since dawn helping everyone! That is not fair!','H: Fine, fine! Breakfast is back on!','B: You got angry. For me.','A: I did. And nothing burned down.','B: That was not a mistake, Toaster. That was brave.'],
  t:'Toaster got angry again, but this time to stand up for {B}, and it helped.'},
 {l:['A: The factory wrote to me. They have a new part. It takes all the heat out, forever.','B: Forever? You would never shout again?','A: I would never burn anything again. I would never make anything warm again, either.','B: What are you going to do?','A: I do not know. Last year I would have said yes before you finished reading.'],
  t:'The factory offered Toaster a part that would take the heat away forever.'},
 {l:['A: I sent the part back.','B: You did?','A: I am not broken. I am warm. Sometimes I am very, very warm. But I get to choose the setting now.','B: And what is the setting today?','A: Golden brown. Sit down, {B}. I made toast for everybody.','B: Toaster, look behind you. The whole table is full.','A: I am not crying! It is steam!'],
  t:'Toaster sent the part back and made toast for everybody. For once, every chair at the table was taken.'},
 {l:['A: Breakfast is at eight. There is a line. There has never been a line!','B: Somebody spilled jam on you.','A: I saw that. I counted to four.','B: Only four?','A: I used to need a thousand.'],
  t:'Breakfast at Toaster\'s table became the busiest spot on the show.'}],
 after:{pick_me:'Pick me! I run hot, but I choose the setting now!',win:['Golden brown! That is how you do it!','We won! Toast for everybody!'],lose:['I am angry. I am counting. One, two, three, four. Okay. Good game.','We lost, and I am only a little bit smoky about it.'],returned:['I am back! Who wants breakfast?'],revive:['Back, and nicely warmed up!'],picked:['Good choice! I will bring the toast!']}},

{id:'banana',lead:'Banana',title:'The Last Laugh',friends:['Cheese','Thimble','Plunger','Pizza Slice'],
 alt:{Cheese:{'3.4':'B: I am looking. I have spots too, you know. People pay extra for them. You are still you.'},Thimble:{'3.4':'B: I am looking. I look at everything. It is one spot. You are perfectly safe, and you are still you.'}},
 ch:['Crying Wolf','The Brown Spot','No Joke','Sweeter'],
 box:['A: I told jokes in the Loser Box all last season. It was a tough crowd. It was a box.'],
 won:['A: We won last season, and I made the whole team laugh. So why did it feel so quiet after?'],
 s:[
 {l:['A: Help! {B}! I am stuck! I am really stuck!','B: Very funny, Banana.','A: No, really! My peel is caught in the door!','B: That is what you said yesterday. And the day before.','A: Yesterday was a joke! Today is a door!','B: See you later, Banana.','A: {B}? Hello? Anybody?'],
  t:'Banana got stuck for real, but had joked so often that nobody believed it.'},
 {l:['B: You were in that door for three hours? Why did you not say so?','A: I did say so. You laughed. That is usually the good part.','B: I am sorry. I honestly could not tell.','A: Nobody can. I checked. I asked six of you if I ever say anything true.','B: And what did they say?','A: They laughed.'],
  t:'Banana realised that nobody could tell the jokes from the truth any more.'},
 {l:['A: Knock knock! Who is there? Not a brown spot! Ha! Moving on!','B: What brown spot?','A: I said not a brown spot. It is a joke. Look over there!','B: Banana, are you hiding something under that hat?','A: Yes! Another hat!'],
  t:'Banana found a brown spot and covered it up with jokes, and with several hats.'},
 {l:['B: Banana. No jokes for one minute. What is wrong?','A: I have a brown spot. Bananas get them, and then they get more, and then nobody wants them any more.','B: Is that why you are always joking?','A: If everybody is laughing, nobody is looking.','B: I am looking. You are still you. With one spot.','A: Do not tell the others. Please. That was not a joke.','B: I know. I could tell.'],
  t:'Banana told {B} the truth about the brown spot. It was the first secret that was not a joke.'},
 {l:['A: I want to tell everyone. About the spot. With no punchline.','B: That is brave. What will you say?','A: I practised. "Hello. I am Banana. I have a brown spot and I was scared." Then I fall over a bucket.','B: Without the bucket.','A: Without the bucket. That is the scariest part.'],
  t:'Banana decided to tell everybody the truth, with no punchline.'},
 {l:['A: I told them. The whole cast. No jokes, no hats, no bucket.','B: And did anyone laugh?','A: No. They told me theirs. Somebody has a dent. Somebody has a squeak. We were there for an hour.','B: So nobody was only laughing at you.','A: And then I got stuck in the door again. I said help, one time, and eleven of you came running.','B: We believed you.','A: Best thing anyone ever said to me. And it was not even funny.'],
  t:'Banana told the whole cast the truth. The next time Banana called for help, eleven friends came running.'},
 {l:['A: I have four spots now. Do you know what that means?','B: What does it mean?','A: I am getting sweeter! It is a scientific fact! Ask any baker!','B: Was that a joke?','A: That one was both. I can do both now.'],
  t:'Banana got a few more spots, and was proud of every one.'}],
 after:{pick_me:'Pick me! That is not a joke. The next thing I say might be, though!',win:['More spots, more sweetness, more winning!','We won! And I am completely serious!'],lose:['That one hurt. See? I can say it without a punchline.','We lost. Fine. But I still have my best jokes left.'],returned:['I am back! For real! You can check!'],revive:['Back again, and sweeter than ever!'],picked:['You picked me? You will not regret it. True story!']}},

{id:'remote',lead:'TV Remote',title:'Final Answer',friends:['Thimble','Computer Monitor','TV','Paperclip'],
 alt:{Paperclip:{'1.4':'=B: I am asking.','2.4':'=B: Not choosing was a choice too. I know about that one.','3.5':'=B: That is all right. Now you know where it is.'},TV:{'2.4':'B: And so we learn that standing still is also a direction.'}},
 ch:['The Offer','Too Late','One Button','Lunch'],
 box:['A: They voted me out last season. It was almost nice. For once, somebody else decided.'],
 won:['A: We won last season! Or was I happier the season before? No, this one. Probably.'],
 s:[
 {l:['A: {B}, a big new television wrote to me. It wants a remote. It wants me.','B: You would leave the show?','A: Yes. No. It has a sofa! But you are here. But there is a sofa!','B: When do you have to answer?','A: By the end of the season. That is plenty of time to decide. Or no time at all.'],
  t:'TV Remote was offered a cosy new home with a big television, and could not decide.'},
 {l:['B: So, have you decided yet?','A: I made a list. Reasons to go, and reasons to stay. Then I mixed up the lists.','B: What do you want, though?','A: Nobody ever asks me that. They just press a button.','B: I am asking.','A: I honestly do not know. That is the scary part.'],
  t:'{B} asked what TV Remote truly wanted, and TV Remote had no answer.'},
 {l:['B: TV Remote! What did you tell the television?','A: Nothing. I was still deciding, and then the season was over. They picked another remote.','B: Are you sad about it?','A: I do not even know if I wanted it! And now I never will!','B: So not choosing was a choice too.','A: It was the worst one, {B}. And I did not even get to press it.'],
  t:'TV Remote waited too long, and the new home went to somebody else.'},
 {l:['A: I peeled the tape off my back today. There is a button under there. I never knew.','B: What does it say?','A: It says "OK". That is all. I have spent my whole life pressing next, next, next.','B: What happens if you press it?','A: Then whatever I am looking at, I keep. I am not ready to press it.','B: That is all right. Now you know where it is.'],
  t:'Under some old tape, TV Remote discovered a button for keeping what you have.'},
 {l:['A: They wrote again. The other remote did not work out. The sofa is mine if I want it.','B: A second chance! Do you need a list?','A: No list. I went and sat by myself, and I asked what I want.','B: And?','A: I want to tell everybody at the same time. So I cannot change it seven times on the way.'],
  t:'TV Remote got a second chance at the new home, and this time did not make a list.'},
 {l:['A: Everyone, I have decided. I am staying. Final answer.','B: Are you sure? Wait. I should not ask you that.','A: You can ask. Go on.','B: Are you sure?','A: Yes. I looked at all of you, and I pressed the button. The one that means keep.','B: It has been ten whole seconds, and you have not changed your mind!','A: I know. It feels amazing.'],
  t:'TV Remote pressed the button and chose to stay. It was the first decision that never got changed.'},
 {l:['B: What do you want for lunch?','A: Soup.','B: That took you one second!','A: I know what I like now. Soup.','B: And for dessert?','A: Cake. No, pie. No, cake! Oh well. Nobody is perfect.'],
  t:'TV Remote picked a lunch in one second flat. Dessert took a little longer.'}],
 after:{pick_me:'Pick me. Final answer!',win:['We won! I am keeping this one!','I chose this team, and I chose right!'],lose:['We lost. I still would not switch teams.','Not my favorite episode. I am staying anyway.'],returned:['I am back. I decided to be.'],revive:['Back on! And staying on this channel!'],picked:['Yes. That is my answer. Yes!']}},

{id:'trophy',lead:'Trophy',title:'The Empty Plaque',friends:['Tape Measure','Scissors','Mug','Plunger'],
 alt:{Scissors:{'3.3':'B: Nobody laughed. I was ready to. Then I saw them all on the floor, looking for your tiny screws.'}},
 ch:['The Blank Spot','The Champion Alone','A Name to Put There','Best in Show'],
 box:['A: I was voted out last season. Me. We will not be engraving that anywhere.'],
 won:['A: I was on the winning team last season. Naturally. So why do I still not have a name on me?'],
 s:[
 {l:['B: Trophy, what does your plaque say? I never noticed before.','A: Nothing! I mean, it says champion! In very small letters!','B: It looks blank to me.','A: It is polished! That is what winning looks like up close! Stop looking!','B: Are you standing with your back to the wall on purpose?','A: Champions stand wherever they like.'],
  t:'{B} noticed that the plaque on Trophy was completely blank.'},
 {l:['A: Close the door. You cannot tell anybody this.','B: I promise.','A: I was made for a contest, and it rained. They called it off. Nobody won me. They put me in a cupboard.','B: So you have never actually been won?','A: I have never been anybody\'s, {B}. I am a very shiny cup.'],
  t:'Trophy admitted a secret to {B}: the contest was called off, and nobody ever won that trophy.'},
 {l:['A: This season I will win everything. By myself. Then I can put my own name on it.','B: This is a team show, Trophy.','A: Teams are for people who already have a name on their plaque.','B: You did not pass the ball to anyone in practice.','A: Because I am the champion!','B: You were standing there alone.','A: Champions often are.'],
  t:'Trophy tried to win everything alone, to earn a name on the plaque.'},
 {l:['A: They all know, do they not? About the plaque.','B: It fell off in practice. Everybody saw.','A: Then go on. Laugh.','B: Nobody laughed. They were crawling around on the floor for an hour, looking for the tiny screws.','A: For my screws? Even after how I have been?','B: Every last one. Here.'],
  t:'The blank plaque fell off in front of everyone. Nobody laughed; they helped find the screws.'},
 {l:['B: You let somebody else go first today. You cheered for them, too.','A: I was clearing my throat.','B: You shouted "You can do it"!','A: And they did it. Did you see their face? I have stood on a hundred shelves, and nobody ever looked at me like that.','B: Like what?','A: Like I had given them something.'],
  t:'Trophy cheered for a teammate for the first time, and liked it better than winning.'},
 {l:['A: I had the plaque engraved. Go ahead. Read it.','B: That is my name. And everyone else on the show. How did you fit them all on?','A: Very small letters. Real ones this time.','B: But where is your name?','A: I am a trophy, {B}. I was never supposed to have my own name on me. I was supposed to be for somebody.','B: And you picked all of us.','A: Do not make me say it twice. I will rust.'],
  t:'Trophy had the plaque engraved at last, with the names of everybody on the show.'},
 {l:['A: I am giving out awards this season. Best Try. Loudest Fall. Nicest Hat.','B: Do I get one?','A: Most Patient. You earned that one several seasons ago.','B: And what does the champion get?','A: The champion gets to hand them out.'],
  t:'Trophy began handing out awards, and {B} was named Most Patient.'}],
 after:{pick_me:'Pick me. I would like to win this one for somebody else.',win:['We won! All of our names go on this one!','That was a team effort. Yes, I said team.'],lose:['We lost, and I still have an award for Best Try.','They earned it. I should know. I am an expert.'],returned:['I have returned, and I brought awards.'],revive:['Polished and back with my team!'],picked:['Thank you. I will make room on the plaque.']}},

{id:'host',lead:null,title:'The Last Page',friends:['Stamp','Calculator','Sticky Note','Thimble','Teapot'],
 ch:['Running Out','The Quiet Office','A New Page','Day Off'],
 box:[],won:[],
 s:[
 {l:['B: Clipboard, are you all right? You are writing very small today.','H: I am saving space. It is nothing.','B: How many pages do you have left?','H: Enough. Some. Nine.','B: What happens to a clipboard with no paper?','H: Then it is just a board. Next question.'],
  t:'{B} found out that Clipboard was running out of paper.'},
 {l:['B: What is that page at the very bottom? The old yellow one.','H: Do not read that.','B: "Application to be a contestant. Name: Clipboard." You wanted to play?','H: A long time ago. They said I was too organised to be interesting. They gave me a pen, and told me to keep score.','B: You never told us.','H: You never asked. Nobody asks the host.'],
  t:'At the bottom of the pile was an old secret: Clipboard once applied to be a contestant, and was turned down.'},
 {l:['H: I have had an offer. The dentist down the road needs a clipboard.','B: A dentist? But what about the show?','H: It is quiet there. Nobody explodes. They have a fish tank, {B}.','B: Would you miss us?','H: I would miss some of you. I have a list. It is a short page.'],
  t:'Clipboard got a job offer from a quiet office with a fish tank, and was tempted.'},
 {l:['B: I heard you practising in the hallway. You were saying goodbye.','H: I was testing my voice.','B: You said everybody\'s name. You even remembered what we are all scared of.','H: That is just good record keeping.','B: You cried at number twelve.','H: Number twelve is a very sad number.'],
  t:'{B} caught Clipboard practising a goodbye speech with every single name in it.'},
 {l:['H: This is it. The last page. After this one, I go to the dentist.','B: Then do not write on it yet. Give us one more episode.','H: Why? What are you all whispering about?','B: Nothing! It is a surprise. I mean, it is nothing.','H: I have hosted this show for a very long time, and nothing here has ever been nothing.'],
  t:'Clipboard was down to the very last page, and the cast was planning something in secret.'},
 {l:['B: Close your eyes. Okay. Now open them.','H: Is that paper?','B: We made it. Everyone did a page. Some have drawings. One has a bite in it. There are three hundred.','H: You made me three hundred pages?','B: And one more on the top. Read it.','H: "Application to be our host. Approved." You all signed it.','B: Everybody did. So, what do we tell the dentist?','H: Tell them I already have a job. Now line up! We are four minutes behind!'],
  t:'The cast made Clipboard three hundred new pages. Clipboard turned down the dentist and stayed.'},
 {l:['H: I took a day off yesterday. A real one.','B: You did? How was it?','H: It lasted four minutes. Then I worried that you would all fall into something.','B: We did, actually.','H: I knew it. I wrote it down in advance.'],
  t:'Clipboard took a real day off. It lasted four minutes.'}],
 after:null},

{id:'evilcat',lead:'Evil Cat',title:'The Hundredth Plan',friends:['Pigeon','Mug','Banana','Cheese'],
 alt:{Pigeon:{'3.3':'B: Is it the League? Or is it the card? I liked the card. Is there any bread?'},Banana:{'3.3':'B: So which one is it? The League, or liking the card? No jokes. I am asking.'},Mug:{'3.3':'B: Is it the League? Or is it that you liked the card? It is the card! You liked the card!'}},
 ch:['Ninety-Nine Failures','An Accidental Hero','The Double Cross','Plan One Hundred and One'],
 box:['A: Last season they put me in a box. I am a cat. Joke is on them. I loved the box.'],
 won:['A: We won last season. Victory was mine. And, technically, some other people\'s.'],
 s:[
 {l:['A: Ninety-nine evil plans, {B}. Do you know how many of them worked?','B: Fifty?','A: Zero. One of them made somebody a nice lunch.','B: Maybe you need some help?','A: Every great villain has a partner. Congratulations. You are hired.','B: Do I get paid?','A: In fear.'],
  t:'Evil Cat counted ninety-nine failed plans, and hired {B} for the hundredth.'},
 {l:['A: Behold! Plan one hundred! A giant net. It drops, and everyone is trapped, and I laugh.','B: Where do I stand?','A: Next to me. Not under it. I do not want you to get hurt.','B: That was nice of you.','A: It was a safety instruction! Do not write that down!'],
  t:'Evil Cat built a giant net for the hundredth plan, and was careful that {B} stayed safe.'},
 {l:['B: Evil Cat! The stage light fell, and your net caught it! It was right above everybody!','A: My net was for catching everybody!','B: You saved the whole cast! They are making you a card!','A: No. No card. Tell them it was evil.','B: It has a heart on it. And a paw print.','A: That is my brother. He signs everything.','B: Shall I throw it away?','A: This is the worst day of my life. Put it by my bed.'],
  t:'The evil net accidentally saved the whole cast from a falling light, and they made Evil Cat a card.'},
 {l:['A: The League of Villains has written to me. I am suspended.','B: What for?','A: "For heroism." They have seen the card. All of my evil, gone.','B: Are you upset about the League? Or are you upset that you liked the card?','A: I refuse to answer that. It is a very well drawn heart.'],
  t:'The League of Villains suspended Evil Cat for being a hero.'},
 {l:['A: The League will take me back. There is one condition. I have to ruin this show, from the inside.','B: You are not going to do it. Are you?','A: It is all I ever wanted, {B}. A cape. A chair that spins.','B: And us?','A: Do not look at me with that face. I have to think, and your face makes it difficult.'],
  t:'The League offered to take Evil Cat back, in exchange for ruining the show.'},
 {l:['B: Evil Cat! There are nine villains hanging in your net!','A: Ah. Yes. The League came to watch me betray you.','B: So you betrayed them instead!','A: It was the most evil thing I have ever done. And plan one hundred finally worked.','B: You picked us!','A: I am still evil. Let us be very clear. I am just evil on your side.'],
  t:'Evil Cat trapped the whole League in the net. Plan one hundred worked, and it saved the show.'},
 {l:['A: Plan one hundred and one. We lure {B} into a dark room, and then everyone jumps out. My brother is already behind the curtain. I can see his tail.','B: I am right here. Is this a surprise party?','A: It is an ambush! With cake!','B: That is a surprise party.','A: Mwa-ha-meow. You will never see the candles coming.'],
  t:'Plan one hundred and one turned out to be a surprise party for {B}.'}],
 after:{pick_me:'Pick me. I am extremely evil, and I am on your side.',win:['Another plan works! That makes two! Mwa-ha-meow!','Victory. For all of us. Tell no one I said that.'],lose:['Failure number one hundred. I have had worse.','They will pay. I shall send them a card.'],returned:['I have returned. The box was lovely.'],revive:['Did you miss me? You made a card. I saw it.'],picked:['Wise. My team is under my protection. I mean, my control.']}},

{id:'bucket',lead:'Bucket',title:'Something Growing',friends:['Shadow Horse','Umbrella','Plunger','Magnet'],
 memo:{'2.0':'A: {B}, come and look. This is where I cried all night.','2.1':'B: {O} told me about that. {O} said their feet were wet for a week.'},
 ch:['Holding It In','The Seedling','The Storm','The Garden'],
 box:['A: *sniff* I cried so much in the Loser Box last season that it floated.'],
 won:['A: *sniff* We won last season, and I cried on the prize.'],
 s:[
 {l:['B: Bucket? You have not cried all day.','A: I am not going to cry any more. Not ever.','B: You are making a sloshing noise.','A: I am tired of being the one who cries. Everybody sighs when I start. I heard them.','B: Where is it all going, though?','A: Up. It is going up.'],
  t:'Bucket was tired of being the one who cried, and decided to hold every tear in.'},
 {l:['A: {B}? I think I am full.','B: Bucket, let it out! It is all right!','A: I cannot! If I start, I will never stop!','B: Then I will wait here until you do stop. Even if it takes all night.','A: *cries for a very, very long time*','B: See? It stopped. And I am still here. A little bit damp.'],
  t:'Bucket overflowed, and {B} stayed until the very last tear.'},
 {l:['A: {B}, come and look. Remember where I cried that night?','B: How could I forget? My feet are still wet.','A: There is something green there.','B: That is a plant! A tiny one!','A: There was only dust there before. Did I do that?','B: I think you watered it, Bucket.'],
  t:'Something green began to grow in the very spot where Bucket had cried.'},
 {l:['A: This is Drip. I put it in a little pot. I tell it about my day.','B: And then you cry on it?','A: Only a bit. It likes the sad days best. It grew a leaf on Tuesday.','B: You are smiling and crying at the same time.','A: I know. I did not know you were allowed to do both.'],
  t:'Bucket named the little plant Drip, and watered it with every sad day.'},
 {l:['B: Bucket, wait! There is a terrible storm coming tonight. We are all staying inside.','A: Drip is outside.','B: You are scared of thunder. You are scared of clapping!','A: I am scared of all of it. *sniff* I am going anyway.','B: Then take my blanket. And Bucket? Come back.'],
  t:'A storm was coming, and Bucket, who was scared of everything, went out into it to protect Drip.'},
 {l:['B: Bucket! You were out there all night! Are you all right?','A: I turned upside down and sat over Drip. The thunder was so loud. I cried the entire time.','B: You must have been so scared.','A: I was. And I stayed. Look, {B}.','B: It has a flower.','A: *sniff* I used to be sorry every time I cried. I am not sorry any more.'],
  t:'Bucket sheltered Drip through the whole storm. In the morning there was a flower, and Bucket was not sorry for crying any more.'},
 {l:['A: Drip has eleven little ones now. It is a proper garden.','B: And who is that sitting in the middle of it?','A: Somebody who had a bad day. They come here now, when they need to cry.','B: What do you tell them?','A: I tell them that it helps things grow.'],
  t:'Bucket\'s garden became the place where anyone could go and cry.'}],
 after:{pick_me:'*sniff* Pick me. I cry, and I stay anyway.',win:['*happy sob* The garden is going to hear all about this!','I cried the whole way, and we won!'],lose:['*sniff* That is all right. It helps things grow.','We lost. The plants will be very well watered tonight.'],returned:['*happy sob* I am back! Did somebody water Drip?'],revive:['I am back! *happy sniff* And I am not sorry!'],picked:['*sniff* You picked me! I will be brave and wet!']}},

{id:'umbrella',lead:'Umbrella',title:'Chance of Sun',friends:['Bucket','Pizza Slice','Calculator','Teapot'],
 ch:['The Doom List','The Day It Was Windy','The Downpour','Picnic Weather'],
 box:['A: I was voted out last season. I predicted it. I also predicted it for everyone else.'],
 won:['A: We won last season. I have been waiting for something terrible to happen ever since.'],
 s:[
 {l:['A: This will end badly. So will that. And that chair is going to break.','B: Umbrella, how often are you actually right?','A: Always.','B: Then let us write them down. Every single prediction. In a few episodes, we count.','A: Fine. Prediction one. This list will end in disaster.'],
  t:'{B} started writing down every disaster that Umbrella predicted.'},
 {l:['B: I counted the list. You predicted forty-one disasters.','A: And?','B: Three of them happened. One of those was a spoon falling on the floor.','A: It was a very sad spoon.','B: That is thirty-eight times that things were fine, Umbrella.','A: Fine is just the part before it goes wrong. Is it not?'],
  t:'Out of forty-one predicted disasters, only three had come true. Umbrella did not know what to think.'},
 {l:['B: Why do you always expect the worst? Did something happen?','A: It was a sunny day. The first nice one all year. I was not paying attention.','B: And then?','A: One gust of wind. I turned inside out, and I let go. My person ran after me for three whole streets.','B: Did they catch you?','A: No. So now I always pay attention.'],
  t:'Umbrella told {B} about the sunny day when one gust of wind carried everything away.'},
 {l:['A: Today was good. Everybody was happy. I hated it.','B: Because good days scare you.','A: Good days are when you put your guard down. I would rather have a nice, honest storm.','B: What if I hold on to your handle? Just for the good days?','A: The whole day?','B: Even if it is windy.','A: That is the kindest thing I have ever failed to predict.'],
  t:'Good days scared Umbrella the most, so {B} promised to hold on tight through all of them.'},
 {l:['B: Umbrella! The roof is leaking, the lights are out, and everybody is panicking! What do we do?','A: Finally.','B: Finally?','A: I have been getting ready for this my entire life. Candles are in the blue box. Buckets go under the drips. Everyone else, get under me.','B: You are so calm!','A: I have already been scared of this one. I finished years ago.'],
  t:'When disaster really struck, everyone panicked except Umbrella, who knew exactly what to do.'},
 {l:['B: You saved us all last time. And today the sun is out.','A: I noticed. I thought I might open up anyway.','B: In the sunshine? What for?','A: Shade. Somebody always needs a bit of shade. And I wanted to feel it. The sun.','B: Is it nice?','A: It is terrible. It is warm, and there is a breeze, and I never want it to end.','B: I have got your handle.','A: I know you do.'],
  t:'Umbrella opened up on a sunny day, just to feel the sun, while {B} held on to the handle.'},
 {l:['A: I made a prediction this morning. There will be a picnic, and it will be quite nice.','B: Quite nice? From you?','A: I also packed for four different disasters. But I packed the sandwiches on top.'],
  t:'Umbrella predicted a nice picnic, and was right.'}],
 after:{pick_me:'Pick me. I predict it will go quite well. I packed for the other thing too.',win:['A good thing happened, and I am just going to enjoy it.','I predicted this one! I really did!'],lose:['Rain today. It always stops.','We lost. I have been through worse, and I brought a blanket.'],returned:['I am back. The forecast is not bad at all.'],revive:['Back again. Look at that. The sun is out.'],picked:['You picked me? Good. Everybody stay under me.']}},

{id:'calculator',memo:{'3.3':'A: {O} kept my secret. You have kept it too, and you did not even have to. There is no formula for that. So, yes. The answer is yes.'},lead:'Calculator',title:'The Missing Seven',friends:['Umbrella','Stamp','Peanut','Lamp','Brick'],
 alt:{Brick:{'1.0':'B: Seven is stuck. Brick pushed it by accident. It did not go in.','2.4':'B: Tray is lonely. Brick was nearly a doorstop once.'}},
 ch:['A Small Error','No Numbers','The New Keypad','Seven'],
 box:['A: I was voted out last season. I had calculated a two percent chance of that. I would like to discuss those two percent.'],
 won:['A: We won last season. I had predicted it. I had also predicted that we would lose. I am not feeling very exact.'],
 s:[
 {l:['B: Calculator, what is three plus four?','A: That is a silly question. Ask me a different one.','B: It is a very easy question.','A: Exactly! It is beneath me! What is nine times nine? Eighty-one! Goodbye!','B: Did you just run away from a sum?'],
  t:'Calculator ran away from a very easy sum.'},
 {l:['B: It is your seven, is it not? The button is stuck.','A: Please keep your voice down.','B: How long has it been like that?','A: Weeks. Every answer with a seven in it is gone. A calculator that cannot count is not a calculator, {B}. It is a paperweight.','B: Who else knows?','A: Nobody. I calculated what would happen if they did. I did not like the answer.'],
  t:'{B} learned Calculator\'s secret: the seven button was broken, and Calculator was terrified of being useless.'},
 {l:['B: You have not given anyone the odds in days.','A: I have retired from numbers.','B: You are a calculator.','A: I am thinking of becoming a small tray. You could put keys on me.','B: You would hate being a tray.','A: I would be a very accurate one.'],
  t:'Calculator gave up on numbers, and thought about becoming a small tray.'},
 {l:['B: Can I ask you something that is not a sum? Am I a good friend?','A: That does not have a number in it.','B: I know.','A: You kept my secret. You sat with me when I was a tray. There is no formula for that. So, yes. The answer is yes.','B: You worked that out with no buttons at all.','A: I did. How strange. Ask me another one.'],
  t:'{B} asked a question with no numbers in it, and Calculator answered it perfectly.'},
 {l:['A: Good news. They can give me a new keypad. All ten numbers, shiny and perfect.','B: That is wonderful! Why are you not happy?','A: They would have to reset me first. Everything in my memory goes back to zero.','B: Everything?','A: Every season. Every silly question. You, {B}.'],
  t:'Calculator could have a perfect new keypad, but only by forgetting everyone.'},
 {l:['B: Have you decided about the new keypad?','A: I ran the numbers. Perfect sums on one side. All of you on the other side. It was not close.','B: But what about your seven?','A: I have a solution. Ask me what three plus four is. Out loud.','B: What is three plus four?','A: {B}, if you would.','B: Oh! Seven!','A: Correct. You are my seven.'],
  t:'Calculator kept the memories and the broken button. From then on, {B} said every seven out loud.'},
 {l:['A: What is seventy-seven plus seven hundred?','B: Seven! Seven! And, um, seven! Is it a lot of sevens?','A: It is a great many sevens. You are getting faster.','B: What are the odds of that?','A: With you? Very good. I did not even need to check.'],
  t:'Calculator and {B} were doing sums together, with {B} still shouting every seven.'}],
 after:{pick_me:'Pick me. I am missing one number, and I have never been better.',win:['The numbers were good. The friends were better.','A perfect result! Somebody say seven!'],lose:['An error. I have learned to live with those.','We lost. My calculations say it is still worth it.'],returned:['I have returned, with my memory fully intact.'],revive:['Restored! And I remember every one of you!'],picked:['Good choice. I did not even need to calculate it.']}},

{id:'cactus',lead:'Cactus',title:'Keep Out',friends:['Magnet','Bucket','Plunger','Traffic Cone'],
 alt:{'Traffic Cone':{'5.4':'B: Hm. That is something, Cactus. That is really something.'},Bucket:{'5.4':'B: *happy sob* Oh, Cactus.'},Magnet:{'5.4':'B: Oh, Cactus. I want to hug it. I am not going to. I am just going to look.'}},
 ch:['The Sign','The Pot','One Night Only','Please Knock'],
 box:['A: It was nice and dark in the Loser Box last season. I thought I would like it more.'],
 won:['A: We won last season. Everyone hugged. I stood near it.'],
 s:[
 {l:['A: See this sign? It says keep out. I made it myself.','B: Keep out of where?','A: This circle. Around me. It is mine.','B: Okay. I will sit right here, then. Outside of the circle.','A: Why?','B: It is a nice spot.','A: Hm. No talking.'],
  t:'Cactus put up a sign that said keep out, and {B} sat down politely right outside it.'},
 {l:['A: Somebody took my sign.','B: Oh no! So did a lot of people come in?','A: No. That is the thing. It has been gone for three days.','B: And nobody came?','A: Nobody even tried. I did not need the sign. *long pause* You can sit a little closer. If you want.'],
  t:'The sign went missing and nobody came in anyway, which bothered Cactus more than expected.'},
 {l:['B: Cactus, are you leaning?','A: No. The ground is leaning.','B: Your pot is cracking. You have grown too big for it.','A: It is a perfectly good pot. I have always been in this pot.','B: You need somebody to help you move to a bigger one.','A: That means someone picking me up. So, no.'],
  t:'Cactus had outgrown the old pot, but refused to let anybody help.'},
 {l:['A: Do not say anything.','B: You fell over.','A: I have been down here since last night. I was not going to call anyone.','B: I brought the big oven gloves. Can I pick you up?','A: You will get prickled.','B: Probably.','A: *very quietly* Okay.','B: There. New pot. See? Only two prickles, and I hardly felt them.'],
  t:'Cactus fell over, and finally let {B} help, with very big oven gloves.'},
 {l:['B: What is that bump on your head?','A: It is nothing. It is a bud. It is going to be a flower.','B: You are going to bloom?','A: One night. Then it is over. It happens every few years. I usually do it alone, facing a wall.','B: Has anybody ever seen it?','A: No. *pause* Would somebody want to?'],
  t:'Cactus was about to bloom for a single night, something that nobody had ever seen.'},
 {l:['B: Everyone is here. They all came. They are all sitting outside the circle, very politely.','A: That is a lot of people.','B: Do you want me to send them home?','A: No. Tell them they can come closer. All the way in. Mind the spikes.','B: Oh, Cactus. It is beautiful.','A: It is just a flower. *quietly* Thank you for looking at it.'],
  t:'Cactus invited everybody inside the circle to watch the flower open.'},
 {l:['B: You put the sign back up!','A: I did. I changed it. Read it.','B: "Keep out. Mostly. Please knock."','A: Do not make a big thing of it.','B: Knock knock.','A: *sighs* Come in.'],
  t:'Cactus put up a new sign. It said: keep out, mostly, please knock.'}],
 after:{pick_me:'You can pick me. Knock first.',win:['We won. One hug. Mind the spikes.','Good job, everyone. I mean it. Do not make it weird.'],lose:['We lost. You can sit with me, if you want.','Hm. We will get them next time. Yes, I said we.'],returned:['I am back. It was too quiet in there.'],revive:['I am back. I suppose I missed you. A bit.'],picked:['Good. I was hoping you would.']}},

{id:'paperclip',lead:'Paperclip',title:'A Full Stop',friends:['Thimble','Stamp','Teapot','Tape Measure'],
 ch:['Is It a Question?','The Pages','The Answer','Asking on Purpose'],
 box:['A: They voted me out last season? I asked if they were sure? They were very sure?'],
 won:['A: We won last season? I still do not know if I helped?'],
 s:[
 {l:['B: Paperclip, you knew where the path was. Why did you not tell the team?','A: I did tell them? I said it goes left?','B: You said it like a question. So everyone went right.','A: And fell in the mud?','B: And fell in the mud.','A: I was sure, though? Nobody can ever tell when I am sure?'],
  t:'Paperclip knew the right way all along, but said it like a question, so nobody listened.'},
 {l:['A: Clipboard gave me a job? I have to hold these pages together until they are needed?','B: That is a big job. What are they?','A: The very first rules of the show? There is only one copy?','B: Can you do it?','A: I do not know? What if I let go?','B: You are a paperclip. This is exactly what you are made for.'],
  t:'Paperclip was trusted with the only copy of the very first rules of the show.'},
 {l:['A: I let go? I got scared, and I let go, and the wind took them? All of them?','B: The rules? They are gone?','A: I only had one job? One?','B: Then let us go and look.','A: No? It has to be me? I dropped them?'],
  t:'Paperclip panicked and let go, and the pages blew away.'},
 {l:['B: You have been out all night! You are covered in leaves!','A: Forty-one pages? One was in a tree? One was under a very angry goose?','B: You took a page from a goose?','A: I said please? And then I held on?','B: Paperclip, you found every one. You did not let go once.','A: I did not? I really did not?'],
  t:'Paperclip searched all night and found all forty-one pages, even the one under the goose.'},
 {l:['B: Everyone is arguing. Nobody can agree on what the first rule of the show was.','A: I know what it was? I read it? About a hundred times?','B: Then you have to tell them!','A: They will not listen to me? It will come out like a question?','B: Take your time. I will stand next to you.'],
  t:'The whole cast was arguing over the first rule of the show, and only Paperclip knew the answer.'},
 {l:['B: Everybody, quiet, please! Paperclip has something to say!','A: Um? The first rule? It is?','B: You held on to forty-one pages. You can hold on to one sentence.','=A: The first rule is: nobody plays alone.','B: Paperclip. That was a full stop.','=A: Yes. It was.','B: And everyone heard you.','A: Can I sit down now?'],
  t:'In front of everyone, Paperclip said the first rule out loud: nobody plays alone. It was not a question.'},
 {l:['A: What do you think of the new team? Is it going to rain? Did you sleep well?','B: You are back to questions.','A: I like questions? I just like asking them on purpose?','B: And if you are sure about something?','=A: Then I say so.'],
  t:'Paperclip went back to asking questions, but only on purpose.'}],
 after:{pick_me:'Would you like to pick me? I hold on very tightly?',win:['We did it? We did it, and I held on?','Was that brave? I think that was brave?'],lose:['We lost? But nobody played alone?','Shall we try again? I am ready?'],returned:['I am back? Did you miss my questions?'],revive:['Am I back? Good? I had more to say?'],picked:['You picked me? I am glad? I really am?']}}
];
const FIRST=ARCS.map(a=>a.id);
/* the texts of arcs2.js to arcs4.js (the format is explained in arcs2.js) */
const NEWS={};
(window.ARCS_SRC||[]).forEach(src=>{let a=null,q=null;src.split('\n').forEach(l=>{l=l.trim();if(!l)return;let m;
  if(l[0]==='#'){const p=l.slice(1).split('|');a={id:p[0],lead:p[1],title:p[2],friends:p[3].split(','),ch:p[4].split(';'),alt:{},memo:{},safe:{},s:[],box:[],won:[],after:null};q=null;NEWS[a.id]=[];ARCS.push(a)}
  else if(l[0]==='>'){const k=l.indexOf('|');NEWS[a.id].push(l.slice(1,k).trim());q={l:[],t:l.slice(k+1).trim()};a.s.push(q)}
  else if(m=l.match(/^(box|won) (.+)$/))a[m[1]].push(m[2]);
  else if(m=l.match(/^(memo|safe) (\d\.\d) (.+)$/))a[m[1]][m[2]]=m[3];
  else if(m=l.match(/^alt (.+?) (\d\.\d) (.+)$/))(a.alt[m[1]]=a.alt[m[1]]||{})[m[2]]=m[3];
  else if(l.startsWith('after ')){const p=l.slice(6).split(' | ').map(t=>t.trim().replace(/^=/,''));a.after={pick_me:p[0],win:[p[1],p[2]],lose:[p[3],p[4]],returned:[p[5]],revive:[p[6]],picked:[p[7]]}}
  else q.l.push(l)})});
const byId=id=>ARCS.find(a=>a.id===id);

/* ---------- save ---------- */
let S=null;
function load(){if(S)return S;try{S=JSON.parse(localStorage.getItem('pop_carcs')||'null')}catch(e){S=null}
  if(!S||typeof S!=='object'||Array.isArray(S))S={v:1};if(!S.arcs||typeof S.arcs!=='object')S.arcs={};S.n=S.n||0;
  for(const id in S.arcs){const x=S.arcs[id];if(!x||typeof x!=='object'){delete S.arcs[id];continue}x.i=x.i||0;x.log=Array.isArray(x.log)?x.log:[]}
  return S}
function save(){try{localStorage.setItem('pop_carcs',JSON.stringify(S))}catch(e){}}

/* ---------- who is around ---------- */
const by=n=>n?G().byName(n):null;
const nameOf=n=>{const c=by(n);return c?c.name:n};
const here=c=>!!c&&!c.dead&&G().active().includes(c);
const leadOk=a=>{if(a.lead)return here(by(a.lead));const s=G().SEA;return!(s&&(s.sub||(s.plan&&s.plan.sub&&s.plan.sub.ep===s.ep)))};/* the host's own story waits while a guest hosts */
const POOR=['forgetful','villain','schemer','creepy','monster','emoji','hyper','loud','disagreeable','narrator'];/* not who you tell your troubles to */
const talks=c=>!G().VOICE[c.n]&&!G().RULES[c.n];
const met=(a,b)=>!a||!window.CAST||!CAST.met||CAST.met(a,b);
function friendFor(a){const L=load().arcs,lead=by(a.lead),busy=new Set();
  for(const id in L){const q=byId(id);if(q&&id!==a.id&&L[id].i<EPI){if(q.lead)busy.add(q.lead);busy.add(L[id].b)}}
  const ok=c=>here(c)&&c!==lead&&!busy.has(c.n),pref=a.friends.map(by).filter(ok),kind=G().active().filter(c=>ok(c)&&talks(c)&&!(G().TAGS[c.n]||[]).some(t=>POOR.includes(t)));
  const m=c=>met(lead,c),sw=lead&&window.BONDS&&BONDS.sweet?by(BONDS.sweet(lead.n)):null;if(sw&&ok(sw)&&talks(sw))return sw;return pref.find(m)||(kind.some(m)?rnd(kind.filter(m)):null)}/* only somebody they know. Otherwise the story waits. */

/* ---------- playing ---------- */
const chOf=i=>i>=EPI?3:i>>1;
function toLines(raw,cs,o){const g=G(),nm=k=>k==='A'?(cs.A?cs.A.name:'Clipboard'):k==='O'?o||'Somebody':cs.B.name;
  return raw.map(r=>{const plain=r[0]==='=';if(plain)r=r.slice(1);const k=r[0],who=k==='H'?'host':k,t=r.slice(3).replace(/\{([ABO])\}/g,(m,q)=>nm(q));
    return{who,say:who==='host'?g.hostTx(t):plain?(cs[k]&&g.RULES[cs[k].n]==='emoji'?g.emojiSafe(t):t):g.stut(t,cs[k],1)}})}
/* a ribbon along the top names the story and the chapter */
function ribbon(a,i){const who=a.lead?nameOf(a.lead):'Clipboard',c=chOf(i),t=`${who}: ${a.title}`,u=(c===3?'Epilogue: ':`Chapter ${c+1}: `)+a.ch[c];
  return()=>{const{shp,rr,txt,g}=G();g.font='20px "Patrick Hand","Comic Sans MS",cursive';const w=Math.max(g.measureText(t).width,g.measureText(u).width*.85)+60;shp(rr(480-w/2,4,w,50,14),'#7b5cd6',3);txt(t,480,19,20,'#fff','center',4);txt(u,480,40,17,'#ffe9a8','center',3)}}
let LATE='';/* one arc scene before the event, and one after it (late), but never two of the same story */
const key=()=>{const s=G().SEA;return s.num+'|'+s.ep+LATE};
/* does this scene name a contestant who is not around, or who is the friend in it? */
const named=(t,a,b)=>G().ROSTER.some(c=>c.n!==a.lead&&(c.n===b||!here(c))&&new RegExp('\\b'+c.n+'\\b').test(t));
function scene(a,x){const sea=G().SEA,b=by(x.b),cs={};if(a.lead)cs.A=by(a.lead);cs.B=b;const i=x.i,pre=[],old=(o=>o&&o!==x.b?nameOf(o):null)(x.o||x.was),lastT=x.log.length?a.s[x.log[x.log.length-1][0]]:null,last=x.log.length?x.log[x.log.length-1]:null;
  if(x.was&&x.was!==x.b){const o=nameOf(x.was);const quiet=!a.lead||G().VOICE[a.lead]||G().RULES[a.lead]==='emoji'||i===2&&['note','scribble'].includes(a.id);/* leads without words, and two who do not know anybody at that moment */
    pre.push(...(a.id==='teapot'&&i===2?[`H: ${o} is not here. But {B} knows something about that lid.`]:a.lead&&quiet?[`H: ${o} knows this whole story, but ${o} is not here.`,'B: Then I will stay with {A}.']:a.lead?[`A: {B}, can I talk to you? ${o} knows this whole story, but ${o} is not here.`,'B: Then tell me. All of it. From the beginning.',`A: I will. I wish that ${o} could see how it turns out.`]:[`B: ${o} asked me to keep an eye on you, Clipboard. I know the whole story.`,'H: Did they now?']))}
  if(i>0&&i<EPI&&i%2===0&&a.lead&&!x.br&&S.prev&&S.prev.num===sea.num-1){const L=(S.prev.out||[]).includes(a.lead)?(a.boxAlt||{})[i]||a.box:(S.prev.win||[]).includes(a.lead)?(a.wonAlt||{})[i]||a.won:null;if(L){pre.push(...L);x.br=1}}
  /* a story picked up after a break starts with a short reminder */
  else if(lastT&&last&&(i%2?last[1]!==sea.num||sea.ep-last[2]>1:i<EPI))pre.unshift('H: Last time: '+lastT.t.replace(/\{B\}/g,nameOf(last[3])));
  const alt=(a.alt||{})[x.b]||{},memo=old?a.memo||{}:{},safe=a.safe&&named(a.s[i].l.join(' '),a,x.b)?a.safe:{};
  const lines=toLines([...pre,...a.s[i].l.map((l,k)=>memo[i+'.'+k]||alt[i+'.'+k]||safe[i+'.'+k]||l)],cs,old),num=sea.num,ep=sea.ep,k=key();
  lines[lines.length-1].on=()=>commit(a,x,i,num,ep,cs,k);
  return{id:'carc:'+a.id+'#'+(i+1),bg:G().hang(),free:1,cs,lines,fg:ribbon(a,i)}}
function commit(a,x,i,num,ep,cs,k){if(x.i!==i)return;S.arcs[a.id]=x;x.s=num;x.i=i+1;x.n=++S.n;S.k=k;x.log.push([i,num,ep,x.b]);if(x.was&&x.was!==x.b)x.o=x.o||x.was;delete x.was;delete x.w;save();
  try{G().markSeen('carc:'+a.id+'#'+(i+1));if(cs.A&&window.MEET&&MEET.markMet)MEET.markMet([cs.A,cs.B]);if(cs.A&&window.BONDS)BONDS.gain(cs.A.n,cs.B.n,1,.25)}catch(e){console.error(e)}
  if(x.i===EPI)grown()}
/* The older, shorter side stories about the same thing. Once the long story has begun they stay away. */
const TWIN={toaster:['x4_arc_toaster_calm'],bucket:['arc_bucket_courage'],sock:['arc_sock_pair','x4_arc_sock_letters'],cactus:['x4_arc_one_hug'],evilcat:['x4_arc_villain_league'],
 thimble:['x4_arc_safety_reports'],grin:['x4_arc_grin_daylight'],peanut:['arc_peanut_investigates','x4_arc_spy_camera'],eyes:['x4_arc_spy_camera'],goldfish:['arc_goldfish_name','x4_arc_pet_shop'],hamster:['x4_arc_pet_shop'],
 whistle:['x4_arc_indoor_voice','x4_arc_cheer_squad'],mug:['x4_arc_tea_vs_coffee'],tv:['x4_arc_tv_documentary'],cheese:['x4_arc_cheese_scissors'],hourglass:['x4_arc_tortoise_hare'],kite:['x4_arc_kite_moon'],toilet:['x4_arc_tea_party_war'],glue:['x4_arc_glue_mystery'],tape:['x4_arc_measure_off'],scribble:['x4_arc_fix_scribble'],lamp:['x4_arc_lamp_inventions'],domino:['x4_arc_podium_plan'],cone:['x4_arc_one_lap'],candle:['x4_arc_candle_feud']};
const twinOff=id=>{load();for(const a in TWIN)if(TWIN[a].includes(id)&&S.arcs[a])return true;return false};
const twinOn=id=>(TWIN[id]||[]).some(t=>(G().ARCS||[]).some(q=>q.id===t));
/* Stories that are too alike, or both too heavy, are not open at the same time */
const ROWS=['horse astronaut','candle brick marble horse','goldfish note','battery mug whistle pizza plunger candle','kite magnet','mug mirror grin eyes','whistle goodcat ember hamster marble duck','monitor tv cheese cone tape lamp toilet'].map(r=>r.split(' ')),
 HEAVY='ember grin horse goodcat marble wrench stamp hamster astronaut globe sock'.split(' ');
const clash=id=>{const on=Object.keys(S.arcs).filter(k=>S.arcs[k].i<EPI&&byId(k));return ROWS.some(r=>r.includes(id)&&on.some(k=>r.includes(k)))||HEAVY.includes(id)&&on.filter(k=>HEAVY.includes(k)).length>1};
/* older scenes that do not fit any more from a certain point of a long story on: id: [from scene, scene ids] */
const LATE_OFF={frog:[0,['x1_h2_frog_scissors','x1_h_stage_talent','x3_box_frog','x3_er_frog_greets']],hamster:[6,['x4_m_hamster_share']],lamp:[6,['x2_bake_the_cake_post7','x2_go_kart_grand_prix_pre6','x3_pe_lamp_snowglobe','nr_lamp']],sandwich:[6,['x1_sandwich_hamster_stash','x4_b_sandwich_hamster']]};
/* older scenes that an unfinished or finished story contradicts */
const OLD=/^(x3_ss_sock_magnet|x3_pf_sock_magnet|x3_pe_magnet_sock)$/,SEARCH=/other half|my pair|missing pair|matching sock|sock drawer.*lonely|so lonely/i;
function sceneOff(sc){load();for(const id in LATE_OFF)if(S.arcs[id]&&S.arcs[id].i>=LATE_OFF[id][0]&&LATE_OFF[id][1].includes(sc.id))return true;
  if(S.arcs.glue&&S.arcs.glue.i>=2&&(sc.lines||[]).some(l=>/\blist\b/.test(l.say)&&((sc.roles||{})[l.who]||{}).name==='Glue Stick'))return true;
  const x=S.arcs.sock;if(!x)return false;if(x.i>=4&&OLD.test(sc.id))return true;
  return x.i>=EPI&&Object.values(sc.roles||{}).some(r=>r&&r.name==='Sock')&&(sc.lines||[]).some(l=>SEARCH.test(l.say)&&(sc.roles[l.who]||{}).name==='Sock')}
/* the arc scene for this episode, or null. Nothing is saved until its last line is on screen.
   must=1: only the second half of a chapter that has begun. */
function step(must,late){const g=G(),sea=g.SEA;if(!sea||sea.ep<2)return null;load();LATE=late?'|late':'';if(S.k===key()||S.k===key().replace('|late','')&&!late)return null;
  const run=[];let live=0,open=0;
  for(const a of ARCS){const x=S.arcs[a.id];if(!x||x.i>=a.s.length)continue;const ok=leadOk(a),z=x.log[x.log.length-1];if(x.i<EPI){open++;if(ok)live++}if(z&&z[1]===sea.num&&z[2]===sea.ep)continue;
    /* the quiet talk in the middle of a story (scene 4 of 7): never two of them in neighbouring episodes */
    if(x.i===3&&sea.ep<sea.eps&&Object.keys(S.arcs).some(k=>k!==a.id&&S.arcs[k].log.some(q=>q[0]===3&&q[1]===sea.num&&sea.ep-q[2]<2)))continue;
    if(!ok||(x.i%2===0&&(sea.num<=x.s||(x.i<EPI&&sea.ep>=sea.eps))))continue;
    if(here(by(x.b))){if(x.w){delete x.w;save()}}
    else{if(!x.w){x.w=sea.num;save()}if(sea.num<x.w+2)continue;const f=friendFor(a);if(!f)continue;x.was=x.was||x.b;x.b=f.n}
    run.push([x.i%2?0:1,x.n||0,a,x])}
  if(run.length){run.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);if(must&&run[0][0])return null;return scene(run[0][2],run[0][3])}
  if(must||live>=WANT||open>=WANT+3||sea.ep>=sea.eps)return null;
  const busy=new Set();for(const id in S.arcs)if(S.arcs[id].i<EPI)busy.add(S.arcs[id].b);
  const T=g.teams||[],luck=new Map(ARCS.map(a=>[a,Math.random()-((T[0]&&T[0].chars||[]).some(c=>c.n===a.lead)?.5:(T[1]&&T[1].chars||[]).some(c=>c.n===a.lead)?.25:0)]));
  for(const a of ARCS.slice().sort((p,q)=>luck.get(p)-luck.get(q))){if(S.arcs[a.id]||!leadOk(a)||busy.has(a.lead)||twinOn(a.id)||clash(a.id))continue;const f=friendFor(a);if(f)return scene(a,{i:0,b:f.n,s:sea.num,n:0,log:[]})}
  return null}
/* called when a new season starts, with the season that just ended */
function season(prev){load();const p=prev&&prev.sea;if(!p||!p.num)return;const T=prev.teams||[],w=T.length===2&&T[0].score!==T[1].score?(T[0].score>T[1].score?0:1):-1;
  S.prev={num:p.num,out:(p.elim||[]).filter(n=>!(p.dead||[]).includes(n)),win:w>=0?(T[w].chars||[]).slice():[]};save()}

/* ---------- grown: the lead talks differently from now on ---------- */
function grown(){load();const L=G().LINES;for(const a of ARCS){const x=S.arcs[a.id];if(!x||x.i<EPI||!a.after||!L[a.lead])continue;Object.assign(L[a.lead],a.after)}}

/* ---------- for the recap and the Collection ---------- */
/* up to n arcs, the one that moved last first: {id,title,who,done,season,ep,text,past:[{text,season,ep}]}. Only what the player has seen. */
function recap(n=2){load();const out=[];for(const a of ARCS){const x=S.arcs[a.id];if(!x||!x.log.length)continue;
    const L=x.log.filter(q=>a.s[q[0]]).map(q=>({text:a.s[q[0]].t.replace(/\{B\}/g,nameOf(q[3])),season:q[1],ep:q[2]}));if(!L.length)continue;const last=L.pop();
    out.push([x.n||0,{id:a.id,title:a.title,who:[a.lead||'host',x.log[x.log.length-1][3]],done:x.i>=EPI,...last,past:L}])}
  return out.sort((p,q)=>q[0]-p[0]).slice(0,n).map(q=>q[1])}
function collection(){const out=[];for(const a of ARCS)a.s.forEach((q,i)=>{const c=chOf(i);out.push({id:'carc:'+a.id+'#'+(i+1),who:a.lead?[a.lead]:[],
    title:`${a.lead?nameOf(a.lead):'Clipboard'}: ${a.title} (part ${i+1} of ${a.s.length})`,req:c===3?'A season after the story ends':i%2?`After part ${i}`:i?`After part ${i}, in a later season`:a.lead?`${nameOf(a.lead)} is still in the game`:'Clipboard is hosting',
    play:{roles:a.lead?{A:{name:a.lead},B:{}}:{B:{}},lines:q.l.map(r=>{const raw=r[0]==='=';if(raw)r=r.slice(1);return{who:r[0]==='H'?'host':r[0],say:r.slice(3),raw}})}})});return out}

/* who is in a story that hasn't finished (all=1: also every lead whose story has begun) */
function busy(all){load();const o=new Set();for(const a of ARCS){const x=S.arcs[a.id];if(!x)continue;if(x.i<EPI){if(a.lead)o.add(a.lead);o.add(x.b)}else if(all&&a.lead)o.add(a.lead)}return o}
/* what other files need: how far a lead's story is (-1 not begun, 6 ended), and who walks beside whom */
const stage=n=>{load();const a=ARCS.find(a=>a.lead===n),x=a&&S.arcs[a.id];return x?x.i:-1};
const isLead=n=>ARCS.some(a=>a.lead===n);
function friendOf(n){load();const o=[];for(const a of ARCS){const x=S.arcs[a.id];if(!x||!a.lead)continue;if(a.lead===n)o.push(x.b);if(x.b===n)o.push(a.lead)}return o}
/* headlines for the news recap: {text, who, season, ep, big, open?}, every scene the player has seen that is news */
function news(){load();const out=[];for(const a of ARCS){const x=S.arcs[a.id];if(!x)continue;const H=HEAD[a.id]||[];
    x.log.forEach(q=>{const t=H[q[0]];if(t)out.push({text:t.replace(/\{B\}/g,nameOf(q[3])),who:[a.lead||'host',q[3]],season:q[1],ep:q[2],big:q[0]===5?4:q[0]===2||q[0]===3?3:q[0]===6?1:2,mood:q[0]>=4?'happy':q[0]===2?'sad':'surprised',...(q[0]<5&&q===x.log[x.log.length-1]?{open:true}:{})})})}return out}
const HEAD={
 sock:['Sock got a letter from a stranger.','Sock agreed to meet the other sock.','The other sock already had a pair.','{B} had saved Sock a seat all along.','Sock started a club for lost things.','Sock turned down a new home, and stayed.','The club for lost things is growing.'],
 toaster:['Everyone was afraid of Toaster.','Toaster found a factory warning sticker.','Toaster gave up being angry, and went cold.','Toaster shouted to defend {B}.','The factory offered to remove the heat.','Toaster stayed warm, and fed everybody.','Toaster now runs the busiest table.'],
 banana:['Banana got stuck. Nobody believed it.','Nobody can tell when Banana is serious.','Banana is hiding something under that hat.','Banana told {B} about the brown spot.','Banana plans to tell the truth.','Banana told everyone the truth. No joke.','Banana has more spots, and is proud.'],
 remote:['A big television wants TV Remote.','TV Remote still cannot decide.','TV Remote waited too long.','TV Remote found a secret button.','TV Remote got a second chance.','TV Remote decided to stay. Final answer.','TV Remote chose lunch in one second.'],
 trophy:['The plaque on Trophy is blank.','Nobody ever won Trophy.','Trophy tried to win alone.','The plaque fell off. Everyone helped.','Trophy cheered for somebody else.','Everybody is on the plaque now.','Trophy is handing out awards.'],
 host:['Clipboard is running out of paper.','Clipboard once wanted to be a contestant.','A dentist wants to hire Clipboard.','Clipboard is practising a goodbye.','Clipboard is on the last page.','Clipboard is staying. The cast made paper.','Clipboard took four minutes off.'],
 evilcat:['Evil Cat hired {B} for a plan.','Evil Cat built a giant net.','Evil Cat saved everyone by accident.','The villains suspended Evil Cat.','The villains want Evil Cat back.','Evil Cat trapped the villains instead.','Evil Cat threw {B} a party.'],
 bucket:['Bucket has stopped crying.','Bucket overflowed. {B} stayed all night.','Something grew where Bucket cried.','Bucket has a plant named Drip.','Bucket walked out into a storm.','Bucket saved the plant from the storm.','Bucket has a garden for crying in.'],
 umbrella:['{B} is counting the disasters of Umbrella.','Umbrella was wrong thirty-eight times.','The wind once took Umbrella away.','{B} promised to hold on to Umbrella.','Disaster struck. Umbrella stayed calm.','Umbrella opened up in the sun.','Umbrella predicted a nice picnic.'],
 calculator:['Calculator ran away from a sum.','Calculator has lost the number seven.','Calculator gave up on numbers.','Calculator answered without any numbers.','Calculator may have to forget everyone.','Calculator kept the memories, not the seven.','{B} is shouting sevens for Calculator.'],
 cactus:['Cactus put up a sign: keep out.','The sign is gone. Nobody came in.','Cactus is too big for that pot.','Cactus let {B} help. With oven gloves.','Cactus is about to bloom.','Cactus bloomed, and everybody came.','The new sign says: please knock.'],
 paperclip:['Nobody heard that Paperclip was sure.','Paperclip is guarding the first rules.','Paperclip let go, and the pages flew.','Paperclip found every single page.','Paperclip has something to say.','Paperclip used a full stop.','Paperclip asks questions on purpose.']};
for(const id in NEWS)HEAD[id]=NEWS[id];
/* the story of a home (lives.js) waits while the long one is running. The first twelve were written to come before it. */
const homeWaits=n=>{const a=ARCS.find(a=>a.lead===n),i=stage(n);return!!a&&(FIRST.includes(a.id)?i<EPI:i>=0&&i<EPI)};
window.CARCS={homeWaits,ARCS,busy,step,season,recap,news,collection,stage,isLead,friendOf,twinOff,sceneOff,_reset(){S=null}};
try{grown()}catch(e){console.error(e)}
})();
