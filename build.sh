#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
A="$ANDROID_HOME/platforms/android-36/android.jar"
B="$ANDROID_HOME/build-tools/36.0.0"
mkdir -p out/classes out/dex
javac -source 8 -target 8 -encoding UTF-8 -bootclasspath "$A" -d out/classes *.java
"$B/d8" --min-api 26 --lib "$A" --output out/dex out/classes/it/longo/infinitedemolition/*.class
"$B/aapt2" compile --dir res -o out/resources.zip
"$B/aapt2" link -I "$A" --manifest AndroidManifest.xml -o out/base.apk out/resources.zip
(cd out/dex; zip -q ../base.apk classes.dex)
