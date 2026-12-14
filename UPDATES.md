# Online updates

From version 1.23 on, Points or Perish checks GitHub for a newer version each time it starts.
Updates live as plain files in the public repo https://github.com/donadavs/points-or-perish:

- `updates/latest.json` says what the newest version is, with a short "what's new" line.
- `updates/PointsOrPerish.apk` is the newest phone app.
- `updates/pc-app/` is the newest PC game folder.

## What Soph sees

**Phone:** a few seconds after the game opens, a yellow banner says "New version 1.24 is out!"
with **Download it** and **Not now**. Download it opens the phone's browser, which downloads
the new app. Tap the finished download, then **Install** (Android may first ask to allow
installs from the browser). Her progress is kept, because the new app installs over the old one.

**PC:** nothing to do. The game downloads the changed game files in the background (a few MB)
and plays the new version the next time it is opened. The window title says so when one is ready.
Saves are untouched. Details are in `pc/build/updater.js`; a log is kept in
`%APPDATA%\Points or Perish\update.log`.

Offline, both simply skip the check.

Versions before 1.23 have no update check, so 1.23 has to be installed by hand once on each device.

## Publishing a new version (for whoever builds it)

1. Bump the version everywhere it lives, to the same number:
   - `version.js` (`window.POP_VERSION = '1.24.0'`)
   - the APK's versionCode (+1) and versionName (`1.24`), as in build/BUILD-NOTES.md
   - `pc/build/package.json` `"version"` for a PC installer build
2. Build the APK and the PC app as usual. Both must include `version.js` and `updates.js`
   (they are top-level .js files, so the usual "copy every top-level .js" step covers them).
   For a PC update you only need the patched game folder (`src/app/`, after bundlefonts.py and
   pcpatch.py); a new installer is optional.
3. Clone the repo on `main` and publish, from this folder:
   ```
   git clone https://github.com/donadavs/points-or-perish /tmp/pop-repo
   python3 -I build/publish_update.py --repo /tmp/pop-repo --version 1.24.0 \
       --apk PointsOrPerish.apk --pc-app <path to src/app> \
       --notes "Snowball fights and a birthday cake contest" --push
   ```
   The script checks the version numbers agree, copies the source and both builds into the repo,
   writes `updates/latest.json` with a checksum for every PC file, and pushes main. Devices see
   the update within about 5 minutes.
4. Still copy the APK and installer into this folder as before, for manual installs.
5. Before publishing, run `node tools/upgrade-check.js --old <previous index.html> --new <new index.html>` (SAVES.md).

### New PC installer
People install the PC game from https://github.com/donadavs/points-or-perish/raw/main/download/PointsOrPerish%20Installer.exe,
a small stub that downloads the real installer in parts. Publishing a new installer is described in
pc/build/BUILD-NOTES.md (v1.23.0). Only needed when the PC shell changes.

### When the PC shell changes
The PC update only replaces the game files (index.html, the .js files, events, backgrounds, fonts).
If a version changes `pc/build/main.js`, `preload.js`, `updater.js` or the voices, it needs the
full installer: publish with `--min-shell <that version>`. Older PCs then show a one-time note
asking for the new installer instead of updating.

### Rolling back
Publish the old build again under a new, higher version number (for example re-publish the 1.23
files as 1.24.1). The apps only ever move forward to a higher number.

### Privacy
The repo is public, so anything in the game files (such as Soph's name and birthday messages)
is readable by anyone who finds it. The signing key (build/debug.keystore) is never copied there.
