#!/usr/bin/env bash
# Installs the Android SDK packages the build needs into the runner's preinstalled SDK.
# The platform package name for compileSdk is looked up in the SDK repository
# (e.g. platforms;android-37 or platforms;android-37.0), never hard-coded.
set -euo pipefail

sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [ -z "$sdk" ] || [ ! -d "$sdk" ]; then
  echo "::error::No Android SDK found (ANDROID_HOME is not set)."
  exit 1
fi
sdkmanager="$(find "$sdk/cmdline-tools" -path '*/bin/sdkmanager' -type f 2>/dev/null | sort -V | tail -1)"
if [ -z "$sdkmanager" ]; then
  echo "::error::sdkmanager not found under $sdk/cmdline-tools."
  exit 1
fi
echo "SDK: $sdk"
echo "sdkmanager: $sdkmanager"

compile_sdk="$(grep -oP 'compileSdkVersion\s*=\s*\K[0-9]+' android/variables.gradle)"
echo "compileSdk: $compile_sdk"

yes | "$sdkmanager" --licenses > /dev/null || true

available="$("$sdkmanager" --list 2>/dev/null | sed 's/^ *//' | cut -d' ' -f1 | sort -u)"

platform="$(grep -E "^platforms;android-${compile_sdk}(\.[0-9]+)?$" <<< "$available" | sort -V | head -1 || true)"
build_tools="$(grep -E "^build-tools;${compile_sdk}\.[0-9]+\.[0-9]+$" <<< "$available" | sort -V | tail -1 || true)"
if [ -z "$build_tools" ]; then
  # No build-tools for this API level yet: take the newest stable one.
  build_tools="$(grep -E '^build-tools;[0-9]+\.[0-9]+\.[0-9]+$' <<< "$available" | sort -V | tail -1 || true)"
fi

echo "::group::Platforms and build-tools in the SDK repository"
grep -E '^(platforms;android-|build-tools;)' <<< "$available" | sort -V | tail -20
echo "::endgroup::"

packages=(platform-tools)
[ -n "$platform" ] && packages+=("$platform")
[ -n "$build_tools" ] && packages+=("$build_tools")
if [ -z "$platform" ]; then
  echo "::warning::No platform package for API $compile_sdk found; leaving it to the Android Gradle plugin."
fi

echo "Installing: ${packages[*]}"
"$sdkmanager" --install "${packages[@]}" > /dev/null
echo "Installed platforms: $(find "$sdk/platforms" -mindepth 1 -maxdepth 1 -printf '%f ')"
echo "Installed build-tools: $(find "$sdk/build-tools" -mindepth 1 -maxdepth 1 -printf '%f ')"
