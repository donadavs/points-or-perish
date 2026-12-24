/* Banter between teammates (Dave, 24 Dec 2026: "banter between members who are on teams and more often the ones who just competed
   in the event, as opposed to two random people").
   After an event, whoever just played it talks it over with somebody from their own team, one of them each time: two or three lines.
   lives.js builds the scene (its 'post_event' case), so it runs through playStory like every other scene and waits for its turn:
   it never starts by itself and never plays over somebody.
   Four lines per contestant, each with two versions divided by " / ". {B} is the teammate they talk to (their traits work here too,
   as in people.js). Keep the order, lives.js reads by position:
    0 I played and we won    1 I played and we lost    2 you played and we won    3 you played and we lost
   Every line has to work as an opener and as an answer, for any event, and for a teammate they hardly know.
   The losing team still has to vote afterwards, so nobody says here who goes home. */
window.BANTER_SRC=`
# Sock
We won, {B}. I kept looking over to see if you were watching. You were. / I won something. I have never been the one who finds the good thing.
I lost it for us, {B}. I am sorry. I will understand if you want to sit somewhere else. / I tried so hard that I have a new hole. It is a small one. Please do not look at it.
You won, {B}. I am going to remember where I was standing when it happened. / I knew that you could. I did not say it out loud, in case it got lost.
You did not lose us, {B}. We are all still here. I counted. / Come and sit by me. It is warmer when you have just lost something.
# Mug
We won! We won, {B}! I am going to run around the building! I will be right back! / I won, and I do not remember any of it! Tell me everything! Talk fast!
I was too fast, {B}! I got to the mistake before anybody else! / We lost! I need a coffee! I need two! You need one too! I will get four!
You won, {B}! I screamed so loudly that my foam came off! / That was the best thing I have seen since breakfast! And I have had five breakfasts!
So we lost! So what! There is always another cup, {B}! / You were great, {B}! You were just great in the wrong order!
# Toaster
We won! I am not smiling, {B}! That is just the glow! / That is what happens when you make me wait my turn, {B}! I win! Loudly!
I lost, {B}, and I am taking it very well! Which one of these chairs is yours? / Do not be nice to me about it! I will pop!
You won! I am so proud that I could kick something, {B}! I already did! / Good! That was good! I do not know what to do with my face when I am not angry!
Nobody says one word to {B} about it! Nobody! I am standing right here! / I am furious, {B}! Not with you! With the floor! It was looking at you!
# TV Remote
We won, {B}. I think I meant to do that. No, I did. I am nearly certain. / I kept thinking that I had picked the wrong moment. It was the right one. Unless it was luck.
I had two ideas, {B}, and I used the other one. / Could we go back to just before I lost? I know which button it is now.
You just decided, and then you did it. {B}, how does that work? / I would watch that again, {B}. And I never want to watch anything twice.
I would have done exactly the same, {B}. Or the opposite. It is hard to say. / We could skip this part and go straight to feeling better. No? All right, we can do it slowly.
# Computer Monitor
We won. Please do not make it a whole event, {B}. It already was one. / I put in an effort, {B}. I hope that nobody expects it to be regular.
I lost. I would like to go to sleep mode now. / I froze, {B}. It happens. Usually somebody turns me off and on again.
That was very good, {B}. I went up a full step in brightness. Do not tell anybody. / You won, so now we can all go and sit down. That is the best thing about winning.
It is fine, {B}. I have watched far worse, and I was paid to look at it. / You lost, and nothing is on fire. I call that an ordinary day.
# TV
Against all the odds, our hero triumphs. The narrator admits that he means himself. / And here we see the champion, {B}, trying very hard to look as if this happens often.
The old fellow returns to his team without the prize. He hopes that somebody has kept his seat. / This part will be cut from the broadcast, {B}. I have friends in the editing room.
Observe {B}, fresh from victory. Notice the shine. It is quite natural. / I have narrated many winners, {B}. I seldom have to stop and clear my throat.
A setback for {B}. But the season is long, and this creature is hardier than it looks. / Even the great ones stumble, {B}. We usually play soft music over it.
# Battery
We won! We won! {B}, jump with me! Higher! I am not even tired! / I had so much left over! I could win it again! Can I win it again!
I ran out, {B}! I never run out! Quick, somebody rub me on a carpet! / I lost! But I lost at full speed! That has to count for something!
You did it, {B}! I felt it from over here! My ends are still tingling! / That was electric! And I should know!
Up you get, {B}! We go again tomorrow! I will bring the charge for both of us! / You gave it everything! I saw it leave! It was beautiful!
# Cheese
We won, {B}! I would say that it was easy, but I was feeling a little bleu. / That, {B}, is what I call a mature performance.
I crumbled, {B}. I did try to hold it together. / Well, that one had holes in it. So do I, so I cannot complain.
{B}, you were the big cheese out there! I am happy to share the title! / I do not want to be too cheesy, {B}, but I may have cried a little whey.
Do not melt on me, {B}. That is my job. / You were under a lot of pressure, {B}. That is how you get the good stuff.
# Teapot
We appear to have won, {B}. I shall try not to whistle about it. / One does not like to boast, {B}. But I was rather good, was I not?
I am afraid that I made a dreadful puddle of it, {B}. Do forgive me. / It went cold on me just when it mattered. One can only apologise, and put the kettle on.
Splendid, {B}! I clapped so hard that my lid came off, and I did not even mind. / How well you did that, {B}. And so politely, too.
Never mind, {B}, dear. It was only a game, and there is still shortbread. / Sit down, {B}. Nobody is to discuss it until you have something warm in your hands.
# Domino
As planned, {B}. I only looked surprised so that they would feel better. / That was the first piece. You will see what it knocks over later.
A small loss, {B}. It is holding up a much larger plan. I will tell you which one when I find it. / I was nine steps ahead. The event had eight.
You won, {B}. I had you down for something else. I will have to redraw everything. / Very neat, {B}. I shall stand you nearer the front next time.
You fell, {B}. Falling is not a failure. It depends entirely on what you hit. / I saw where it started to tip. We will fix it. I have a ruler.
# Kite
We won? I thought that we were still up there. / It just sort of carried me, {B}. I only had to not say no.
I had it, and then there was a cloud, and the cloud was better. / We lost, {B}. It is lighter than winning, if you hold it the right way.
You went right up, {B}. I nearly forgot to come down from watching it. / That was a good wind, {B}. I think that it was you.
Let it blow past, {B}. It is already over the next hill. / You came down a bit hard. The ground does that. It is not personal.
# Thimble
We won, and I still have both of my edges! {B}, this is my best day so far! / I did it safely, {B}. Everybody said that it could not be done safely.
I stopped to check something, {B}. It was fine. That is how we lost. / I knew this could happen. It is on my list. It is on page one.
You won, and you did not trip over anything! {B}, that is two wins! / I watched the whole thing through my fingers, {B}. What I saw was wonderful.
Are you hurt? No? Then we have not lost anything that matters, {B}. / Stay away from the edges for a while, {B}. People wobble when they are sad.
# Stamp
Kindly note, {B}, that we won. I have already marked it as received. / A victory, in good order, and on time. I may have it framed.
I followed every rule, {B}. It turns out that nobody else had read them. / I would like to return this result to the sender.
Approved, {B}. I do not say that lightly. I say it with ink. / First class, {B}. I have not used that one since the spring.
This loss has been filed under things that do not matter, {B}. It is a thick folder. / You made one mistake, {B}. I have looked, and there is no fee for the first.
# Banana
We won! And I only slipped twice! One of those was for you, {B}! / I won by accident! Do not tell them, {B}! They think I practised!
I lost, {B}! But did you hear the laugh? That was a big one! / Well, that split us right down the middle! No? Too soon?
You won, {B}! I had a joke ready for if you lost! Now I have to eat it! / They could not peel their eyes off you! I waited all day to say that!
It is not so bad, {B}! I fall over for a living, and look at me! No, do not look too closely! / Do you want me to fall down the stairs? It always cheers people up!
# Spoon
We won, dear. I shall let other people bring it up. I have asked four of them to. / Between you and me, {B}, I was marvelous. You may repeat that.
You will hear that I lost, dear. You will hear that the sun was in my eyes. I am arranging it now. / I would rather that this stayed between us, {B}. And whoever is behind that door.
Everybody is going to be talking about you, dear. I have given them a head start. / I heard that you were good, {B}. I am the one who said it, but still.
Nobody is saying anything about it, {B}. I went round and checked. Twice. / They will have forgotten by supper, dear. I will give them something else to chew on.
# Toothbrush
We won. {B}, I am filthy, and I do not care. That will wear off in a minute. / A clean win. I could not have borne any other kind.
We lost, and there is something on my handle. I do not know which one to cry about. / I would like to rinse that whole event off, {B}.
Spotless, {B}. I looked for a mark on it, and there was not one. / You won! I would hug you, {B}, once you have washed!
It will come out, {B}. Everything does, if you start early and do not rub. / Hold still. You have a bit of losing on your cheek. There. Gone.
# Umbrella
We won, {B}. I do not trust it. Something is bound to drip. / I brought everything for losing. I have nothing to wear for this.
I said that this would happen, {B}. I was hoping that somebody would argue. / Well, there it is. I felt it coming in my ribs.
You won, {B}. There was a gap in the clouds, and you were standing in it. / I had prepared you a few words for losing. They were rather nice. I will keep them.
Stand under here, {B}. It is what I am for. / It rained on you today. It rains on everybody, {B}. I have kept records.
# Plunger
We won, {B}! See? You were right to let me help! / I just kept pushing, and out it came! A win!
I got stuck, {B}! Me! Of all things! / I tried to help us win, and I helped the wrong ones! They were very grateful!
You did it, {B}! Did you need anything? Water? A chair? Somebody to hold you up? / That was brilliant! I did not help at all! I did not know that I could enjoy that!
Come here, {B}! Whatever is blocked up in there, let it out! / We can fix this! I do not know how! But I have my sleeves up!
# Rubber Duck
Quack! *does a lap of honor around {B}, squeaking at every corner* / *bows so low that it tips over* Squeak!
*lets out one very long, very flat squeak* / Quack. *hides under {B} until everybody has stopped looking*
Quack quack quack! *tries to lift {B} into the air, and cannot, and does not mind* / *throws an armful of bubbles over {B}*
Quack. *gives {B} the good spot in the puddle* / *leans on {B}, and squeaks once, very softly*
# Traffic Cone
We won. I barely moved. I think that was the trick. / They went around me, {B}. People do. This time it helped.
I got there in the end, {B}. The end was some time ago. / We lost. I was going to do something about it. Then it was over.
You went for it, {B}. I got tired watching. In a good way. / Nice one, {B}. I nearly stood up.
You can stop now, {B}. It is allowed. I do it all day. / It is only a loss. You stand still, and it drives past.
# Paperclip
We won? {B}, did we actually win? Should I be doing something with my arms? / I held on? And it worked? I am going to need to sit down?
I am so sorry, {B}? I had a plan, and then I looked at the plan? / Are you angry? You can be angry? Please do not be angry?
You were amazing, {B}? That is not a question, it just came out like one? / I bent a little when you won? I think that it was joy?
It was not your fault, {B}? I wrote down all the reasons? It is quite a long list? / Can I sit with you? I will not say anything? I will just be nervous near you?
# Cactus
We won. No hugs. You would regret it, {B}. / I did that for the team, {B}. Do not make it into a thing.
I lost. Go on, say something nice. See what happens. / I am going to stand over there, {B}. You can stand near there. Not too near.
You were good, {B}. I am only saying it once, and I am saying it quietly. / I clapped, {B}. It hurt. You are welcome.
You lost. I have lost plenty. You dry out, and you keep standing. / Nobody is going to bother you while I am next to you, {B}. That is the point of the needles.
# Lamp
We won, {B}! I invented that, you know! Winning! It is in all of my notes! / A brilliant victory! I would explain how I did it, but I would like to know first!
It did not fail, {B}! We have simply discovered one more way that does not work! / I was ahead of my time! That is why I came in last!
Magnificent, {B}! I shall name something after you! A small something! A switch! / I saw a light go on out there, {B}, and for once it was not me!
A flicker, {B}! Nothing more! Nobody throws out a good bulb for a flicker! / I once had four hundred failures before lunch! You are just getting started!
# Sandwich
We won, {B}. I believe that there is usually a meal after that. / That took a lot out of me. Mostly lettuce.
I was thinking about lunch, {B}. I will be honest with you. I was thinking about lunch the whole time. / We lost. Things look better after something with gravy.
You won that on an empty stomach? {B}, that is the bravest thing I have ever heard. / That was good, {B}. That was second helping good.
You want half of something, {B}. I do not know what yet. I will go and find it. / Losing is like the crust. You get through it, and then it is over.
# Hourglass
We won. That took far too long, {B}, but we won. / Finished, and with time to spare. I will not say what for. I do not have time.
I lost by a second, {B}. I know exactly which second. / Too slow. Me. Too slow. Do not say that to anybody.
You did not waste any of it, {B}. I noticed. I always notice. / Good. Quick. Well done, {B}. That is three compliments, and we have to move on.
It is over, {B}. It is behind us. Look, it is even further behind us now. / You may be sad for one minute, {B}. I am counting. All right, you can have two.
# Tape Measure
We won, {B}, and by a good margin. I will show you. No, further. Further than that. / First place. Say it back to me, {B}. I like how long it is.
It was this close, {B}. Look at my fingers. Now closer. / I want it noted that I lost by the smallest amount there is.
I make that a new record for you, {B}. I will let you have it, since we share a team. / You beat them by a mile, {B}. I do not use that word loosely. I have checked.
You were not far off, {B}. I measured. I would not say so if you were. / That is a short bit of a long season, {B}. I can show you on myself.
# Scissors
We won. I was good. There is no more to it. / That was clean, {B}. Straight through. I enjoyed it, and I do not mind saying so.
I lost it for us. No excuses. I had some, and I cut them. / I was not good enough today, {B}. I would tell you the same.
You were the better one out there, {B}. I would have told you if you were not. / That was good. I am not being nice. I do not know how.
You lost. You were not bad. Both of those are true, {B}. / You went wrong once, near the end. The rest was good. I would keep the rest.
# Candle
They loved me, {B}! Did you see the third row! There was no third row! I felt one! / Victory! Somebody hold me! No, not you, you will catch fire!
Leave me here, {B}! Tell the others that I burned brightly! / I have lost, and the light is all wrong for it! It should be raining!
Oh! {B}! I gasped! I wept! I put out my own flame, and I had to be lit again! / You stole the whole show, {B}! I would be jealous, if I were not so moved!
The great ones all have a flop, {B}! It makes the second act so much better! / Do not hide it! Turn to the light! There! That is a face that has suffered!
# Magnet
We won, {B}! Come here! Oh, you are already here! I did that! / I just thought about all of you, and I went straight to it!
I got pulled the wrong way, {B}! It was only a tin can, but it seemed so lonely! / Can I stand with you, {B}? I do not want to lose anywhere else!
You won, {B}! I was holding on to the bench so that I would not fly over and hug you! / I am stuck on you, {B}! I mean that I am proud! It is also a small problem!
I am not letting go until you feel better, {B}! And I do not get tired! / You do not have to talk, {B}! I am just going to be very close!
# Brick
Brick won! {B}, Brick won! Brick will tell the wall! / Brick did not think. Brick just did. Brick should do that more.
Brick lost. Brick feels heavy. Brick is always heavy, but this is more. / Brick is sorry, {B}. Brick tried hard. Something broke. It was not Brick.
{B} is strong! Strong like wall! Best thing that Brick can say! / Brick shouted for {B}! Brick shouted the wrong name first, but then the right one!
{B} can lean on Brick. That is what Brick is good at. / Wall falls down, {B}. You build wall again. Second wall is better.
# Whistle
We won! I would like to thank the crowd, and the crowd is you, {B}! / Two, four, six, eight! Who just did it? I did! It nearly rhymes!
We lost! But we lost with spirit! Give me an S! No? All right, {B}! / I ran out of puff, {B}! Quick, somebody cheer for me! I cannot do it by myself!
That is my teammate! Everybody! That is my teammate! {B}! Right there! / I have a new cheer, {B}! It is just your name, eleven times!
Shake it off, {B}! Left arm! Right arm! Whatever you have! Shake it! / Win or lose, I have the same cheer for you! It is this loud!
# Feather
*floats up a little, all by itself. There is no wind* / *lands on {B}, very lightly, and stays there. We won*
*sinks more slowly than usual* / *turns over in the air, and lands facing the other way*
*does one slow turn in the air around {B}. It is as close as it gets to shouting* / *brushes {B} on the cheek on the way past*
*settles next to {B}, and says nothing, in exactly the right way* / *stays, although the wind is pulling*
# Glue Stick
We won. I have written the date down, {B}, and who clapped. You clapped. / I remember everybody who said that I could not do it. There were two of them. One was me.
I lost, {B}. It is going on the list. Under my own name, this time. / I will be going over that every night until spring.
I have a second list, {B}. It is a short one. It is for days like this, and you are on it. / I will remember that one, {B}. I am already remembering it.
It is not on the list, {B}. I looked at the list, and I looked at you, and I put the cap back on. / Everybody on this team has lost once. I could tell you the dates. It helps.
# Mirror
I won, and I looked like this while I did it. It hardly seems fair to the others. / Did you see me, {B}? I did. I had a very good view.
I would rather not look at anybody just now, {B}. Least of all me. / Even I have a bad side, {B}. It turns out that it is losing.
Winning suits you, {B}. Look here. No, closer. You see? / For a moment I forgot to look at myself, {B}. That is how good you were.
Look at me, {B}. That is not what a loser looks like. That is what a tired winner looks like. / You are your own worst critic, {B}. Trust me. I have met everybody's.
# Pizza Slice
We won! Party! Right here! {B}, you are the music! / That is how you do it! Hot, fast, and with everybody watching!
We lost, {B}, but we can still dance! It is just a slower song! / I dropped it! Cheese side down! It is always cheese side down!
{B}, you brought the whole party with you! I am still sweating oil! / I am starting a conga line, and you are at the front, {B}! You earned the front!
You know what we do after a bad song, {B}? We play the next one! / Come on, {B}! One tiny dance! Just the shoulders! There it is!
# Trophy
We won, {B}. Yes, you may stand next to me. A little further back. Perfect. / I do not chase victory. I just stand still, and it recognises me.
I did not lose, {B}. I gave somebody else a turn. It is called grace. / Please do not say nice try. Say anything else, {B}. Say something about my shine.
Well done, {B}. I would give you a trophy, but I am using it. / I have stood on many shelves, {B}, and I would make room on one for you.
Nobody remembers who came second, {B}. That is good news today. / I have been at the back of the cupboard, {B}. It is not so bad when there is somebody else in there.
# Wrench
We won. It was just a matter of turning the right thing at the right time. / That went together nicely, {B}. I did not even have parts left over.
I heard the bad noise, {B}, and I kept going. That one is on me. / It came apart in my hands. I will have it fixed by morning. I do not know what it is yet.
That ran well, {B}. I listened. There was not one rattle in it. / Good job, {B}. I would not adjust a thing. And I adjust everything.
Nothing is broken, {B}. It is just loose. Loose is easy. / Leave it on the bench tonight, {B}. We will look at it in the morning, with a lamp.
# Marble
We won, man. I just went the way it was going. / Did I win? Smooth. I felt a sort of tilt.
I rolled off, {B}. It happens when you are, like, round. / We lost, dude. And yet the sky is still up there.
You were so in it, {B}. It was like you and the floor were friends. / Dude. I got chills. And I am already cold. I am glass.
It is all just slopes, {B}. This one went down. That is how you get speed. / No stress, {B}. I have been lost under a sofa for a year. This is nothing.
# Bucket
We won. *sniff* I am so happy, {B}. I know that it looks exactly the same. / I won, and nobody kicked me once. *sob* What a beautiful day.
I had it, {B}, and then I welled up, and I could not see where I was going. / *sniff* We lost, and I am full again. I only emptied myself this morning.
You won, {B}, and I cried on the bench, and now everybody is wet. *sniff* I am not sorry. / *sob* I am so proud. Do not stand too close, I am about to spill.
You can cry in here, {B}. *sniff* There is plenty of room. / I will not tell you to cheer up, {B}. *sniff* We can just be sad until it is finished.
# Calculator
We won. I had it at eleven percent, {B}. I did not want to worry you. / The sum came out. It does not always. I am going to look at it for a while.
I carried a one, {B}, and I dropped it. That was the whole event. / I have run it again, and we still lost. I will run it once more.
That should not have been possible, {B}. I checked it twice, and you did it anyway. / You have raised our average, {B}. I felt it go up.
One loss is a very small sample, {B}. I would not draw any conclusions. / I left a remainder of hope, {B}. It is not zero. I never round it down.
# Snow Globe
The whole village is ringing its bells, {B}. Can you hear it? Both of them. / I thought that I was fighting a dragon. Whatever it was, we won.
Something shook, and then it was snowing, and I could not find the event. / In my land we won, {B}. There was a parade. I am sorry that it was only in my land.
They are putting up a statue of you, {B}. In the village. It is one centimeter tall. / You looked like somebody in a story just then, {B}. Near the end, when it goes well.
It is only the middle of the story, {B}. The middle always looks like this. / Come and look in here for a while, {B}. It is quiet, and it has just started to snow.
# Peanut
We won, {B}. They let us win. Ask yourself why. Whisper it. / I beat them, {B}! They did not have a file on me for that!
That was rigged, {B}. I saw a bird write something down. / I would have won, but somebody knew that I was coming. Who knew? You knew, {B}. I am just saying.
You are too good for this to be a coincidence, {B}. I am glad that you are on our side. If you are. / You won! Act normal, {B}! They are watching winners today!
It was not you, {B}. It goes much higher than you. / They wanted you to lose, {B}. That means that they are scared of you. I would be.
# Sticker Sheet
🎉🏆🥳 / 🥇😎✨
😭💔🙈 / 😵🥈😞
🤩👏🏆💖 / 🙌🌟😍
🫂💖 / 😢👉🤗🌈
# Sticky Note
We won, {B}! I wrote it on myself, so that I can find out again later! / Did I win? I won! Do not tell me how! I want to be surprised!
I knew what to do, {B}! It was written on my back! / We lost? Oh no! When? Just now? Oh no!
You won, {B}! I am never going to forget this! Can I borrow a pen? / I was so nervous, {B}! I forgot whom I was cheering for! Then I saw you!
Do you want to know the best thing about a bad day, {B}? What bad day? / I have stuck a note on you, {B}. It says, still good. Do not take it off!
# Frog
Ribbit! *jumps straight up, and is gone for quite some time* / *puffs up to twice the size, and holds it* Croak.
*lies flat on the ground, like a dropped glove* Ribbit. / Croak. *turns around slowly to face the wall*
Ribbit ribbit! *lands on top of {B}, which is a great honor* / *croaks so loudly that a lamp goes out*
Ribbit. *catches a fly, looks at it, and gives it to {B}* / *sits down beside {B}, and sighs through both cheeks*
# Pigeon
We won, {B}! Coo! I want a chip! I think winners get a chip! / I just walked at it until it gave up! That is how I do everything!
I saw some crumbs, {B}. I am not proud. / Coo. We lost. I walked in a circle, and it was still lost.
You flew, {B}! I know that you did not! But you flew! / Coo coo! {B}! I told that statue all about you!
You have been shooed, {B}. That is all it is. You just come back. / I have half a bagel, {B}. It is from the ground, but it is from the good ground.
# Hamster
We won, {B}! I got somewhere! I ran, and I got somewhere! / I did it all on one seed! Imagine if I had eaten two!
I ran as fast as I could, {B}! It was the wheel all over again! / We lost! I am going into my cheeks for a snack! Do you want one? It is only a bit damp!
You won, {B}! I was running on the spot for you the whole time! / That was so good that I forgot I was hungry! For nearly a minute!
Take this, {B}! It is my emergency seed! This is what it is for! / Little feet, {B}! That is what I say to myself! Little feet, and then the next bit!
# Goldfish
We won! {B}, we won! Hi, {B}! Did you hear? We won! / I won? Me? The orange one? That is wonderful!
I was doing so well, {B}! And then I noticed my own tail! / Oh no, we lost! Wait, what did we lose? Can I help you look for it?
You won, {B}! It was the best thing I have ever seen! I have only seen four things! / Wow, {B}! Do it again! Oh, was that the second time?
Do not be sad, {B}! Look! A castle! No, over there! It is always still there! / You lost? I did not see it! So as far as I know, you are perfect!
# Good Cat
Prrrp! *walks along the whole team, tail up, and bumps every single head* / *rolls over in front of {B}, very pleased, and shows the whole belly* Purrr.
Mew. *sits down with the back to everybody, and then turns one ear around* / *puts one paw over the nose* Mrrp.
Purrrrr! *rubs against {B} until {B} is mostly fur* / Meow! *brings {B} a leaf. It is a prize*
Mrrp. *climbs into {B}'s lap, although there is not much of one* / *puts one paw on {B}, and leaves it there* Purr.
# Evil Cat
We won, {B}. Laugh with me. Slower. From lower down. Yes. / They never saw it coming. I told them that it was coming, but they never saw it.
I let them win, {B}. It will hurt them more later. It hurts me now, but it will hurt them later. / Foiled. I had the cape on and everything.
Excellent, {B}. You may ask me for one favor. Not a large one. Not the kettle. / I would hate to have you against me, {B}. That is the nicest thing I have said this year.
Every great villain has lost, {B}. It is where we get the laugh from. / Let them enjoy it, {B}. We shall sit here in the dark, and be patient, and share this cushion.
# Toilet
We are victorious. The crowd may rise. You may stay seated, {B}, as a friend. / Naturally, we won. We did not even have to raise our voice. Or our lid.
We are not upset, {B}. We are merely going to be very quiet for an hour. / It all went down rather quickly, did it not?
We are most pleased with you, {B}. You may use the good towels. / You did our house proud, {B}. It is a small house, with a lock, but it was proud.
Chin up, {B}. One has seen people at their lowest. They always leave feeling better. / We shall not speak of it, {B}. We are famous for what we do not speak of.
# Astronaut
Mission complete, {B}. The flag is planted. It is a small flag. Over. / We have a win. I repeat, we have a win. My hands are shaking, over.
We have lost altitude, {B}. And the event. Over. / I missed the landing. I would like to stay in the suit for a while, over.
Perfect flight, {B}. I followed you the whole way on my screen. I do not have a screen. Over. / From up here you looked enormous, {B}. Over.
You are still in range, {B}. We do not leave anybody out there. Over. / Every good pilot has bent a rocket, {B}. Breathe slowly. Help is right beside you, over.
# Scribble
*draws a sun with your face in it, {B}, and then a second sun* YAY! / WE WON! *has grown an extra arm, just to wave it*
*crosses itself out, and then peeks through the lines* / OOPS. *folds up into a very small ball of scribble*
{B}! *draws a crown on you. It is crooked, and it is wet, and it is yours* / *fills the whole page with your name* {B}! {B}!
*looks at the mistake, adds two wings and a beak, and shows it to you* BIRD. / *draws a little umbrella over {B}, and then draws itself under it*
# Grin
We won, {B}. *grins* I have been smiling since before it started. / They kept looking behind them. *grins* I was in front.
We lost. *grins* This is my sad one, {B}. You have to look at the corners. / I waited in the dark for the right moment, {B}. It went past without me.
You were wonderful, {B}. I almost blinked. / I liked that very much, {B}. *grins* I will think about it tonight, on your ceiling.
Do not lie awake over it, {B}. I would know. / I can stop smiling for a minute, if it helps, {B}. *stops* No? I thought that it might be worse.
# Shadow Horse
We won, {B}. I stamped once. I hope that it did not frighten anybody. / I ran, and for once they thought that I was fast and not dreadful. It was very nice.
I am sorry, {B}. I slowed down. Somebody small was in the way, and they looked worried. / We lost. I shall go and stand by the gate for a while.
You did that beautifully, {B}. I did not make one sound, so that you could hear yourself win. / I watched over you, {B}, and it turned out that I did not need to.
Lean on me, {B}. I am colder than I look, but I hold still. / It is dark for a little while. I know my way around in it. Come along, {B}.
# Many Eyes
We won! {B}, all of me saw it! I am crying in eleven places! / I kept one eye on you the whole time, {B}, and it helped!
I looked in the wrong direction, {B}! That takes some doing, with this many! / I saw the end coming, and I still could not look away.
I did not blink once, {B}! It really stings! It was worth it! / You should have seen your own face when you won, {B}! I can describe it from nineteen sides!
I saw how hard you tried, {B}. Other people might have missed it. I do not miss things. / I am looking at you right now, {B}, and I still see somebody very good. I checked with all of them.
# Ember
And then we won! That is the end of the story, {B}! I do not usually get to tell that one! / I am glowing, {B}! I know that I always am! But look!
And the little fire went out, {B}. For a bit. It is only that part of the story. / We lost! I will need about a week before I can make that one funny.
Gather round, everybody! {B} is going to tell it! And if {B} will not, I will! / I am going to tell that one for years, {B}! You get taller every time!
Every good story has this bit in it, {B}! It is just before the good bit! / Come and sit where it is warm, {B}. You do not have to talk. Fires do not mind.
`;
