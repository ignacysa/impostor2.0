# Etap 8: poprawki po teście (2026-12-17)

Zakres zlecony przez właściciela 2026-12-17. Odpowiedzi na pytania doprecyzowujące są w „Decyzjach”.

## Zadania

| # | Zadanie | Pliki | Wykonawca | Status |
|---|---|---|---|---|
| Z1 | 1 punkt za każdą wygraną (Gracze, Impostorzy, Jester) | `core/scoring.ts`, testy, `Results.svelte`, `02-logika.md` | orchestrator (drobna zmiana) | ✅ |
| Z2 | Topka ma zawsze `k` miejsc (tyle, ilu Impostorów); remis na granicy wyklucza całą remisującą grupę; bez dopełniania graczami z 0 głosów | `core/voting.ts` (`computeTopka`, nowe `tiedAtBoundary`), testy T33/T37/T38, `Results.svelte` (wiersz o remisie, legenda „topka: k miejsc”), `02-logika.md` 3.9–3.10 | orchestrator | ✅ |
| Z3 | Usunięcie zdania „Tu pojawią się kolejne opcje.” z „Opcji dodatkowych” | `Main.svelte` | orchestrator | ✅ |
| Z4 | Tekst „Jesteś Impostorem” w kolorze roli Impostora (`--role-impostor`), hasło Jestera w kolorze roli Jestera (`--role-jester`) | `PlayingCard.svelte`, `PlayingCard.test.ts` | orchestrator | ✅ |
| Z5 | Audyt kategorii i haseł, decyzja o zestawie kategorii, cele liczbowe do ok. 1000 haseł | `docs/words/audited/*.json`, `docs/words/research/03-audyt-v2.md` | agent audytu | ✅ 14 kategorii, 15 haseł odrzuconych, 7 przeniesionych |
| Z6 | Generowanie haseł do ok. 1000 według raportu Z5 (równolegle, rozłączne pliki kategorii) | `docs/words/audited/<id>.json` | 6 agentów generatorów | ✅ +366 haseł |
| Z7 | Audyt krzyżowy nowej bazy (unikalność globalna, checklista 01-kryteria §6, zasada ikon) i `npm run build:words` | `docs/words/audited/*.json`, `src/lib/data/words.ts`, `scripts/build-words.mjs` | orchestrator | ✅ 993 hasła, 0 duplikatów; odrzucone Remik (4. gra karciana) i Gry komputerowe (hiperonim) |
| Z8 | Ikony kategorii: sylwetki SVG 24×24 w stylu drzeworytu, na kafelkach kategorii, na awersie karty i na wynikach; ikona nie przedstawia żadnego hasła swojej kategorii | `components/category-icons.ts`, `CategoryIcon.svelte`, `CategoryTile`, `PlayingCard`, `Results` | agent UI + orchestrator | ✅ 14 ikon; przy 16 px słabiej czytelne kości i globus |
| Z9 | Weryfikacja: `npm test`, `npm run check`, budżet JS, Playwright 360×800 | — | orchestrator | ✅ 169 testów, check 0/0, 52,7 KB gzip, przejście z remisem bez błędów i zapytań sieciowych |

## Decyzje (2026-12-17)

- **Punkty:** każda wygrana daje 1 punkt, bez względu na rolę.
- **Remis na granicy topki:** nikt z remisujących nie wchodzi do topki, miejsca zostają puste.
- **Mniej głosowanych niż miejsc:** wolne miejsca zostają puste, gracze z 0 głosami nie trafiają do topki.
- **Ikony:** ikony kategorii (nie osobne ikony haseł).
- **Baza haseł:** audyt kategorii i ich liczba według uznania orchestratora, cel ok. 1000 haseł.

## Skutki uboczne do wiadomości właściciela

- Topka ma najwyżej tyle osób, ilu jest Impostorów, więc Jester w topce zawsze wypycha z niej któregoś Impostora. Jester może więc wygrać już tylko razem z Impostorami, a nie z Graczami.
- Remis na granicy sprzyja teraz Impostorom (wcześniej sprzyjał Graczom). Przy 1 Impostorze i głosach rozłożonych po równo wygrywa Impostor.
- Zapisane wyniki rundy z poprzedniej wersji (gdy ktoś zamknął grę na ekranie wyników) zostają z dawną topką i punktami. Schemat zapisu się nie zmienia, więc migracja nie jest potrzebna.

## Wynik bazy haseł

| Kategoria | Hasła | | Kategoria | Hasła |
|---|---|---|---|---|
| Jedzenie i picie | 95 | | Dookoła świata | 80 |
| Zwierzęta | 85 | | Polskie klimaty | 62 |
| Miejsca | 90 | | Filmy i seriale | 65 |
| W domu | 80 | | Postacie | 80 |
| Zawody | 80 | | Okazje i święta | 53 |
| Sport | 52 | | Technologia i internet (nowa) | 60 |
| Pojazdy | 48 | | Hobby i zabawy (nowa) | 63 |

Razem 993. Sport i Pojazdy skończyły 2 hasła poniżej celu, bo zabrakło dobrych kandydatów. Do przeglądu właściciela (opcjonalnie): Komornik, Sołtys, Kanał Panamski, Koło gospodyń, Hejt, Kryptowaluta; udział polskich tytułów w Filmach spadł do 37%.
