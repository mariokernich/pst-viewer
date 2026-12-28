#!/bin/sh
# Makes a smaller copy of the Android App Bundle for uploads with a size limit:
# the same app without the files Google Play uses to read crash reports. These
# are written next to it and can be added in Play Console (App bundle explorer).
#
#   tools/light-bundle.sh <signed.aab> <output folder>
#
# Signs with the key of the release build (PST_VIEWER_KEYSTORE,
# PST_VIEWER_KEYSTORE_PASSWORD, PST_VIEWER_KEY_ALIAS, PST_VIEWER_KEY_PASSWORD).
set -eu

BUNDLE="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
mkdir -p "$2"
OUT="$(cd "$2" && pwd)"
META=BUNDLE-METADATA/com.android.tools.build
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

unzip -q "$BUNDLE" "$META.obfuscation/*" "$META.debugsymbols/*" -d "$WORK"
cp "$WORK/$META.obfuscation/proguard.map" "$OUT/mapping.txt"
rm -f "$OUT/native-debug-symbols.zip"
(cd "$WORK/$META.debugsymbols" && zip -9 -q -r "$OUT/native-debug-symbols.zip" .)

LIGHT="$OUT/PST-Viewer-android-light.aab"
cp "$BUNDLE" "$LIGHT"
zip -q -d "$LIGHT" "$META.obfuscation/*" "$META.debugsymbols/*" "META-INF/*.SF" "META-INF/*.RSA" "META-INF/MANIFEST.MF"
jarsigner -keystore "$PST_VIEWER_KEYSTORE" -storepass:env PST_VIEWER_KEYSTORE_PASSWORD \
  -keypass:env PST_VIEWER_KEY_PASSWORD "$LIGHT" "$PST_VIEWER_KEY_ALIAS" > /dev/null
jarsigner -verify "$LIGHT" | grep -q "jar verified"
ls -l "$OUT"
