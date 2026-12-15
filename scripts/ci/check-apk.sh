#!/usr/bin/env bash
# Checks the built APK (signature, no INTERNET permission, version) and copies it with its
# SHA-256 to apk-out/<APK_NAME>. Env: IS_RELEASE, VERSION_CODE, VERSION_NAME, APK_NAME.
set -euo pipefail

out_dir=android/app/build/outputs/apk/release
ls -l "$out_dir"
if [ -f "$out_dir/app-release.apk" ]; then
  apk="$out_dir/app-release.apk"
elif [ -f "$out_dir/app-release-unsigned.apk" ]; then
  apk="$out_dir/app-release-unsigned.apk"
else
  echo "::error::No release APK found in $out_dir"
  exit 1
fi

build_tools="$(find "$ANDROID_HOME/build-tools" -mindepth 1 -maxdepth 1 -type d | sort -V | tail -1)"
echo "Using build-tools: $build_tools"

echo "::group::Signature (apksigner verify)"
if "$build_tools/apksigner" verify --verbose --print-certs "$apk"; then
  signed=true
else
  signed=false
fi
echo "::endgroup::"
if [ "$signed" = "true" ]; then
  echo "APK is signed."
elif [ "${IS_RELEASE:-false}" = "true" ]; then
  echo "::error::Release APK is not signed. Brak sekretów podpisu — zobacz docs/wydawanie.md"
  exit 1
else
  echo "::warning::APK is NOT signed (no signing secrets). Build check only, not installable."
fi

echo "::group::Permissions (aapt2 dump permissions)"
permissions="$("$build_tools/aapt2" dump permissions "$apk")"
echo "$permissions"
echo "::endgroup::"
if grep -qF 'android.permission.INTERNET' <<< "$permissions"; then
  echo "::error::APK requests android.permission.INTERNET; the game must work offline."
  exit 1
fi
echo "OK: no INTERNET permission."

package_line="$("$build_tools/aapt2" dump badging "$apk" | grep '^package:')"
echo "$package_line"
actual_code="$(grep -oP " versionCode='\K[^']+" <<< "$package_line" || true)"
actual_name="$(grep -oP " versionName='\K[^']+" <<< "$package_line" || true)"
if [ "$actual_code" != "$VERSION_CODE" ] || [ "$actual_name" != "$VERSION_NAME" ]; then
  echo "::error::Version mismatch: APK has $actual_code / $actual_name, expected $VERSION_CODE / $VERSION_NAME"
  exit 1
fi
echo "OK: versionCode=$actual_code versionName=$actual_name"

mkdir -p apk-out
cp "$apk" "apk-out/$APK_NAME"
(cd apk-out && sha256sum "$APK_NAME" > "$APK_NAME.sha256" && cat "$APK_NAME.sha256")
echo "APK size: $(du -h "apk-out/$APK_NAME" | cut -f1) ($(stat -c %s "apk-out/$APK_NAME") bytes)"
