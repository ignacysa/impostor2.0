#!/usr/bin/env bash
# Builds the UNSIGNED release APK. This job never sees the signing key: signing happens in the
# tag-only `sign` job of release.yml, inside the protected `release` environment, with no
# repository code checked out. Env: VERSION_CODE, VERSION_NAME.
set -euo pipefail

# Belt and braces: android/app/build.gradle signs only when these are set (local builds).
unset IMPOSTOR_KEYSTORE IMPOSTOR_KEYSTORE_BASE64 IMPOSTOR_KEYSTORE_PASSWORD IMPOSTOR_KEY_ALIAS IMPOSTOR_KEY_PASSWORD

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
