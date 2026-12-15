#!/usr/bin/env bash
# A release must be signed: fail early, naming (never printing) the missing secrets.
set -euo pipefail

missing=""
for name in IMPOSTOR_KEYSTORE_BASE64 IMPOSTOR_KEYSTORE_PASSWORD IMPOSTOR_KEY_ALIAS IMPOSTOR_KEY_PASSWORD; do
  [ -n "${!name:-}" ] || missing="$missing $name"
done
if [ -n "$missing" ]; then
  echo "::error::Brak sekretów podpisu — zobacz docs/wydawanie.md (brakuje:$missing)"
  exit 1
fi
echo "All signing secrets are set."
