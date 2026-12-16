# Points or Perish: 43 new event specs (7 existing + 43 = 50)

Build-ready specs for new events. Written 12 Dec 2026. Do not edit index.html from this doc; builders add each event as a factory function and append it to `EVENTS` (index.html line ~635).

## Ground rules for every event

**Fit the existing engine.** Each event is a factory like `Tug()` returning `{id, moves, act, name, where, help:[p1,p2], blurb, init(), ai(i,dt), update(dt), draw()}`. It is a 1v1 duel: `P[0]` (team 0) vs `P[1]` (team 1). Input comes from `inp(this,i,dt)`, which returns the CPU's `ai()` object or the human controls. It ends by setting `this.done=true; this.result={winner:0|1|-1}`. Death uses `kill(i,how,x,y,word)`.

**Controls (Dave's rule: dead simple, touch-first).**
- `moves:1` gives LEFT/RIGHT pads. `act:'LABEL'` gives one big action button (tap, mash or hold). That is the whole kit.
- No event in this doc needs UP/DOWN. The depth "lanes" (two baselines, like Wobble Plank's y 452/400) are visual only, so racers can pass each other.
- Every event works with `moves:0` + one button, or `moves:1` + at most one button. Two-player local mode keeps working: P1 left half, P2 right half.

**Strictly 2D.** Side view or flat front view only. Where the source game was 3D, the spec says how it was flattened.

**Length.** 20 to 45 seconds of play (the existing events run about 22 to 28 s). Rounds-based events cap total time at 45 s.

**Difficulty knob.** All CPU behaviour scales with `SK()` (0..1, adaptive). Each spec names the values to `lerp()`. A separate "ramp" (things speeding up over `this.t`) keeps rounds short.

**New death verbs.** Existing `VERB` has burn, squash, spike, fall, goo. Specs below may add: `splat` (splattered), `zap` (zapped), `freeze` (frozen solid), `boom` (blown up), `chomp` (eaten), `bonk` (bonked out cold). Add each one to `VERB` when first used.

**Arenas.** Every event has its own named arena with its own background art; no two events share one. Reuse drawing helpers (`cloud`, `hills`), not whole scenes.

**Track events: split-screen follow camera.** Long linear events (races, runners, sneaks, digs) have their own unique course, and the screen splits into two horizontal strips, P1 on top and P2 on the bottom (D9 digs downward, so it splits left and right instead). Each strip scrolls with its own player and keeps that participant (or tied pair) in focus at about 35% from the left (35% from the top for D9). A small progress bar across the top shows both players' positions on the same course so you always know who is ahead. The ghost of the rival is drawn faintly in your strip when they are within one screen, so the two can visibly pass each other on separate depth lanes. Track events: B3, D3, D5, D6, D7, D8, D9. Shared helper (first track builder adds it): `followCam(i, x)` returns the scroll offset for player i, and `strip(i, fn)` clips and translates drawing to that player's half.

**Complexity.** S = under ~40 lines, reuses existing patterns. M = 40 to 80 lines, one new system (physics, grid, projectile). L = 80+ lines or several phases.

## Where the ideas come from

Mechanics only. No names, characters, art or level designs are copied; everything is reskinned into the object-show world.

| Source | Mechanic borrowed | Became |
|---|---|---|
| Object shows (research/object-show-events.md) | Crybaby, Vomitaco, jawbreaker, swingset, cliff dive, bake-off, bowling, basketball, ice sumo, dodgeball, monster, heist, gem mine, candy grab, three-legged race, parkour | Many below, marked [show] |
| Mario Party (all eras) | quick draw, shell game, counting, hot rope jump, color-tile mix-up, fishing bite timing, block bonk coins, rocket mash-then-fly, pick-a-box bomb, hot potato bomb | quick_draw, shell_game, count_critters, jump_rope, color_dash, gone_fishing, coin_blocks, bomb_boxes, hot_potato |
| Raving Rabbids | slam the toilet doors (whack-a-mole), spin-and-fling hammer throw, one-button timing on a runner, dance rhythm lanes | slam_the_doors, hammer_fling, dance_off |
| WarioWare | 4-second microgames that speed up | microgame_gauntlet |
| Fall Guys (3D, flattened) | hex floor that crumbles, door dash fake doors, perfect-match tiles | crumble_floor, door_dash, color_dash |
| Wii Party / Pummel Party | quick draw, hot potato exchange, balance/push duels | quick_draw, hot_potato, ice_sumo |
| Boom Blox (3D, flattened) | throw at a block tower; point blocks and bomb blocks | tower_knockdown |
| Stacker arcade | swinging drop, overhang gets trimmed | cake_tower |
| Classic field day / party | musical chairs, egg-and-spoon, host says, piñata-style mash, log rolling, snowball fort | musical_chairs, egg_spoon, host_says, log_roll, snow_fort |

Sources: [Rayman Raving Rabbids (Wikipedia)](https://en.wikipedia.com/wiki/Rayman_Raving_Rabbids), [Raving Rabbids TV Party one-button games (MobyGames)](https://www.mobygames.com/game/52334), [Mario Party Superstars minigame list (MarioWiki)](https://www.mariowiki.com/List_of_Mario_Party_Superstars_minigames), [Wii Party (TV Tropes)](https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/WiiParty), [Pummel Party (Nintendo)](https://nintendo.com/en-za/Games/Nintendo-Switch-download-software/Pummel-Party-2569713.html).

## Batches for parallel builders

| Batch | Theme | Events | Size |
|---|---|---|---|
| A | One button, no movement (tap, mash, hold, timing) | 10 | all S |
| B | Small arena, left/right + optional button, simple rules | 11 | S and M |
| C | Aim, power, physics and duels | 11 | M |
| D | Scrolling, grids, multi-phase, survival | 11 | M and L |

Each builder owns one batch, adds its factories in one block, and only touches `EVENTS` and `VERB` (append-only) to avoid merge clashes.

---

# Batch A: one button, no movement (10 × S)

### A1 `crybaby_bucket` Cry Me a Bucket [show]
- **Arena:** "The Sob Stage", a spotlight stage with two buckets on stools.
- **Premise:** Mash to cry tears into your bucket; first to the FULL line wins.
- **Controls:** `moves:0`, `act:'CRY'`, mash.
- **Win/lose/death:** First bucket full wins. At 25 s, fuller bucket wins. No death; the loser's bucket tips onto their head (comedy, `goo` not used).
- **Scoring:** fill += 1.6% per tap; streak bonus +50% after 8 taps within 1.2 s.
- **CPU:** taps at `lerp(4.5, 8.5, SK())` per second with ±10% noise, short "sniffle" pauses.
- **Knob:** CPU tap rate. Ramp: none.
- **Size:** S (copy Tug's mash loop).

### A2 `taco_tummy` Spicy Taco Tummy [show]
- **Arena:** "Hot Sauce Diner", counter with a stack of tacos per player.
- **Premise:** Mash to eat tacos, but a queasy meter rises; stop before you burst.
- **Controls:** `moves:0`, `act:'EAT'`. Tap to bite; not tapping lets the meter cool.
- **Win/lose/death:** Most tacos eaten at 25 s. Meter hits 100 = `goo` death ("BLEURGH!"), that player loses. Both burst = most tacos before bursting.
- **Scoring:** each bite +1/4 taco and +9 queasy; queasy cools 14/s; each 3 tacos adds +2 to bite cost.
- **CPU:** bites while queasy < threshold `lerp(55, 88, SK())`, else waits; random greedy bite 10%·(1-SK()).
- **Knob:** CPU threshold. Ramp: hotter tacos.
- **Size:** S.

### A3 `jawbreaker_jailbreak` Jawbreaker Jailbreak [show]
- **Arena:** "The Candy Vault", each contestant trapped inside a giant striped candy ball.
- **Premise:** Lick your way out; first one free wins.
- **Controls:** `moves:0`, `act:'LICK'`, mash. A gold stripe glows every few seconds: a tap while it glows = 5× lick.
- **Win/lose/death:** Ball radius reaches the contestant first = win. Time cap 30 s, smaller ball wins.
- **Scoring:** radius -= 0.6 per lick; gold window 0.4 s every 2 to 4 s.
- **CPU:** mash rate `lerp(4.5, 8, SK())`; hits gold window with chance `lerp(.2, .85, SK())`.
- **Knob:** rate and gold hit chance.
- **Size:** S.

### A4 `staring_contest` Don't Blink [show]
- **Arena:** "The Glare Room", two contestants face to face under a ceiling fan.
- **Premise:** Hold the button to keep your eyes open while distractions get sillier.
- **Controls:** `moves:0`, `act:'STARE'`, hold. Release = blink.
- **Win/lose/death:** First to release loses. Dryness meter rises while holding; at 100 eyes "pop" (cartoon, `bonk`) and you lose. Distractions (fly lands on face, onion, sneeze cloud) add dryness spikes; a "BLINK NOW" fake sign tricks players into releasing.
- **Scoring:** dryness +6/s, distractions +15 to +30. Any release loses.
- **CPU:** releases when a random "nerve" roll fails at each distraction, chance `lerp(.35, .05, SK())`; never releases on the fake sign at high skill.
- **Knob:** CPU nerve. Ramp: distraction rate.
- **Size:** S.

### A5 `quick_draw` High Noon Snack Draw (Mario Party / Wii Party quick-draw)
- **Arena:** "Tumbleweed Junction", side view, two contestants back to back with water pistols.
- **Premise:** Wait for the host to shout DRAW, then tap first. Best of 5.
- **Controls:** `moves:0`, `act:'DRAW'`.
- **Win/lose/death:** First tap after DRAW wins the round. Tapping before DRAW (or on fakes "DRAWER!", "DRAMA!", "DRY!") loses that round. First to 3. The final loser gets soaked (no death) or, if behind 0-3, `splat`.
- **Scoring:** rounds won.
- **CPU:** reaction `lerp(.55, .22, SK())` + 0..0.08 s; jumps on a fake with chance `lerp(.25, .02, SK())`.
- **Knob:** reaction time. Ramp: more fakes in later rounds.
- **Size:** S.

### A6 `swingset_launch` Swing for the Fences [show]
- **Arena:** "Playground of Peril", side view swingset at the edge of a sandpit with distance flags.
- **Premise:** Pump at the top of each swing, then let go at the right angle to fly furthest.
- **Controls:** `moves:0`, `act:'PUMP'`. Tap near each back peak to add height (5 pumps max), then **hold** for 0.5 s to arm release; release button to let go.
- **Win/lose/death:** Furthest landing wins. Over-pump (tap away from the peak 3 times) tangles you: 0 distance. Landing past the sandpit into the fence = `squash` but still counts distance.
- **Scoring:** distance = f(swing speed, release angle), best angle 45°.
- **CPU:** pump timing error `lerp(.25, .04, SK())` s; release angle error `lerp(25, 4, SK())`°.
- **Knob:** timing errors.
- **Size:** S.

### A7 `jump_rope` Rope of Doom (Mario Party hot-rope jump)
- **Arena:** "The Gym of Grudges", two giant gym weights swing a rope; both contestants jump in place on two depth lanes.
- **Premise:** Jump the spinning rope as it speeds up; last one standing.
- **Controls:** `moves:0`, `act:'JUMP'`.
- **Win/lose/death:** Rope catches feet = `bonk` (trip, flattened). Survivor wins. If both survive 35 s, rope bursts into flames and the next miss loses (sudden death).
- **Scoring:** n/a (survival). Jump window ±0.12 s.
- **CPU:** jumps at the right time with error `lerp(.15, .03, SK())`; chance to double-jump wrong `lerp(.1, 0, SK())`.
- **Knob:** CPU error. Ramp: rope speed 1.0→2.4 cycles/s, occasional "fake slow" spin.
- **Size:** S (reuse Lava Leap jump arc).

### A8 `human_cannonball` Object Cannonball
- **Arena:** "Big Top Blast", side view circus cannon aimed at a net that slides around.
- **Premise:** Stop the bouncing power meter to fire yourself into the net.
- **Controls:** `moves:0`, `act:'FIRE'`, one tap per shot. 3 shots each, alternating.
- **Win/lose/death:** Landing in the net centre = 3 pts, edge = 1, miss short = `splat` in sawdust (0), overshoot = `squash` against the tent pole (0). Most points after 3 shots. Death only on the last shot to keep the contestant on screen.
- **Scoring:** as above. Net moves each shot.
- **CPU:** chooses the right power with error `lerp(.22, .04, SK())` of meter range.
- **Knob:** CPU error. Ramp: meter speeds up each shot.
- **Size:** S.

### A9 `gone_fishing` Gone Fishing (Mario Party fishing timing)
- **Arena:** "Murky Pond", dock with two rods.
- **Premise:** Tap the instant your bobber really dips; nibbles are fakes.
- **Controls:** `moves:0`, `act:'REEL'`.
- **Win/lose/death:** Biggest total catch weight in 35 s. Reeling on a nibble = line snaps and you wait 2 s. Reeling a red-eyed "pond monster" (1 in 8 bites) = `chomp`, and you lose the event immediately unless you let it go (don't tap).
- **Scoring:** fish weight random 1 to 5; a boot = 0; golden fish = 10 (rare).
- **CPU:** reacts to real bites after `lerp(.6, .25, SK())` s; taps on nibbles with chance `lerp(.3, .03, SK())`; avoids monster with chance `lerp(.5, .95, SK())`.
- **Knob:** reaction and nibble discipline.
- **Size:** S.

### A10 `hot_potato` Hot Potato Bomb (Mario Party / Pummel Party bomb pass)
- **Arena:** "The Kitchen Nightmare", side view, both contestants on either side of a giant oven.
- **Premise:** A bomb with a hidden fuse flies back and forth; catch it in the window, then throw it back.
- **Controls:** `moves:0`, `act:'CATCH'`. Tap as the bomb arrives (catch window), then tap again to throw. Holding longer than 1 s burns your hands (auto-throw, slow).
- **Win/lose/death:** Fuse runs out on your side = `boom`, you lose. Missing the catch window = fumble: the bomb sits at your feet for 0.8 s.
- **Scoring:** fuse random 10 to 25 s, hidden; sparks get bigger near the end.
- **CPU:** catch timing error `lerp(.18, .04, SK())` (window ±0.1 s); throws back after `lerp(.6, .15, SK())` s.
- **Knob:** CPU catch accuracy and throw speed. Ramp: bomb flight speeds up.
- **Size:** S.

---

# Batch B: small arena, left/right + optional button (11 × S/M)

### B1 `mud_dive` Muddy Cliff Dive [show]
- **Arena:** "Splat Point", tall cliff above a beach with puddles; camera scrolls down with the fall.
- **Premise:** Jump and steer while falling to land in the deep mud puddle, not on rocks.
- **Controls:** `moves:1`, `act:null`. Both jump together on a 3-2-1.
- **Win/lose/death:** Landing in the big puddle = 3, small puddle = 1, rocks = `splat` (0). Seagulls on the way push you sideways. Two dives each, highest total.
- **Scoring:** as above; centre bonus +1.
- **CPU:** steers toward the target with reaction delay `lerp(.5, .1, SK())` and aim error `lerp(60, 8, SK())` px.
- **Knob:** CPU aim. Ramp: second dive has a moving puddle.
- **Size:** S.

### B2 `bake_the_cake` Bake-Off Catch [show]
- **Arena:** "Kitchen Stadium", each player has a bowl on their half of the screen.
- **Premise:** Catch eggs, flour and sugar; dodge rocks and bugs; the host's giant die judges at the end.
- **Controls:** `moves:1` to slide the bowl, `act:null`.
- **Win/lose/death:** Most points after 30 s × die multiplier (host rolls 1 to 3 for each cake, shown for laughs; ties broken by raw points). Catching 3 rocks breaks your bowl: you are out (`squash`).
- **Scoring:** ingredient +1, golden cherry +5, bug −2.
- **CPU:** moves toward best item in reach, reaction `lerp(.45, .12, SK())`; mis-target chance `lerp(.3, .05, SK())`.
- **Knob:** CPU reaction. Ramp: drop rate.
- **Size:** S (reuse Heavy Weather falling items).

### B3 `egg_spoon` Egg & Spoon Sprint
- **Arena:** "Field Day Track", side-scrolling 60 m race on two depth lanes.
- **Premise:** Hold to run, but the egg wobbles more the faster you go; let go to steady it.
- **Track:** "Field Day Track", 60 m of grass with chalk lines, a speed bump hill at 20 m, a sprinkler that wets the ground (extra wobble) at 35 m, and a pothole at 50 m. Split-screen follow camera.
- **Controls:** `moves:0`, `act:'RUN'`, hold. Speed builds while held.
- **Win/lose/death:** First across the line. Wobble meter full = egg cracks on your head (`goo`), stop 2 s, new egg. Third crack = out.
- **Scoring:** n/a (race). Wobble += speed² · dt; bumps on track add spikes.
- **CPU:** holds until wobble > `lerp(.5, .85, SK())`, releases until < .3; misreads bumps at low skill.
- **Knob:** CPU threshold.
- **Size:** S.

### B4 `musical_chairs` One Chair Left
- **Arena:** "The Ballroom", one chair in the middle, contestants walk around it to music.
- **Premise:** When the music stops, run to the chair and sit first.
- **Controls:** `moves:1` to walk around the chair (flat 2D: a short track in front of and behind the chair), `act:'SIT'`.
- **Win/lose/death:** First seated (within reach) wins the round. Sitting while music plays = penalty: frozen 1 s. Best of 5. Fake stops (record scratch then music again) trick players.
- **Scoring:** rounds won.
- **CPU:** stays near the chair with skill; reacts after `lerp(.5, .18, SK())`; falls for fakes `lerp(.3, .03, SK())`.
- **Knob:** reaction. Final round: chair is on a trapdoor for the loser (`fall`).
- **Size:** S.

### B5 `slam_the_doors` Slam the Stalls (Rabbids door slam)
- **Arena:** "The Porta-Potty Plaza", three cubicle doors per player.
- **Premise:** Troublemakers pop out of left, middle or right doors; slam the right door fast.
- **Controls:** `moves:1` + `act:'SLAM'`. LEFT slams left door, RIGHT slams right door, SLAM slams middle.
- **Win/lose/death:** Most slams in 30 s. Slamming a door with a friendly (the host's intern holding a sign "DON'T!") = −3. Letting 5 troublemakers escape = you get carried off (`bonk`), lose.
- **Scoring:** +1 per slam, +2 if within 0.3 s.
- **CPU:** reaction `lerp(.55, .2, SK())`; wrong door `lerp(.2, .02, SK())`.
- **Knob:** reaction. Ramp: pop-up speed and two at once.
- **Size:** S.

### B6 `coin_blocks` Bonk Box Bonanza (Mario Party block bonk)
- **Arena:** "The Ceiling of Prizes", a row of 6 floating boxes over a small floor.
- **Premise:** Run under boxes and jump to bonk out prizes; one box hides a bomb.
- **Controls:** `moves:1`, `act:'JUMP'`.
- **Win/lose/death:** Most prize points in 30 s. Bonking the bomb box (it flickers red for 0.5 s before) = `boom`, lose all points and sit out 3 s (no death). Players share boxes: whoever bonks first gets it.
- **Scoring:** coin +1, star +5 (rare).
- **CPU:** targets best visible box, ignores flicker with chance `lerp(.4, .05, SK())`; move speed scaled by skill.
- **Knob:** CPU caution and pathing.
- **Size:** S/M.

### B7 `shell_game` Find the Cake (Mario Party shell game)
- **Arena:** "The Host's Table", 3 cups, one hides a cake slice.
- **Premise:** Watch the cups shuffle, then pick.
- **Controls:** `moves:1` to move the pointer, `act:'PICK'`. Both pick secretly (2P: hidden picks).
- **Win/lose/death:** 5 rounds, +1 for the cake. One cup in round 5 holds an anvil: picking it = `squash` (score unchanged). Tie = sudden-death round.
- **Scoring:** cakes found.
- **CPU:** tracks the cup correctly with chance `lerp(.4, .95, SK())` minus a penalty per shuffle speed.
- **Knob:** CPU tracking. Ramp: shuffle speed and number of swaps.
- **Size:** S.

### B8 `count_critters` Count the Stampede (Mario Party counting)
- **Arena:** "Duck Crossing", a road where ducks, pigeons and toasters run past.
- **Premise:** Tap once for every duck; closest count wins.
- **Controls:** `moves:0`, `act:'COUNT'` (counter hidden until the end).
- **Win/lose/death:** 3 rounds; closer to the true count wins each. Exact count gets a gold star. Loser of the final round gets run over by the last toaster (`squash`).
- **Scoring:** rounds won; exact = +1 extra.
- **CPU:** final count = true count + round(normal × `lerp(4, .5, SK())`).
- **Knob:** CPU error. Ramp: more decoys, faster.
- **Size:** S.

### B9 `host_says` Clipboard Says
- **Arena:** "The Drill Yard", host on a podium shouting commands.
- **Premise:** Obey only when the host says "Clipboard says".
- **Controls:** `moves:1` + `act:'JUMP'`. Commands: "go left", "go right", "jump", "freeze".
- **Win/lose/death:** Wrong move, too slow (1.5 s → 0.7 s window), or obeying without "Clipboard says" = strike. 3 strikes = trapdoor (`fall`). Last one standing, or fewer strikes at 40 s.
- **Scoring:** strikes.
- **CPU:** correct with chance `lerp(.7, .97, SK())`; falls for no-prefix commands `lerp(.3, .04, SK())`.
- **Knob:** CPU accuracy. Ramp: shorter windows, sneaky phrasing ("Clipboard SAYS... nothing. Jump!").
- **Size:** S.

### B10 `snowball_quiz` Snowball Smarts [show]
- **Arena:** "Frosty Quiz Hut", each contestant under a snowball cannon.
- **Premise:** True or false about the cast; wrong answers get you pelted.
- **Controls:** `moves:1`: LEFT = TRUE, RIGHT = FALSE.
- **Win/lose/death:** 7 questions, 5 s each. Faster correct = more points. 3 wrong = frozen solid (`freeze`), out.
- **Scoring:** correct +1, +1 more if under 2 s.
- **Question bank:** generate from roster.json traits ("Toaster is grumpy: true/false") plus 30 silly fixed ones ("A sponge can drink a lake"). Needs 60+ items.
- **CPU:** correct with chance `lerp(.55, .9, SK())`, answer time `lerp(3.5, 1.2, SK())` s.
- **Knob:** CPU accuracy.
- **Size:** S code, M content.

### B11 `bomb_boxes` Don't Open That (Mario Party pick-a-box)
- **Arena:** "The Gift Shop of Doom", 6 gift boxes on a shelf.
- **Premise:** Take turns opening boxes; most hold cake, one holds a bomb.
- **Controls:** `moves:1` to pick a box, `act:'OPEN'`.
- **Win/lose/death:** Open the bomb = `boom`, you lose. Each player may "PASS" once per game (hold OPEN 1 s). Shelf reloads after 5 boxes. Turns have a 5 s timer (auto-opens a random box).
- **Scoring:** n/a. Tension: one box rattles slightly (hint), real 70% of the time.
- **CPU:** avoids the rattling box with chance `lerp(.2, .7, SK())`; uses pass wisely at high skill.
- **Knob:** CPU hint reading.
- **Size:** S.

---

# Batch C: aim, power, physics and duels (11 × M)

Shared helper worth adding once: `meter(t,speed)` oscillating 0..1 and `arc(x0,y0,vx,vy)` projectile step. First builder in this batch adds them.

### C1 `ice_sumo` Slip & Shove [show]
- **Arena:** "Frozen Lake Rink", a flat ice slab over freezing water (side view).
- **Premise:** Slide around and shove the other off the ice.
- **Controls:** `moves:1` (acceleration, slippery), `act:'SHOVE'` (dash 0.3 s, 1 s cooldown).
- **Win/lose/death:** Pushed off an edge = `freeze` (splash, ice block). Best of 3. Ice cracks at the edges every 10 s (rink shrinks).
- **Scoring:** rounds.
- **CPU:** approaches, shoves when in range with chance `lerp(.4, .9, SK())`; dodges incoming shoves with `lerp(.1, .6, SK())`; edge awareness at high skill.
- **Knob:** CPU aggression and dodge.
- **Size:** M (momentum physics).

### C2 `dodgeball` Dodge or Dent [show]
- **Arena:** "The Dent Dome", a squeaky indoor court with a sagging net line, each on own half, two depth lanes.
- **Premise:** Throw balls at the other side, dodge theirs.
- **Controls:** `moves:1`, `act:'THROW'` (straight throw along your lane; a ball spawns at your feet every 1.5 s). Tap THROW while a ball is arriving at your chest = catch (window 0.15 s), which steals a hit.
- **Win/lose/death:** 3 hits = `bonk`, lose. 40 s cap: fewer hits taken wins.
- **Scoring:** hits.
- **CPU:** aims at your current x with lead `lerp(0, .8, SK())`; dodge reaction `lerp(.5, .15, SK())`; catches at high skill.
- **Knob:** CPU aim and dodge.
- **Size:** M.

### C3 `explosive_bowling` Kaboom Bowling [show]
- **Arena:** "Lanes of Ruin", side-on lane view looking down the lane (flat 2D: lane drawn as a strip, pins as a row with depth staggering).
- **Premise:** Stop the aim meter, then the power meter; some pins explode and topple neighbours.
- **Controls:** `moves:0`, `act:'ROLL'` (tap 1 = aim, tap 2 = power). 3 rolls each, alternating.
- **Win/lose/death:** Most pins. Power over 95% = ball bounces back: `squash` (counts as 0 for that roll, contestant redrawn next roll).
- **Scoring:** pin +1; red pin explodes and knocks pins within 1 slot.
- **CPU:** aim error `lerp(.25, .04, SK())`, power error `lerp(.2, .05, SK())`.
- **Knob:** CPU error. Ramp: meters speed up.
- **Size:** M.

### C4 `hoop_toss` Hoop Panic [show]
- **Arena:** "Rooftop Court", each player has their own hoop on a pole that drifts.
- **Premise:** Most baskets in 30 s.
- **Controls:** `moves:1` to step along the baseline, `act:'SHOOT'` hold-and-release for power (fixed angle).
- **Win/lose/death:** Most baskets. A pigeon swoops occasionally; hitting it = it drops something on you (`goo`, 2 s stun).
- **Scoring:** basket +2, swish +3.
- **CPU:** stands at a good spot, power error `lerp(.18, .03, SK())`, shot rate scaled.
- **Knob:** CPU power error. Ramp: hoop drift speed.
- **Size:** M.

### C5 `slingshot_gorge` Gorge Fling [show]
- **Arena:** "Bottomless Gorge", giant slingshot on one cliff, landing zone with rings on the other.
- **Premise:** Fling yourself across; land in the bullseye rings.
- **Controls:** `moves:0`, `act:'PULL'`. Angle sweeps automatically; tap to lock angle, then hold to pull (power), release to fling. 2 flings each.
- **Win/lose/death:** Too short = `fall`, 0. Ring 3/2/1 points. Too far = into the waterfall behind (`splat`, 0).
- **Scoring:** ring points; wind arrow shown each shot.
- **CPU:** angle and power errors `lerp(15, 3, SK())`° / `lerp(.2, .04, SK())`.
- **Knob:** CPU errors. Ramp: wind.
- **Size:** M.

### C6 `pie_gallery` Pie in the Face (Mario Party pop-gun / shooting gallery)
- **Arena:** "Carnival Booth", cardboard cutouts pop up across 3 rows.
- **Premise:** Move your crosshair and throw pies at the villain cutouts, not the nice ones.
- **Controls:** `moves:1` moves the crosshair along a track that also bobs up/down automatically; `act:'THROW'`. Each player has a coloured crosshair on the same board.
- **Win/lose/death:** Most points in 30 s. Hitting a "grandma" cutout −3. At the end, the loser gets a pie wall (`splat`).
- **Scoring:** villain +1, golden villain +4 (rare, fast).
- **CPU:** moves to nearest villain, throws when within `lerp(40, 10, SK())` px; hits grandma with chance `lerp(.2, .02, SK())`.
- **Knob:** CPU accuracy. Ramp: faster pop-ups.
- **Size:** M.

### C7 `tower_knockdown` Topple the Tower (Boom Blox, flattened to 2D)
- **Arena:** "Block Yard", a 2D stack of blocks on a platform over a pit, one per player.
- **Premise:** Throw balls to knock point blocks into the pit; don't hit bomb blocks.
- **Controls:** `moves:0`, `act:'THROW'`. Aim line sweeps up and down; tap = throw. 6 balls.
- **Win/lose/death:** Most points. A bomb block hit blows up and costs 3 points, and if you knock it into the pit, it bounces back (`boom`, no score this throw).
- **Scoring:** blue block +1, gold +3 for each block that falls off.
- **Physics:** simple grid collapse: hit block removed with an impulse; unsupported blocks fall one cell per 0.1 s; blocks pushed off edge score. No real physics engine.
- **CPU:** picks the target cell with best expected score; aim error `lerp(.3, .05, SK())` of sweep range.
- **Knob:** CPU aim.
- **Size:** M.

### C8 `cake_tower` Cake Skyscraper (arcade stacker)
- **Arena:** "The Bakery Crane", a crane swings cake layers left and right above each player's plate.
- **Premise:** Drop each layer exactly on the one below; overhang gets sliced off.
- **Controls:** `moves:0`, `act:'DROP'`.
- **Win/lose/death:** Tallest stack after 12 drops or when a layer misses entirely. Missing completely = the whole cake topples on you (`squash`), height frozen. Perfect drop (±4 px) = layer regrows 5%.
- **Scoring:** height in layers, tie = remaining width.
- **CPU:** drop offset error `lerp(30, 3, SK())` px.
- **Knob:** CPU error. Ramp: swing speed.
- **Size:** M (simple, but nice cake drawing).

### C9 `hammer_fling` Spin & Fling (Rabbids hammer throw)
- **Arena:** "Rubber Chicken Field", a throwing circle and a long field.
- **Premise:** Spin up by alternating left and right, then release at the right angle to throw a rubber chicken furthest.
- **Controls:** `moves:1` (alternate LEFT/RIGHT to spin), `act:'LET GO'`. 1-button fallback on touch: mash LET GO to spin, hold 0.5 s to arm, release to throw.
- **Win/lose/death:** Furthest of 2 throws. Releasing backwards = chicken hits the host's booth (0). Spin over max = you fly out yourself (`fall` into the pond), 0 for that throw.
- **Scoring:** distance = spin speed × angle factor (best release window 15° wide).
- **CPU:** spin rate `lerp(5, 9, SK())`; release angle error `lerp(40, 6, SK())`°.
- **Knob:** CPU spin and release.
- **Size:** M.

### C10 `snow_fort` Snow Fort Showdown
- **Arena:** "Frosty Field", two snow walls facing each other.
- **Premise:** Pop up from your fort to throw snowballs; duck to block.
- **Controls:** `moves:0`, `act:'THROW'`. Hold = stand up and pack a snowball (charges power for the arc); release = throw. Not holding = ducked and safe. Arc lands where power says (aim by power).
- **Win/lose/death:** 3 hits = buried (`freeze`). 40 s cap: fewer hits taken wins. Walls lose chunks when hit (less cover).
- **Scoring:** hits.
- **CPU:** pops up after you throw, power error `lerp(.2, .04, SK())`, ducks when a ball is incoming with chance `lerp(.3, .85, SK())`.
- **Knob:** CPU power error and ducking.
- **Size:** M.

### C11 `log_roll` Log Rolling Rumble
- **Arena:** "Lumber Lake", both contestants on one floating log (side view, two depth lanes).
- **Premise:** Keep your footing as the log spins; change its spin to knock the other off.
- **Controls:** `moves:1`. Walking against the spin keeps you balanced; walking with it speeds the log up. `act:'STOMP'` (2 s cooldown) gives the log a hard kick in your facing direction.
- **Win/lose/death:** Lose balance (your position drifts past the top of the log) = splash (`goo` with lake water) and lose. 40 s cap: closer to the top wins.
- **Scoring:** n/a (survival).
- **CPU:** counter-walks with reaction `lerp(.4, .1, SK())`; stomps when you're off balance at high skill.
- **Knob:** CPU balance reaction.
- **Size:** M.

---

# Batch D: scrolling, grids, multi-phase, survival (11 × M/L)

### D1 `crumble_floor` Crumble Floor (Fall Guys hex floor, flattened)
- **Arena:** "The Biscuit Bridge", two stacked rows of biscuit tiles over goo (upper and lower floor).
- **Premise:** Every tile you stand on crumbles after 0.6 s; last one standing.
- **Controls:** `moves:1`, `act:'JUMP'`. Falling through a hole drops you to the lower row; falling through the lower row = `goo`.
- **Win/lose/death:** Last standing wins. Tiles under either player crumble.
- **Scoring:** n/a.
- **CPU:** searches nearest intact tile run; looks ahead `lerp(1, 5, SK())` tiles; occasionally stands still too long at low skill.
- **Knob:** CPU lookahead.
- **Size:** M (tile grid).

### D2 `color_dash` Paint Panic (Mario Party colour mix-up / Fall Guys perfect match)
- **Arena:** "The Paint Factory", a row of 8 coloured platforms over goo.
- **Premise:** The host holds up a colour; get onto a matching platform before the others drop.
- **Controls:** `moves:1`, `act:'JUMP'` (to bump the other player off a platform).
- **Win/lose/death:** Wrong platform when the countdown ends = `goo`. Survive 8 rounds (countdown 3 s → 1 s) or be last standing. If both survive, the player who reached safety faster more often wins.
- **Scoring:** rounds survived, then total reach time.
- **CPU:** moves to nearest match with reaction `lerp(.8, .25, SK())`; picks a far match by mistake `lerp(.2, 0, SK())`.
- **Knob:** CPU reaction. Ramp: shorter countdown, colours flip-flop.
- **Size:** M.

### D3 `monster_chase` Run From the Blob [show]
- **Arena:** "The Basement", 2D platforms on three floors with ladders as ramps (no up input: ramps are walked).
- **Premise:** A big blob monster hunts you; survive 40 s.
- **Track:** the Basement scrolls sideways (3 screens wide, wraps around), so it uses the split-screen follow camera; each strip also shows a red arrow toward the monster when it is off screen.
- **Controls:** `moves:1`, `act:'JUMP'`.
- **Win/lose/death:** Caught = `chomp`. Last alive wins; both survive = closest distance to the monster at the end loses. Monster splits into two at 25 s.
- **Scoring:** survival time.
- **CPU (contestant):** runs away along the best floor path, jumps gaps with timing error `lerp(.15, .03, SK())`.
- **Monster AI:** chases the nearest contestant at speed 0.8→1.1 × player speed.
- **Knob:** CPU pathing and monster speed ramp.
- **Size:** M (reuse the monsters art if present).

### D4 `haunted_candy` Haunted Candy Grab [show]
- **Arena:** "Spooky Manor", a side-view 2-floor house cutaway with windows.
- **Premise:** Grab candy before ghosts toss you out of a window.
- **Controls:** `moves:1`, `act:'HIDE'` (duck into a cupboard while near one; ghosts pass by).
- **Win/lose/death:** Most candy at 35 s. Touched by a ghost = thrown out a window (`fall`), lose 3 candy and re-enter after 2 s. No permanent death except the last 5 s (ghosts glow red: tossed then = out).
- **Scoring:** candy +1, big lollipop +3.
- **CPU:** greedy candy path; hides when a ghost is within `lerp(80, 200, SK())` px.
- **Knob:** CPU caution.
- **Size:** M.

### D5 `three_legged_race` Three-Legged Tangle [show]
- **Arena:** "Picnic Park", a side-scrolling 80 m race on two depth lanes with a log and a puddle.
- **Premise:** Your object is tied to a teammate; tap the button exactly on the beat of the leg-swing to stride.
- **Track:** "Picnic Park", 80 m: picnic blankets (fast), a fallen log at 30 m (hold to hop), a mud puddle at 55 m (beat slows), ants crossing at 70 m (cosmetic). Split-screen camera follows each tied pair.
- **Controls:** `moves:0`, `act:'STEP'`. A beat bar pulses; tapping in time = stride, off beat = stumble (0.6 s), two stumbles in a row = faceplant (1.5 s). Hold at the log to hop over it.
- **Teammate:** pick a second member from the same team (art only). If only one member is alive, they hop alone (slower).
- **Win/lose/death:** First across the line. Faceplant into the puddle = `goo` (cosmetic, only time lost).
- **Scoring:** n/a (race).
- **CPU:** on-beat chance `lerp(.6, .95, SK())`.
- **Knob:** CPU rhythm. Ramp: beat speeds up near the end.
- **Size:** M (two-character drawing).

### D6 `parkour_run` Rooftop Parkour [show]
- **Arena:** "Rooftop Rush", an auto-scrolling city skyline runner (both on two lanes, they can pass each other).
- **Premise:** Jump gaps, slide under signs by tapping late, wall-jump at walls; a printer drone sets some rooftops on fire.
- **Track:** "Rooftop Rush", 400 m of hand-built rooftop chunks in a fixed order: chimneys, a laundry-line gap, a billboard wall to wall-jump, a glass skylight that cracks, a water-tower hop, and the finish flag on a crane. Same course for both. Split-screen follow camera (it scrolls with each player, so falling behind just means your strip is further back).
- **Controls:** `moves:0`, `act:'JUMP'`. Tap = hop; hold = long jump; tap at a wall = wall-jump. (No slide button: low signs are jumped over or ducked automatically if you don't jump.)
- **Win/lose/death:** Run 45 s or 400 m. Falling = `fall`, you respawn 1 s behind. Fire tiles = `burn`, same. Furthest distance at the end wins; first to the finish flag wins outright.
- **Scoring:** distance.
- **CPU:** jump timing error `lerp(.2, .04, SK())`; picks short/long jump correctly `lerp(.6, .95, SK())`.
- **Knob:** CPU timing. Ramp: scroll speed.
- **Size:** L (level chunks, camera).

### D7 `door_dash` Door Dash Doom (Fall Guys fake doors, flattened)
- **Arena:** "The Hallway of Doors", 5 walls in a row, each with 3 doors (shown side view as stacked doors on 3 depth lanes, with lanes auto-chosen by where you hit).
- **Premise:** Bash through doors; fake ones bonk you back.
- **Track:** "The Hallway of Doors", a long corridor with portraits whose eyes follow you, 5 walls spaced one screen apart. Split-screen follow camera; doors the rival opened show open in your strip too.
- **Controls:** `moves:1` to move toward the next wall; `act:'BASH'` charges a door. LEFT/RIGHT also choose door (left/middle/right highlighted) when at a wall.
- **Win/lose/death:** First through all 5 walls. A fake door = `bonk`, knocked back 1 s. Doors the other player opened stay open (follow the leader is a valid strategy).
- **Scoring:** n/a (race).
- **CPU:** picks open doors if any; otherwise random, remembers fakes; reaction `lerp(.6, .2, SK())`.
- **Knob:** CPU reaction.
- **Size:** M.

### D8 `museum_heist` Midnight Museum [show]
- **Arena:** "The Museum of Shiny Things", a side-scrolling gallery with sweeping spotlights and a diamond at the end.
- **Premise:** Sneak to the diamond; freeze in a statue pose when light hits.
- **Track:** "The Museum of Shiny Things", 4 rooms in a row: dinosaur hall (slow beam), painting gallery (two crossing beams), vase room (a guard walks back and forth), vault (fast spinning light), then the diamond. Split-screen follow camera with checkpoints at each room door.
- **Controls:** `moves:1`, `act:'POSE'` (hold to freeze as a statue; you can't move while posing).
- **Win/lose/death:** Caught moving in a spotlight = net drops (`bonk`), back to the last checkpoint. First to grab the diamond wins. 45 s cap: closest wins.
- **Scoring:** n/a (race).
- **CPU:** stops/poses before a beam reaches it with margin `lerp(-20, 40, SK())` px (negative = gets caught).
- **Knob:** CPU margin. Ramp: beam speed.
- **Size:** M.

### D9 `dig_down` Dig for Gold [show]
- **Arena:** "The Gold Mine", side-view dirt grid (8 wide × 12 deep) per player, split screen halves.
- **Premise:** Dig for gems; lava pockets and falling rocks lurk.
- **Track:** vertical. Each half of the screen scrolls down with its digger, mine gets richer and hotter with depth (topsoil, clay, stone, crystal layer, lava layer). Follow camera keeps the digger 35% from the top.
- **Controls:** `moves:1` to dig sideways, `act:'DIG'` to dig down. Dirt tiles take 1 to 3 hits.
- **Win/lose/death:** Most gem points in 35 s. Lava pocket = `burn`, out (keep points). Digging under a rock makes it fall after 0.5 s (`squash`, lose 2 s and half your gems). Cracked tiles hint lava.
- **Scoring:** gem +1, ruby +3, diamond +6 (deeper = richer).
- **CPU:** greedy path to visible gems; avoids hinted lava with chance `lerp(.3, .9, SK())`.
- **Knob:** CPU caution.
- **Size:** M (grid + fog of war optional).

### D10 `dance_off` Dance-Off (Rabbids dance lanes)
- **Arena:** "The Disco Garage", disco ball, notes scroll down 3 lanes.
- **Premise:** Hit LEFT, ACTION and RIGHT notes on the beat; the host judges.
- **Controls:** `moves:1` + `act:'DANCE'`. Lanes: left, middle (act), right.
- **Win/lose/death:** Highest score after a 35 s song. The loser's final pose collapses (cosmetic `bonk`).
- **Scoring:** perfect (±60 ms) 3, good (±130 ms) 1, miss 0; 10-note streak ×2.
- **CPU:** hit chance perfect `lerp(.3, .85, SK())`, good otherwise or miss `lerp(.25, .03, SK())`.
- **Knob:** CPU accuracy. Ramp: note density.
- **Size:** M (needs a simple beat track; procedural beat from existing `sfx` is fine).

### D11 `microgame_gauntlet` Micro Mayhem (WarioWare-style)
- **Arena:** "The TV Studio", each microgame fills the screen for 4 s; both play the same one side by side.
- **Premise:** 8 tiny one-input tasks in a row, getting faster.
- **Controls:** `moves:1` + `act:'GO'`. Each microgame says its verb in big letters.
- **Microgames (8, pick 6 per run):** POP! (tap when the balloon is biggest), DODGE! (move away from the falling anvil), CATCH! (move under the cake), STOP! (stop the spinning wheel on green), MASH! (inflate a ball past the line), DON'T! (do nothing), FEED! (tap when the mouth opens), SNIP! (tap when the scissors line up).
- **Win/lose/death:** Each fail costs a heart (4 hearts). Out of hearts = `boom`, lose. Both survive = more microgames won; then sudden death speed-up.
- **Scoring:** microgames cleared.
- **CPU:** succeeds with chance `lerp(.55, .92, SK())` minus 0.03 per speed level.
- **Knob:** CPU success. Ramp: speed ×1.15 per round.
- **Size:** L (many small parts, each S).

---

## Ideas held back (for later or a finale mode)

- **Multi-stage finale:** chain short versions (10 s) of 3 random events as an alternate finale. Needs every event to support a `this.dur` override.
- **Tag** (pass the "IT" sign on platforms), **Hot-air balloon race** (too close to the glider), **Tower stacking of balls** (close to Cake Skyscraper), **Bridge building** (needs planner UI), **Jigsaw** (drag-drop, not simple controls), **Who Did It?** (needs several humans).

## Checklist for each builder

1. Factory with all fields; `help` strings for P1 (A/D, W or Space) and P2 (←/→, ↑).
2. `blurb` in the house style: 2 to 3 short sentences, ends with how to win.
3. `ai()` uses `SK()`; CPU must be beatable at skill .05 and tough at 1.
4. Ends within the time cap with a `result`; ties allowed (`winner:-1`).
5. New `kill` verbs added to `VERB`.
6. Optional: 2 pre_event and 2 post_event story scenes tagged with the event id in STORY (follow the existing ones).
