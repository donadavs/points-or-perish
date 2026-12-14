# Retro robot voices (13 Dec 2026)

Four gadget characters talk with old-school synthesized voices when Read Aloud is on:

| Character | Variant | Sound |
|---|---|---|
| Calculator | poptoy | 1980s talking learning toy: Klatt voice, almost monotone, squeezed to 8 kHz and 6 bits |
| Computer Monitor | poptech | calm, deep mainframe computer: flat pitch, echo, light 32 Hz ring modulation |
| Battery | popzap | high, fizzy, charged-up: 95 Hz ring modulation and an 11 kHz crunch |
| TV Remote | popbeep | beep-boop button robot: a square-wave chirp, then a crunchy flat voice |

Change the cast in the `CAST` table at the top of ../retro-voice.js (any character name works).
Everyone else keeps their phone voice (Android) or Piper voice (PC). Blips mode is unchanged.

## Files
- ../retro-voice.js: cast table, effects, playback through the game's AudioContext. Loads the engine 1.5 s after start.
- ../retro-voice-engine.js (1.5 MB): eSpeak NG compiled to WebAssembly, single file (wasm and data inlined as base64), so it works from file:// on PC and in the Android WebView.
- index.html: one script tag after music.js, one line in ttsSay (robot first, else stop any robot line and carry on) and RETRO.stop() in voiceStop.
- sw.js: both files added to the offline cache list (cache pop-v5).

## Rebuilding the engine
```
git clone --depth 1 https://github.com/emscripten-core/emsdk && emsdk/emsdk install latest && emsdk/emsdk activate latest
git clone --depth 1 --branch 1.52.0 https://github.com/espeak-ng/espeak-ng && cd espeak-ng
./autogen.sh && ./configure --without-async --without-mbrola --without-sonic --without-pcaudiolib --with-klatt --without-speechplayer
make src/espeak-ng phsource/phonemes.stamp espeak-ng-data/en_dict     # native, to compile the data
# data folder: phontab phonindex phondata intonations en_dict, lang/gmw/en and en-US, voices/!v/pop* (variants/ here)
source emsdk/emsdk_env.sh
emcc -O3 -D_GNU_SOURCE -DHAVE_CONFIG_H -DUSE_KLATT=1 -DLIBESPEAK_NG_EXPORT -I. -Isrc/include -Isrc/libespeak-ng \
  -Isrc/ucd-tools/src/include -fwrapv -std=gnu99 <the .c files in Makefile.am src_libespeak_ng_la_SOURCES> \
  src/libespeak-ng/klatt.c glue.c --embed-file DATA@/espeak-ng-data -s SINGLE_FILE=1 -s MODULARIZE=1 \
  -s EXPORT_NAME=RetroVoiceEngine -s ALLOW_MEMORY_GROWTH=1 -s ENVIRONMENT=web,worker,node \
  -s EXPORTED_FUNCTIONS=_rv_init,_rv_synth,_rv_buf,_malloc,_free -s EXPORTED_RUNTIME_METHODS=ccall,HEAP16 -o retro-voice-engine.js
```
A sentence takes about 5 to 15 ms to make, so it runs on the main thread.

## Checked
Headless Chrome with a fake phone voice plugin: the four robots play through WebAudio (about 3 to 5 s per line, done callback fires), Sock still goes to the phone voice, no console errors. robot-voice-samples.mp3 is that output.
