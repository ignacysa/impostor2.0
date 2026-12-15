#!/usr/bin/env bash
# Builds the release APK. When IMPOSTOR_KEYSTORE_BASE64 is set, the keystore is decoded to a
# temp file (removed on exit) and android/app/build.gradle signs the APK with it.
# Env: VERSION_CODE, VERSION_NAME, IMPOSTOR_KEYSTORE_BASE64, IMPOSTOR_KEYSTORE_PASSWORD,
#      IMPOSTOR_KEY_ALIAS, IMPOSTOR_KEY_PASSWORD (secrets are never printed).
set -euo pipefail

keystore="${RUNNER_TEMP:-/tmp}/impostor.jks"
trap 'rm -f "$keystore"' EXIT

if [ -n "${IMPOSTOR_KEYSTORE_BASE64:-}" ]; then
  (umask 077 && printf '%s' "$IMPOSTOR_KEYSTORE_BASE64" | base64 --decode > "$keystore")
  export IMPOSTOR_KEYSTORE="$keystore"
  echo "Keystore decoded."
else
  echo "No keystore secret: building an unsigned APK (build check only)."
fi
unset IMPOSTOR_KEYSTORE_BASE64

cd android
# Maven Central sometimes answers 429 (Too Many Requests) to CI runners, and Gradle then
# disables the repository for the rest of the build. A fresh attempt after a pause usually
# succeeds; dependencies already downloaded stay in the Gradle cache.
for attempt in 1 2 3; do
  if ./gradlew assembleRelease --no-daemon --stacktrace \
    -PversionCode="$VERSION_CODE" -PversionName="$VERSION_NAME"; then
    exit 0
  fi
  if [ "$attempt" -lt 3 ]; then
    echo "::warning::Gradle build failed (attempt $attempt of 3); retrying in $((attempt * 45)) s."
    sleep $((attempt * 45))
  fi
done
echo "::error::Gradle build failed 3 times; see the log above."
exit 1
