# Points or Perish: getting it onto an Android phone

## Option 1: share the link (works today)
1. Open the game artifact on claude.ai, open Share, and turn on the public link.
2. Send the link to the phone. Open it in Chrome.
3. In Chrome's menu (⋮), choose **Add to Home screen**. The game then opens from an icon. It needs internet, and it runs inside the claude.ai page.

## Option 2: sideloaded APK (a real app icon that works offline)
The folder already holds everything an app wrapper needs: `index.html`, `manifest.json`, `sw.js`, `icon-192.png` and `icon-512.png`.

Build steps (Capacitor):
```
npm init -y && npm i @capacitor/core @capacitor/cli @capacitor/android
mkdir www && cp index.html manifest.json sw.js icon-*.png www/
npx cap init "Points or Perish" com.pointsorperish.game --web-dir www
npx cap add android
# lock to landscape: android:screenOrientation="sensorLandscape" on MainActivity in AndroidManifest.xml
cd android && ./gradlew assembleDebug
# output: android/app/build/outputs/apk/debug/app-debug.apk
```
These build steps need Google's Android SDK and Maven hosts (dl.google.com, maven.google.com), which this project's default network blocks. The personal environment "Android app builds" allows them, so select it in Project settings first.

Installing on the phone: send her `app-debug.apk` (by email, Drive or USB). Tap it, allow "Install unknown apps" for that app when Android asks, then tap Install.

## Option 3: your own web address (installable and offline, no APK)
Upload the same five files to any free static host, such as Netlify Drop, Cloudflare Pages or GitHub Pages on a public repository. Opening that address in Chrome offers **Install app**, and the game then works offline.
