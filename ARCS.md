# Character stories, feelings and lives (1.38, 1.39)
- **arcs.js** (CARCS): the engine and the first 12 long stories. **arcs2.js, arcs3.js, arcs4.js** (1.39): the texts of the other 46, so all 57 contestants (and Clipboard) have one.
  7 hand-written scenes each, two scenes a chapter, spread over at least four seasons. The text format is explained at the top of arcs2.js (memo, safe, alt, box, won, after).
  Up to five run at once, at most one scene before the event and one (another story) after it: about six a season. Contestants in the player's team go first.
  ROWS and HEAVY keep stories apart that are too alike or too sad together. TWIN and LATE_OFF keep older scenes away that say the opposite.
  GROWN in lives.js changes somebody's traits, home and lines once their story is that far. A memo line is only safe about chapter 1: something from chapter 2 may have happened to the new friend already.
- **bonds.js** (BONDS): feelings between any two, friendship in three stages, who misses whom, grief, the portal to another dimension, going a bit mad when alone
  too long (loners enjoy it), love, Date Night with the player's vote, small changes in somebody's life. At most one big thing opens an episode.
  It is generated: edit build/arcs-src/bonds.tpl.js or bonds.js itself, but keep to one of the two.
- **lives.js** (LIVES): who talks to whom in every kind of scene. The words come from people.js (traits, openers, answers), people2.js (homes, projects, stages, scene lines),
  people3.js (hobbies), people4.js, and pairs.js (130 scenes written by hand for contestants with a history).
  Any two contestants can talk, both ways round. Those talks are put together from each one's own lines and traits. Only pairs.js, arcs.js and the older story scenes are written for a given pair.
- **banter.js** (LIVES.banter): after an event, whoever just played talks it over with a teammate, 8 lines per contestant (won, lost, teammate won, teammate lost, two of each).
  In ordinary scenes teammates are picked most of the time too, not two random people (Dave): castMates() and ctx.mates in index.html, mates() and hot() in lives.js.
- **firsts.js** (FIRSTS): the first deaths stop the show. tone() is 0 (first deaths), 1 (sad every time), 2 (at least 80 percent are veterans: 8 deaths and 5 returns seen).
  The Loser Box debuts at the first elimination, the Resurrection Machine is revealed at the first season opening after a death, and the first try always works.
  okText()/okScene() keep older lines out until their time. sober() keeps gags away until the next event after one of the first deaths is over.
- Newcomers say nothing until they are introduced (FIRSTS.green). Two who were both here before this season count as having met (CAST.met).
- Contestants without words (VOICE) never get a sentence: okVoice() drops the scene, and stut() swaps the line for one of their own sounds.
- Dave's rule: whenever writing is finished or changed, the three checkers (timeline keeper, feelings reader, picky viewer) read it. Their notes: continuity/arc-review/.
- Testing: build/arcs-src/run.js plays whole seasons with random event results, show.py prints them as a script, chk.py looks for dead or silent speakers, unmourned deaths and unfilled names.
