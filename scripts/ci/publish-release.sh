#!/usr/bin/env bash
# Creates the GitHub Release for TAG with the APK and its SHA-256 from apk-out/.
# Env: GH_TOKEN, GH_REPO, TAG, VERSION_NAME, PRERELEASE, APK_NAME.
set -euo pipefail

if gh release view "$TAG" > /dev/null 2>&1; then
  echo "::error::Release $TAG already exists. Not overwriting it; delete it first or push a new tag."
  exit 1
fi

sha256="$(cut -d' ' -f1 "apk-out/$APK_NAME.sha256")"
notes="$(mktemp)"
cat > "$notes" <<NOTES
## Instalacja na telefonie

1. Na telefonie pobierz plik \`$APK_NAME\` (niżej, w sekcji Assets).
2. Otwórz pobrany plik. Android zapyta o zgodę na instalację z tego źródła (przeglądarki lub menedżera plików): zezwól.
3. Zainstaluj. Gra działa bez internetu.

Nowszą wersję instalujesz tak samo, na starą. Gracze, ustawienia i punkty zostają.

SHA-256 (\`$APK_NAME\`):

\`\`\`
$sha256
\`\`\`
NOTES

prerelease_flag=()
if [ "$PRERELEASE" = "true" ]; then
  prerelease_flag=(--prerelease)
fi

gh release create "$TAG" \
  --verify-tag \
  --title "Impostor $VERSION_NAME" \
  --notes-file "$notes" \
  "${prerelease_flag[@]}" \
  "apk-out/$APK_NAME" \
  "apk-out/$APK_NAME.sha256"
