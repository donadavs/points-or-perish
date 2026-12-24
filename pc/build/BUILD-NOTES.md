# PC build notes (PointsOrPerish-PC-Setup.exe, v1.10 then v1.11, 13 Dec 2026)

Electron 45.7.0 wrapper around the same game files as the APK. Android is untouched: the master index.html isn't changed. Only the PC copy gets patched.

## Layout of the Electron app (src/)
- main.js, preload.js and package.json (here), plus app/, which holds the game.
- app/ gets index.html, story-data.js, sfx.js, icon-192.png, icon-512.png, events/*.js and bg/*.js (not the .md files). It leaves out sw.js and manifest.json.
- Fonts: `python3 -I ../build/bundlefonts.py src/app/index.html`, the same script the APK uses.
- `python3 -I pcpatch.py src/app/index.html` rewords the "phone voices" help text on the title screen for Windows and drops the manifest link. It asserts each string, so it fails loudly if index.html wording changes.

## Saves
preload.js mirrors every localStorage key that starts with `pop_` to Documents\Points or Perish\save.json. That covers pop_season, pop_found, pop_seen, pop_arcs, pop_arcs_done, pop_cpu, pop_voice and pop_sfx_vol (sfx.js). New `pop_*` keys are picked up automatically.

- On start, the file wins and is copied into localStorage before the game script runs.
- While the game runs, the preload checks for changes every second and writes them. It also writes synchronously on close (beforeunload, pagehide, hidden).
- Writes are atomic: the new save goes to save.json.tmp and is then renamed over save.json. The old file is kept as save.json.prev, with one dated copy per day in backups/ (the newest 14 are kept).
- Loading tries save.json, then .prev, then the newest backup.
- savetest.js (here) is the check that was run under xvfb on Linux: change, quit, reopen, wipe Electron's Local Storage, reopen and confirm the restore. Run it with `MAIN=<path to main.js> xvfb-run electron --no-sandbox savetest.js`, with STEP=1, then 2, then 3, and delete `<userData>/Local Storage` before step 3.

## Voices
No code change was needed: the game's existing Web Speech path (`speechSynthesis`) is used when the Capacitor plugin is absent. On Windows, Chromium lists the SAPI voices.

## Packaging
1. `npx electron-builder --win --x64` builds dist/win-unpacked. It sets the exe icon and version info without wine. Its own NSIS step needs wine, which segfaults in the cloud container, so that step's failure is expected.
2. The installer is built natively with Linux makensis (`apt install nsis`): `makensis -DSRC=dist/win-unpacked -DVER=1.10.0 -DOUT=PointsOrPerish-PC-Setup.exe installer.nsi`. icon.ico sits next to the .nsi.
3. The installer is per-user, needs no admin and installs to %LOCALAPPDATA%\Programs\Points or Perish. It creates Desktop and Start menu shortcuts and an Add/Remove Programs entry. The uninstaller leaves Documents\Points or Perish alone.

Unsigned, so SmartScreen shows "Windows protected your PC" (More info > Run anyway).

## Not tested
The installer and app weren't run on real Windows: wine doesn't run in this container. The app itself, including saves, fonts, events and the title screen, was run under Electron on Linux.

# v1.11 (13 Dec 2026): natural offline voices
- Engine: sherpa-onnx-node **1.13.8**. Version 2.x dropped the built-in espeak phonemizer and fails with "phoneme_codepoints is empty", so stay on 1.13.x. The Windows addon is the npm package sherpa-onnx-win-x64@1.13.8 (`npm pack`, then extract it). Its .node has the node.exe delay-load hook, so it loads in Electron.
- Model: vits-piper-en_US-libritts_r-medium.tar.bz2 from the k2-fsa/sherpa-onnx GitHub release "tts-models". That release is reachable here; huggingface isn't. It has 904 speakers and is CC BY 4.0 (see CREDITS.txt). espeak-ng-data is pruned to en_dict, the shared phoneme files and lang/g*, which brings the model folder to 77 MB.
- Layout: a `tts/` folder next to src/ holds sherpa-onnx-node/, sherpa-onnx-win-x64/, model/ and CREDITS.txt. electron-builder copies it to resources/tts through extraResources, outside the asar. Build with npmRebuild false and target dir, then run makensis as before.
- Electron quirks: generateAsync needs `enableExternalBuffer: false`. Without it, the call fails with "External buffers are not allowed" (sync) or "TTS settlement failed" (async).
- Voice choice: scan.js generates one line per speaker, feat.py measures pitch, voicing and loudness, and pick.py keeps 60 female speakers (F0 180-259 Hz) and 60 male speakers (95-147 Hz). It skips unclear or odd-paced voices and favours expressive ones. The result is voices.json.
- Hook-up: preload.js exposes `Capacitor.Plugins.TextToSpeech` (getSupportedVoices, speak and stop, the same shape as the phone plugin), so index.html isn't changed for voices. Main generates the audio, and the preload plays it with WebAudio. For monsters (pitch < 0.6), playback runs at 0.82x, with speed compensated, for a deeper voice. If the engine fails to load, the same plugin uses Windows speechSynthesis voices. If that fails too, the rejected speak makes the game fall back to blips.
- ttstest.js: `MAIN=<main.js> xvfb-run electron --no-sandbox ttstest.js` checks the voice count, speak timing and stop.

# v1.12 (13 Dec 2026): intro cutscene
- Same game change as APK v1.11 (first-launch intro, `pop_intro` key; preload mirrors it into save.json automatically, checked under Electron on Linux).
- Rebuilt by taking `resources/tts` out of the v1.11 installer (`7z x PointsOrPerish-PC-Setup.exe`) as ../tts, then electron-builder (package.json version 1.12.0) and makensis -DVER=1.12.0. The app.asar file list matches v1.11 exactly.

# v1.13.0 (13 Dec 2026): music
- app/ now also gets music.js (and the other new top-level .js files: commentary.js, retro-voice.js, retro-voice-engine.js). Music volume is saved as pop_music_vol, which the preload's pop_* mirroring already covers.
- Rebuilt in a fresh container without re-downloading the voice model: `7z x PointsOrPerish-PC-Setup.exe` (apt install p7zip-full nsis) gives the installed tree, and its resources/tts is the tts/ folder electron-builder needs. Then electron-builder and makensis as above with -DVER=1.13.0.

# v1.13 (13 Dec 2026): retro robot voices, music, commentary
- Four gadget characters get eSpeak NG robot voices (../../retro-voice/BUILD-NOTES.md). They play through the page's WebAudio, so they skip the Piper path in preload.js; main.js, preload.js and voices.json are unchanged.
- Quick rebuild without electron-builder: `7z x` the v1.12 installer, `npx asar extract resources/app.asar`, refresh app/ (index.html, every top-level .js except sw.js, events/, bg/, icons, then bundlefonts.py and pcpatch.py), bump package.json to 1.13.0, `npx asar pack`, drop $PLUGINSDIR and the old uninstaller, then makensis -DVER=1.13.0 as before. The asar now also holds music.js and commentary.js, which v1.12 lacked.
- Checked under Electron 45.7.0 on Linux (xvfb): RETRO.ready from file://, Calculator and Battery lines play and finish.
# v1.15.0 (13 Dec 2026): combined build with event commentators
- Same quick rebuild as v1.13 (7z the previous installer, refresh app/ in the asar, bundlefonts.py, pcpatch.py, package.json 1.15.0, asar pack, makensis -DVER=1.15.0), from master at 16:24 UTC. Holds the intro, music.js, retro voices and commentary.js. If you rebuild, bump past 1.15.0.

# v1.16.0 (13 Dec 2026): music levels
- Same game files as APK v1.16 (menus full / events half by default, music halves while anyone talks). Built with electron-builder + makensis -DVER=1.16.0, tts/ taken from the previous installer as in v1.13.0.

# v1.17.0 (13 Dec 2026): character powers, team size 8, new team picker
- Same game files as APK v1.17. Quick rebuild as in v1.13: 7z the v1.16.0 installer, asar extract, refresh app/ (index.html, top-level .js except sw.js, events/, bg/, icons, bundlefonts.py, pcpatch.py), package.json 1.17.0, asar pack, drop $PLUGINSDIR and the old uninstaller, makensis -DVER=1.17.0.

# v1.18.0 (13 Dec 2026): softer lead instruments in music.js

# v1.19.0 (13 Dec 2026): lighter music engine (sampled bell/marimba/bass notes), same files as APK v1.19

# v1.20.0 (13 Dec 2026): Ember + Candle melts
- Same game files as APK v1.20. Quick rebuild from the v1.19.0 installer as in v1.17.0, makensis -DVER=1.20.0.

# v1.21.0 (14 Dec 2026): Christmas message for Soph
- Same game files as APK v1.21 (one-time Christmas party scene after the first season, `pop_xmas`, mirrored to save.json by the preload as usual). Quick rebuild from the v1.20.0 installer as in v1.17.0, makensis -DVER=1.21.0. app.asar file list is unchanged (135 entries).

# v1.22.0 (14 Dec 2026): seasons from 2027 + Soph's birthday week
- Same game files as APK v1.22. Quick rebuild from the v1.21.0 installer as in v1.17.0 (main.js and preload.js taken unchanged from the v1.21.0 asar, so none of the updater work is in it), app/ also gets feedback.js. package.json 1.22.0, makensis -DVER=1.22.0. app.asar has 141 entries (v1.21.0 had 135: +5 events, +feedback.js). Checked under Electron 45.7.0 on Linux (Xvfb): loads from file://, no console errors, SEASONS reports summer / age 15 with ?date=2027-07-07.

# v1.23.0 (14 Dec 2026): online updates
- New updater.js (in the asar, listed in package.json "files"): a few seconds after launch it reads updates/latest.json from GitHub and downloads the PC game folder (updates/pc-app, SHA-256 checked) into %APPDATA%\Points or Perish\game\<version>; main.js loads that index.html on the next launch, falling back to the installed app/ if it fails. Saves are untouched; save.json is copied to backups\before-<version>.json first. Log: %APPDATA%\Points or Perish\update.log.
- So a game-only release needs no new installer: publish src/app with build/publish_update.py. Changes to main.js/preload.js/updater.js/voices need a new installer and --min-shell.
- Quick rebuild as in v1.17.0 from the v1.21.0 installer, with main.js, preload.js, updater.js and voices.json copied fresh into the asar, package.json 1.23.0, makensis -DVER=1.23.0. Tested under Electron on Linux: a 1.22 shell pulled 1.23.0 live from GitHub (136 files, ~4 s) and played it on the next launch.
- Download link for people: https://github.com/donadavs/points-or-perish/raw/main/download/PointsOrPerish%20Installer.exe, a 150 KB stub (websetup/) that fetches download/installer.json, downloads the installer parts (each < 100 MB, GitHub's file limit), checks the SHA-256 and runs it. To publish a new installer: split -b 95M into download/PointsOrPerish-<ver>.partN, rewrite download/installer.json (version, sha256, size, parts), git rm the old parts, push main.

# v1.25.0 (14 Dec 2026): fullscreen + Esc quit (new shell)
- main.js: starts with win.setFullScreen(true); Esc no longer leaves fullscreen (F11 still toggles); ipcMain 'pop-quit' closes the window. preload.js exposes window.POP_PC.quit(). index.html adds html.pc CSS (game fills the screen, no page header) and the in-game "Want to quit?" box on Esc.
- Quick rebuild: 7z the v1.23 installer, asar extract, main.js/preload.js/updater.js/voices.json fresh, app/ = www + bundlefonts.py + pcpatch.py (no manifest.json, no sw.js, no cast.js), package.json 1.25.0, asar pack, drop $PLUGINSDIR and the old uninstaller, makensis -DVER=1.25.0. Smoke-tested with Electron 45.7.0 under xvfb via Playwright _electron: fullscreen true, Esc keeps fullscreen and shows the box, Enter/Yes closes. Download parts: download/PointsOrPerish-1.25.0.part0/1 + installer.json. Game update published with --min-shell 1.25.0, so 1.23/1.24 PCs show a one-time note to install the new installer.

# v1.39.0 (24 Dec 2026): installer refreshed so that a new PC starts with the newest game
- Same shell as 1.25.0 (main.js, preload.js, updater.js, voices.json unchanged), so minShell stays 1.25.0. Quick rebuild with build/arcs-src/inst.sh: 7z the 1.25.0 installer, asar extract, app/ = the finished pc-app folder (no manifest.json, no sw.js), package.json 1.39.0, asar pack, makensis -DVER=1.39.0. Parts and installer.json go into download/ of the repo.
- Do this again now and then: a new PC plays its first game on whatever version is inside the installer.
