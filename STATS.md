# Character stats

Every contestant has four stats from 1 to 5: **Strength, Speed, Cunning, Focus**. Each character's
four stats add up to 12, so nobody is best at everything. They live in `stats.js` (table `S`);
a character missing from the table gets a fixed set worked out from their name.

## Where players see them
- **Picking contestants:** point at (or tap once on) a contestant to see their four stat bars beside
  them. On touch screens the second tap picks.
- **Who plays:** before every event, each team picks which teammate plays. The screen shows the
  event's name and blurb plus each teammate's stats, but never says which stats help. The CPU team
  picks for itself (it mostly picks a good fit, with some randomness that shrinks at higher skill).
  If a team only has one contestant left they are picked automatically.

## How a stat helps (rules every event follows)
Boosts are modest (roughly 10 to 40 percent between a 1 and a 5), so skill still decides most games.
A stat never just changes scale in a way that can hurt (for example, no "shoots further" where short
shots matter).
- **Strength:** more per mash or bite, harder shoves and knockbacks, shorter stuns, resists being
  pushed or pulled.
- **Speed:** faster running, swimming, steering and dashing.
- **Focus:** wider timing windows, slower meters and swings, steadier aim, wider catch zones,
  less wobble.
- **Cunning:** earlier or clearer warnings and hints (a smoking bomb, a cracked fake door, a
  landing marker, a "!" before danger). Hints are drawn only for human players; CPU players get
  the same edge as fewer mistakes.

Code: `POP.stat(i,k)` gives 1..5 for player i, `POP.sv(i,k)` gives -1..+1, and
`POP.sb(i,k,amt)` gives a multiplier 1+amt*sv (negative amt shrinks a thing). Keys are
`str`, `spd`, `cun`, `foc`. For tests, `POP.__statForce=[{str:5,...},{str:1,...}]` overrides both players.

## Which stats help in each event (secret from players)
Counted over all events: Strength 30, Speed 28, Cunning 27, Focus 35 (an event can use two).

| Event | Stats that help |
|---|---|
| bake_the_cake | Speed, Focus |
| bomb_boxes | Cunning |
| boulder_bluff | Strength, Cunning |
| cake_eating_contest | Strength, Cunning |
| cake_tower | Focus |
| cart_chicken | Cunning, Focus |
| cloud_hopper | Speed, Focus |
| coin_blocks | Cunning, Speed |
| color_dash | Speed, Strength |
| count_critters | Focus |
| counter_crossing | Cunning, Speed |
| crumble_floor | Speed, Strength |
| crybaby_bucket | Strength |
| dance_off | Focus |
| dig_down | Strength, Cunning |
| dino_dash | Speed, Strength |
| dodgeball | Strength, Focus |
| door_dash | Cunning, Strength |
| drain_escape | Strength, Speed |
| egg_hunt | Cunning, Speed |
| egg_spoon | Focus, Speed |
| explosive_bowling | Focus |
| flipper_frenzy | Focus, Speed |
| glide_to_puddle_island | Focus, Strength |
| go_kart_grand_prix | Cunning, Speed |
| gone_fishing | Focus, Cunning |
| gravity_flip | Cunning |
| hammer_fling | Strength, Focus |
| haunted_candy | Cunning, Speed |
| heavy_weather | Speed, Cunning |
| hoop_toss | Focus |
| host_says | Cunning |
| hot_potato | Focus, Strength |
| human_cannonball | Focus |
| ice_sumo | Strength |
| jawbreaker_jailbreak | Strength, Focus |
| juggle_jamboree | Speed, Focus |
| jump_rope | Focus |
| lava_leap | Speed, Strength |
| leaf_pile_leap | Focus |
| log_roll | Strength, Focus |
| microgame_gauntlet | Focus, Strength |
| monster_chase | Speed, Cunning |
| moon_hop | Cunning |
| mud_dive | Focus |
| museum_heist | Cunning, Speed |
| musical_chairs | Speed, Cunning |
| parkour_run | Speed, Strength |
| pie_gallery | Focus |
| pit_of_pointy_things | Strength |
| quick_draw | Speed |
| relay_race | Speed, Strength |
| runaway_train | Speed, Focus |
| sculpture_showdown | Focus, Strength |
| shell_game | Cunning |
| slam_the_doors | Speed, Cunning |
| sled_slalom | Speed, Strength |
| slingshot_gorge | Focus |
| snow_fort | Strength, Cunning |
| snowball_quiz | Cunning |
| splat_portrait | Cunning, Focus |
| staring_contest | Focus |
| swingset_launch | Focus, Cunning |
| taco_tummy | Strength |
| team_tug | Strength |
| three_legged_race | Focus, Strength |
| tower_knockdown | Focus |
| treasure_dive | Speed, Strength |
| tummy_rafts | Speed, Cunning |
| virus_dodge | Speed, Focus |
| water_balloon_toss | Focus |
| whale_sneeze | Strength, Cunning |
| wobble_plank | Focus, Strength |
