#!/usr/bin/env bash
# Prints version_name, version_code, prerelease and apk_name (append to $GITHUB_OUTPUT).
# Release (IS_RELEASE=true): from the tag via scripts/version-from-tag.mjs, fails on an invalid tag.
# Build check: a dev version from the commit.
set -euo pipefail

if [ "${IS_RELEASE:-false}" = "true" ]; then
  node scripts/version-from-tag.mjs "$GITHUB_REF_NAME"
else
  short_sha="${GITHUB_SHA::7}"
  echo "version_name=0.0.0-${short_sha}"
  echo "version_code=1"
  echo "prerelease=false"
  echo "apk_name=impostor-dev-${short_sha}.apk"
fi
