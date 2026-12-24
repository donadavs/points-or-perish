# Character stories, feelings and lives (1.38)
- **arcs.js** (CARCS): 12 long stories, 7 hand-written scenes each, two scenes a chapter, spread over at least four seasons.
- **bonds.js** (BONDS): feelings between any two, friendship in three stages, who misses whom, grief, the portal to another dimension, going a bit mad when alone
  too long (loners enjoy it), love, Date Night with the player's vote, small changes in somebody's life. At most one big thing opens an episode.
  It is generated: edit build/arcs-src/bonds.tpl.js or bonds.js itself, but keep to one of the two.
- **lives.js** (LIVES): who talks to whom in every kind of scene. The words come from people.js (traits, openers, answers), people2.js (homes, projects, stages, scene lines),
  people3.js (hobbies), people4.js, and pairs.js (130 scenes written by hand for contestants with a history).
  Any two contestants can talk, both ways round. Those talks are put together from each one's own lines and traits. Only pairs.js, arcs.js and the older story scenes are written for a given pair.
- **firsts.js** (FIRSTS): the first deaths stop the show. tone() is 0 (first deaths), 1 (sad every time), 2 (at least 80 percent are veterans: 8 deaths and 5 returns seen).
  The Loser Box debuts at the first elimination, the Resurrection Machine is revealed at the first season opening after a death, and the first try always works.
  okText()/okScene() keep older lines out until their time. sober() keeps gags away until the next event after one of the first deaths is over.
- Newcomers say nothing until they are introduced (FIRSTS.green). Two who were both here before this season count as having met (CAST.met).
- Contestants without words (VOICE) never get a sentence: okVoice() drops the scene, and stut() swaps the line for one of their own sounds.
- Dave's rule: whenever writing is finished or changed, the three checkers (timeline keeper, feelings reader, picky viewer) read it. Their notes: continuity/arc-review/.
- Testing: build/arcs-src/run.js plays whole seasons with random event results, show.py prints them as a script, chk.py looks for dead or silent speakers, unmourned deaths and unfilled names.
