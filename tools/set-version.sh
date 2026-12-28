#!/bin/sh
# Sets the version of the store builds, for a build before release-please has
# raised it. Not meant to be committed: release-please owns the version.
#
#   tools/set-version.sh 1.1.0
set -eu

VERSION="${1:-}"
echo "$VERSION" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$' || { echo "usage: $0 <major.minor.patch>" >&2; exit 1; }
cd "$(dirname "$0")/.."

replace() { # file, sed expression
  sed -E "$2" "$1" > "$1.tmp"
  cat "$1.tmp" > "$1"
  rm "$1.tmp"
  grep -q "$VERSION" "$1" || { echo "No version found in $1" >&2; exit 1; }
}
replace apps/desktop/package.json "s/^(  \"version\": \")[^\"]+/\\1$VERSION/"
replace apps/ios/Version.xcconfig "s/^(MARKETING_VERSION = )[0-9.]+/\\1$VERSION/"
replace apps/android/app/build.gradle.kts "s/^(val appVersion = \")[0-9.]+/\\1$VERSION/"
