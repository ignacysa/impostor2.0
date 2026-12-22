# Etap 7: audyt, dopracowanie i wydanie v2.0.0

Stan wejściowy (2026-12-15): prototyp grywalny, 166 testów, `check` 0/0, startowy JS 45,5 KB gzip. APK buduje się w CI. Do pierwszego wydania testowego `v0.1.0-rc.1` brakuje tylko klucza i sekretów właściciela (etap 6).

## Cel

Grę można bez obaw dać znajomym jako `v2.0.0`:
- kod przeszedł audyt bezpieczeństwa, poprawności i dostępności;
- otwarte sprawy z prototypu są zamknięte albo świadomie odłożone;
- właściciel zagrał na telefonie i zgłoszone błędy są poprawione.

## Zadania

| # | Zadanie | Pliki | Zależy od | Agent |
|---|---|---|---|---|
| B1 | **Audyt bezpieczeństwa.** Cały kod i skrypty CI: obsługa sekretów w `scripts/ci/*.sh` (brak wycieku do logów i artefaktów, sprzątanie keystore), `release.yml` (uprawnienia jobów, przypięte akcje, wyzwalacze z forków), brak zapytań sieciowych, odporność `storage.ts` na zepsute lub wrogie dane | tylko raport, poprawki w B6 | — | skill `security-review` |
| B2 | **Audyt poprawności.** Przegląd całego kodu `src/` pod kątem błędów: przejścia faz, punktacja, wznowienie rundy, przycisk wstecz, prywatność kart | tylko raport, poprawki w B6 | — | skill `/code-review` (high) |
| B3 | **Audyt dostępności.** TalkBack (etykiety, kolejność, ogłaszanie zmian faz), kontrast tokenów, fokus w `<dialog>`, powiększona czcionka systemowa (130–200%) na 360×800, cele dotyku ≥ 48 px. Zrzuty Playwright | raport, potem drobne poprawki w `src/components/**`, `src/screens/**`, `src/styles/**` | — | `ui-design:accessibility-expert` |
| B4 | **Ikony kategorii.** 12 ikon SVG w stylu karcianym zamiast inicjału w medalionie. Zasada z dziennika decyzji: ikona nie przedstawia żadnego hasła ze swojej kategorii (test Vitest porównujący nazwę ikony z bazą haseł). Bez nowych zależności | `src/assets/categories/*.svg`, `src/components/CategoryTile.svelte`, `src/lib/data/categoryIcons.ts` + test | — | `ui-design:ui-designer` |
| B5 | **Ikona `monochrome`.** Warstwa sylwetki logo dla ikon motywowych Androida 13+ | `android/app/src/main/res/mipmap-anydpi-v26/*`, `res/drawable/*` | — | `frontend-mobile-development:mobile-developer` |
| B6 | **Poprawki z audytów i otwartych spraw.** Uwagi z B1–B3. `normalizeSession`: Jester zgodny z `settings.jester`, imię ze storage przycięte do 20 znaków. Opcjonalnie numer rundy (decyzja 1) z migracją storage v1 → v2 i testem migracji | `src/lib/**`, `src/screens/**` | B1–B3 | `javascript-typescript:typescript-pro` (core), `frontend-mobile-development:frontend-developer` (UI) |
| B7 | **Test właściciela na telefonie** (A6 z etapu 6) na `v0.1.0-rc.N`. Lista kontrolna w `docs/wydawanie.md`. Zgłoszone błędy wracają do B6, potem kolejny `rc` | — | sekrety, B6 | właściciel |
| B8 | **Wydanie v2.0.0.** `CHANGELOG.md`, README, wpis w dzienniku decyzji, tag `v2.0.0`. Kontrola: wersja +1 instaluje się na `rc` bez utraty danych | `CHANGELOG.md`, `README.md`, `docs/plan/ROADMAP.md` | B7 | orchestrator |

**Kolejność:**
- B1, B2, B3, B4 i B5 idą równolegle na rozłącznych plikach. B1 i B2 tylko czytają; B3 zmienia pliki dopiero po B4, jeśli zahacza o `CategoryTile`.
- Ciężkie polecenia lokalne: tylko B3 (Playwright).
- B6 po audytach, B7 po B6, B8 na końcu.

## Kryteria akceptacji

1. Audyty B1–B3 mają raporty. Każda uwaga jest poprawiona albo świadomie odłożona z uzasadnieniem w ROADMAP.
2. `npm test` i `npm run check` przechodzą, a startowy JS mieści się w 60 KB gzip.
3. Żadna ikona kategorii nie przedstawia hasła ze swojej kategorii (test).
4. Właściciel przeszedł pełną rundę na telefonie i potwierdził przycisk wstecz i aktualizację bez utraty danych.
5. Release `v2.0.0` z podpisanym APK (nie prerelease).

## Decyzje właściciela (2026-12-15)

1. **Zakres: tylko audyty.** B4 (ikony kategorii) i B5 (ikona `monochrome`) odłożone. W medalionach zostaje inicjał.
2. **Numer rundy: nie.** Zostają nagłówki „Losowanie” i „Wyniki rundy”, bez migracji zapisu.
3. **Przerwanie głosowania: tylko wstecz Androida** (z potwierdzeniem), bez przycisku na ekranie.
4. **Audyt D2 haseł: nie teraz.**
5. **Korona na wynikach:** zostaje jako oznaczenie topki głosowania (rekomendacja, bez sprzeciwu).

Kryterium akceptacji 3 (ikony) nie dotyczy tego etapu.

## Postęp

- 2026-12-15: plan zatwierdzony w zakresie audytów. Start B1–B3.
- 2026-12-15: B2 gotowy (3 uwagi, `docs/audyt/B2-poprawnosc.md`). B1 gotowy (`docs/audyt/B1-bezpieczenstwo.md`): S1 (klucz dostępny dla buildów gałęzi) poprawiony od razu w wariancie wybranym przez właściciela, workflow czeka na przeniesienie.
- 2026-12-15: B3 gotowy (`docs/audyt/B3-dostepnosc.md`, D1–D14). **B6 gotowy:** poprawione P1–P3 (B2), D1–D14 (B3), S1, S4, S6, S7, S9 (B1). Testy 166/166, `check` 0/0, startowy JS 46,3 KB gzip, pełna runda przy czcionce 100/130/200% bez uwag. Otwarte z B1: S3 (przypięcie akcji do SHA), S5 (suma Gradle), S8 (kopia zapasowa, decyzja właściciela), S10. Dalej: B7, czyli test właściciela na telefonie.
- 2026-12-16: `v0.1.0-rc.1` podpisany i opublikowany (etap 6, A5). W `docs/ci/release.yml` czeka poprawka workflow: obcinanie nowej linii z sekretów i kontrola odcisku certyfikatu (`e63ab0d6…b314`). Lista kontrolna B7 dopisana do `docs/wydawanie.md` (sekcja 4). Dalej: B7.
- 2026-12-17: `v0.1.0-rc.2` (z etapem 8) podpisany i opublikowany w GitHub Releases. Poprawka z `docs/ci/release.yml` nadal czeka na przeniesienie do `.github/workflows/`. Dalej: B7 na `rc.2`.
- 2026-12-22: PR #3 scalony, właściciel przeniósł poprawiony workflow do `.github/workflows/`. **B7 gotowy:** właściciel zgłosił, że testy na telefonie poszły sprawnie, bez błędów do poprawy. B8: `CHANGELOG.md`, README i dziennik decyzji przygotowane, zostaje tag `v2.0.0`. S3, S5, S8 i S10 z B1 świadomie odłożone po wydaniu: niska waga lub informacyjne, nie dotyczą działania gry.
