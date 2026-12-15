# Roadmapa Impostor 2.0

| # | Etap | Status |
|---|---|---|
| 0 | Fundamenty: repo, CLAUDE.md, wtyczki, zasada orchestratora | ✅ gotowe |
| 1 | Kierunek wizualny: styl, paleta, typografia, logo ([plan](01-styl-wizualny.md)) | ✅ zaakceptowany |
| 2 | Projekt gry: ekrany, przepływ, zasady ([plan](02-projekt-gry.md)) | ✅ makiety i specyfikacja logiki zaakceptowane (2026-12-15); do poprawki makieta ekranu głównego (kategorie, „Zeruj punkty”) |
| 2a | Baza haseł: ≥500 haseł w ~10 kategoriach ([plan](02a-hasla.md)) | ✅ 644 hasła po audycie D1, w aplikacji (`words.ts`). D2 i przegląd właściciela odłożone |
| 3 | Scaffolding: Vite, Svelte 5, TS, Vitest, Capacitor ([plan](03-scaffolding.md)) | ✅ gotowe 2026-12-15 |
| 4 | Logika gry (`core/`) z testami ([plan prototypu](04-prototyp.md)) | 🔄 P1 gotowe, P3 prawie: brak testów sesji |
| 5 | Ekrany i UI ([plan prototypu](04-prototyp.md)) | 🔄 P2 w połowie: 13 komponentów, bez karty i zasłony |
| 6 | Android: APK, podpisywanie, release w GitHub Actions | ⏳ |
| 7 | Audyt, testy na telefonie, wydanie v2.0.0 | ⏳ |

## Gdzie skończyliśmy (2026-12-15)

**Decyzje właściciela (2026-12-15):** wszystkie 7 rekomendacji przyjęte (zapis w `CLAUDE.md`, `02a-hasla.md`, `02-logika.md`). Dodatkowo: bez Rosji, ubrania poza bazą.

**Praca przerwana w trakcie F1/F2 prototypu** ([04-prototyp.md](04-prototyp.md)), dalszy ciąg na innym urządzeniu. Żaden agent nie działa, wszystko jest w repo.

### Stan zadań

- **P1 (core: typy, RNG, gracze, pula haseł): gotowe**, testy T01–T12 i T28–T32.
- **P3 (core: runda, głosowanie, punkty, sesja): prawie gotowe.** Kod wszystkich czterech modułów jest napisany. `round`, `voting` i `scoring` mają testy (T19–T27, T33–T42, część T17). `session.ts` razem z `normalizeSession` **nie ma własnych testów**. Zostało:
  - testy T13–T16, T17 (`startBlockers` i `play`), T18 i T43–T48 w nowym pliku `src/lib/core/__tests__/session.test.ts` (komentarz w `scoring.test.ts` już się do niego odwołuje), w tym T46 tabela przejść faza × akcja i T48 niemutowalność każdej publicznej funkcji;
  - przegląd `session.ts` względem `02-logika.md` (1.2 i 3.11).
- **P2 (komponenty UI): w połowie.** Są: Button, CategoryTile, Icon, Medallion, Ornament, Panel, PlayerRow, RoleStamp, ScreenHeader, Stepper, TextField, Toggle, VoteToken, `card.ts` (typy karty), `plural.ts`. **Nikt ich jeszcze nie oglądał w przeglądarce** ani nie porównał z makietami. Zostało:
  - `PlayingCard.svelte` (odwracanie tylko `transform`/`opacity`; treść awersu w DOM tylko wtedy, gdy karta jest odkryta);
  - `HandoffScreen.svelte` („Podaj telefon: <imię>”) i `ConfirmDialog.svelte`;
  - `src/dev/Gallery.svelte` pod `?gallery`, tylko w dev, poza buildem produkcyjnym;
  - zrzuty 360×800 i porównanie z `docs/design/canvas/`.

### Dalej

- dokończyć P3 i P2 (równolegle) → F3: P4 stan, zapis, router, przycisk wstecz → F4: P5–P7 ekrany (3 agentów) → F5: weryfikacja i przejście gry w Playwright;
- odłożone: audyt D2 i przegląd haseł, nowe ikony kategorii (Jedzenie, Zwierzęta, W domu), własny podzbiór czcionek PL, tekstury WebP;
- etap 6: APK w GitHub Actions ([notatki](06-android-notatki.md)).

### Start na nowym urządzeniu

```
git clone https://github.com/ignacysa/impostor2.0.git && cd impostor2.0
npm ci && npm test && npm run check     # Node 24+, w .nvmrc jest 26
```

Claude Code uruchom w folderze repo, żeby wczytał `CLAUDE.md`. Na początek wystarczy: „kontynuuj prototyp według docs/plan/ROADMAP.md”.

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
