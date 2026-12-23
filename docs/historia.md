# Historia projektu do wersji 2.0.0

Co zrobiono między 2026-12-14 a 2026-12-22 i co świadomie odłożono. Powody decyzji są w „Dzienniku decyzji” w [CLAUDE.md](../CLAUDE.md), a zmiany widoczne dla graczy w [CHANGELOG.md](../CHANGELOG.md).

## Co zrobiono

| Etap | Zakończony | Wynik |
|---|---|---|
| 0. Fundamenty | 12-14 | Repo, stos technologiczny, zasady pracy |
| 1. Styl | 12-14 | Styl karciany, paleta, czcionki, logo trzech błaznów ([STYLE.md](design/STYLE.md)) |
| 2. Projekt gry | 12-15 | Makiety ekranów i specyfikacja logiki ([ekrany.md](ekrany.md), [logika.md](logika.md)) |
| 2a. Baza haseł | 12-15 | 644 hasła w 12 kategoriach po pierwszym audycie ([words/README.md](words/README.md)) |
| 3. Szkielet aplikacji | 12-15 | Svelte 5, TypeScript, Vite, Capacitor, CI |
| 4. Logika | 12-15 | `src/lib/core` z testami T01–T48 |
| 5. Ekrany | 12-15 | Grywalna gra: cztery ekrany, zapis i wznawianie rundy |
| 6. Android | 12-16 | Podpisany APK z GitHub Releases ([wydawanie.md](wydawanie.md)) |
| 7. Audyty | 12-22 | Bezpieczeństwo ([B1](audyt/B1-bezpieczenstwo.md)), poprawność ([B2](audyt/B2-poprawnosc.md)), dostępność ([B3](audyt/B3-dostepnosc.md)), test właściciela na telefonie bez zgłoszonych błędów |
| 8. Poprawki po teście | 12-17 | 1 punkt za wygraną, nowa topka, ikony kategorii, kolory ról, 993 hasła w 14 kategoriach |

## Wydania

| Wersja | Data | Uwagi |
|---|---|---|
| `v0.1.0-rc.1` | 2026-12-16 | pierwsza podpisana wersja testowa |
| `v0.1.0-rc.2` | 2026-12-17 | poprawki z etapu 8 |
| `v2.0.0` | 2026-12-22 | pierwsze pełne wydanie, ten sam kod gry co w `rc.2` |

## Odłożone

Tego nie ma w wersji 2.0.0. To lista faktów, a nie plan: o tym, co wejdzie do wersji 3, decyduje właściciel.

- **Rozgrywka:** numer rundy na ekranie.
- **Wygląd:** faktura kartonu (WebP), lista graczy w 2 kolumnach przy 360 px (jest 1), ikona aplikacji `monochrome`, czytelniejsze ikony kości i globusa przy 16 px, mniejszy podzbiór czcionek.
- **Hasła:** drugi audyt (D2) i przegląd właściciela. Do przejrzenia: Komornik, Sołtys, Kanał Panamski, Koło gospodyń, Hejt, Kryptowaluta.
- **Dane na nowym telefonie (S8):** punkty i gracze nie przenoszą się z kopii zapasowej. Czeka na decyzję właściciela.
- **Zabezpieczenia budowania (B1):** S3 (przypięcie akcji do SHA), S5 (`distributionSha256Sum` Gradle), S10 (`npm ci --ignore-scripts`).
- **Wczytywanie zapisu:** `normalizeSession` nie porównuje Jestera w rundzie z ustawieniem i zostawia imiona dłuższe niż 20 znaków. Dotyczy tylko ręcznie zmienionych danych.

## Dawne plany

Szczegółowe plany etapów usunięto z repo 2026-12-23. Są w historii gita:

```
git ls-tree --name-only v2.0.0 docs/plan/
git show v2.0.0:docs/plan/08-poprawki.md
```
