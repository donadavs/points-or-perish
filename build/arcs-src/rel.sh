# builds the phone app and the PC folder from /tmp/b into /tmp/out
set -e
M=/mnt/project-files/points-or-perish; rm -rf /tmp/rel /tmp/out; cp -r /tmp/b /tmp/rel; mkdir -p /tmp/out
sed -i "s/POP_VERSION = '[0-9.]*'/POP_VERSION = '1.39.3'/" /tmp/rel/version.js
NODE_PATH=/tmp/acorn/node_modules node /tmp/ub/tools/tidy-text/tidy.js /tmp/rel --write | tail -1
rm -rf /tmp/www; mkdir /tmp/www; cd /tmp/rel; cp index.html manifest.json icon-192.png icon-512.png /tmp/www/; for f in *.js; do [ "$f" = sw.js ] || cp $f /tmp/www/; done; cp -r events bg /tmp/www/; rm -f /tmp/www/events/*.md
python3 -I $M/build/bundlefonts.py /tmp/www/index.html
cp -r /tmp/www /tmp/out/pc-app-1.39.3; rm /tmp/out/pc-app-1.39.3/manifest.json; python3 -I $M/pc/build/pcpatch.py /tmp/out/pc-app-1.39.3/index.html
cp $M/build/MainActivity.java ~/apk/android/app/src/main/java/com/pointsorperish/game/MainActivity.java; rm -rf ~/apk/www; cp -r /tmp/www ~/apk/www; cd ~/apk; npx cap copy android >/dev/null 2>&1; npx cap update android > /dev/null 2>&1; cd android; timeout 500 ./gradlew assembleDebug --max-workers=2 > /tmp/gr.log 2>&1; cp app/build/outputs/apk/debug/app-debug.apk /tmp/out/PointsOrPerish.apk; ls -la /tmp/out
