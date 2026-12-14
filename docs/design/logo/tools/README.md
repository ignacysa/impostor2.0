# Narzędzia logo

Skrypty, którymi agent wygenerował `emblem.svg`, `logo.svg` i `icon-foreground.svg` oraz podglądy PNG. Wymagają Node i `@resvg/resvg-js`:

```
cd docs/design/logo/tools
npm install
node finalize.mjs   # zapisuje SVG do docs/design/logo/
node render.mjs     # podglądy PNG (do folderu roboczego)
```

`node_modules/` nie jest commitowane.
