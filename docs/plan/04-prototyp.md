# Etapy 4–5: grywalny prototyp

Status: ✅ grywalny 2026-12-15 (F1–F5 zamknięte, szczegóły i otwarte punkty w [ROADMAP.md](ROADMAP.md)). Start: 2026-12-15 (właściciel: „przejdźmy do budowy prototypu gry”).
Kontrakty: logika [02-logika.md](02-logika.md) (zaakceptowana, 1:1), ekrany [02-projekt-gry.md](02-projekt-gry.md) i makiety `docs/design/canvas/`, styl [STYLE.md](../design/STYLE.md).

## Cel

Pełna rozgrywka na jednym telefonie: ekran główny (gracze, ustawienia, kategorie) → losowanie kart → głosowanie → wyniki → następna runda, z zapisem stanu i wznawianiem. Testujemy w przeglądarce i na telefonie przez `npm run dev -- --host`. Podpisany APK to etap 6.

**Poza prototypem:** ostateczne ikony kategorii (3 do zmiany, decyzja właściciela), tekstury WebP, własny podzbiór czcionek, ikona `monochrome`. W prototypie kategorie mają tymczasowy, neutralny znak (np. inicjał w medalionie).

## Fazy i zadania

| Faza | # | Zadanie | Pliki | Agent |
|---|---|---|---|---|
| F1 | P1 | `core`: `types.ts`, `errors.ts`, `random.ts`, `players.ts`, `words-pool.ts` + helpery testów + testy T01–T12, T28–T32 + testy bazy haseł (liczności, unikalność, długość, poziomy) | `src/lib/core/{types,errors,random,players,words-pool}.ts`, `src/lib/core/__tests__/**`, `src/lib/data/words.test.ts` | typescript-pro |
| F1 | P2 | Zestaw komponentów UI według makiet: przycisk, panel kartonowy, karta do gry (rewers/awers, odwracanie tylko `transform`/`opacity`), przełącznik, licznik ±, wiersz gracza, kafelek kategorii, okno potwierdzenia, nagłówek ekranu. Podgląd komponentów poza buildem produkcyjnym | `src/components/**`, `src/dev/**` | ui-designer / frontend-developer |
| F2 | P3 | `core`: `round.ts`, `voting.ts`, `scoring.ts`, `session.ts` (z `normalizeSession`) + testy T13–T27, T33–T48 | `src/lib/core/{round,voting,scoring,session}.ts`, `src/lib/core/__tests__/**` (nowe pliki) | typescript-pro |
| F3 | P4 | Warstwa stanu: `storage.ts` (wersjonowanie, migracje, try/catch), `game.svelte.ts` (`$state.raw(session)`, akcje, zapis), RNG z `createCryptoRng`; `@capacitor/app` + obsługa przycisku wstecz; router w `App.svelte` z zaślepkami ekranów | `src/lib/state/**`, `src/App.svelte`, `src/screens/*.svelte` (zaślepki), `package*.json` | frontend-developer |
| F4 | P5 | Ekran główny: gracze (dodaj/usuń, walidacja imion), liczba Impostorów, Jester, Chaos, kategorie (wszystkie/żadna), punkty i „Zeruj punkty”, blokady startu, GRAJ | `src/screens/Main.svelte` | frontend-developer |
| F4 | P6 | Ekran losowania: siatka kart 2 kolumny, odkrycie raz i blokada, ekran przejściowy bez przecieku, „Zostały N karty”, przejście do głosowania | `src/screens/Draw.svelte` | frontend-developer |
| F4 | P7 | Głosowanie (kolejni głosujący, limit k, „Pomiń”, „Wyniki głosowania”) i Wyniki (role, hasło, zwycięzca, punkty, następna runda, menu) | `src/screens/Voting.svelte`, `src/screens/Results.svelte` | frontend-developer |
| F5 | P8 | Weryfikacja: `npm test`, `npm run check`, `npm run build`, `check:bundle`; przejście całej rozgrywki w Playwright 360×800 (3 i 6 graczy, Jester, Chaos, wznowienie po przeładowaniu); `/code-review` | — | orchestrator + test-automator |

Zależności: P3 po P1 (typy). P4 po P3. P5–P7 po P2 i P4, równolegle (rozłączne pliki). P2 biegnie od F1 do F3.

## Kryteria akceptacji

1. Wszystkie testy T01–T48 z `02-logika.md` są zaimplementowane i przechodzą; `check` 0/0.
2. Rozgrywka od ekranu głównego do wyników i kolejnej rundy działa w 360×800, bez przecieku karty poprzedniego gracza.
3. Stan przetrwa przeładowanie (gracze, ustawienia, punkty, użyte hasła, runda w toku).
4. JS startowy ≤ 60 KB gzip, brak zewnętrznych URL (`check:bundle`).
5. Przycisk wstecz Androida nie wychodzi przypadkiem z rundy (obsługa w kodzie; test na urządzeniu w etapie 6/7).
