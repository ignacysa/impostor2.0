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
| 7 | Audyt, testy na telefonie, wydanie v2.0.0 ([plan](07-audyt.md)) | 🔄 audyty B1–B3 i poprawki B6 gotowe (2026-12-15), `v0.1.0-rc.2` wydany (2026-12-17); czeka na test na telefonie (B7) i `v2.0.0`. Ikony zrobione w etapie 8; numer rundy i D2 odłożone |

## Gdzie skończyliśmy (2026-12-17)

**Najnowsze wydanie testowe w GitHub Releases:** [`v0.1.0-rc.2`](https://github.com/ignacysa/impostor2.0/releases/tag/v0.1.0-rc.2) (prerelease), plik `impostor-0.1.0-rc.2.apk` z sumą `.sha256`. Zawiera poprawki z etapu 8. Wcześniejsze: `v0.1.0-rc.1` (2026-12-16).

### Co zrobiono od 2026-12-15
- Etap 6: właściciel przeniósł workflow do `.github/workflows/release.yml`, utworzył klucz i środowisko `release` z sekretami, wypchnął tag `v0.1.0-rc.1`.
- Etap 7: audyty B1–B3 i poprawki B6 scalone do `main` (PR #1).
- Etap 8: punktacja, topka, ikony kategorii, kolory ról i baza 993 haseł scalone do `main` (PR #2), wydane jako `v0.1.0-rc.2`.

### Dalej
1. **B7: test właściciela na telefonie** na `v0.1.0-rc.2`, według listy w `docs/wydawanie.md` (sekcja 4), razem z aktualizacją z rc.1 bez utraty graczy i punktów.
2. Przed następnym tagiem właściciel przenosi `docs/ci/release.yml` do `.github/workflows/` (obcinanie nowej linii z sekretów, kontrola odcisku certyfikatu).
3. Błędy z B7 wracają do B6, potem kolejny `rc`.
4. **B8: `v2.0.0`:** `CHANGELOG.md`, README, wpis w dzienniku decyzji, tag (bez prerelease).

### Otwarte (do decyzji lub na później)
- Z audytu B1 (`docs/audyt/B1-bezpieczenstwo.md`): S3 (przypięcie akcji do SHA, co najmniej `gradle/actions`), S5 (`distributionSha256Sum` Gradle, suma do pobrania przez właściciela, bo proxy sesji blokuje gradle.org), S8 (kopia zapasowa i przeniesienie danych na nowy telefon: decyzja właściciela), S10 (`npm ci --ignore-scripts`).
- Z prototypu: lista graczy w 1 kolumnie przy 360 px (w makiecie 2); wątpliwości z przeglądu `normalizeSession` (Jester nie jest porównywany z `settings.jester`, imię > 20 znaków ze storage zostaje).
- Odłożone decyzją właściciela (07-audyt.md): ikona `monochrome`, numer rundy, audyt D2 haseł. Dalej odłożone: podzbiór czcionek PL, tekstury WebP.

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
