# B2: audyt poprawności (2026-12-15)

**Stan w wersji 2.0.0:** wszystkie trzy uwagi poprawione. P1 i P2: dotknięcia są ignorowane przez 400 ms po zmianie głosującego, odkryciu karty i wejściu na losowanie. P3: `MainActivity` wyłącza miniaturę w ostatnich aplikacjach. Tabela niżej opisuje kod sprzed poprawek.

Przegląd całego `src/` (`/code-review high src`). Logika `core/` jest zgodna ze specyfikacją. Wszystkie trzy problemy dotyczą interakcji na telefonie.

| ID | Waga | Miejsce | Problem | Poprawka |
|---|---|---|---|---|
| P1 | wysoka | `src/screens/Voting.svelte:119` | Podwójne stuknięcie „Pomiń” oddaje pusty głos także za następnego gracza. Pierwsze stuknięcie zapisuje głos, a blok `{#key shownVoter}` od razu renderuje turę następnej osoby. Drugie stuknięcie trafia już w nowy przycisk z nowym `shownVoter`, więc ochrona `notCurrentVoter` go nie zatrzymuje | Blokada wejścia na nowej turze przez ok. 400 ms (`pointer-events: none` do końca animacji `turn-in` albo flaga `ready`) |
| P2 | wysoka | `src/components/CardReveal.svelte:49`, `src/screens/Draw.svelte` | Podwójne stuknięcie karty w siatce odkrywa kartę i od razu ją zamyka i blokuje, bo duża karta leży na środku ekranu, a `close()` działa od pierwszej klatki. Gracz nie zdąży przeczytać hasła. Podobnie podwójne „Graj” może odkryć kartę losowego gracza na nowym ekranie losowania | Ignorować `close()` do końca animacji `pop` (lub przez ok. 400 ms). Siatka bez reakcji na dotyk w czasie animacji rozdania |
| P3 | wysoka (prywatność, do sprawdzenia na urządzeniu) | `src/lib/state/back.ts:78`, `android/.../MainActivity.java` | Odkryta karta może zostać na miniaturze w ostatnich aplikacjach. Android robi zrzut przy pauzie aktywności, zwykle zanim WebView narysuje zakrytą kartę | W `MainActivity`: `setRecentsScreenshotEnabled(false)` (API 33+), na starszych `FLAG_SECURE` |
