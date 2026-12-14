# Season settings: plan (draft for Dave)

Today every episode picks a random event from all 59, and about 1 episode in 4 jumps to a weird
place (the Moon, inside a whale...). Nothing explains why the cast is anywhere.

New idea: **every season has a home setting**, the cast arrives with a story reason, and events come
from that setting. Every move to another place gets a scene that says why.

## Three season shapes

1. **Home base**: all 6 episodes at the setting. Opening scene says why they're there.
2. **Something crazy happens**: episodes at the setting, then mid-season a scene goes wrong
   (swallowed by a whale, sucked into the TV, shrunk into a bathtub...). One episode is played in
   the weird place (its special event), then a scene shows how they escape. Sometimes the escape
   lands them somewhere else weird (whale sneezes them out onto Pirate Cove -> Treasure Dive).
3. **Road trip**: the cast rides the show bus (or the host's time machine). Every episode is a new
   stop with a travel scene before it.

The finale (Glide to Puddle Island) stays the finale: the host flies everyone there for the big end.

## Home settings and their events

| Setting | Why they're there | Events | Crazy places it can lead to |
|---|---|---|---|
| **Camp Kerfuffle** (summer camp by a lake) | The host's cousin owns it and it was cheap | Gone Fishing, Log Rolling, Muddy Cliff Dive, Three-Legged Tangle, Egg & Spoon, Swing for the Fences, Spin & Fling, Count the Stampede, Leaf Pile Leap, Egg Hunt, Water Balloon Toss | Backyard Jungle / Ant Tunnels (shrink ray), Bathtub Sea |
| **Frostbite Lodge** (ski mountain) | The show "won" a free ski weekend | Sled Slalom, Snow Fort, Snowball Smarts, Slip & Shove, Boulder Bluff, Heavy Weather, Gorge Fling | Ice Cave (fall through snowbank), Snow Globe |
| **Carnival of Chaos** (travelling fair) | The show is the fair's main attraction | Pie in the Face, Object Cannonball, Juggle Jamboree, Find the Cake, Don't Open That, Kaboom Bowling, Hoop Panic, Wobble Plank | Big Top, Mirror Maze, Inside the Pinball Machine (Flipper Frenzy) |
| **The Great Food Festival** | Host was booked as a judge, brought the cast as "helpers" | Bake-Off Catch, Cake Skyscraper, Birthday Cake-Off, Hot Potato Bomb, Spicy Taco Tummy, Jawbreaker Jailbreak, Crumble Floor | Giant's Kitchen (Countertop Crossing), Inside a Tummy (Tummy Rafts), Breakfast Land |
| **Spooky Manor** (inherited a haunted mansion) | A mystery will left the host a mansion | Haunted Candy Grab, Run From the Blob, Door Dash Doom, One Chair Left, Don't Blink, Midnight Museum, Cry Me a Bucket | Bad Dream, Under the Bed, Upside-Down World (Gravity Flip), Inside the Clock |
| **Studio City** (the show moves downtown) | The show got a real TV studio | Micro Mayhem, Rooftop Parkour, Dance-Off, Statue Stack-Off, Splat Portrait, Paint Panic, Slam the Stalls, Cart Chicken | Inside the TV, Inside a Painting, Coloring Book, Inside the Computer (Virus Dodge), Old Cartoon, Pixel World |
| **Boot Camp Badlands** (host's training grounds) | Host says they've gone soft | Clipboard Says, Rope of Doom, Dodge or Dent, Topple the Tower, Bonk Box Bonanza, Pit of Pointy Things, Lava Leap, Dig for Gold | Ant Tunnels, Alien Planet |
| **Road trip** (no home) | Show bus / time machine tour | Go-Kart Grand Prix to start, then one stop each episode | Wild West (Runaway Train, High Noon Snack Draw), Dino Valley (Dino Dash), Pyramids, The Moon (Moon Hop), Sunken Ship (Treasure Dive), Cloud Kingdom (Cloud Hopper), Pirate Cove, Castle Court, Future City |

Inside the whale (Whale Sneeze) and Bathtub Sea (Drain Escape) can be the "crazy thing" in any
outdoor or water setting.

Real-world season still matters: Frostbite Lodge is likelier in winter, Camp in summer, Spooky
Manor in fall. Season-only events (Egg Hunt in spring, etc.) still follow the calendar.

## How it's told
- **Arrival scene** at the start of each season (why we're here), 2-3 versions per setting.
- **"Something went wrong" scene** before a crazy detour, and an **escape scene** after it. The
  existing trip lines in bg/*.js (one per place) are reused and expanded.
- **Travel scene** before every road trip stop.
- The season menu and recap show the setting name ("Season 4: Spooky Manor").
- Events show their arena as a spot in the setting ("Don't Blink, in the Glare Room of Spooky Manor").

## Saves
New field `SEA.setting` added when missing. A season already in progress keeps the old mixed
behaviour until it ends; the next new season gets a setting. No key renamed or removed (SAVES.md).
Collection gets a "Settings" list (new, starts empty).
