# Music in Points or Perish (music.js)

All music is composed in code at run time (no audio files), so it adds about 37 KB to the app.

## The formula
Every song uses the same recipe. Seeds and a "mood" turn the dials:
- **Form:** a 2-bar intro that plays once, then a 32-bar loop: A, A' (adds a harmony line and ends on the home chord), B (higher, new chords and motifs), B'.
- **Chords:** 4-chord loops picked from banks that fit the mood (minor battle loops, heroic major loops, jazzy 9th chords for menus), voice-led so the chords move smoothly.
- **Melody:** two short rhythm motifs per section. Each motif is a rhythm plus a shape of steps, and it is re-fitted to every new chord, so it repeats as a recognisable phrase. Notes on strong beats are always chord tones, which keeps it from clashing.
- **Arrangement:** lead instrument, second lead, bass sound and groove, chord/arpeggio style and drum beat are all chosen per song.
- **Seed:** the event id. Same id gives the same song every time; a new event gets its own song automatically (battle mood).

## Moods
- `menu`: laid-back, swung, 92-104 BPM, vibes/marimba/flute/e-piano, upright bass, brushes. Used for the title screen, team picking and the collection. The first-launch intro uses the main theme.
- Event moods (fast, chiptune-ish battle energy, pulse-wave leads and punchy bass): `battle`, `chase` (fastest), `heroic` (major key), `silly`, `spooky`, `cool` (funky), `western`, `space`, `water`, `snow`.
- Each event's mood is in `HINT` at the top of music.js. To re-roll one song you don't like, change its entry to an object with a seed, for example `lava_leap:{mood:'battle',seed:2}`. You can also pin `key` (0 = C ... 11 = B) and `bpm`.

## Where it plays
- Menus: title, team picking, collection. Story scenes between picks keep the menu song going.
- Events: the event's song starts on its intro card and plays through the event. It fades out on the results screen; the vote, story and elimination screens stay quiet (they have their own sound effects).
- One Chair Left: the song is the chairs music, and it cuts out whenever the music "stops" (including the fake stops).
- Dance-Off: the song restarts on the first beat so it lines up with the falling notes (both 120 BPM).
- Title screen button: Music on (default: menus full, events at half) / loud (everything full) / low (everything half) / off, saved as `pop_music`. While anyone talks (read aloud, blips, commentators, robot voices, the intro narrator) the music drops to half of its current level and comes back after. Music fades out when the app goes to the background.

## Previewing
- `music-test.html`: one button per song with its mood, key and tempo, plus volume, next/previous and a "musical chairs stop" button.
- `music-samples.mp3`: about 4 minutes of excerpts (the 3 menu songs and 8 event songs).
