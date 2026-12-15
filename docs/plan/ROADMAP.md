# Roadmapa Impostor 2.0

| # | Etap | Status |
|---|---|---|
| 0 | Fundamenty: repo, CLAUDE.md, wtyczki, zasada orchestratora | ✅ gotowe |
| 1 | Kierunek wizualny: styl, paleta, typografia, logo ([plan](01-styl-wizualny.md)) | ✅ zaakceptowany |
| 2 | Projekt gry: ekrany, przepływ, zasady ([plan](02-projekt-gry.md)) | ✅ makiety i specyfikacja logiki zaakceptowane (2026-12-15); do poprawki makieta ekranu głównego (kategorie, „Zeruj punkty”) |
| 2a | Baza haseł: ≥500 haseł w ~10 kategoriach ([plan](02a-hasla.md)) | ✅ 644 hasła po audycie D1, w aplikacji (`words.ts`). D2 i przegląd właściciela odłożone |
| 3 | Scaffolding: Vite, Svelte 5, TS, Vitest, Capacitor ([plan](03-scaffolding.md)) | ✅ gotowe 2026-12-15 |
| 4 | Logika gry (`core/`) z testami | ⏳ |
| 5 | Ekrany i UI | ⏳ |
| 6 | Android: APK, podpisywanie, release w GitHub Actions | ⏳ |
| 7 | Audyt, testy na telefonie, wydanie v2.0.0 | ⏳ |

## Gdzie skończyliśmy (2026-12-15)

**Decyzje właściciela (2026-12-15):** wszystkie 7 rekomendacji przyjęte (zapis w `CLAUDE.md`, `02a-hasla.md`, `02-logika.md`). Dodatkowo: bez Rosji, ubrania poza bazą.

**W toku:**
- etap 2a, faza D1: 4 audytorów równolegle (po 3 kategorie) → `docs/words/audited/<id>.json`; potem D2: jeden audytor na całości (kolizje między kategoriami, świeże oko);
- etap 3 zamknięty: szkielet, style i czcionki, projekt Android, CI. Notatki na etap 6: [06-android-notatki.md](06-android-notatki.md).

**Dalej:**
- faza E: przegląd haseł przez właściciela (artefakt);
- nowe ikony kategorii Jedzenie, Zwierzęta i W domu (obecne przedstawiają hasła Chleb, Lis, Klucze);
- etap 4: logika `core/` z testami według `02-logika.md` (plan do akceptacji);
- dług techniczny: własny podzbiór czcionek PL (teraz 264 KB woff2 latin + latin-ext, cel z STYLE.md ok. 70 KB); tekstury `--tex-paper`/`--tex-wood` (WebP) jeszcze nie istnieją;
- aktualizacja makiety ekranu głównego o finalne kategorie i „Zeruj punkty”;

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
