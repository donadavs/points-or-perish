# Sound sources

Almost every sound in `sfx.js` is made in code with WebAudio, so it adds no file size.
The only recordings are 13 short cat clips (about 75 KB together, Ogg Opus, mono, 24 kHz),
embedded in `sfx.js` as base64. All come from Wikimedia Commons and are CC0 or public domain,
so no credit is required. They are listed here anyway.

| Clip(s) | Source file on Wikimedia Commons | Author | License |
|---|---|---|---|
| cat_meow1 | File:Meow of a Siamese cat - freemaster2.wav | freemaster2 | CC0 |
| cat_meow2 | File:Maullido de gata hembra joven.ogg | George Miquilena | CC0 |
| cat_meow3 | File:2015-11-24.νιαούρισμα.Νιάου.noise reduced.flac | Tsester | CC0 |
| cat_meow4-6, cat_mrrp1-2 | File:GettingOutImpatient.ogg | Heismark | Public domain |
| cat_plead1-4 (used for Evil Cat and "Mrow") | File:Meow of a pleading cat.oga | Heismark | Public domain |
| cat_hiss1 | File:Cat hissing - Zabuhailo.wav | Zabuhailo | CC0 |

Links: https://commons.wikimedia.org/wiki/<file name>

## Rebuilding
`sfx/clips/*.ogg` are the trimmed clips (made with `sfx/src/cut.sh` and ffmpeg: trim, fade, peak-normalize, Opus 28 kbps).
Edit `sfx/src/sfx-core.js`, then run `python3 sfx/src/build.py` to write `sfx.js` (clips + code).
