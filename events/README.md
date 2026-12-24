# Writing an event for Points or Perish

Each event is one file, `events/<id>.js`, and registers itself with `POP.event({...})`.
`index.html` loads `events/manifest.js`, which loads every id in its list. You never need to edit `index.html`.

Two reference events to copy:
- `pit_of_pointy_things.js`: a single-screen event (tug of war, mash one button).
- `lava_leap.js`: a track event with the scrolling camera, depth lanes and off-screen popups.

## Steps

1. Copy a reference file to `events/<your_id>.js`. Use snake_case, and make the id the same as the file name.
2. Write the event (contract below).
3. Re-read `events/manifest.js` right before editing it, and add one line with your id. Other threads edit this file too.
4. Test it with the tools below. Fix every error, timeout and lopsided result before you hand it off.
5. Don't touch `index.html`, `sw.js` or another event's file. If you need a new shared helper, ask the "Build object show game prototype" thread.

## The contract

```js
(function(){
const {g,W,H,shp,ell,rr,ln,txt,drawChar,inp,kill,sfx,badge,bar,SK,lerp,LANES}=POP;
POP.event({
  id:'my_event', name:'My Event', where:'Some Place',
  moves:1,                 // 1 = uses left/right, 0 = doesn't
  act:'JUMP',              // label on the action button, or null if there's no action
  help:['P1: A/D move, W jump','P2: ←/→ move, ↑ jump'],
  blurb:'One or two sentences the host reads on the intro card.',
  arena(){ ... },          // optional: 960x540 backdrop for story scenes at this event (characters stand on y=440)
  init(){ ... },           // reset ALL state on `this` (the object is re-created each match)
  ai(i,dt){ return {tu:1} },  // CPU input for player i, same shape as a human's
  update(dt){ ... },       // game logic; finish with this.done=true; this.result={winner:0|1|-1}
  draw(){ ... }            // draw below the 44px HUD strip (y 44..540)
});
})();
```

**Players.** There are always 2 participants: `POP.P[0]` (team 0, the human in 1-player mode) and `POP.P[1]` (team 1, the CPU in 1-player mode, player 2 in 2-player mode). `POP.P[i].c` is the character. Draw it with `drawChar(c,x,y,{pose,mood,dir,s,talk})`.
- Poses: stand, run, jump, climb, pull, cheer, splat.
- Moods: happy, angry, surprised, scared, sad, grit.
- `dir:-1` faces left. `s` is the scale.

**Controls.** Keep them very simple: left, right and one action button. `inp(this,i,dt)` returns `{l,r,u,tl,tr,tu}`.
- `l`, `r` and `u` are true while the button is held.
- `tl`, `tr` and `tu` count presses this frame. Use `tu` for taps and mashing, and `u` for holds.
- Always read input through `inp`, so the CPU and humans go through the same code.

**CPU.** `ai(i,dt)` returns the same shape as a human's input. `SK()` is the adaptive skill from 0 to 1. Scale reaction time and accuracy with `lerp(bad,good,SK())`, add some randomness, and rubber-band a little: ease off when ahead, push when behind (`POP.band(lead)` returns 0.75, 1 or 1.25). The game moves `SK()` after every match so the CPU mostly loses narrowly. Don't fight that with fixed difficulty.

**Deaths and scoring.** Keep it very G-rated and cartoony. When participant i dies, call this once:

```js
POP.die(i, style, x, y, {s, dir, word, at})
```
- `x,y` is the screen position of their **feet** at that moment.
- For scrolling events, pass `at:()=>cam.screen(i,worldX,worldY)` instead, so the effect stays put while the camera moves. Use null for x and y then.
- `s` is the scale (use the lane scale), and `word` overrides the pop-up word (pass `''` for none).
- The kit draws the dying character from then on. The game hides that character from your own `drawChar` calls automatically, so you can leave your draw code alone.

| style | what it looks like |
|---|---|
| `vaporize` | white flash and puff of smoke, then a dashed outline stays behind while a little haloed ghost floats up |
| `fall` | spins and shrinks down a bottomless drop with a whistle, then "ploink" |
| `squash` | flattened like a pancake, with dizzy stars |
| `toast` | charred black with smoke and frizzled hair |
| `zap` | flashes bright with sparks, then ends up charred |
| `goo` | sinks into green goo with bubbles |
| `splash` | sinks into water with a splash |
| `blast` | boinged up and away, spinning into a twinkle |

The old `kill(i,how,x,y,word)` still works and maps to the same kit: burn becomes toast, and spike becomes blast.

**Injuries** (non-fatal): `POP.hurt(i,seconds,kind)`. `kind` is `'pain'` (a >_< face) or `'ko'` (X eyes). Either way the character shows a pain face, a small shake and dizzy stars circling its head. Use it for bonks, stuns and hits.

**Scoring.** Scoring is automatic: a win is 3 points, a loss is 1, a tie is 2 each, and a dead participant gets 0. Dead characters are NOT revived automatically. At the end of the episode the Resurrection Machine gives each one a chance (60% revived, 25% stay dead until next episode, 15% revived with a silly glitch). So a death matters, but don't make every match fatal.

Every event must end: use a time limit (20 to 50 s is good) and decide a winner when it runs out.

**Look.** Use hand-drawn black line art through `shp` (polygon), `ell` (ellipse points), `rr` (rounded rect points), `ln` and `txt`. They "boil" automatically.
- Use `badge(i,x,y,align)` for the name tags and `bar(x,y,w,fraction,color)` for progress bars, like the reference events.
- Team colors are `POP.teams[i].col`.
- The live clock is `POP.T` (seconds). Read it inside functions; don't copy it once.
- Other helpers: `sky(top,bottom)`, `tree(x,y,s,col)`, `sign(x,y,w,text)`, `floorBoards(col,line)`, `tiles(a,b)`, `cloud`, `hills`, `POP.shake(.3)`, `sfx('jump'|'bonk'|'die'|'win'|'tick'|'thud'|'click'|'pop'|'splash')`, `POP.rnd(a,b)`, `POP.clamp(v,a,b)`.

**Depth lanes.** Racers can sit on two slightly different planes so they can pass each other: `LANES.y=[452,410]` (ground y) and `LANES.s=[1,.88]` (scale). Draw lane 1 (the back lane) first.

## Scrolling camera (track events)

The camera follows each player's own participant.
- In 1-player mode it follows `P[0]`.
- In 2-player mode the screen splits: the top half follows P1 and the bottom half follows P2. Each half shows the world at half scale.
- Anyone off-screen gets an edge marker like "◀ Toaster 72m".

```js
init(){ ...; this.cam=POP.camera({lead:.3, unit:10}) }   // lead: where the runner sits (0..1 of view width); unit: px per metre
update(dt){ ... this.cam.say(i,'FINISHED!','#06d6a0',worldX,worldY) }
  // pops the word at the spot if i is on screen, or shows a small toast if i is off-screen
draw(){
  this.cam.follow(i=>this.R[i].d);        // world x of each participant
  this.cam.draw(v=>{                      // called once per view
    // v.sx(worldX) gives the x to draw at; v.w is the visible world width (960, or 1920 in split screen)
    // y is the normal full-screen y (44..540): the camera scales it into the band for you
  });
  badge(0,12,56); badge(1,W-12,56,'right');   // HUD goes after cam.draw
}
```

Cover the whole `v.w` width when you draw backgrounds, because split screen shows twice as much world.

## Testing

Run these from `/mnt/project-files/points-or-perish/`:

```
node tools/simulate.js my_event --runs 40   # bots play it: win rates by skill, deaths, length, timeouts, errors
node tools/preview.js my_event              # screenshots at 2, 6 and 10 s into /tmp/prev
node tools/preview.js my_event --2p         # the same with the split screen
```

Targets for the "even" row: each side wins 35 to 65%, there are no timeouts and no errors, and the average length is 8 to 40 s.
- "strong human" should beat the CPU more often than "weak human" does.
- A death rate of 10 to 60% feels right. 90% is too brutal, and 0% wastes the revive gimmick.

## Story scenes (for scene writers)

Put scenes in `/mnt/project-files/roster/story-extra-<n>.json` using the same format as `story.json`. Then check them:

```
cd /mnt/project-files/points-or-perish
node tools/validate-scenes.js --file story-extra-2.json   # just your file (static rules + plays every line in the real renderer)
node tools/validate-scenes.js                             # everything
node tools/build-story.js                                 # merges all valid scenes into story-data.js for the game
```

The validator exits with code 1 and lists every bad scene with the reason. The build leaves bad scenes out.

## Sound effects

`sfx.js` holds every game sound (about 120). Almost all are made in code, so they cost no file size; the only recordings are a few real cat clips. Hear them all on `sfx-test.html`.

In an event, call `sfx(name)` (the `sfx` you get from `POP`), or `sfx(name,{p,v,dur})`:
- `p` pitch multiplier (1 = normal), `v` volume (1 = normal), `dur` length in seconds for sounds that stretch (drumroll, engine, crumble, burn, reel, wheel, purr, static, machine_hum, tension, bubbles, hooves).
- Every call already varies pitch a little so repeats don't sound identical. Pass `{exact:1}` to turn that off.
- It returns the sound's length in seconds, so you can time a popup to it.
- Don't play a sound every frame. Play on events (a hit, a jump, a point), and keep looping sounds like `engine` to one call every second or so.

Sounds by group (aliases after a slash):
- **Hits and motion:** jump, boing/bounce, whoosh/throw, swish, bonk, thud/land, slap/hit, pop, poof, slip, splash, bloop/bubble, explosion/blast/boom, crumble, crash, chomp/eat, gulp, engine, reel, rope, dizzy/stars, ouch, hurt_small, hurt_big, burn/sizzle, fire/fwoosh, electric/buzz, zap, fall_whistle, ploink, squish, gloop/goo
- **Deaths:** death_vaporize, death_fall, death_squash, death_toast, death_zap, death_goo, death_splash, death_blast, die
- **Crowd:** cheer, applause/clap, ooh, aww, gasp, boo, laugh
- **Resurrection Machine:** machine_start, machine_hum, machine_charge, machine_zap, machine_revive/revive, machine_fail
- **Vote ceremony:** drumroll, tension, heartbeat, vote_tally, reveal/sting, vote_safe/safe, vote_out/eliminated, gong
- **UI and flow:** click, select, back, confirm, error, tick, tock, coin/point, point_lose, count, go, buzzer/timeup, whistle, ding/bell, cymbal/crash, win/fanfare, lose, levelup/sparkle, swap
- **Animals and creatures:** cat_meow, cat_mew, cat_mrow, cat_mrrp, cat_purr, cat_hiss, cat_growl, duck_quack, duck_squeak, frog_ribbit, frog_croak, frog_brrup, pigeon_coo, wings, hamster_squeak, hamster_nibble, wheel, goldfish_blub, bubbles, horse_whinny, horse_snort, hooves, monster_growl, monster_roar, monster_screech, monster_drone, monster_stomp, creepy_giggle, feather_whoosh, twinkle
- **Walkie-talkie:** radio_on, radio_static, radio_off

Character helpers (the game uses these; events usually don't need them):
- `SFX.char(name, kind, isMonster)` plays a character's flavor sound. Kinds: hurt, win, lose, idle, hello, angry. Returns 0 if that character has none, so you can fall back to a generic sound: `SFX.char(c.n,'hurt',c.mon)||sfx('ouch')`.
- `SFX.say(name, text)` voices the "sounds" characters (Good Cat, Evil Cat, Rubber Duck, Frog) from the sound words in their line ("Meow! Hssss!"). Returns 0 if it didn't handle the line.
- `SFX.radio.line(text, speak, done)` wraps a line in walkie-talkie clicks with static between sentences. `speak(phrase, next)` must call `next()` when that phrase ends. `SFX.radio.bus()` is an audio node that gives anything connected to it a radio sound.

Sound sources and licenses: `sfx/SOURCES.md`. To change a sound, edit `sfx/src/sfx-core.js`, then run `python3 sfx/src/build.py`.

## Judged events

`sculpture_showdown`, `splat_portrait` and `juggle_jamboree` are judged: a random criterion is picked in `init()`, and at the end Clipboard and the season's guest object (`POP.cameo()`) each hold up a score card. Each of these files carries its own copy of the small judging panel (`judgeSetup`, `judgeUpdate`, `judgeDraw`). Copy it from one of them to make another judged event, and add the id to `JUDGED` in index.html so it can be the season's forced judged episode and gives a better chance of a Golden Button. See `../STAPLES.md` for the season features (Golden Buttons, solo phase, Mystery Muffin, running gags, viewer mail, guest objects, episode titles, guest hosts, debut votes) and `tools/season-bot.js` for full-season bot runs.

## Making it clear for the player (v1.38)
The game shows these by itself in 1-player mode, for every event:
- a YOU arrow over the player's contestant for the first seconds, and a small arrow whenever the rival is right next to them. It finds the contestant through `drawChar`. `noYou:1` turns it off; `youUp:46` moves it up (when something is drawn over the head).
- the controls along the bottom for the first seconds, and on the event card. On a phone the line is made from `help[0]` (W or Space becomes the action button, A/D become the arrows; hold, mash and tap are kept). Write your own phone line with `touch:'...'` when that reads badly.

Helpers: `POP.me(i)` is true when participant i is a human. `POP.cue('LET GO!',x,y,color,size)` draws a pulsing "do this now" label.
Rules: show what is theirs, which way to go, and when to press. A power meter needs a mark for the power that works. Only show cues for `POP.me(i)`.
