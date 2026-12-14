# Wiring sfx.js into index.html (for the main game thread)

All of these are small edits inside index.html. sfx.js does nothing until it is attached.

1. **Load it.** Next to `<script src="story-data.js"></script>`, add `<script src="sfx.js"></script>`.
   Add `./sfx.js` to `FILES` in sw.js (bump CACHE), and make sure the APK build copies it. `sfx-test.html` and `sfx/` don't need to ship.

2. **Attach the audio context.** In `audioOn()`, right after `AC=new AudioContext()` succeeds: `window.SFX&&SFX.attach(AC);`

3. **Route sfx() through it.** Start `function sfx(k,o)` with
   `if(window.SFX&&SFX.has(k)){if(!AC)return 0;return SFX.play(k,o)}` and keep the old table as the fallback.
   Every existing name (bonk, jump, thud, win, click, tick, pop, splash, die, ouch, boing, whistle, poof, zap) exists in sfx.js, so events get better sounds with no change.

4. **Deaths.** In `die()`, replace `sfx({fall:'whistle',...}[style]||'die')` with
   `sfx(SFX&&SFX.has('death_'+style)?'death_'+style:'die')`. Styles covered: vaporize, fall, squash, toast, zap, goo, splash, blast.

5. **Sound characters.** In `voice()`, where `vo==='sounds'`: `if(window.SFX&&SFX.say(c.n,text))return;` before `catSound(c,text)`.
   SFX.say handles Good Cat, Evil Cat, Rubber Duck and Frog (real cat recordings for the cats).

6. **Astronaut walkie-talkie (Dave's request).** In `voice()`, when `c.n==='Astronaut'` and VMODE isn't off:
   ```js
   ASTRO=SFX.radio.line(text,(ph,next)=>{ if(VMODE==='tts') ttsSay(c,ph,next); else blips(c,ph,SFX.radio.bus(),next) },()=>{});
   ```
   Click + squelch at the start, short static bursts between sentences, light crackle while talking, roger beep + "kshh" at the end.
   `blips` needs an optional destination node (pass it down to `tone()` instead of `AC.destination`) and a done callback.
   The phone voice (speechSynthesis) can't go through WebAudio, so in TTS mode Astronaut gets the clicks and static but not the radio filter; in blips mode it gets both.
   In `voiceStop()`: `ASTRO&&ASTRO.stop();ASTRO=null;`

7. **Flavor sounds** (each returns 0 when the character has none, so chain a fallback):
   - Character hurt in an event: `SFX.char(c.n,'hurt',c.mon)||sfx('hurt_small')`
   - Character intro / picked for a team: `SFX.char(c.n,'hello',c.mon)`
   - Event won / lost: `SFX.char(c.n,'win',c.mon)` and `'lose'`, plus `sfx('cheer')` for the winning team.
   - Monsters on screen: `SFX.char(c.n,'idle',true)` every few seconds at most.
   Characters with flavor sets: Good Cat, Evil Cat, Rubber Duck, Frog, Pigeon, Hamster, Goldfish, Shadow Horse, Feather, Grin, Many Eyes, Scribble, Astronaut, and any `mon` character.

8. **Resurrection Machine:** `machine_start` when it powers up, `machine_charge` ({dur}) while it builds, then `machine_revive` or `machine_fail`. `machine_hum` ({dur}) for idle.

9. **Vote ceremony:** `tension` or `heartbeat` under the wait, `drumroll` ({dur}) before a reveal, `vote_tally` per vote counted, then `reveal`, and `vote_safe` or `vote_out`. Crowd: `ooh`, `aww`, `gasp`, `cheer`, `applause`.

10. **Settings:** a sound-effects volume slider can call `SFX.volume(v)` (0 to 1, saved in localStorage).
