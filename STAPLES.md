# Object-show staples (added 12 Dec 2026)

All original versions. The code is one block in `index.html` ("object-show staples"), plus three judged events in `events/`.
Every new `SEA` field is optional, so seasons saved before this change still load.

**When they start (Dave, 1.41: too much came at the player at the beginning).** Season 1 (`SEA.easy`) is introductions, a short how-it-works
(`CAST.howScene`) and the team pick. It has no setting or trips, no scenes around the team pick, no long stories, love, portal or Date Night, and one
short scene per episode at most, besides the vote, a death, the Loser Box debut and teammate banter. Season 2 adds the setting, a rule twist, the first
four newcomers, long stories, the muffin, the guest object, judged episodes and somebody stuck. Season 3 adds the mixer, viewer mail, guest hosts, the
bonk gag and the solo phase. Seasons started before 1.41 have no `SEA.easy` and keep their old plan.

At the start of each season, `stInitSeason()` makes a plan (`SEA.plan`) that decides which episode gets which extra.

| Feature | How it works in the game |
|---|---|
| **Golden Buttons** | An event winner has a 25% chance to find one (50% in a judged event; doubled for somebody who already holds one), at most 3 per season, never in episode 1 of season 1. The player holds their team's button (`SEA.pb[i]`, one at most); an extra stays with the teammate who found it, and opponents hold their own (`SEA.tok[name]`). Unused buttons are kept forever, also between seasons (`stCarry`), and a contestant's button follows them to any team. Uses: save somebody at a vote, get somebody out of the Loser Box (needs an open spot), or make the Resurrection Machine work for somebody it failed on (only mentioned once `stMach()` is true). The player is asked each time; contestants decide by personality (`tokKind`). |
| **The cataclysm** (secret, never hint at it in game text, help or update notes) | Somebody finds a second button while still holding one (`stCata`). Everyone alive gets a glitch until the end of the next episode, the Loser Box bursts open, all Golden Buttons melt. Nobody dies, no points change. Not after a death in the same event. |
| **Judged events** | `sculpture_showdown` (Statue Stack-Off), `splat_portrait` (Splat Portrait) and `juggle_jamboree` (Juggle Jamboree). Clipboard and the season's guest object each hold up a score from 1 to 10 on a random silly criterion, which is shown the whole match. They're in the normal pool, and the plan also forces one judged event per season. |
| **Solo phase** | In about 70% of seasons, the second-to-last episode announces "the teams are DISSOLVED". The current team members become the merged cast. Each episode, every player picks who they play as (the `solopick` screen). Points count for that contestant's old team. The event winner is safe from the vote, and everyone else in the merged cast is up for elimination. At the season end the real teams come back, and the final screen also names a "Solo Star". |
| **Mystery Muffin** | Once a season, Clipboard offers a glowing muffin from the back of the fridge. A contestant eats it and changes for 2 episodes. The changes are metal (grey with a `*clank*`), jelly (green, see-through, wobbly, with a `*wobble*`), see-through, tiny, huge, upside down, a new color or sparkly. It uses the same `c.glitch` system as the Resurrection Machine. |
| **Running gags** | (1) One contestant is stuck all season inside the vending machine, a giant pickle jar or the lost-and-found box. They're introduced at the end of the season opening, checked on in episodes 2 and 4, and freed at the season end, with a drawn overlay. They can't be picked that season. (2) One contestant gets bonked by the same thing (a rubber chicken, flowerpot, beach ball or frying pan) before the team pick in most episodes. That still happens if they're in the Loser Box. |
| **Viewer mail** | One or two episodes a season. Clipboard reads made-up viewers' questions: one he answers, and one for a contestant. |
| **Guest objects** | Six viewer-designed objects (`CAMEOS`, each "designed by" a made-up kid). One is the season's guest. It appears once before an event and is the second judge in judged events (`POP.cameo()`). |
| **Episode titles** | At the end of every episode, a title card shows a funny short line that was said during it ("Peanut! You got a new hat!"). Titles are kept in `SEA.titles`. |
| **Guest host** | In about 60% of seasons, one episode has either Megaphone (a rival host who SHOUTS everything) or a paper-jammed Clipboard (stutters and `*bzzt*`). The host drawing, the host's name and every host line change for that episode. Clipboard comes back after the title card. |
| **Newcomers** | No vote (Dave, 1.41). Season 1 has none; from season 2 exactly four contestants join each season and introduce themselves, until everybody has joined (`cast.js`). |

New screens: `bonk`, `tcard`, `solopick`. All of them have a main button, so Enter and the bot can move on.

Story scenes for these features are built in code (no new phases in `story.json`), so the scene tools are unchanged.

## Testing

```
node tools/simulate.js sculpture_showdown splat_portrait juggle_jamboree --runs 40
node tools/season-bot.js --seasons 2          # full seasons, CPU on both sides; lists screens seen, features fired, titles, errors and stalls
node tools/season-bot.js --seasons 1 --2p     # the same in 2-player mode
```

`season-bot.js` speeds up non-event screens with `window.__ts` (default 4) and events with `window.__fast`.
