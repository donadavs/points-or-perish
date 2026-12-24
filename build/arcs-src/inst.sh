# new PC installer with the finished game inside: sh inst.sh 1.39.0 /tmp/out/pc-app-1.39
set -e
V=$1; APP=$2; M=/mnt/project-files/points-or-perish/pc/build; cd /tmp/inst
rm -rf src new; cp -r asar src; rm -rf src/app; cp -r $APP src/app; rm -f src/app/manifest.json src/app/sw.js
cp $M/main.js $M/preload.js $M/updater.js $M/voices.json src/
sed -i "s/\"version\": \"[0-9.]*\"/\"version\": \"$V\"/" src/package.json
cp -r tree new; rm -rf 'new/$PLUGINSDIR' 'new/Uninstall Points or Perish.exe'
npm/node_modules/.bin/asar pack src new/resources/app.asar
cp $M/installer.nsi $M/icon.ico .; makensis -V2 -DSRC=/tmp/inst/new -DVER=$V -DOUT=/tmp/inst/PointsOrPerish-PC-Setup.exe installer.nsi
rm -rf parts; mkdir parts; split -b 95M -d -a 1 PointsOrPerish-PC-Setup.exe parts/PointsOrPerish-$V.part
python3 - $V <<'P'
import sys,json,hashlib,os
v=sys.argv[1];d=open('/tmp/inst/PointsOrPerish-PC-Setup.exe','rb').read()
json.dump({"version":v,"sha256":hashlib.sha256(d).hexdigest(),"size":len(d),"parts":sorted(f for f in os.listdir('/tmp/inst/parts'))},open('/tmp/inst/parts/installer.json','w'),indent=1)
P
cat parts/installer.json; ls -la parts
