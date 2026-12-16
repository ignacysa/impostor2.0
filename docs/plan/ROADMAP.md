# Roadmapa Impostor 2.0

| # | Etap | Status |
|---|---|---|
| 0 | Fundamenty: repo, CLAUDE.md, wtyczki, zasada orchestratora | ✅ gotowe |
| 1 | Kierunek wizualny: styl, paleta, typografia, logo ([plan](01-styl-wizualny.md)) | ✅ zaakceptowany |
| 2 | Projekt gry: ekrany, przepływ, zasady ([plan](02-projekt-gry.md)) | ✅ makiety i specyfikacja logiki zaakceptowane (2026-12-15); do poprawki makieta ekranu głównego (kategorie, „Zeruj punkty”) |
| 2a | Baza haseł: ≥500 haseł w ~10 kategoriach ([plan](02a-hasla.md)) | ✅ 644 hasła po audycie D1, w aplikacji (`words.ts`). D2 i przegląd właściciela odłożone |
| 3 | Scaffolding: Vite, Svelte 5, TS, Vitest, Capacitor ([plan](03-scaffolding.md)) | ✅ gotowe 2026-12-15 |
| 4 | Logika gry (`core/`) z testami ([plan prototypu](04-prototyp.md)) | ✅ gotowe 2026-12-15: T01–T48, 134 testy |
| 5 | Ekrany i UI ([plan prototypu](04-prototyp.md)) | ✅ prototyp grywalny 2026-12-15 (przejście w Playwright 360×800); czeka na test właściciela na telefonie |
| 6 | Android: APK, podpisywanie, release w GitHub Actions ([plan](06-android.md)) | ✅ gotowe 2026-12-16: podpisany `v0.1.0-rc.1` w [Releases](https://github.com/ignacysa/impostor2.0/releases/tag/v0.1.0-rc.1) |
| 8 | Poprawki po teście: punkty, topka, ikony kategorii, kolory ról, baza ~1000 haseł ([plan](08-poprawki.md)) | ✅ gotowe 2026-12-17: 14 kategorii, 993 hasła, 14 ikon |
| 7 | Audyt, testy na telefonie, wydanie v2.0.0 ([plan](07-audyt.md)) | 🔄 audyty B1–B3 i poprawki B6 gotowe (2026-12-15); czeka na test na telefonie (B7) i `v2.0.0`. Ikony zrobione w etapie 8; numer rundy i D2 odłożone |

## Gdzie skończyliśmy (2026-12-15, wieczór)

**Prototyp jest grywalny od początku do końca** ([04-prototyp.md](04-prototyp.md), fazy F1–F5 zamknięte).

### Co zrobiono
- **P3:** testy sesji `src/lib/core/__tests__/session.test.ts` (T13–T18, T43–T48, w tym tabela przejść 4 fazy × 16 zdarzeń i niemutowalność). `session.ts` zgodny ze specyfikacją, bez zmian.
- **P2:** `PlayingCard`, `CardReveal` (natywny `<dialog>`, awers w DOM tylko przy odkrytej karcie), `ConfirmDialog`, galeria komponentów pod `?gallery` (tylko dev). Ekran „podaj telefon” nie powstał, bo zastąpił go projekt z 02-projekt-gry.md.
- **P4:** `storage.ts` (rekord `{version: 1, session}`, migracje, kopia nieczytelnych danych, tryb tylko do odczytu dla nowszej wersji), `game.svelte.ts` (`$state.raw`, akcje, karta otwarta tylko w pamięci), `back.ts` (`@capacitor/app` 9.0.2, stos obsługi przycisku wstecz, zamknięcie karty przy zejściu w tło), router w `App.svelte`.
- **P5–P7:** ekrany Główny, Losowanie, Głosowanie i Wyniki według makiet.
- **P8:** `npm test` 134/134, `check` 0/0, startowy JS 45,5 KB gzip, brak zewnętrznych URL. Przejście w Playwright 360×800: 3, 4, 5 i 6 graczy, Jester, Chaos, przeładowanie w trakcie losowania (otwarta karta wraca zablokowana) i głosowania, „Wyniki głosowania”, następna runda, punkty w menu. Bez przecieku hasła, zapytań sieciowych i błędów konsoli. `/code-review`: 6 drobnych uwag, 5 poprawionych (m.in. wstecz na wynikach nic nie robi, kopia nieczytelnych danych nie nadpisuje poprzedniej).

### Otwarte (do decyzji lub na później)
- **Test właściciela na telefonie:** `npm run dev -- --host` i gra w tej samej sieci Wi-Fi.
- Brak numeru rundy w stanie: nagłówki to „Losowanie” i „Wyniki rundy”, a makieta miała „Runda N”. Wymagałoby licznika w `Session` (migracja schematu).
- Głosowanie da się przerwać tylko przyciskiem wstecz Androida, bez przycisku na ekranie (zgodnie ze specyfikacją).
- Lista graczy na ekranie głównym ma 1 kolumnę przy 360 px (w makiecie 2), bo przy 2 kolumnach imiona się łamią.
- Wątpliwości z przeglądu `normalizeSession` (raport P3): Jester nie jest porównywany z `settings.jester`; imię > 20 znaków ze storage zostaje.
- Znaczenie korony na wynikach: makieta oznacza nią topkę, a STYLE.md §6 zwycięzcę. Zostało jak w makiecie.
- Odłożone bez zmian: audyt D2 haseł, nowe ikony kategorii (w prototypie inicjał w medalionie), podzbiór czcionek PL, tekstury WebP, ikona `monochrome`.

### Dalej
- etap 7: test właściciela na telefonie na `v0.1.0-rc.1` (B7, lista w `docs/wydawanie.md`), poprawki, kolejny `rc`, potem `v2.0.0` ([plan](07-audyt.md)).
- przed następnym tagiem: przenieść `docs/ci/release.yml` do `.github/workflows/` (obcinanie nowej linii z sekretów, kontrola odcisku certyfikatu).

### Start na nowym urządzeniu

```
git clone https://github.com/ignacysa/impostor2.0.git && cd impostor2.0
npm ci && npm test && npm run check     # Node 24+, w .nvmrc jest 26
npm run dev                             # gra; galeria komponentów: /?gallery
```

---

## Historia: stan na 2026-12-14

**Gotowe:**
- styl i logo (`docs/design/`)
- plany etapów 2 i 2a
- makiety 5 ekranów (plansza: https://claude.ai/artifact/CCwen19hkb32YtYYwsADiN, kopia w `docs/design/canvas/`)
- specyfikacja logiki (`02-logika.md`)
- research haseł (`docs/words/research/`)

**Czeka na decyzje właściciela (rekomendacje w nawiasach):**

*Kategorie, faza B etapu 2a:*
1. Zestaw kategorii (12 kategorii z `02-kategorie.md`, ok. 620 haseł) czy wariant 10.
2. Muzyka (do rezerwy, ok. 10 legend trafia do Postaci).
3. Prawdziwe osoby w Postaciach (do 40%, bez polityków i influencerów).
4. Alkohol w Jedzeniu i piciu (wcale).

*Logika, `02-logika.md`:*
5. Wszyscy „Pomiń” w pełnym głosowaniu (wygrywają Impostorzy, jak v1).
6. Punkty (nie zerują się same; usunięty gracz traci swoje; przycisk „Zeruj punkty” na ekranie głównym).
7. Przerwana runda (zapis i wznowienie; odkryta karta wraca zablokowana).

**Następny krok po decyzjach:**
- faza C: generowanie haseł, 4 agentów równolegle, po ok. 3 kategorie;
- aktualizacja makiety ekranu głównego o finalne kategorie i „Zeruj punkty”;
- potem etap 3, scaffolding.
