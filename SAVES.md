# Saved progress: rules for every update

Dave's rule: **an update must never lose progress, and new content keeps all previous progress.**

## Where progress lives
Everything is in localStorage keys that start with `pop_` (season, Collection `pop_found`,
Discovered `pop_seen`, story arcs, settings such as `pop_voice`/`pop_music`/`pop_sfx_vol`,
one-time flags such as `pop_intro`/`pop_xmas`, 1.37's `pop_vmode` (voice-over on/off) and `pop_heard` (lines already heard, for Skip), `pop_launches`, `pop_feedback_queue`, ...).
Watch old seasons (archive.js, 1.25) adds `pop_history_live` (the season being played) and `pop_history`
(finished seasons; only the newest 12 keep every story line, older ones keep episode summaries, about 25 KB a season).
1.38 adds four keys, all read with defaults: `pop_carcs` (the long character stories, arcs.js), `pop_bonds` (feelings, love, who is missed,
Date Night, bonds.js), `pop_lives` (who has talked to whom, home projects, lives.js) and `pop_firsts` (deaths and returns each contestant has seen, whether
the Loser Box and the machine are known, firsts.js). An older save works out from its season number what its cast has seen. Together about 20 KB.
New optional fields inside `pop_season`: `dim`, `dimAt`, `dn`, `busN`, `machKnown`, `rez.first`.

The play report (playreport.js) adds `pop_playreport` (counts of picks, votes, events, minutes and the device's made-up name) and
`pop_playreport_queue` (reports waiting for internet). Both are read with defaults; losing them loses no game progress.

- **PC:** preload.js mirrors every `pop_*` key to Documents\Points or Perish\save.json (with
  save.json.prev and 14 daily backups). An online update only swaps the game files under
  %APPDATA%\Points or Perish\game\, never the save folder, and copies save.json to
  backups\before-<version>.json first.
- **Phone:** the APK installs *over* the old app, which keeps the app's data. That only works
  while every APK is signed with build/debug.keystore and has a higher versionCode;
  build/publish_update.py refuses an APK with a different signature. Never tell anyone to
  uninstall the old app first: uninstalling wipes the phone's progress.

## Rules for code that reads saves
1. **Keep every key name.** Don't rename or delete a `pop_*` key. New features add new keys.
2. **Read with defaults.** A missing key means "new player for this feature", never an error:
   `JSON.parse(localStorage.getItem('pop_x') || '{}')` inside try/catch, then fill in missing fields.
3. **Never reset on a version change.** No code may clear storage or a key because the version,
   roster or event list changed.
4. **Tolerate unknown and missing ids.** Saved names of characters, events or arcs that no longer
   exist are skipped (as `resumeSea` does with `.filter(Boolean)` and `loadArcs` with `arcById`),
   and new characters/events simply start as not found yet. Collection percentages are computed
   from the current roster, so adding content can lower a percentage but never removes what was found.
5. **Only add to old structures.** If a saved object needs a new field, add it when missing at
   load time; don't change what existing fields mean.
6. **Test old to new** before publishing: tools/upgrade-check.js loads a save made by the previous
   build into the new one and checks every key survives and the season resumes.
