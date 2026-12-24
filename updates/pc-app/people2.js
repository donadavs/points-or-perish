/* Lives outside the show, three stages of knowing each other, and what everyone says in each kind of scene (Dave, Dec 2026).
   Goes with people.js, same slots. Line order in each entry (bonds.js reads by position):
    0 home | background id | what they are working on at home   (both read after "your")
    1-3 their project at home, three steps, one a season at the most (said alone)
    4 letting a visitor in ({A} is the visitor)   5 said when visiting B ({home} {proj} are B's)
    6 to B when they have only just met   7 once they know each other a bit   8 when they know each other well
    then ten scene types, "opener to B / this contestant's own answer to anybody's opener":
    9 season start  10 teams are picked  11 before an event  12 time out in an event  13 after an event
    14 during the vote  15 somebody was voted out  16 the Resurrection Machine has run  17 before the finale  18 end of the season */
window.PEOPLE2_SRC=`
# Sock
drawer by the window | under_the_bed | museum of single things
One glove, one earring, and one very brave shoe. That makes three. A museum can start with three.
I made little signs. This one says, lost on a Tuesday, found on a Friday. I like that one.
Opening night. Every single thing has a chair beside it now, so nobody looks alone.
Come in, {A}. Mind the shoe. He is shy.
Your {home} is so cozy. Nothing in here looks lost at all.
We only just met, but I like the way that you {hab}.
I think that I am getting used to you. That is a big thing for a sock.
I used to look for my pair in every room. Now I just look for you.
A new season, {B}. I hope that your {obj} brings us luck. / I packed everything twice. Everything I have is one thing.
If we are on the same side, {B}, I am not worried. You are good at {skill}. / I just hope that nobody gets left on the floor.
Stay near me out there, {B}. It cannot be worse than {fear}, and I will hold your hand anyway. / I have a bad feeling in my heel, but I am coming.
You had the look you get about {fear}, {B}. It is all right. I am right here. / I am fine. I have been through worse in the spin cycle.
I watched you the whole time, {B}. I was so proud that I came undone a bit. / I did my best. My best has a small hole in it.
If it is ever me, {B}, please look after my stripes. / I hate this part. It is just like sorting day.
The room feels like a drawer with something missing, {B}. Sit with me. / Somebody should save their place. I will do it.
What if it had not been for that machine, {B}? I do not want to think about it. / It smells like a dryer in there. I liked that.
One more to go, {B}. After this, I am going to sleep for a week. / I have come all this way on one foot.
I never know where everybody goes when it is over, {B}. I would like to have your address. / I will be in my drawer. The window side. You can visit.
# Mug
all night diner booth | giant_kitchen | perfect cup, attempt four hundred
Attempt four hundred! Too hot! Attempt four hundred and one! Too brown! This is the one! No!
I have not slept since Monday! The cup told me something! It said, less sugar!
I did it! The perfect cup! I looked at it, and I did not want to drink it. So I gave it to a tired bus driver.
Come in, {A}! Sit! Stand! Do whatever you like! I made seven cups!
Is that your {proj}? I love it! Can I help? Can I help faster?
We just met, and I already told you my whole life! Sorry! What is yours?
You are easy to talk to! I know that because I never stop!
With you I could even have a decaf. Do not tell anybody that I said that.
New season! New season, {B}! I ran here! I hope that you still {hab}! / I have been ready since last season! I never sat down!
Team time! {B}, if I get you, I am going to make us seven flasks of coffee! / Any team! All teams! Just start!
I am ready, {B}! It cannot be worse than {fear}! Can it? No! Great! Go! / My eye is twitching! That means go!
Time out! Why! {B}, I did not ask for a time out! I am still going! / I cannot stop! If I stop, I will notice how tired I am!
That was over so fast, {B}! You are good at {skill}, and you are good at that! I saw nothing! I was shaking! / I do not even know what I did! It was a blur!
{B}, I am shaking, and it is not only the coffee! / Just read the name! Read it! Read it!
I poured one for them by accident, {B}. You have it. I cannot look at it. / It is so quiet that I can hear myself bubble.
Did you see that, {B}? They just got back up! I want one of those machines at home! / I wonder what it runs on. I hope it is espresso.
The finale, {B}! I have not blinked since breakfast! / I made a special pot. It is mostly pot.
It is over! {B}, I have all of this energy, and nowhere to put it! / I am going to nap. I am going to nap for four whole minutes.
# Toaster
garage with the door half open | circuit_city | hot rod with toast slots
Who designed this engine? I am going to find them! I am going to! Oh. It was upside down.
It started! It went forward! It went through the wall! That is still forward!
I drove it to the sea with the windows down. I did not shout once. I had nothing to shout about.
Oh, it is you, {A}. Fine. Come in. Do not touch the red one.
So this is your {home}. It is nice. Who do I have to yell at to get a chair?
I do not know you yet. So I am being polite. This is me being polite!
You {hab}, and I have only wanted to throw something twice.
If anybody is mean to you, tell me. I will not do anything. I will just stand there and glow.
Another season! {B}, if anyone mentions crumbs, hold me back! / I am calm! I practised! Do not test it!
{B}, you had better want to be on my team! Because I want you on it! Fine! I said it! / Just pick! The waiting is making me smoke!
Stay behind me, {B}. If you can live with {fear}, you can do this. And I run hot. Things move. / Let me at it! What is it? I do not care! Let me at it!
You were doing fine, {B}! Do not listen to anybody! Not even me! / I am not angry! I am focused! It looks the same!
I knew that you were good at {skill}, {B}! I did not know that you were good at that! I am furious! / Next time I am going to do it louder!
If they send you off, {B}, I am flipping that table! / If it is me, I want it known that I am very upset!
I did not like that. {B}, say something, or I will kick a chair. / They still had my butter knife! They can keep it! They had better come back for it!
Look, {B}, good as new! They ought to make a machine like that for toasters! / They put you in cold and you come out hot. I respect that.
Last one, {B}! If we lose, we lose loudly! / I have been warming up for this all season!
Do not get mushy, {B}. I mean it. I made you toast. Take it and go. / I hate the end! It is always the end! Go home! Call me!
# TV Remote
couch with too many cushions | lobby | list of everything to watch
There are nine hundred shows on the list. I will start with the first. Or the last. I will start tomorrow.
I got it down to two. I flipped a coin. I did not like what the coin said, so now I know.
I watched one whole film, from the start to the end. I did not touch a single button. I cried at the credits.
Come in, {A}. Sit here. Or there. Sit anywhere. Do not sit there.
I like your {home}. Would you ever change it? Do not change it. Unless you want to.
I have not made up my mind about you. That is normal. I have not made up my mind about soup.
I nearly always choose to sit next to you now. I noticed that.
Out of everything there is, I would pick you. I did not even need to think.
I could not decide if I should come back, {B}. Then you walked in, and I noticed that I already had. / I thought about not coming. Then I thought about coming. I am here.
Which team, {B}? This one? You are good at {skill}. Yes. This one. / Do not make me choose. If I choose, it will be both.
We could go left, {B}, or right. As long as neither one of them is {fear}, I am happy. Nearly happy. / I will go when you go. If you go. Are you going?
Can we pause here, {B}? I love a pause. / I had a plan. I had four plans. That was the problem.
Would you do it any differently, {B}? I would. And then I would do it the first way again. / I pressed something. I think that it was the wrong something.
I cannot watch, {B}. I also cannot look away. I am looking at the floor. It is a compromise. / Can they not just keep everybody? Is that a button?
I keep wanting to rewind, {B}. Just to the part before. / I would undo it. I looked for the button.
On, off, on again, {B}. Just like that. I know how it feels. / If I went in there, would I come back decided?
What happens after the finale, {B}? Is there more? Tell me that there is more. / My light keeps blinking. It does that when it matters.
I can say goodbye now, {B}, or later, or never. I am leaning towards never. / I would like to stay on this one a bit longer.
# Computer Monitor
corner desk in the dark | brain | screensaver with a real beach in it
Sand, forty percent done. The waves only go one way. I am too tired to fix the waves.
I added a chair. Nobody is in it. That is the point of the chair.
It is finished. I put a second chair in. It seemed like a waste of a good beach.
Oh. A visitor. Come in, {A}. There is a chair under the cables.
Your {home} has very good shade. I would like to shut down in it.
We have only just met. Please do not send me anything.
You are one of the few people I do not have on mute.
When you come in, I turn my brightness up. I thought that you should know.
Here we go again, {B}. I had almost finished resting. / I was asleep. I would like that written down.
Put me with {B}. We can be quiet together in the back. / Any team will do. Is there one that lies down?
I hope this is quick, {B}. It cannot be worse than {fear}. I have a headache booked for later. / I am loading. Give me a moment. I am still loading.
Wake me when it starts again, {B}. / I have been still for ten seconds. Nobody ruin it.
I saw a bit of that, {B}. I had closed one eye. The other one was impressed. / I moved more today than I did in the whole of last year.
If they send me off, {B}, it is dark in there, and nobody asks me for anything. I am torn. / I have accepted both answers.
One fewer login tomorrow, {B}. I did not think that I would mind. / I have left their window open. Just in case.
Off and on again, {B}. It really does work on everything. / They did not even ask if they wanted to be woken up.
After this one, {B}, I am going to sleep for a month. / Low power mode. But I am here.
Well, {B}. This is the part where we log off. / Good work, everyone. Do not write to me. Write to me a little.
# TV
quiet corner of an old living room | manor_outside | film about a very small bird
Day one. The bird has not appeared. The filmmaker has eaten his sandwich.
Day forty. The bird looked directly at me. I forgot to press record. I do not regret it.
The film is finished. It is six hours long, and it is mostly waiting. It is my best work.
The door creaks. A visitor. Welcome, {A}. Tread softly.
And here, in its natural home, the {home}, we find {B} at rest.
Two strangers meet. They circle each other. One of them speaks. It is I.
I have now observed you for some time, and my notes have become rather fond.
The herd thinks that I watch everybody. In truth, my eye goes to you first.
Once more they gather, {B}, at the edge of a new season. / The old one returns to the plains. His knees do not thank him.
The pack divides, {B}. It is safer to stay close to the one who is good at {skill}. / Nature chooses. One simply stands about, looking useful.
Somewhere ahead, something waits, {B}. It is not {fear}. But even the birds have gone quiet. / And so it begins. It always begins.
A brief rest, {B}, at the watering hole. / The elder catches his breath. It takes a while.
A stunning display from {B}. The narrator dropped his notes. / What the camera did not show was how hard he tried.
The herd must lose one tonight, {B}. I have never learned to narrate this part. / Silence falls. Even the crickets are waiting for the name.
A gap at the watering hole, {B}. It closes over by spring. It always does. / They have only gone underground for the winter. Many small creatures do.
In all my years, {B}, I have never filmed anything rise like that. / Life, it seems, finds a way. And a power socket.
The last hunt of the season, {B}. Look at the light on it. / Whatever comes, let it be said that the old one was there.
And so the great migration ends. Safe journey, {B}. / Until the rains return, my friends.
# Battery
trampoline park after closing time | fairground | run around the whole world
Day one! I ran to the end of the street! That is nearly the end of the world!
I ran into the sea! It turns out that there is sea! I need a boat with legs!
I did it! I ran all the way around! I got back here, and I was so happy that I kept going!
Come in, {A}! Shoes off! Jump! Jump while you talk!
I love your {home}! Where do you run in it? Everywhere? Me too!
We just met! We are best friends! That is how fast I am!
I know you a bit now, and I want to know the rest at double speed!
I would slow down for you! I have never said that to anybody!
New season, {B}! I charged for two days! Touch my hand! Feel that! / I am so ready that I went twice!
Pick me next to {B}! We can do everything together! At top speed! / I will take any team! I will take both teams!
{B}! I hope it is scary! You already know about {fear}! This is nothing! We will jump right over it! / Go! Did it start? I started!
A break? {B}, race me to that wall and back! / I am not tired! I am blinking! It is different!
{B}! That was amazing! You are so good at {skill}! Let us do it again right now! / I ran the wrong way! And then I ran the right way! I did not leave anything out!
Sitting still is the worst part of this, {B}! Hold my knees down! / If it is me, I will run into the box myself!
I ran after them, {B}! I could not catch up! I always catch up! / I am going to save them some of my charge!
Back to full power, {B}! That is what I am talking about! / I want to go in it! I feel fine! I just want to go in it!
Finale, {B}! I am at two hundred percent, and I smell like smoke! / I have been waiting for this my whole life! It was a fast life!
{B}! Promise me that we will go running next season! / I do not do goodbyes! I do see you soon! See you soon!
# Cheese
cellar under a little shop | giant_kitchen | joke that nobody can groan at
I am working on the perfect joke. So far it has a cow in it. That is a strong start.
I tried it on a mouse. The mouse groaned. Back to the board.
I told it today, and nobody groaned. Nobody laughed either. They just smiled for a really long time.
Come in, {A}! You are just in time, I was getting lonely down brie.
So this is where you {hab}! I camembert how nice it is!
We have only just met, but I have a gouda feeling about you.
You have started to groan before I finish. That is how I know we are friends.
You get better with age, and so do we.
A fresh start, {B}! I am a new wheel! / I am feeling sharp this season.
{B}, let us stick together, like a good fondue. / Put me anywhere. I go with everything.
Compared to {fear}, {B}, this is nothing. And in a crisis, I am very firm. / I am ready to roll. I am literally round.
Quick, {B}, while we have a second! Cheese that is not yours is nacho cheese! / Nacho cheese! It is a classic! It is always a classic!
{B}, that was un-brie-lievable! And I thought that you were only good at {skill}! / Well, that was a mess. I went all stringy.
If I go tonight, {B}, remember me on toast. / This is making me sweat, and that is not good for anybody near me.
I had a pun ready for this, {B}. I do not want to say it. / They were the crackers to my cheese.
Good as new, {B}! Not even a little bit off! / I came out of there smelling worse, which I did not know was possible.
This is the big cheese, {B}! The whole wheel! / Win or lose, I am going to melt.
I will miss you, {B}. I will miss you a whole lactose. / It has been great. It has been grate. I could not pick one.
# Teapot
cottage with a crooked chimney | camp_grounds | tea blend named after everybody here
One spoon of something sharp, one of something sweet, and a petal, for the silly ones.
It still tastes of rain. Somebody in this cast is terribly sad, and I mean to find out who.
There. It is perfect. It tastes exactly like a room full of people talking at the same time.
Do come in, {A}, dear. The kettle heard you before I did.
What a darling place your {home} is. Might I sit? I shall sit.
We have hardly been introduced, and yet here you are, about to {hab}. Do carry on.
I know how you take your tea now, dear. That is not a small thing.
You may use the everyday cups with me. Those are for family.
A new season, {B}, dear. I have brought my second best lid. / One does one's best, and one brings biscuits.
I do hope that they put us together, {B}. One needs somebody sensible, and failing that, somebody fun. / Wherever I am put, I shall make it nice.
Chin up, {B}, dear. It cannot possibly be worse than {fear}. And if it is, I shall be terribly rude to it. / I am quite ready. I have warmed the cup.
Do sit down, {B}. Even heroes need ninety seconds. / I have chipped nothing. That is a triumph.
Beautifully tried, {B}, dear. I spilled a little, clapping. / It was not elegant, but I did finish my sentence.
Whatever they say tonight, {B}, you have lovely manners. / I do so dislike a ballot. It has no saucer.
I have put their cup at the back, {B}, where it will not get dusty. / One must not cry into the milk. One must turn away first.
They came back a little lukewarm, {B}, but they came back. / Reheated. But with dignity.
I should like us all to have tea first, {B}. Before the nonsense. / If we must win, let us do it politely.
You must write, {B}, dear. Real letters. With smudges. / I shall leave the gate open, and the kettle on.
# Domino
attic with a slanted floor | inside_clock | chain reaction that ends the universe
Phase one is a marble. Phase nine hundred is the end of everything. I am still on the marble.
I found the last piece. If it falls, the stars go out. I put a cushion under it, just for tonight.
It is ready. One push, and it is all over. I have decided to use it to turn on the kettle.
You may enter, {A}. Step only where I step. I mean it.
So this is your {home}. I count three weak points. I will not say where. You are welcome.
I do not know you yet. That makes you a loose tile.
You have become part of my plans. Take that as a compliment.
There is no plan with you. I checked. I just come over.
A new season, {B}. I have been standing here in position since the last one. / Every piece is where I want it. Nobody knows that they are a piece.
I arranged for us to be on the same team, {B}. You are good at {skill}. / It does not matter who picks. I picked who picks.
In four moves, {B}, it gets difficult. It is still better than {fear}. Step to the left on my signal. / I have seen how this ends. I am not going to spoil it.
We are exactly on schedule, {B}. / That slip was planned. Do not look at me. It was planned.
I did not predict that, {B}. The part where you were brilliant. / The result was wrong. The method was perfect.
If one of us falls tonight, {B}, the other should not. That is the only rule. / I worked out how it ends. I still do not like it.
They fell, {B}, and it was not even my doing. I feel oddly left out. / One piece out, and everybody shuffles up. I do not care for shuffling.
Down, and then up again, {B}. That goes against everything that I stand for. / So falling is not the end. I will need to redraw everything.
This is the last tile, {B}. Hold your breath. / All of it was leading to this. Even the bit with the soup.
I will see you next season, {B}. I have already arranged it. / I am not sad. I am being reset.
# Kite
treehouse with no roof | forest | map of all the winds
This one comes over the hill at breakfast. I call her Susan.
I followed one for three days. It just wanted to show me a lake.
The map is done, man. Then the wind took it. I think that it wanted to check it.
Come up, {A}. There is no ladder. You just sort of decide to be up here.
Your {home} has a nice draft in it. That is the best thing I can say about a place.
Hey. I do not know you yet. I like that part. It is all sky.
I came down today just because you were here.
You are the ground, man. I mean that in the best way. You are where I land.
Another season, {B}. Feel that? The air changed. / I was in the area. The area is everywhere.
I do not like sides, {B}. But if there are sides, I want yours. / Teams are just wind with names on.
Do not hold on so tight, {B}. Whatever it is, even {fear}, it blows over. / I will go up and see how it looks.
Look up for a second, {B}. See? Still there. / I am just hanging here. It is kind of what I do.
You were flying out there, {B}. All lift. No string. / I got tangled in something. It was a nice something.
They can cut the string, {B}, but they cannot tell me to come down. / If it is me, I will wave from way up there.
There is a gap in the wind, {B}. Right where they used to be loud. / They drifted. Everybody drifts back.
They went all the way down, {B}, and still caught the breeze. / I went somewhere. It was very blue. It was nice to be tugged back.
One last gust, {B}. / Whatever happens, it was a good sky.
I never know what to say here, {B}. I will be around. Look up now and then. / Bye is a heavy word. I will just float off slowly.
# Thimble
house with a padded doorway | hallway | world's safest staircase
Step one is finished. It is very low, and it is made of sponge.
I added a rail, and a rail for the rail. I went up two steps today. The view is quite something.
It is finished. It goes all the way to the roof. I stood up there, and I did not hold on to anything.
Come in, {A}. Shoes here, helmets there, and mind the mat, although I have glued it.
Your {home} is lovely. I have counted twelve hazards. I have already fixed two of them.
Hello. We have not met. Who should I call if you fall over?
I have stopped following you with a cushion. That is trust.
I would let go of the rail if you were the one holding my hand.
Welcome back, {B}! Did you read the new safety page? It has a drawing of you on it! / I have done my stretches, and I have labeled everything.
Could we be together, {B}? I worry less when I can see you. / As long as somebody on the team can find the exits.
Before we start, {B}, I checked, and there is no sign of {fear}. There is a sign of everything else. / I have a whistle, a bandage, and a bad feeling.
Drink some water, {B}. In small sips. / I nearly ran. I nearly ran indoors.
Nobody got hurt! {B}, that is the perfect event! / I closed my eyes, but only for the dangerous part. It was all the dangerous part.
Whoever goes in that box, {B}, I have put a pillow in it. / I did ask if we could do this sitting down.
I checked the lid, {B}. It has air holes. I made them myself. / I should have seen it coming. It is my whole job to see it coming.
I went over that machine with a checklist, {B}. I had some notes. / They are breathing. I counted. They are all breathing.
Nobody has to be a hero, {B}. Just hold on to something. / I have been careful all season for this one day.
Get home safely, {B}. Text me. Text me from the door, too. / Everybody still has their helmet. That is all I ever wanted.
# Stamp
back room of a tiny post office | city_street | letter to the person who invented rules
Dear sir or madam. I have so many questions. Question one: why a line, and not a circle?
They have not replied. It has been a month. I have sent a reminder to the reminder.
A reply came. It says, we were just making it up as we went along. I have read it forty times.
Good day, {A}. Take a number. It is number one. You are always number one.
Your {home} is not registered. I have registered it. As lovely.
New correspondent. Status: pending. Early signs are good.
I have moved you from the tray called other to the tray called people.
You do not need an appointment. You never did. I just liked writing your name down.
Season form, {B}. Fill in your name, and any changes to how you {hab}. / All of my papers are in order. That is my whole personality.
I put in a request for us, {B}. In triplicate. / I shall serve wherever I am sent. Preferably with a return address.
I have checked the waiver, {B}. It says nothing about {fear}. I asked for that in writing. You are welcome. / I am ready. It says so here.
We have been granted a pause, {B}. Do not go over it. / That move was not in the rules. I looked. I looked while I was falling.
For the file, {B}: good at {skill}, and very good at not giving up. / I came unstuck. It happens to the best of us in the rain.
I have to stamp the result, {B}. I have never wanted to run out of ink before. / Whatever it says, I will respect the process. I will not like the process.
I marked them as temporarily away, {B}. Not gone. I refused to use that stamp. / There is a gap in the filing. I keep putting my hand in it.
Returned to sender, {B}. It is the only time that has ever been good news. / They forgot to fill in form nine. I will let it go. Just this once.
The last page, {B}. I saved my best ink. / Let the record show that we got here.
This season is hereby closed, {B}. I have kept a copy. / I do not say goodbye. I say, kindly await further correspondence.
# Banana
cardboard box marked not a trap | toy_box | biggest prank in the history of the world
The plan is simple. I need forty rubber chickens and a mayor.
I have the chickens. The mayor said no. Then the mayor laughed. So now I have a mayor.
I did it. The whole town woke up wearing a fake mustache. Nobody was upset. They kept them on all day!
Come in, {A}! Sit anywhere! Ha! You looked at the chair! You looked!
Nice {home}! Would it be nicer with a rubber chicken in it? It has one now!
We just met! So I will only do the small pranks! For now!
I have started warning you before a prank. That is basically love.
You are the one that I tell when I am not joking.
A brand new season, {B}! And a brand new peel! Do not look down! / I have been away writing new material! It is all falling over!
Me and {B} on one team! It is a setup! We are the punchline! / Pick me last! It is funnier! No, do not!
Hey, {B}, what is yellow and more frightening than {fear}? Nothing! I am terrified! / I am going to go in there, slip on purpose, and call it a plan!
Quick, {B}, while nobody is looking! Is there something in my teeth? I do not have teeth! / I am not hurt! I am rehearsing!
{B}! The crowd loved you! I threw a peel, in respect! / I fell four times! Only three of them were jokes!
I would make a joke here, {B}. Give me a second. I do not have one. / If it is me, do not laugh. All right, laugh a bit.
I hid a whoopee cushion in the box, {B}, so that they would have a friend. / It is less funny with one fewer.
Ta-da, {B}! The oldest trick in the book, and it still works! / I met myself in there. He had better jokes.
Last show, {B}. No, really, the last one. I checked behind the curtain. / Leave them laughing. That is all I know.
Smell this flower, {B}. No, it is only a flower. It is for you. / I will be back! There is always an encore!
# Spoon
table by the window of the busiest cafe | city_street | secret history of absolutely everyone
Chapter one is all about Clipboard. I have not slept since I found out about the hat.
I am on chapter twelve. It is about me. I have written nothing. It is oddly hard.
I finished it. It is all true, and it is all kind. Nobody is going to believe that I wrote it.
{A}! Come in, sit close, and leave nothing out!
So this is your {home}! And what is behind that door? I am only asking.
I do not know a thing about you, and I am not going to sleep until I do.
I have heard eleven stories about you. Your version is still the best one.
I had something really good on you, dear. I threw it away.
{B}! You look rested! I have so much to tell you, and most of it is about you! / I know who came back, who cried, and who dyed their lid.
I heard that they want to split us up, {B}. I started a rumor that we hate each other. / I have friends on both sides. That is just good planning.
I had my ear to the door, {B}, and I heard what is in there. It is not {fear}. That is all I may say. / I already know how it ends. I just love the telling.
Quickly, {B}, before we start again! I heard something about your {obj}, and I want you to deny it! / I got such a good view of everybody from down on the floor.
People will talk about that for weeks, {B}. I will see to it. / I would like to give my side before somebody else does.
I can usually find out anything, {B}. Nobody will tell me this one. It is agony. / I do not know who it is! Me! I do not know! Somebody hold me!
I do not have a single bad word to say about them, {B}. That is how sad I am. / I will tell them all the news, every week, through the lid.
{B}, they were gone! And now they are back! And they will not tell me what it was like! / So? What did you see? Was anybody there that I know?
This is the last chapter, {B}. I would like it to have a scandal. / I brought a new notebook. Just for today.
You will write to me, {B}. With names. / I shall miss all of it. The shouting, mostly.
# Toothbrush
bathroom with five kinds of tile | bathtub_sea | garden where the soil is clean
I washed every bit of earth by hand. Then I put it back. Then a worm looked at me.
The worm lives here now. I gave him a tiny towel. We do not discuss it.
There is a flower. It has a little mud on it. I have decided that the mud is part of it.
Come in, {A}. There are slippers. There are slippers for the slippers.
Your {home} is not what I would have done. I like it. I am surprised that I like it.
We have just met, so I am standing over here. It is not about you. It is about air.
You touched my handle the other day, and I did not even wash it until the evening.
You could come into my house with your shoes on. Once. If you wanted to.
A clean start, {B}. I love those words. I love them so much. / I polished the stage. It was asking for it.
If we are together, {B}, promise me that you will rinse. / I do not mind who, as long as they do not lick things.
It is going to be dirty in there, {B}. I would nearly prefer {fear}. / I am going in. Remember me as I was. Spotless.
There is something on you, {B}. Hold still. There. Now go. / I touched the floor. I touched the floor, and I am still alive.
You got filthy, {B}, and you were wonderful. I am having a lot of feelings. / I need five minutes, some hot water, and nobody to look at me.
This part always feels sticky, {B}. / Whatever happens, I will leave my seat cleaner than I found it.
I wiped their chair, {B}. Then I was sorry that I had. / It is a very clean silence. I do not care for it.
They came out so shiny, {B}! I am a little bit jealous. / I would like to know when that machine was last wiped.
One last scrub, {B}. / I have saved a brand new cap for today.
I would shake your hand, {B}. Look. I am really doing it. / I will miss you all. Wash your hands.
# Umbrella
porch on the rainy side of the hill | manor_outside | bunker with a very nice kitchen
I have dug down eight feet. It is damp. It is just the way that I pictured it.
There are beans for a year. And a cake. I do not know why I made a cake.
The bunker is ready for the end of the world. I held a dinner in it. It was the nicest evening of my life.
You had better come in, {A}. It is about to pour. It is always about to.
Your {home} seems quite dry. For now.
We have just met. I give it a week. Prove me wrong.
You are still here. I did not see that in the forecast.
If it all came down tomorrow, I would want to be stuck in the bunker with you.
A new season, {B}. I had a dream about it. There was a goat. It was not good. / I came. I do not know why. Hope, probably. It is a terrible habit.
If I am with you, {B}, at least one thing went right. / Whichever team I am on, I am sorry.
It could be as bad as {fear}, {B}. I am not saying it to scare you. I just want you to bring a jacket. / I have already pictured the worst. This could only be nearly as bad.
We are still alive, {B}. Do not say it out loud. / I felt a drop. Did you feel a drop?
You got to the end of it, {B}. I had a whole speech ready for if you did not. / Well. It could have been worse. I had a list of ways.
Hold on to my handle, {B}. I can hear thunder in this vote. / It will be me. It is all right. I packed on Sunday.
I said it would happen, {B}. I wish that I was worse at this. / Gray. All of it. All the way across.
The clouds parted, {B}. I did not even know that they could do that. / It came good. I am going to need a minute.
It is the finale, {B}. If something falls on us, it was nice to know you. / I have brought a second umbrella. It is for me.
I kept waiting for something terrible to happen, {B}. Mostly it was just nice. I count that as sunshine. / I will see you next season. Unless there is a flood. Bring boots.
# Plunger
room under the stairs with everybody's keys | hallway | free fix-it van for the whole town
The van does not have wheels yet! But it has a horn! I went and honked it at people who looked sad!
We got wheels! I helped nine people today! Two of them had even asked!
There was a line around the block, and I helped all of them! Then somebody asked me if I needed anything! Me!
Come in, {A}! Are you thirsty? Are you cold? Do you need a chair? I am the chair!
I love your {home}! Is anything broken? Anything at all? I could break something first!
Hi! We just met! What do you need?
I know which of your doors sticks! That is friendship!
You never need anything from me. You just come by. I love that.
Hello, {B}! I carried your bag! I carried your {obj}! And I carried a bag that belongs to nobody! / I am here to help! Everyone! Whoever you are!
{B}, if we are together, I will do all of the messy parts! / Put me wherever it is worst!
I will go in ahead and check, {B}! If I see anything like {fear}, I will shout! I will shout either way! / I am rolling up my sleeves! I do not have sleeves!
Do you need a push, {B}? A pull? I do both! / I am a bit stuck! I am never the one who is stuck!
You were great, {B}! I helped by shouting! / I helped! I am not sure whom! But I helped!
Can I go instead of you, {B}? Is that allowed? I will ask! / I want to help! And there is nothing to push!
I fixed their squeaky chair, {B}. So that it is ready. / There must be something I can do! Give me something to do!
It unblocked them, {B}! From being dead! That is my hero, that machine! / I offered to help the machine! It beeped at me!
Everybody is so tense, {B}! If you want carrying, say so! / I have saved up one really big pop!
Call me if you need me, {B}! Call me if you do not! / I left all of my numbers under everybody's pillows!
# Rubber Duck
bathtub in the middle of a field | field | parade of ducks
*lines up two small ducks. Marches in front of them. Looks back to check* Quack!
*there are eleven ducks now. One of them has a tiny drum* Quack quack!
*the parade goes over the hill, and everybody in town stands at the side and waves* Quack!
Quack! *throws open a door that is standing in a field, all by itself, for {A}*
*runs all around your {home}, squeaking at every single thing in it*
*holds out one wing for you to shake, and squeaks when you do*
*splashes only you. It is an honor*
*tucks its head under your chin, and gives one very small squeak*
Quack! *has brought {B} a bubble, to start the season off well* / Quack! Quack quack! *spins until the hat falls off*
*stands right on the foot of {B}, so that nobody can pick them apart* / *looks at one team, looks at the other team, and waves at both*
*pulls its hat down hard, pretends to be {fear}, and then lets {B} chase it away* Quack! / Quack! *is already in the water. There was not supposed to be any water*
*fans {B} with both wings* / *floats on its back, humming* Squeak.
Quack quack! *acts out the whole thing for {B}, twice, for anybody who missed it* / *is upside down* Quack!
*squeezes the hand of {B}. It squeaks. Everybody looks* / *holds its breath, with very round cheeks*
*sits down quietly beside {B}, and for once does not splash* / Quack. *looks at the lid*
*hugs {B}, and hugs the machine, and gets a small shock, and hugs it again* / Quack! *checks all of its feathers. It does not have any feathers*
Quack! *salutes {B}* / *puts on the hat, very slowly, like a captain*
*gives {B} one bubble, to take home* / *waves and waves and waves, until you are past the hill*
# Traffic Cone
end of a road that nobody finished | city_street | collection of quiet moments
Got one today. Four in the morning. No cars. One moth. I kept it.
I have seven of them now. You cannot see them. That is sort of the point.
Somebody came and stood with me, and neither of us said anything. That one goes at the front.
You found it. Not many do. Come in, {A}. There is no in. Come here.
Nice {home}. I could stand in this.
We just met. No need to do anything about it.
You came back. I was going to be here anyway. But you came back.
I do not get much out of things. I get something out of this.
New season, {B}. I stood here through the whole break. It was all right. / I am here. I never really left.
If I am with you, {B}, you can lean on me. I do not tip. Much. / Put me down anywhere. Just do not move me after.
It is not {fear}, {B}. I looked. I can stand in front of it anyway. / Do we have to? All right.
Good. A stop, {B}. My favorite. / I moved. I do not want to talk about it.
You looked like you cared a lot out there, {B}. It suited you. / I went as fast as I go.
Seems a shame, {B}. We only just got everybody where I like them. / If it is me, just put me down gently.
Another empty spot, {B}. I keep steering people around it. / Hm. Yeah. Hm.
All that work to get up again, {B}. I would have stayed down. No. I would not. / I had just got comfortable.
Last bit of road, {B}. / Still do not see the point. I am going to do it, though.
That is it, then, {B}. I will be at the end of the road. You know the one. / Mind how you go.
# Paperclip
very tidy shoebox | inside_book | book of everything that could go wrong
Page one? What if the pen runs out? Oh, that is actually a good first page?
I am on volume four? I have just written, what if it is all fine? I had to go and lie down?
I finished it? The last page is blank? I left it for something nice?
Is that you, {A}? Did I say today? Is it today? Do you want to come in?
Is this your {home}? Is it all right that I love it?
Are we friends yet? Is it too early to ask? Is it too early to ask if it is too early?
Do you know that I only worried about you for ten minutes today? Is that a good sign?
Is it strange that I am not nervous right now? Is that what you are for?
Did you worry about the season as well, {B}? Did you {hab} all through the break? / Am I supposed to be here? Was there a list? Was I on it?
Do you want to be on my team, {B}? You are so good at {skill}? / What if nobody picks me? What if somebody does?
What if it is worse than {fear}, {B}? What if it is not, and we worried for nothing? / Can we go over the plan? Is there a plan?
Are you all right, {B}? Am I all right? / Was that a mistake? Did everybody see? How many people is everybody?
Were you always that good, {B}? Did you see me hold on? / Could we never speak of the middle part?
Is it going to be you, {B}? Is it going to be me? Would me be better? / Can I close my eyes? Will you tell me when?
Did we say goodbye properly, {B}? Did I wave? I think that I only nodded? / Was it something that I said? It is usually something that I said?
Are they really back, {B}? Can I touch them? / Am I the same? Do I look the same? Would you tell me?
What if we win, {B}? Has anybody planned for that? / Are my hands shaking? Are they meant to?
Will you remember me, {B}? Should I write it down for you? / Is it over? Was it good? Can it have been good?
# Cactus
cave with one very good window | backyard_jungle | garden that he says is not a garden
It is not a garden. I dropped some seeds. They are standing in a row by accident.
The tomatoes are fine. I talk to them. Somebody has to. That is not a garden either.
I left a basket of tomatoes on every doorstep. If anyone asks, it was the wind.
Hm. {A}. You are letting the light in. Well, come in, then.
So this is your {home}. It is not terrible. I would sit in it.
I do not know you. Keep it that way for a bit.
You are less annoying than you were. Or I got used to it. Same thing.
I do not say it. You know that I do not say it. You know it anyway.
You came back, {B}. I noticed. That is all. / I had a very good break. Nobody was in it.
I will be on your side, {B}. Do not turn it into a thing. / Do not stand so close together when you pick.
If you see anything like {fear}, {B}, get behind me. I have more spikes than it does. / Let us get this over with.
You are bleeding sweat, {B}. Sit down. / I am fine. Do not pat me.
That was not bad, {B}. Do not smile at me like that. / I fell on somebody. They are more upset than I am.
If they vote you out, {B}, it will be quiet. I used to like that. / Go on. I like small dark places.
Hm. {B}. Their mug is still by the sink. I am not washing it. / Everyone is crying. I have something in my eye. It is a spike.
Good, {B}. They are back. I was going to have to be nice about them. / Nobody hug me. I just got back.
Try not to die, {B}. I mean it. It is annoying. / One more, and then I get to go home. Good. Fine.
You know where the cave is, {B}. I am only telling you. It is not an invitation. / Bye. Go. You are all standing too close.
# Lamp
workshop behind a bookcase | future_city | machine that does everything
Behold! It does everything! At the moment, everything is a buzzing noise!
It made toast! It also made a small duck! I have written down the toast!
It is finished! It does everything! I asked it what I should invent next, and it said, have a nap!
Enter, {A}! Do not press that! Do not press that either! In fact, sit on your hands!
Your {home} is crying out for a trapdoor! I have drawn one!
A new face! Do you know who I am? Not yet? What a day you are about to have!
You may now interrupt me. Twice an hour.
I let you see my box of failures. Nobody has ever seen the box.
{B}! I spent the break thinking, and I have solved everything except for the date! / My finest season yet! I have not started it, but I can tell!
My brain and whatever it is that you do, {B}! The poor other team! / I will lead! Whichever team it is, I am already leading it!
I built a device to protect you from {fear}, {B}! It is a stick! But I call it a device! / I have a bright idea! I will have it any second!
A break! {B}, hold this wire! Not that end! / It is all going to plan! I am writing the plan now!
You used my idea, {B}! The one about trying hard! I would like some of the credit! A small slice! Half! / It was a success! Parts of it only looked like a crash!
I have invented a better way of voting, {B}! Everyone stays! / If I go, you will all be sitting in the dark! Literally!
I tried to invent something to say, {B}. The box is empty. / It is dimmer in here. That is not me. I am on full.
{B}, I could have built that machine! With a spoon! And ten years! / I saw a great light! It was me! I had been left on!
Today they learn our names, {B}! Mine in larger letters! / I have saved one idea for this moment! It is a good one! I hope!
I shall name something after you, {B}! A switch! A very important switch! / Remember this day! I certainly shall! I will exaggerate it!
# Sandwich
picnic blanket in a sunny park | field | longest lunch ever
I started lunch on Monday. It is Wednesday. We are only just getting to the olives.
People I do not even know have sat down now. Somebody brought a pie. I love them.
It went on for six days. In the end nobody was even eating. We were just sitting there, passing the bread.
{A}! Sit, sit. Have you eaten? You have not eaten. Sit.
Your {home} smells great. What is that? Is that the wall? Great wall.
I do not know you yet. Tell me three things you like to eat, and I will know you.
I know how you like your eggs now. We are past the small talk.
I would give you the middle. Everybody gives you the crust. I would give you the middle.
New season, {B}! New menu! I saw a pudding! / I ate before I came. I also ate when I got here.
I hope we are at the same table, {B}. I mean team. / Who is bringing snacks? I am with them.
You cannot face anything on an empty stomach, {B}. Not this, and not {fear}. Take half. / Let us go. I want to be done by lunch.
Half time, {B}! Have an orange slice! / I am leaking a bit. It is only mayonnaise.
{B}, I have worked up such an appetite, watching you. / I lost a pickle out there. If anybody finds it, do not eat it.
My stomach is in a knot, {B}. A pretzel. Oh, a pretzel. / If it is me, somebody please finish my soup.
I packed them something for the box, {B}. It has a note in it. / I am not hungry. That is how you can tell.
Freshly made, {B}! They are still warm! / I had the weirdest dream. There was a buffet, and I was in it.
Big day, {B}. I had a big breakfast. I had yours as well. Sorry. / After this there is cake. I asked. There is cake.
Come to lunch, {B}. Any day. Every day. / Good season. Filling.
# Hourglass
tower with a very loud clock | inside_clock | one single day with nothing in it
I have booked it. Tuesday. Nothing is going to happen on Tuesday, and it will start on time.
Tuesday came. I did nothing by nine. Then I had the rest of it. It was dreadful. I am trying again.
I sat on a hill all day. I do not know how long it was. I really do not know. It was lovely.
{A}. You are two minutes early. I have never respected anybody more. In.
Your {home} is nice. I have seen it now. What is next?
We just met. Let us skip to the part where we like each other.
I waited for you today. Me. I waited.
I do not count, when I am with you. You have no idea what that means for me.
Finally, {B}. I have been standing here since the end of the last one. / Start. Start. Why is there music? Start.
Same team, {B}? Good. Done. That took one second. That is how you do it. / Pick somebody. Anybody. It does not matter. It does. Hurry.
Run at it, {B}. Whatever it is. That also works on {fear}. It is quicker. / Three. Two. Go. Why is nobody going?
Forty seconds, {B}. Use them. Do not {hab}. / I am losing sand just standing here.
Quick work, {B}. Good. That is all. I have to go. / I was fast. I was not always right, but I was fast.
They always pause before the name, {B}. Nobody needs the pause. I do not need the pause. / Say it. The waiting is worse than the box.
I told them to hurry up, {B}. Now it is quiet, and I am not late for anything. I do not like it. / It is one season. I have counted. It is a lot of sand.
They got more time, {B}. That is the rarest thing there is. / I ran out. And somebody turned me over. I will not waste it.
This is it, {B}. Not soon. Not in a second. Now. / I have been early for this for six episodes.
It went too fast, {B}. I never say that. / Go home. It is late. No. Stay for one more minute.
# Tape Measure
shed at exactly ninety degrees | field | measurement of the whole coastline
Every time that I look closer, it gets longer. There is a bay inside the bay!
I have been going for four months. A crab moved a pebble. I have had to start again.
It has no end. I sat down on it instead. I wrote, long, in the box, and I had an ice cream.
Come in, {A}. Duck. Not that much. You are not that tall.
Your {home} is a centimeter off level. I would not mention it, but I have not slept since I saw it.
First meeting. I have put you down as average. You can appeal.
You have gone up nine places on my list. I did not think that I would like that.
You win. I do not know at what. But if it was between us two, I would want you to win.
{B}! You have grown! No. I have shrunk. Do not tell anybody. / I trained all summer. I am a whole millimeter better.
You are good at {skill}, {B}, and I have the reach. Nobody comes close. I have measured. / I only care about the winning one. Which one is that?
On a scale from nothing to {fear}, {B}, this is a two. I have measured. / I have checked the distance. I have checked the other distance. Go.
I am ahead of you, {B}. We are on the same side? I am still ahead of you. / I have not peaked. I am at about sixty.
That was a personal best, {B}. I know, because I keep them all. / It was that much. That much! I want it measured again!
I have gone over the numbers, {B}. It is close. It is this close. / I would sooner lose by a mile than by one vote.
The bench has got shorter, {B}. / I had them down for second. They would have been happy with second.
From here to there and back again, {B}. That is the longest trip there is. / I came back the same length! I checked! It was the first thing I did!
Everything I have ever measured, {B}, was practice for today. / One inch. That is all it ever comes down to.
Same time next season, {B}? I am going to beat you at waiting. / It was this long. No. It was longer than that.
# Scissors
studio with paper on every wall | city_street | portrait of everybody, cut out of one sheet
I started with Clipboard. It is accurate. Clipboard is not going to like it.
Nobody is smiling in it. I looked again. That was me. I did not cut the smiles.
It is done. I did them again, with the smiles. I hung it where people can see it. I am not discussing it.
It is open, {A}. Handles are on the left. Do not touch the wet glue.
I will be honest about your {home}. I expected worse.
I do not know you, so I have no opinion yet. Enjoy that.
You can take a sharp word. That is why I started using softer ones.
I have never had to cut you down to size. You always were the right size.
You look the same, {B}. Good. Most people come back with a hat. / I am here. I read the contract. It is badly written.
I would choose you, {B}. You are good at {skill}. I am not saying it to be kind. / Do not pick me because you feel sorry. Pick me because I am right.
You are scared, {B}. It is not even {fear}. It is obvious. It is also fine. / This looks stupid. Let us do it well.
You are making that face, {B}. Stop thinking. Go. / That was sloppy. I am talking about me.
Good, {B}. I looked for something to complain about. I was a little annoyed. / I did it badly. There. Now nobody else has to say it.
I hope that it is not you, {B}. I do not need thanks. I just hate not saying things. / Everybody is pretending to be surprised.
I forgot to tell them the good things, {B}. I told them all of the others. I will do it through the lid. / It is a box. They will be out next season. Stop sniffling. All of you. Me as well.
You are crying, {B}. They are fine. Look. You can stop. You do not have to. / I was dead. It was boring.
We might lose, {B}. I am just saying it, so that it is not sitting in the room. / I want to win. I am tired of pretending that I do not mind.
I liked this one, {B}. The season. And you. In that order. No. The other order. / That is the end. Cut there. Do not add anything.
# Candle
theater that seats nine | big_top | one-person play with forty characters
Tonight, I rehearsed the storm! I also played the ship! And the widow! I have not eaten!
The widow is getting all of the good lines! I have quarreled with her! I am her!
Opening night! Nine seats, and nine people! They stood up! There was nowhere to stand, and they stood up!
Enter, {A}! Enter again, with more feeling!
So this is your {home}! The set! The mood! The single chair! I could weep in here!
A stranger! In act one! You know what that means! Neither do I! Is it not thrilling?
You have been written into the second act, darling! There is no greater honor!
When the curtain comes down, and I am not anybody, you are still there. Thank you.
It begins, {B}! Again! Look at me! No, look at us! / I have arrived! There was meant to be smoke!
If they part us, {B}, I shall sing about it! For a week! / Cast me as you will! But cast me as the lead!
At last, {B}, a villain worthy of us! Next to this, {fear} is only a rehearsal! / Hold my wax! I am going in!
The interval, {B}! Quick! Tell me that my flame looks tragic! / I am dripping! It is all for art!
What a performance, {B}! I threw roses! They were on fire! Even so! / I gave them everything! I nearly fainted! I fainted a little!
The hush, {B}! The awful hush! I could not have written it better! / If I must go, give me a spotlight, and eleven more minutes!
Exit, stage left, {B}. They did not even get a line. / I will burn low tonight. For them.
A return, {B}! From beyond! And they did it without rehearsing! / I saw the other side! The seats are dreadful!
The last act, {B}! I have been saving a sob since the first episode! / Let the curtain rise! Let it get stuck, and rise again!
Do not say it, {B}! Do not say goodbye! Say, until the next performance! / And they all bowed. And nobody wanted to be the first to leave.
# Magnet
house where everything is on one wall | toy_box | biggest group hug in the world
I have asked twelve people! Everyone said yes! One was a lamp post! It was not that sort of a no!
There are so many of us that nobody can find the middle! I am the middle!
We did it! Four hundred people! I could feel all of you at the same time! I did not sleep, I was so happy!
{A}! You came! I heard you coming! I could feel it in the wall!
I love your {home}! It is so close to my home! I moved!
I just met you, and I already do not want you to go!
I can tell which steps are yours in the hallway now!
I can let go of you now. Because I know that you will come back. That took me ages.
{B}! I missed you so much that my fridge fell over! / Is everybody here? Is everybody closer? Come closer!
Please, please, please put me with {B}! I will stick to the outside of the bus! / I want to be on the team that has everybody in it!
Hold my hand, {B}! If it is worse than {fear}, it will have to pull us both! / I will be right behind you! I will be on you!
A hug break, {B}! It is a real thing! I made it real! / I got stuck to a goal post! It was cold, but it was there for me!
{B}! I was cheering so hard that a whole drawer of spoons hit me! / I went the wrong way! There was a nice fence!
Do not pull us apart! {B}, hold on! / If I could, I would keep everybody! I would stick you all to the ceiling until it was over!
There is a hole in the wall where their photo stuck, {B}. / I can still feel which way they went.
They are back, {B}! Nobody let go of them! I am not letting go of them! / It was the only time that I ever felt nothing pulling. I hated it.
Whatever happens, {B}, we will be stuck together! / All of us in one huddle! Tighter! I cannot breathe! It is perfect!
You take a paperclip, {B}. A real one. Then I will know where you are. / I am going to wave until my arm comes off!
# Brick
hole in a wall, on purpose | ant_tunnels | tiny house for a snail
Brick is making a house for Snail. Snail has a house already. Brick is making a porch.
Porch is done. Snail came. It took Snail four days. Brick made lemonade.
Snail brought friend. Now there are two chairs. Small chairs. Brick made them with a toothpick.
Hello, {A}! Door is there. Or make a new door. Brick does not mind.
Your {home} has good walls. Brick patted them. They like you.
Brick does not know you. Brick will stand here until Brick does.
Brick knows your name now. Brick said it to Kevin, and Kevin liked it.
Brick is part of a wall. You are the other part.
New season! {B} is here! Brick is here! That is already a wall! / Brick is ready! Brick had soup!
Brick wants {B}. {B} is good at {skill}. Brick is good at being heavy. / Brick goes where Brick is put. Then Brick stays.
If it is bad like {fear}, {B}, hide behind Brick. / Brick go now? Brick go now. Brick went.
You tired, {B}? Sit on Brick. / Brick broke the thing. It was not a strong thing.
{B} did so well! Brick clapped! Now the table is broken! / Brick did not jump. Brick just went down.
Brick does not like this, {B}. Brick is holding your hand. Brick will hold it softly. / If Brick goes in the box, the box should be bigger.
Wall has a hole now, {B}. / Brick waved. Then the lid was shut. Brick is still waving.
{B}, look! They got built again! / Brick was rubble. Now Brick is Brick.
Big day, {B}. Brick put Kevin in a hat. / Brick will carry everybody over the line. Brick has two arms.
Brick made you a rock, {B}. Brick found it. But Brick thinks that Brick made it. / Brick will stay right here, so you know where to come back to.
# Whistle
top row of an empty stadium | big_top | cheer that can wake the moon
Test one! Hello, Moon! Nothing! That is all right! Good effort, Moon!
Test fifty! A dog answered! Four towns away! Go, dog!
It worked! I shouted good night to the Moon, and it went behind a cloud and came back out! It winked!
{A}! Welcome! The crowd goes wild! It is just me! But I am very wild!
What a home! Your {home} gets a standing ovation!
Hi! I am new to you! You are new to me! Let us hear it for new!
I made up a cheer that is only for you! It has four parts!
You heard me when I was quiet. Nobody has ever heard me quiet.
Season! Season! Season! {B}! I hope that you are ready, because I am very loud! / I warmed up my voice for a month! The neighbors moved!
I want to cheer for {B} from right next to {B}! / Yay, this team! Yay, that team! Do I have to stop?
Who is not even scared of {fear}? {B}! Louder! {B}! / Ready! Set! I am so excited that I forgot the last one!
Shake it off, {B}! Shake it off! You have got this! / I ran out of air! I found some more! I am back!
Give me a {B}! That was the bravest thing I saw all day! And I saw a dog on a wall! / I cheered the whole time! I forgot to breathe! Hooray for breathing!
Keep your chin up, {B}! We love you! Whoever it is, we love you! / I do not know who to cheer for! I will cheer for the chairs!
I am going to cheer at the box, {B}! Every night! Until it opens! / I do not have a cheer for this. I tried. It keeps coming out as a whisper.
Up! Up! They got up! {B}, they got up! / I heard you all shouting! That is how I knew which way to go!
One more time, {B}! With everything! / This is the loudest that I am ever going to be! Cover something!
Three cheers for {B}! And three for next season! And three for the bus! / You were all the best one! I mean it! All of you!
# Feather
high shelf in an old library | inside_book | very slow journey to the ceiling
*rises one inch. Rests. There is no hurry*
*is halfway up. A spider has made room*
*touches the ceiling, very lightly, once. And then lets go, and enjoys the whole way down*
*drifts aside from the open window, so that {A} can come in*
*floats through your {home}, touching nothing, looking at everything*
*settles at a polite distance*
*settles a little closer than it did last week*
*lands on you without looking first*
*comes in on the first breeze of the season, and circles {B} once* / *turns over in the light. It has missed this*
*comes down on the side where {B} is standing* / *hangs in the middle of the two teams, until somebody breathes*
*tucks itself behind the ear of {B}, who is thinking about {fear}* / *lifts*
*rests on {B}. It weighs nothing, and it helps* / *is just barely moving*
*follows the path that {B} took, slowly, as if to remember it* / *comes down long after everyone else, somewhere else*
*lies very flat on the arm of {B}* / *does not move, though there is a draft*
*sinks to the floor beside {B}, and stays there* / *turns its dark side up*
*spins, so gently that only {B} sees it* / *trembles, and then remembers how to float*
*rises beside {B}, as high as it ever goes* / *waits for the wind to make up its mind*
*brushes the hand of {B}, and lets the open door take it* / *one long, slow bow, all the way down to the ground*
# Glue Stick
bookbinder's shop with the blinds down | inside_book | album of everybody, nobody missing
I am sticking in the photographs. I put them in order of who owes me an apology.
I changed the order. It is in order of who made me laugh. I did not know that I had written that down.
The album is finished. I put in one blank page, for whoever comes next. I even left out the footnotes.
You are on the list, {A}. The good one. Come in.
Your {home} has a loose corner. Hold still. There. Now it does not.
I have just met you. Your page is blank. Do not spill anything on it.
You have one mark on your page. I have started to look at it fondly.
I tore out your page. There was nothing on it that I wanted to keep being angry about.
Welcome back, {B}. We left off in the middle of a conversation. I have it here. You were winning. / I remember where everybody was standing at the end of last season.
I will stick with you, {B}. I do not say it lightly. I cannot do it lightly. / I will join any team that did not laugh at me in episode two.
If anything frightens you worse than {fear}, {B}, I am writing it down. In red. / I am sticking to the plan. I am also sticking to the floor.
I saw who pushed you, {B}. I have the time and the shoe. / I am stuck to somebody. We are both being very quiet about it.
I will remember that one when I am very old, {B}. The good way. / I will not forget this. That goes for everything.
They have not even read the name out, {B}, and I am already holding a grudge. / I am going to remember exactly how this felt.
They still owed me an apology, {B}. I would give it back. / I had not finished being annoyed with them.
They came apart, and somebody put them back together, {B}. That is my favorite sort of story. / I remember all of it. I would rather not.
Whatever happens today, {B}, it is going in the album. / Hold on. That is my advice. That is my only advice.
I have a photo of you from this season, {B}. Your eyes are shut. I like it. / I do not let go. You will just have to leave slowly.
# Mirror
dressing room with nineteen lights | mirror_maze | self portrait, from memory
I have to do it without looking. That is the rule. So far I have a very handsome smudge.
I keep putting other people in it. There you all are, behind me. You are in the way. Leave it.
It is done. It does not look like me at all. It looks like a room full of people. I think that it is my best side.
{A}! Come in, and tell me how you look. I mean how I look.
Your {home} is charming. There is nothing shiny in it. I shall try to be brave.
Have we met? I would have remembered. I was there.
I have started to notice when you change your hair. That is not like me.
I would go cloudy for you. I would go completely cloudy.
A new season, {B}, and look at me. Go on. Take your time. / I did not think that I could improve. I was wrong. Look.
Stand by me, {B}. You have a good profile for a team photo. / Whoever gets me also gets all of my reflections.
If it is as ugly as {fear}, {B}, make sure that it gets my left. / Is my frame straight? Then I am ready.
You have a smudge, {B}. I am telling you because I would want to know. / I am cracked? Where? Do not joke about that.
You were lovely out there, {B}. I saw it twice. / That was not my best angle. It was the floor.
If they look closely at you, {B}, they will keep you. / They would not send this away. Would they? Look at it.
There is a gap behind me now, {B}, where they used to walk past. / I looked terrible crying. I did it anyway.
Not a scratch on them, {B}! I must ask that machine what it uses. / Do I look the same? Be honest. No. Do not be honest.
Today they will all be looking at us, {B}. I have been waiting for this since I was sand. / Win or lose, there will be photographs.
You look different, {B}. You look happy. It is a good color on you. / I shall miss seeing all of you in me.
# Pizza Slice
rooftop with a string of lights | city_street | party for the entire moon
I sent the Moon an invitation! It did not say no! That is a yes!
I need nine thousand hats and a very long ladder! Somebody get me a taller ladder!
We could not get up there! So we turned off all of the lights in town, and the Moon came to us!
{A}! You are early! There is no such thing! Get in here!
Your {home} is so ready for a party! Nobody move! I am back with a speaker!
A new guest! What is your song? Everybody has a song!
You stopped asking what we are celebrating! You are one of us!
If it was only you who came, I would still call it a party.
Season kickoff, {B}! I hung streamers! They are on you! / Who is ready? I have been ready since I got sliced!
Me and {B}! That is a dance floor! / Every team needs somebody to start the wave!
It is better than {fear}, {B}, so let us go and dance at it! / Turn it up! Whatever it is! Turn it up!
Quick shimmy, {B}! Come on! Just the shoulders! / I slid! I meant to slide! It was a move!
You moved so well, {B}! I am going to turn that into a dance! / I lost a pepperoni! It was worth it!
Nobody should have to leave a party like this, {B}. / If I go, play something fast.
Who turned the music down, {B}? Oh. Nobody did. / I saved them a hat.
Encore, {B}! They did an encore! / Best after party ever! There was a light! There was a hum!
Closing night, {B}! Leave nothing on the floor! Except me! / One big slice! All or nothing!
Do not get your coat yet, {B}. One more song. / See you at the next one! There is always a next one!
# Trophy
glass case with the door open | castle_court | hall of fame for everybody who came second
It is only a shelf so far. I had to move one of my own photographs. I am a hero.
Somebody cried when they saw their name up. I said that there was dust. I was the dust.
It is open. There is a queue around the block. I polished every one of them myself, except for me. I ran out of time.
You may approach, {A}. Wipe your feet. You may touch the glass.
Your {home} would benefit from a pedestal. I am available.
You have not met me. How exciting this must be for you.
I have stopped introducing myself to you as a champion. You had stopped listening.
I would step down from the podium, if it was too high for you to hear me.
The champion returns, {B}. You may clap. You do not have to. A bit of a clap. / I have been polished. Twice. Look at that shine.
I would allow you to be on my team, {B}. That came out wrong. I would like it. / Whoever has me has already won. It is only paperwork now.
Champions laugh at {fear}, {B}. I will be right beside you today. A little behind you. / Watch and learn. If it goes badly, only watch.
Drink some water, {B}. Winners drink water. I read it on a bottle. / I am not out of breath. I am letting the others catch up.
I have seen gold that shone less than you did today, {B}. / Whatever the board says, I came first in style.
They cannot send you off, {B}. You are practically silver. / Me? They would not dare. Would they dare?
They were going to be second, {B}. A very good second. I will save them the spot. / It looks crooked without them. I shall lean a little, to make up for it.
A comeback, {B}. The greatest of all the events. / I returned. Naturally. Was anybody worried? Who was worried?
This is what we are made for, {B}. Well. It is what I am made for. You are just good. / Today somebody lifts a cup. I hope that they have warm hands.
I made you this, {B}. It says, best company. There was only one entry. / Until next season. I shall be on a shelf, looking at the door.
# Wrench
workshop that smells of oil | circuit_city | flying machine made of old washing machines
Got the first drum off. It still had a sock in it. I put the sock to one side.
She flew. Two feet, for one second. Then she did a rinse. We are getting there.
Up over the trees this morning. Quiet as anything. I took a flask. Did not fix a thing for an hour.
Door sticks. Lift and push. There you go. Come in, {A}.
Solid place, your {home}. Whoever built it knew what they were doing.
Do not know you yet. You sound all right, though. No rattle.
I left a spare key out for you. It is a wrench. It opens most things.
You are the only thing in here that I never want to take apart.
Right, {B}. New season. I oiled everything. Except for you. You looked fine. / I have tightened the stage. You are welcome.
You and me, {B}, and a toolbox. That will do it. / Put me where something is going to break.
Seen worse, {B}. So have you. You put up with {fear}. Stand here and pass me things. / Give me a second to look at how it is put together.
You are running hot, {B}. Ease off for a bit. / Something is loose. It is me. Hang on.
That was good clean work, {B}. No wasted parts. / It broke. I will see it in my sleep. I will fix it in my sleep, too.
Hold steady, {B}. It is only pressure. / If it is me, somebody bleed the pipes on Friday.
I went to pass them the pliers, {B}. Then I remembered. I put the pliers by the box. / Hinges on that box are stiff. I will oil them. So they can get out quick.
Clean job, {B}. I looked at the welds. Clean job. / Bit stiff. Works, though.
Everything we built comes down to this, {B}. Give it a last turn. / She will hold. We will hold.
You need anything mended, {B}, you know the noise. You just bang on the door. / Good season. Bit of wear. Nothing that will not polish out.
# Marble
bottom of a very round valley | field | hill that never ends
I found a good one today. It went for an hour. Then there was a cow.
So if you put two hills together, and you lean them? No, wait. That is a bowl. Dude. I live in a bowl.
I stopped looking for the endless one, man. I just walked back up. It turns out you can go again.
Hey, {A}. Just roll in. The floor does the rest.
Your {home} is super flat. That is wild. I can just stay here.
Hey. New dude. Nice.
We keep rolling into each other. I do not think it is the floor any more.
You know how I never stop? I stopped. Just now. Because you were talking.
Whoa, {B}. It is a season again. I was just rolling past. / I do not know how I got here, man. I just did not turn.
I am cool with whoever. I am extra cool with {B}. / Teams, huh? That is just two bowls.
It is no {fear}, {B}. No stress. We will go around. / I am going to push off, and we will see.
Nice little flat bit, {B}. / I am dizzy, but I am always sort of dizzy.
Dude. {B}. So smooth. / I went off the edge. There was a whole other place down there.
Whatever name comes up, {B}, you are cool. / It rolls how it rolls, man.
It is wobbly without them, {B}. Like when you lose one from the bag. / I keep going to roll over to them.
They came back up the hill, {B}. Nobody does that. / It was a drain, dude. It was so a drain. But then there was a hand.
Last slope, {B}. Let go when I let go. / It has been one really good hill.
I am not going to say bye, {B}. We are both round. Sort of. We will come around. / Later, dudes. It is all downhill from here. In the good way.
# Bucket
little house with a leaky roof | manor_outside | lake made of happy tears
*sniff* I am only allowed to put the happy ones in. It is a very small lake. It is a spoon.
A puppy fell asleep on a duck today. *sob* The lake is a bathtub now.
*happy sob* There are boats on it! Little ones! People come on Sundays! And that makes me cry, so it is getting bigger!
*sniff* {A}, you came. Mind the drips. That one is the roof. That one is me.
*sniff* It is so lovely in your {home}. I am going to need to stand on something plastic.
*sniff* We just met, and you have not told me to stop yet.
*sniff* You brought your own towel today. That is the nicest thing.
*sniff* I do not cry less with you. I just do not mind it.
*sniff* It is starting again, {B}. I saw the sign, and that was it. I was gone. / I told myself that I would get to noon. *sob* It is five.
Please can I be with {B}? *sniff* They lent me their {obj} once, and I gave it back only a bit wet. / *sniff* I just do not want anybody to feel left over.
I am so scared, {B}. *sniff* I am going to do it scared. / *sob* I am coming. Do not wait for me. Wait for me.
*sniff* I thought that this was the finished part, {B}. It is only the middle part. / *sniff* I spilled. I am all right. I spilled.
{B}, you did so well. *sob* I could not see it, my eyes were too full, but I heard it. / *sniff* I fell in myself.
*sob* Not {B}. Please, not {B}. / *sniff* If it is me, I understand. I am very damp.
*sniff* I made a card for them, {B}. You cannot read it. It ran. / *sob* I had just learned how they take their cocoa.
*happy sob* {B}! Look at them! They are standing up! / *sniff* It was dry in there. I did not like it.
Whatever happens, {B}, *sniff* I am going to need the big towel. / *sniff* I am ready. I am full, and I am ready.
*sob* I am not good at this part, {B}. I am not good at any part. This one is the worst. / *sniff* I kept a tear from every episode. They are in the lake.
# Calculator
observatory with a borrowed telescope | the_moon | proof that luck is real
So far the evidence says no. I have flipped nine thousand coins. My thumb hurts.
A coin landed on its edge today. I sat and looked at it for an hour. I did not write it down. It felt private.
The proof is complete. It is one line long. It says, I met all of you. I have checked it. It holds.
Enter, {A}. You are four percent earlier than I hoped.
The floor area of your {home} is modest. The comfort per meter is the highest I have on record.
Insufficient data. Please keep talking.
I have forty-one data points about you now. All of them point the same way.
You are the constant. Everything else in my equations changes.
The chance of a good season is fifty-three percent, {B}. With you, fifty-four. / All of my figures are up to date. Ask me one. Go on.
Putting me with {B} is the best answer. I tried all of the others. / I am equally useful on both sides. I am an equals sign.
The odds of this being worse than {fear}, {B}, are one in six. I will stand on the one. / Calculating. Calculating. We should probably just run.
You have used sixty percent of your energy, {B}. Keep ten for the bus. / There was an unknown. It was a shoe.
{B}, that was three times better than my forecast. I have thrown away the forecast. / My error was large, and it was public.
I know what the numbers say, {B}. I have covered my screen. / Every name has the same chance. That is what I am telling myself. It is not true.
We are down by one until next season, {B}. It is only a loan. / I took one away. I will add it back next season. I have written it in pencil.
From zero, {B}. Back up from zero. That should not be allowed. I am so glad. / I was undefined for a while.
All of it adds up today, {B}. / The total is what matters. No. I have been thinking about that. It is not.
See you in one hundred and four days, {B}. Not that I am counting. I am counting. / The season is over. Remainder: you.
# Snow Globe
hill where it is always almost Christmas | ski_lodge | bridge between here and a dream
The first stone is in place. It is made of humming. You have to hum it, or you fall through.
I got halfway across tonight. Somebody was waving from the other side. They had my hat on.
The bridge is finished. I thought that everybody in there would come out. They only wanted to see where I live.
Come in, {A}, but whisper. The hill has just fallen asleep.
Your {home} is in my dream. The third one. The door was blue there.
Are you real? You do not have to say. I like it either way.
You were in my dream last night, and you were just the same. That hardly ever happens.
I come back from the clouds sooner when I know that you are down here.
Listen, {B}. The season is putting its boots on. / I floated here. Or I took the bus. One of those.
In the tale, {B}, we are on the same side, and you have a lantern. / They are choosing. Like snowflakes choosing chimneys.
There is a dragon ahead, {B}. The last one was called {fear}. This one looks smaller. / Are we inside of the story now? Oh, good.
The world has stopped for a moment, {B}. Look how pretty it is when it is still. / I am a little shaken. It is all right. It will settle.
For a second out there, {B}, I saw your wings. / I was looking at a cloud. Did something happen?
Someone has to go through the dark door tonight, {B}. I hope that there is a moon in there. / The snow is falling upwards. It does that when I am sad.
I put a candle in one of the little windows, {B}. That is theirs. / The village has gone very quiet.
Kissed awake by a machine, {B}. It is the oldest story there is. / I did not want to leave. Then I heard your voices, and I did.
This is the page where the castle is, {B}. / If we win, can we keep the sky the way that it is now?
When you see the first snow, {B}, that is me saying hello. / And they all went home through the snow. That is how it ends. It always starts again.
# Peanut
bunker behind a false bookcase | brain | plan to expose the weather
Who decides the weather? Nobody will tell me! They say, clouds. Clouds do not decide anything!
I got into the weather station. There was one old man, and a window. He looks out of it. That is all that they do!
I published it! All of it! Nobody was angry! The old man sent me a card! It says, partly sunny!
Quick, {A}! Get in! Were you followed? Walk backwards! Good!
Nice {home}. Too nice. What is it hiding? Oh. Cookies. It was hiding cookies.
I do not know you. That is exactly what you would want me to think.
I ran your name through the board eight times. I am running out of string to be suspicious with.
If you told me that it was a coincidence, I would believe you. Do you know how frightening that is?
They have brought us back again, {B}. They want something. They always want something. / I never left. I have been in the ceiling.
We should stay together, {B}. You {hab}. That is a good cover. / Who made these teams? Who made the person who made these teams?
They know that you do not like {fear}, {B}. That is why they have not mentioned it. Think about it. / It is a trap! It is always a trap! Let us go!
Act natural, {B}. They are watching us have a break. / Did anybody else see that? Nobody? That is how they do it!
Too good, {B}. That was too good. You could be an agent. You can be my agent. / Somebody moved the ground! I saw it move!
They already have the name, {B}. It is written on the inside of the hat. / Who counts the votes? Who counts the people who count the votes?
They got them, {B}. They got one of us. / Where does the box really go? Has anybody measured the inside of the box?
Is it really them, {B}? Ask them something that only they would know. / I saw it! I saw the inside of the machine! It is full of wires! Just as I said!
This is what it was all for, {B}. Whoever wins, watch who claps. / I wore the good foil.
Burn this after I say it, {B}. I am going to miss you. / If you need me, leave an orange on the windowsill. Any orange. I will know.
# Sticker Sheet
🏠✨🖍️ | coloring_book | 🌈🖼️🌍
🖍️🌱🤔
🎨🙈😅
🌍🌈😭💖
👋🚪🎉
😍🏠💯
👋🙂❓
😊👍🍪
🫶🌟♾️
🎬🎉👉😄 / 🎒✅😆
👉🤝👈🙏 / 🔴❓🔵❓🤷
😨👉🫂 / 🏁💨😤
💦🥤👉😊 / 😵💫⭐
👏👏🏅👉🤩 / 🙃🍌💥
🤞😰🫂 / 🗳️😬💓
💔🪑🤗 / 📦😢🌙
😱➡️🥳👉🫂 / ⚡😵➡️😎
🏆👀🔥 / 💪🌟🙏
👋😭💌 / 🎬🌅💤
# Sticky Note
fridge door in a sunny kitchen | giant_kitchen | list of every good day
Day one was good! I wrote it down! I have written it down four times!
The list goes around the corner now! I do not remember any of it! It must have been great!
I read the whole list today, from the beginning. It was like it all happened to a really lucky person. It was me!
Come in, {A}! It says here that I love it when you come!
Is this your {home}? Have I been here before? It feels like I was happy in it!
Hi! I am new to you! Or you are new to me! Let us both be new!
Your name is on me three times now! In three different pens!
I do not have a note about you. I never needed one. I just know.
A whole new season, {B}! My note says that the last one was great! / I am so excited! I wrote down why! It says, season!
It says here to stay with {B}! And it is underlined! / Which team am I on? I will write it on my hand! I do not have a hand!
I wrote down what we are about to do, {B}! It says, it is not {fear}! So that is good! / Go! What is go? I am going!
I think that we are winning, {B}! I think that we are the red ones! Or the other ones! / What was I in the middle of? Was it this?
You did it, {B}! I wrote it down! I wrote, wow! / I think I fell! Or I have always been down here!
Somebody is going away, {B}. I wrote, please not {B}. I wrote it in big letters. / I forgot what we are waiting for! Is it lunch? I hope that it is lunch!
Why is that chair empty, {B}? Nobody tell me. I think that I know. / There is a sad note on me. I did not write it. I think it was rain.
{B}, were they gone? They look great! Let us say hello to them again! / I had a lovely nap! What year is it?
Is it the last one, {B}? I want to remember this one. Hold me up to it. / I cleared a whole corner for today!
I am going to forget the sad part, {B}, and keep the part with you in it. / Bye! Hi! No, it is bye! Bye!
# Frog
pond behind the parking lot | backyard_jungle | choir of nine hundred frogs
*taps a reed. One very small frog opens its mouth* Rib.
*there are three hundred of them. None of them agree on the note* Ribbit. *rubs its forehead*
*the whole pond sings, just once, in the dark, all together. Then it is quiet. Lights come on in every window*
Ribbit. *moves over on the lily pad for {A}*
*puts one wet foot on the floor of your {home}, considers it, and nods*
*looks at you with one eye. Then with the other one*
*looks at you with both eyes, at the same time*
Ribbit. *it is the one that it only says to family*
*lands in front of {B}, from quite a long way up* Ribbit! / *stretches one leg. It is a very long leg*
*wraps its tongue around the wrist of {B}. That settles the matter of teams* / Ribbit. *shrugs with its whole body*
*puffs up to look like {fear}, then pats {B} on the back with something damp* / *crouches. Does not blink*
*hands {B} a fly. It is meant as a drink* / *puffs. Puffs again*
Ribbit ribbit! *shows {B} the best bit again, in the air, in slow motion* / *is stuck to the ceiling, looking as if that was the idea*
*holds the sleeve of {B} with one sticky finger* / *croaks once, very low. The chairs hum*
*sings one note for whoever has gone. Looks at {B} until {B} hums it too* / *sits facing the wall*
*jumps over the machine, over {B}, and over the machine again* / *was a tadpole for a second there. Would rather not discuss it*
*puts its hand on top of the hand of {B}. It is a team thing. It is also sticky* / Ribbit. *cracks every one of its toes*
*bows to {B}, all the way down, until its chin is on the floor* / *leaves a wet footprint by the door, on purpose*
# Pigeon
hat of a very old statue | city_street | bread map of the entire city
Here is a bakery! And here is a man who drops things! He is the best one! I drew a star on him!
The map is so big now! I ate a corner of it! That was the harbor!
I finished it, and I showed it to all of the pigeons. Now nobody goes hungry. There is a long line at the man.
Coo! Come up, {A}! Sit on his ear! He does not mind!
Coo! Nice {home}! Where do you keep the crumbs? I found them!
Coo. Do I know you? Do you have anything in your pockets?
I kept you a crust. I sat on it, so that it would stay warm.
If I found a whole bakery, I would come and get you before I went in. I think. Yes!
Coo! {B}! I flew back! I went the long way! It was the wrong way! / Is it the season? I thought it was lunch!
Coo! I am standing next to {B}! I am going to stand here until they pick! / Which team has the sandwiches?
Coo! {B}! It works on {fear}, and it will work here! Flap! It makes you look big! / I am going in! Is there glass? Is there any glass?
Coo. Half time. {B}, if you are not going to eat that, I am standing right here. / I have seen stars! They were shaped like croissants!
Coo! That was good, {B}! You could be a pigeon! / I walked it. Nobody said that I had to fly.
Coo. They are all looking at us, {B}. Nobody is even throwing anything. / Coo. I tried to eat the envelope. They took it away from me.
Coo. I went and sat on the box, {B}. It is warm in one corner. I think that is them. / I left some crumbs, so that they can find the way back.
Coo! They were flat, {B}! I have seen flat! You do not come back from flat! / I went up a very bright street, and it was all bread, and then somebody shooed me!
Coo! {B}! After this, chips! / I have flown over this a hundred times. It looks bigger from here.
Coo. I know the way to your house now, {B}. I know the way from everywhere. / Bye! I will be on the statue! Bring a roll!
# Hamster
nest inside of a sofa | ant_tunnels | tunnel to the other side of the world
Dig, dig, dig! I found a root! I found a pipe! I found a coin! The coin is mine!
It is hot down here! That means it is working! Or it means that this is the oven!
I came up, and there was a hamster there, and he was digging too! He was coming to see us! We had a snack!
Come in, {A}! Get down! Lower! Now squeeze! You are in!
Your {home} has so many good corners! I put one almond in it! You will find it when you need it!
Hi! New! Hi! Do you have cheeks? Oh. That is all right!
I told you where one of the stashes is! Only one! It is the third best one!
You can count my snacks. I would not even be nervous. Go on. Count.
{B}! It is starting! I packed for nine winters! / I have had a big sleep, and a big breakfast, and I cannot feel my face!
Please can I go with {B}? I will share! I have never said that word before! / I am small! I fit in any team!
Eep! {B}! I had a dream that it was {fear}! It is not! But get in the sofa anyway! / My feet are already going! I am not telling them to!
Snack, {B}? Quick! From this cheek! That one is for later! / I need to put something in my mouth! Anything! Is that a rock?
Wow, {B}! I was so nervous that I dropped all of my peanuts! / I ran so far! I was on the spot! But so far!
I am stress eating, {B}! There is nothing left in the left one! / Do not say my name! If you say it, I will spit!
I found one of their socks in my nest, {B}. I am keeping it warm. / I hid a snack in the box for them. I hid eleven.
They are moving, {B}! They are really moving! Give them a seed! / It was like the wheel, but it stopped. I did not like it when it stopped.
My heart is going so fast, {B}! It always does! But today I can hear it! / I ate the good almond. The one for emergencies. I am ready.
I put something in your bag, {B}! Do not look until winter! / I am going to go to sleep now, and when I wake up, it will be you again!
# Goldfish
round bowl on a windowsill | bathtub_sea | autobiography, page one
My name is Goldfish! That is as far as I have got! It is so gripping!
Page one! My name is Goldfish! This is going really well! Has anybody else read this?
Somebody else has been writing in it, at night. Page two says, everyone loves you. Page three says, you asked again today.
Come in, {A}! Have you seen the bowl? It is this whole thing!
Wow, your {home} has corners! What is in them? I am going to look in all of them!
Hello! I am Goldfish! Have we met? It does not matter! Hello!
I nearly said your name just then! It was right there! It starts with a sound!
I forget your name, and I forget what we did. I never forget to swim over when it is you.
Ooh, {B}! Is this the first season? It is always the first season! / Hello! Is everybody new? I love it here!
I want to be with that one! With the {obj}! That one is called {B}! I remembered! / Hooray! We won! Oh, we are only picking!
Ooh, {B}! Somebody said that this is scarier than {fear}! I cannot wait to find out what that is! / I am ready! For what? Do not tell me!
Ooh, {B}! We stopped! I love stopping! I loved the other thing as well! / I was just about to do something. It was going to be so good!
You were so good, {B}! I will remember that forever! And I am already forgetting it! / Did I play? I am all wet! I must have played!
Everybody is whispering, {B}! It must be a surprise party! I am going to act surprised! / I hope that they pick the castle!
Somebody was here, {B}. There is a warm place in the water. / I feel sad, and I do not know what shape it is.
A new friend, {B}! They just came out of that machine! They seem to know me! / I saw a big light, and I thought, oh, a window! Hello!
Everyone is so dressed up, {B}! It must be somebody's birthday! Happy birthday, {B}! / This is the best day that I can remember!
Will I see you tomorrow, {B}? Have I got a tomorrow? Great! / Goodbye! It was so nice to meet you for the first time!
# Good Cat
basket by the stove | camp_grounds | home for every stray in town
*carries in one very small kitten by the scruff, and puts it down in the good blanket* Mrrp.
*there are nine of them now. Good Cat is under there somewhere* ... Mew.
*every basket in the house is full. Good Cat walks around once, checks them all, and lies down across the door* Purrrr.
Mrrow! *opens the door for {A} by falling against it*
*rubs its cheek on every corner of your {home}. It is approved*
*sniffs your hand, and waits, very politely*
*sits on the arm of your chair*
*falls asleep in your lap, all at once, in the middle of a purr*
Mrrow! *winds around the legs of {B} until nobody can walk* / Prrrp! *has a new bow on, and pretends that it has not noticed*
*sits down on the shoes of {B}. There. Teams* / Mew. *looks at its brother. Sighs. Chooses*
Mrrr. *stands in front of {B}, twice its usual size, in case of {fear}* / *wiggles. Wiggles a bit more*
*licks the sweat off the hand of {B}. It is meant kindly* / *lies on its side, as if somebody had tipped it over* Mrrp.
Purrrr! *blinks slowly at {B}, and washes one of their elbows* / *has all four feet on one very small thing, and looks as surprised as you are*
*puts one soft paw on the arm of {B}, and leaves it there* / Mew? *small ears*
*lies down in front of the lid, with its back against {B}* Mrrow. / *looks for them in all of the cupboards. Even the little ones*
Mrrow! *washes them, and then washes {B}, in case* / *counts its lives on one paw. Shrugs* Mrrp.
*bumps its forehead against {B}. For luck* / Prrr. *its tail is not quite still*
*brings {B} the blue wool. Not to keep. Well. To keep* Mew. / *sits at the window, until the very last one of you is home*
# Evil Cat
lair behind the laundry room | castle_court | downfall of the universe, tidy version
The universe has nine weak points. I have drawn them. One of them is Tuesday.
I reached the lever. I would only have to pull it. And then there would be no more kittens. I had not thought of the kittens.
The lever has a little sign on it now. It says, do not touch. If anybody destroys this universe, it will be me, and I am busy.
You dare to enter, {A}? Well, shut the door. There is a draft. It is bad for my knees.
So this is your {home}. When I rule, it shall be spared. Perhaps repainted.
You do not know me. You should fear me. Did somebody tell you to fear me?
I have begun a file on you. It is mostly compliments. I have hidden it.
If I ever pull the lever, I will warn you first. I will come and get you. Bring a bag.
We meet again, {B}. I had a cape made. Say something about the cape. / A new season. New victims. Hello.
You shall serve on my team, {B}. I hear that you are good at {skill}. It pleases me. / I do not join teams. I acquire them.
Even {fear} would run from me, {B}. Well, it would walk. Quite quickly. / Everything is going to plan. Do not ask what the plan is.
We rest, {B}. Even lava must rest. / I meant to land like that. It is called menace.
That was almost wicked, {B}. I shed a tear. It was an evil tear. / All of that was part of the plan. Even the part where I screamed.
If they put you in there, {B}, I shall have the box destroyed. Or cleaned. / I am not nervous. My tail is simply thinking.
I did not get to defeat them, {B}. Somebody else did it. It is rude. / Good riddance. *looks at the lid* Is it warm enough in there?
A machine that conquers death, {B}. And they use it for game shows. / Another life gone. I had plans for that one.
Today the world shall kneel, {B}. Or at least it shall clap. / The end approaches. I brought a fish.
You were a poor henchman, {B}. Do not be late next season. / Farewell, fools. Somebody walk me home. For your own safety.
# Toilet
powder room with gold taps | castle_court | royal family tree
At the top is us. Below us is nobody. It is less a tree and more of a stick.
We found an ancestor! A bench, with a hole in it, on a windy hill. We are told that it had a lovely view.
The tree is finished. We drew in all of you. It is not strictly accurate. It is a decree.
Announce yourself, {A}. Louder. The towels did not hear you. Enter.
Your {home} is most agreeable. Where does one sit? We usually are where one sits.
We have not been presented. We are Toilet. You may use both of our titles. There are seven.
We have added a hook to the door. It is for your coat.
You have never once laughed at what we are. We noticed that on the very first day.
The court is in session, {B}! We have had the seat reupholstered! / We grace you all with our return. There was traffic.
We should be pleased to have {B} at court. That is to say, on our team. / Whoever is chosen, let there be no pushing.
Next to {fear}, {B}, this is a garden party. And we have faced a birthday with forty children. Forward. / Hold our cover. No. Not like that.
A royal rest, {B}. Everybody face the other way. / We are not leaking. It is a stately shine.
Bravo, {B}! We nearly stood up! / We slipped from grace. Also from the ledge.
They hold a vote, {B}, as though one could vote out a throne. / We shall sit through it. It is what we do.
The court is smaller tonight, {B}. / One must keep a straight back. It keeps the rest of it from falling out.
They were flushed away, {B}, and yet here they are. We are extremely moved. / We went down the long pipe. We have returned. Burn that sentence.
A throne awaits somebody today, {B}. We shall try to be happy for it. / Let history record that our lid was closed.
Kneel, {B}. Now rise. You are a knight. We do not have a sword. It was a brush. / The court is dismissed. Oh, do not actually go.
# Astronaut
capsule parked in a back garden | the_moon | letter to whoever is out there
Hello. We are a small blue one, third along. We have dogs. More soon. Over.
Day ninety. No reply. I told them about sandwiches today. I think that is what will do it. Over.
We got a signal back. It is only one word. It took us a year to read it. It says, hello. Over.
Airlock is open, {A}. Watch the garden gnome. He is ground control. Over.
Your {home} has excellent gravity. I mean that. You get used to missing it. Over.
First contact. I come in peace. I also come with a sandwich. Over.
I have your voice saved now. It is under friends, not under alerts. Over.
When I was floating, I used to pick one light down there, and pretend that it was somebody waiting. I think it was you. Over.
Mission two, {B}. Same crew. Same planet. I could not be happier. Over. / All systems are go. I checked them in the bath. Over.
I would fly with {B}. That is the highest thing that I can say about anyone. Over. / Assign me. Any seat, except for the middle. Over.
This is no worse than {fear}, {B}. Breathe out slowly. Nobody ever remembers to breathe out. Over. / T minus three. T minus two. I always get goosebumps. Over.
Check your seals, {B}. How is your air? How are you? Over. / We are spinning slightly. This is normal. This is not normal. Over.
Textbook, {B}. Mission control stood up. I am mission control. Over. / Splashdown. A little off target. That was a pond. Over.
If I am cut loose, {B}, I know how to float. I would still rather not. Over. / Standing by. Hate standing by. Over.
One of our own is in the waiting module, {B}. I have a radio up against the lid. Over. / They will be back in one orbit. Leave the channel open. Over.
Welcome back to Earth. {B}, get them a blanket. They will want a blanket. Over. / I have done re-entry before. That one had more smoke. Over.
Final approach, {B}. Tighten your strap. Now tighten mine. Over. / Whatever we find out there, it was a good crew. Over.
I will look for your house, {B}. Leave a light on. I will wave. Over. / Over. I mean, over. I mean, it is over. Over.
# Scribble
wall that keeps changing | coloring_book | drawing of everything, all at the same time
*draws a cow. Draws the moon. Runs out of wall* MORE WALL.
*has gone off the wall, across the floor, and up one side of a dog. The dog is delighted*
*stands back. It is one big black tangle, and if you squint, it is everybody* DONE. *adds one more line*
*scribbles a doorbell for {A} to press. It works* DING!
*draws on your {home}. It is quite small. You will find it in a year*
*draws you wrong. Looks at you. Rubs a bit out. Closer*
*can draw you without looking now*
*its lines stop shaking when you sit down*
{B}! *redraws itself, with its hair brushed, for the first day* BACK! / NEW... SEASON... *draws the number, then draws it again, on fire*
*draws a circle around itself and {B}* TEAM. / *draws a line down the middle of the room, and then a door in the line*
*draws {fear}. Draws a very big stick for {B} to hit it with* TAKE. / GO! *has already left. Its outline is still here*
*colors in the parts of {B} that look tired* / *is mostly a puddle of lines* ... FINE.
{B}! *draws it again and again, like a flip book, so that it moves* / *has six legs. It panicked* OOPS.
*scribbles out the ballot paper. Scribbles out the box. Looks at {B}* NO. / *shrinks down to one dot*
*draws whoever is gone, sitting right next to {B}. It is not the same* / *all of its lines droop* SMUDGED.
NOT... ERASED! {B}! NOT ERASED! / *checks. Arm. Arm. Other arm. All there*
*presses so hard that the crayon snaps* {B}! BIG FINISH! / *draws a gold cup. Draws everybody's hands on it*
*gives {B} a drawing. It is a door. There is a note on it. It says, knock* / *writes, the end. Crosses it out*
# Grin
space behind the mirror in the hall | bad_dream | haunted house where nobody screams
Room one. A cold hand comes out of the wall. It gives you a cookie. *grins* I am still working on the hand.
A child came through today. She did not scream. She said, again. *the grin does something new*
It is open every night now. There is a line. They laugh the whole way through. I stand at the end, and they wave to me.
You found the door, {A}. *grins* It was not there yesterday. Come in.
I like your {home}. I liked it in March, too. *grins* You were asleep.
You have not run yet. *grins* I will give you a moment.
You left your closet open for me. *grins* On purpose. I saw.
You asked me what was wrong today. *the grin gets very small* Nobody ever looks above the teeth.
Hello, {B}. I kept your nightmares safe for you, over the break. *grins* / I am so happy to be back. I know. I always look like this.
I should like to be with {B}. I promise not to stand behind them. *grins* Often. / Choose me, or do not. *grins* I will be there anyway.
It is not {fear}, {B}. *grins* I asked {fear} to wait at home today. / I do hope that something jumps out. It would be nice to be surprised.
You are breathing very fast, {B}. *grins* I can hear it from anywhere. / *is still grinning, but upside down*
I felt a chill just now, {B}. *grins* I had forgotten what they are like. Well done. / I did not enjoy that. *grins* You cannot tell, can you?
I know who it is, {B}. *grins* I wish that I did not. / *the lights flicker* That was not me. I am nervous.
I looked into the box, {B}. *grins* They waved. They are fine. It is quite cozy. / *keeps smiling* I will knock on the lid tonight. *grins* Gently.
I have been to where they went, {B}. *grins* It is nothing to worry about. It is a bit drafty. / They sent me back. *grins* They said that I was scaring people.
Last one, {B}. *grins* This is the one from your dream. The good one. / *grins so widely that it needs a second wall*
I will see you in your sleep, {B}. *grins* I mean that nicely. I will bring snacks. / Goodbye. *the face fades. The grin takes a little longer*
# Shadow Horse
stable with no lamps | forest | meadow where the night is not scary
I planted white flowers, so that there is something to see by. The owls are being very kind about it.
A small child walked through on her own tonight. She was humming. I stayed in the trees, and I hardly breathed.
They bring their blankets here now. All of them. They fall asleep against me, and I do not move until the morning.
Is that you, {A}? You came in the dark. You must have trusted the path.
Your {home} is so bright. I will stand near the door, if I may. I do not want to put any of it out.
I hope that I did not startle you. I practised saying hello. That was it.
You do not jump any more when I step out of the dark. I cannot tell you what that is like.
I would let you braid ribbons into my mane. In the daylight. Where people could see.
I walked all night to be here, {B}. I wanted to see everybody arrive. / I will be at the back. I do not mind the back.
If we are together, {B}, you will never have to be the last one home. / Whichever side needs somebody to lean on.
Climb up, {B}. If I can carry you past {fear}, I can carry you past this. / I am ready. I will try not to gallop. It upsets the lights.
Lean on me, {B}. I am steadier than I look. / I tripped on something small and bright. I think that it was hope.
You were brave, {B}. My mane stood up. / I am not very fast when I am trying not to scare anyone.
Whoever goes into the dark tonight, {B}, I will tell them which way is up. / I will not stamp. I want to stamp.
I lay down beside the box for a while, {B}. In case they could hear somebody breathing. / There is more room on my back than there was.
I know that road, {B}. I have never seen anybody carried back along it. / It was quiet. Something very kind told me to go home.
One last night, {B}, and then the morning. / I will carry us as far as I can.
When you are walking home, {B}, and you feel that somebody is near, do not worry. It is only me. / Sleep well, all of you. I have the watch.
# Many Eyes
lighthouse with too many windows | pirate_cove | photo of everybody looking the right way
Take one! Thimble blinked! Take two! Someone was eating! Take three! That was a very nice seagull!
Take four hundred! Everybody is looking the right way! I was not! Not one of my eyes!
I stopped trying, and I took one while you were all laughing. Nobody is looking at the camera. It is perfect!
I saw you from three miles away, {A}! I put the kettle on when you were at the second hill!
Your {home} has so many lovely things in it! I have seen eighty! I am looking at the rest!
I have only seen you from the outside so far! It is a very good outside!
I see something new in you nearly every day! Today it was your left ear!
There is one eye that I never let anybody look into. You can look, if you like.
{B}! I saw you coming from the top of the hill! You look wonderful from there! And from here! / I can see the whole season from here! It is so shiny!
I would love to be with {B}! I could watch their back! And their front! And both of their sides! / I can see good in both teams! That is the trouble!
{B}, I have looked everywhere, and there is no {fear} in there! There is one puddle! We will go around it! / All eyes open! That is not only a saying!
Look at me, {B}! Any one of me! You are doing so well! / I got dust in one of them! It has set off all the others!
I saw all of it, {B}! I even saw the bit that you thought nobody saw! / I saw it coming, and I walked right into it!
I am trying not to look at the ballot, {B}. You have no idea how hard that is for me. / I have closed most of them. You tell me.
I keep seeing them out of the corner of my eye, {B}. I have a lot of corners. / The far one is crying. It started the near one off.
{B}, I watched them wake up! They look for a friendly face first! Everyone does! / I could see all of you, from a long way up! You were all holding hands!
I can see the end from here, {B}! It has balloons! / I do not want to miss any of it! I have never missed any of it!
I will keep an eye out for you, {B}. A real one. I will put it by the window. / I am looking at each of you, one at a time, so that I have got you all.
# Ember
ring of stones under the stars | camp_grounds | longest story ever told
Once upon a time there was a spark. That is the first line. It has taken me all night, and I love it.
We are twelve nights in. The spark has found a friend. An owl asked me to slow down, so that he could keep up.
Last night I told the ending, and nobody went home. So I put on another log, and said, and the next morning...
Come in to the warm, {A}! Take a log! Not that one! That one is dinner!
Your {home} is a good place for a story! Something happened here once! Tell me!
A new face at the fire! I do not know your story yet! That is my favorite part!
You have started finishing my stories for me! And your endings are better!
I tell everybody stories. You are the one that I tell about my day.
A new season, {B}! Chapter one! I am all sparks! / I burned all through the break! Somebody kept feeding me!
Come and sit on my side, {B}! There is always room on my side! / Any circle is a good circle! Just leave a gap for me!
Oh, {B}, this is the part in the story where it gets as bad as {fear}! And after that comes the good part! / Light me up and point me at it!
Warm your hands, {B}. Quick, before the next bit! / I am down to coals! I am fine! I only need somebody to blow on me!
And then {B} jumped up, and the whole forest gasped! That is how I am going to tell it! / I fell in the water! It was a short chapter!
I do not like this page, {B}. / If it is me, scatter me kindly. I will catch again.
There is a gap in the circle, {B}. Sit in it with me for a while. / I am telling one about them tonight. It has a happy ending. I decided.
And then they opened their eyes! {B}, that is the best line in any story! / I went out. It was so cold. And then somebody struck a match.
The big one, {B}! I have told stories about days like this! / I am going to burn so bright that they will see it from the hills!
Take a coal with you, {B}. Keep it somewhere safe. That is how you carry a fire home. / That is not the end! That is only where we stop for tonight!
`;
