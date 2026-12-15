# Narzędzia logo

Skrypty, którymi agent wygenerował `emblem.svg`, `logo.svg` i `icon-foreground.svg` oraz podglądy PNG. Wymagają Node i `@resvg/resvg-js`:

```
cd docs/design/logo/tools
npm install
node finalize.mjs   # zapisuje SVG do docs/design/logo/
node render.mjs     # podglądy PNG (do folderu roboczego)
```

`node_modules/` nie jest commitowane.

## svg2vd.mjs: ikona Androida

Zamienia `icon-foreground.svg` na Android VectorDrawable (etap 3, S3). Obsługuje dokładnie to, czego używa ten plik: klasy CSS, `<g>`, `<use>`, ścieżki M/L/Q/Z, okręgi i transformacje.

```
node svg2vd.mjs ../icon-foreground.svg ../../../../android/app/src/main/res/drawable/ic_launcher_foreground.xml /tmp/flat.svg
```
Tło ikony: `android/app/src/main/res/values/ic_launcher_background.xml` (#7E2222, `--c-oxblood`).
