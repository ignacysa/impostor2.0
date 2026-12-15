# Roadmapa Impostor 2.0

| # | Etap | Status |
|---|---|---|
| 0 | Fundamenty: repo, CLAUDE.md, wtyczki, zasada orchestratora | ✅ gotowe |
| 1 | Kierunek wizualny: styl, paleta, typografia, logo ([plan](01-styl-wizualny.md)) | ✅ zaakceptowany |
| 2 | Projekt gry: ekrany, przepływ, zasady ([plan](02-projekt-gry.md)) | ✅ makiety i specyfikacja logiki zaakceptowane (2026-12-15); do poprawki makieta ekranu głównego (kategorie, „Zeruj punkty”) |
| 2a | Baza haseł: ≥500 haseł w ~10 kategoriach ([plan](02a-hasla.md)) | ✅ 644 hasła po audycie D1, w aplikacji (`words.ts`). D2 i przegląd właściciela odłożone |
| 3 | Scaffolding: Vite, Svelte 5, TS, Vitest, Capacitor ([plan](03-scaffolding.md)) | ✅ gotowe 2026-12-15 |
| 4 | Logika gry (`core/`) z testami ([plan prototypu](04-prototyp.md)) | 🔄 F1 w toku |
| 5 | Ekrany i UI ([plan prototypu](04-prototyp.md)) | 🔄 F1: komponenty w toku |
| 6 | Android: APK, podpisywanie, release w GitHub Actions | ⏳ |
| 7 | Audyt, testy na telefonie, wydanie v2.0.0 | ⏳ |

## Gdzie skończyliśmy (2026-12-15)

**Decyzje właściciela (2026-12-15):** wszystkie 7 rekomendacji przyjęte (zapis w `CLAUDE.md`, `02a-hasla.md`, `02-logika.md`). Dodatkowo: bez Rosji, ubrania poza bazą.

**W toku:** prototyp gry ([04-prototyp.md](04-prototyp.md)), faza F1: P1 (core: typy, RNG, gracze, pula haseł + testy) i P2 (komponenty UI) równolegle.

**Dalej:**
- F2: reszta `core` (runda, głosowanie, punkty, sesja) → F3: stan i zapis → F4: 3 agentów na ekrany → F5: weryfikacja i przejście gry w Playwright;
- odłożone: audyt D2 i przegląd haseł, nowe ikony kategorii (Jedzenie, Zwierzęta, W domu), własny podzbiór czcionek PL, tekstury WebP;
- etap 6: APK w GitHub Actions ([notatki](06-android-notatki.md)).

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
