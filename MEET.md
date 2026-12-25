# Getting to know each other (meet.js)

Since 1.41 season 1 opens without the mixer and season 2 as well (cast.js introduces everybody in season 1, and the four
newcomers in season 2). In season 1 one short meeting plays before each event from episode 2 on. The mixer starts in season 3.

In a player's first few plays the cast is still meeting each other.

- **Opening mixer:** the first season that starts after this update opens with a Meet & Greet in the
  Hotel Lobby, before teams are picked: Clipboard tells everyone to mingle, three contestants introduce
  themselves, then two first meetings play out. The rest of the cast mingles in the background
  ("Hi!", "Nice to meet you!") under a Meet & Greet banner. About 20 lines.
- **Each episode after that** opens with one more getting-to-know-you scene (sometimes two), until
  10 episodes have had one (roughly the first two seasons). Then the phase is over for good.
  A season that starts while the phase is still running gets a shorter mixer.
- Players who already played before the update get the phase on their next plays too.
- Fully voiced like every story scene (each character's own voice), tap to continue, Skip works.

## Content
- `INTRO`: every one of the 61 contestants introduces themselves in character (2 lines each, so
  intros vary).
- `PAIRS`: 66 hand-written first meetings built on clashing personalities (Toaster & Teapot,
  Battery & Traffic Cone, Goldfish & Hourglass, Mirror & Scissors, Magnet & Cactus, ...).
- `TPL`: 17 personality-based meetings that fit any two contestants who haven't met yet
  (cheerful vs grumpy, scared vs monster, show-off vs honest, hungry, forgetful, ...).
- Round of introductions with Clipboard (3 contestants, then a reaction based on personality).

Pairs who have met are remembered, so nobody meets twice and the least-introduced contestants come first.

## Save
`pop_meet` in localStorage: `{v, n (episodes with a meet), mix (mixers shown), met, cnt, seen}`.
Read with defaults, never cleared. `SEA.meetMix` marks a season that opened with a mixer.

## Hooks in index.html
- `newSeason`: `...(window.MEET?MEET.open():[])` after the season_start scenes.
- `startEpisode2`: `(window.MEET?MEET.step():[]).concat(stExtras(sc))`.
- `<script src="meet.js">` after commentary.js; `./meet.js` in sw.js.
The story renderer's existing `sc.bk` hook draws the crowd. If meet.js is missing, nothing changes.
