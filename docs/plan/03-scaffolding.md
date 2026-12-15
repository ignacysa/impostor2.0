# Etap 3: scaffolding projektu

Status: ✅ zrealizowany 2026-12-15. Plan zaakceptowany 2026-12-15 (decyzje 1–4 niżej przyjęte, appId `io.github.ignacysa.impostor`, nazwa „Impostor”).
Podstawa: [CLAUDE.md](../../CLAUDE.md) (stos, architektura, zasady), [02-logika.md](02-logika.md) (wymagania tsconfig), [STYLE.md](../design/STYLE.md) i [tokens.css](../design/tokens.css).

## Cel

Pusty, ale kompletny szkielet aplikacji. `npm run dev` pokazuje ekran startowy w stylu karcianym, `npm test` i `npm run check` przechodzą, `npm run build` mieści się w budżecie, a projekt Android z Capacitora jest w repo. Logika gry i ekrany to etapy 4 i 5, tu ich nie piszemy.

## Wersje (sprawdzone w rejestrze npm 2026-12-15)

| Pakiet | Wersja | Uwagi |
|---|---|---|
| Node | **26 LTS** (26.15) | Lokalnie go nie ma. Instalacja przez `brew install node@26`. Zapis w `.nvmrc` i `engines` |
| svelte | 5.61 | runes |
| vite | 8.4 | |
| @sveltejs/vite-plugin-svelte | 7.3 | |
| typescript | **6.0.3**, nie 7.0 | `svelte-check` 4.8 wspiera TS `^6` albo `^7.1`, a najnowsza stabilna to 7.0.2. Podniesiemy, gdy wyjdzie 7.1 |
| svelte-check | 4.8 | |
| vitest | 5.1 | |
| @capacitor/core, cli, android | 9.2 | CLI wymaga Node ≥ 24 |
| @fontsource/texturina, @fontsource/alegreya-sans | najnowsze | Czcionki z npm, wbudowane w paczkę (bez CDN). Tylko podzbiory `latin` + `latin-ext` (polskie znaki) w WOFF2 |

Wersje zapisujemy dokładnie (`save-exact`), a `package-lock.json` commitujemy.

## Zadania

| # | Zadanie | Pliki | Zależy od | Agent |
|---|---|---|---|---|
| S0 | Instalacja Node 26 przez Homebrew, kontrola `node -v` i `npm -v` | system | — | orchestrator |
| S1 | Szkielet Vite + Svelte 5 + TS. **Wszystkie** zależności instalowane od razu (także Capacitor i fontsource), żeby kolejne zadania nie ruszały `package.json`. Struktura katalogów z CLAUDE.md (puste moduły z komentarzem, czym będą). `tsconfig` z `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`. Skrypty `dev`, `build`, `preview`, `test`, `check`. Vitest z jednym testem dymnym w `src/lib/core`. Uzupełnienie sekcji „Polecenia” w CLAUDE.md | `package.json`, lock, `vite.config.ts`, `tsconfig*.json`, `index.html`, `src/main.ts`, `src/App.svelte`, `src/lib/**`, `.nvmrc`, `.gitignore`, `CLAUDE.md` (tylko „Polecenia”) | S0 | `frontend-developer` |
| S2 | Style bazowe: `tokens.css` z `docs/design/` → `src/styles/`, reset, czcionki lokalne (WOFF2, latin + latin-ext), `safe-area-inset-*`, tło stołu. `App.svelte` pokazuje logo i nazwę gry jako ekran-zaślepkę | `src/styles/**`, `src/assets/**`, `src/App.svelte` | S1 | `ui-designer` |
| S3 | Capacitor: `capacitor.config.ts` (appId, nazwa, `webDir: dist`), `npx cap add android`, ikona z `docs/design/logo/icon-foreground.svg`, tylko orientacja pionowa, **usunięte uprawnienie `INTERNET`**. Bez budowania APK lokalnie, bo nie ma Android SDK | `capacitor.config.ts`, `android/**` | S1 | `mobile-developer` |
| S4 | CI: workflow `ci.yml` na push i PR (`npm ci → test → check → build` + kontrola budżetu ≤ 60 KB gzip JS). Release APK to etap 6 | `.github/workflows/ci.yml`, `scripts/check-bundle.mjs` | S1 | `general-purpose` |
| S5 | Weryfikacja: orchestrator sam uruchamia `npm test`, `npm run check` i `npm run build`, sprawdza rozmiar bundla, grep po `http` w `dist/` (brak zapytań sieciowych), zrzut 360×800 przez Playwright, czyta diff | — | S2–S4 | orchestrator |

S2, S3 i S4 idą równolegle, bo mają rozłączne pliki. Wspólny jest tylko `App.svelte`, który zmienia wyłącznie S2.

Wtyczek wshobson nie ma w tej sesji (brak cache), więc zgodnie z CLAUDE.md agenci z tabeli startują jako `general-purpose` z rolą opisaną w briefie. Każdy brief zawiera: *Svelte 5 z runes, TypeScript strict, nie React*.

## Kryteria akceptacji

1. `npm ci && npm test && npm run check && npm run build` przechodzą na czysto lokalnie i w CI.
2. JS na starcie ≤ 60 KB gzip (zaślepka będzie dużo mniejsza).
3. `dist/` nie zawiera odwołań do zewnętrznych hostów (czcionki i ikony lokalne).
4. Ekran-zaślepka wygląda zgodnie ze `STYLE.md` na 360×800 w pionie, polskie znaki renderują się czcionkami projektu.
5. `android/` jest w repo, manifest nie ma `INTERNET`, `appId` jest ustawiony.
6. `core/` ma test dymny, a import Svelte lub DOM w `core/` nie przechodzi kontroli typów (osobny `tsconfig` dla `core` bez `lib: dom`).

## Decyzje do akceptacji (rekomendacje w nawiasach)

1. **Instalacja Node na Macu przez Homebrew** (tak, `node@26`, LTS).
2. **TypeScript 6.0 zamiast 7.0** do czasu wydania TS 7.1 (tak).
3. **`appId` aplikacji Android:** `io.github.ignacysa.impostor` (rekomendacja). Po pierwszym wydaniu `appId` nie da się zmienić bez utraty aktualizacji, więc wybieramy go teraz.
4. **Nazwa pod ikoną na telefonie:** „Impostor” (rekomendacja) albo „Impostor 2.0”.

## Wynik (2026-12-15)

Wszystkie kryteria spełnione, zweryfikowane przez orchestratora od czystego `npm ci`: test dymny, `check` 0/0, build OK, JS startowy 11,7 KB gzip, `check:bundle` bez zewnętrznych hostów, `cap sync android` OK, manifest bez `INTERNET`, zrzut 360×800 zgodny ze STYLE.md.

Odstępstwa i dług:
- Czcionki: gotowe podzbiory Fontsource latin + latin-ext (264 KB woff2, pierwszy ekran ok. 127 KB) zamiast własnego podzbioru PL (~70 KB). Texturina jako 3 pliki statyczne (600/700/800), nie zmienny krój.
- Tokeny `--tex-paper` i `--tex-wood` wykomentowane do czasu powstania plików WebP; tło stołu z gradientów CSS.
- Ikona: tło #7E2222 (oxblood), brak warstwy `monochrome`. Konwerter: `docs/design/logo/tools/svg2vd.mjs`.
- `core/` blokuje importy pakietów przez `paths` na zaślepkę (słaby punkt: sam `import 'pkg'` dla efektu ubocznego nie jest wykrywany).
- Ryzyka na etap 6: [06-android-notatki.md](06-android-notatki.md).
