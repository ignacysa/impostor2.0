# Etap 2a: baza haseł i kategorii (duże zadanie)

Status: ✅ plan zaakceptowany 2026-12-14. Faza A i B gotowe, w realizacji: faza C (generowanie).

## Cel

Baza, dzięki której gra jest ciekawa za każdym razem: **docelowo ≥ 500 haseł w ok. 10 kategoriach** (≥ 40 na kategorię). Liczby mogą się zmienić po researchu, bo jakość jest ważniejsza niż liczba. Wynik trafia do `src/lib/data/words.ts` i jest wbudowany w APK.

## Co czyni hasło dobrym (hipoteza do sprawdzenia w researchu)

- **Znane każdemu** w grupie 16+ w Polsce. Bez niszowych nazw i bez wiedzy specjalistycznej.
- **Konkretne i „obrazowe”**: daje wiele różnych skojarzeń. Impostor z samą kategorią musi mieć szansę blefować, a gracze nie mogą zdradzić hasła pierwszym skojarzeniem.
- **Odpowiedni dystans w kategorii:** hasła w jednej kategorii nie są do siebie zbyt podobne (np. „Kot” i „Kotek”). Kategoria nie jest też tak szeroka, że Impostor nie ma się czego chwycić.
- **Krótkie:** do 22 znaków, żeby zmieściło się na karcie czcionką ≥ 28 px.
- **Bez wulgaryzmów i treści obraźliwych** w bazie podstawowej. Ewentualna kategoria 18+ to osobna decyzja na później.
- **Poziom trudności:** łatwe, średnie lub trudne. Później posłuży do filtra w ustawieniach.

## Proponowane kategorie (wstępne, do weryfikacji w fazie A)

Z v1 (rozbudowane): Jedzenie i picie · Zwierzęta · Miejsca · Przedmioty · Zawody · Sport · Filmy i seriale · Muzyka · Pojazdy · Kraje i miasta.
Kandydaci na nowe: Postacie (bajki, książki, popkultura) · Polska i polskie klimaty · Święta i wydarzenia · Hobby i czynności.
Wycofane z v1: „Supermoce” (za mało dobrych haseł) i „SGGW” (wewnętrzne żarty, patrz pytanie 2).

## Przebieg (orchestrator)

| Faza | Co | Agenci | Równolegle |
|---|---|---|---|
| **A. Research** | Jak dobierają hasła podobne gry (Spyfall, Undercover, Codenames, polskie gry imprezowe). Które kategorie się sprawdzają, a które nie. Wnioski: kryteria i finalna lista kategorii | 2× `general-purpose` z WebSearch: (1) mechanika i kryteria, (2) przegląd kategorii i list | tak |
| **B. Decyzja** | Właściciel zatwierdza kategorie i kryteria | orchestrator + właściciel | — |
| **C. Generowanie** | Po ~70 kandydatów na kategorię (z zapasem na odsiew), z poziomem trudności. Hasła z v1 jako baza startowa | 4× `general-purpose`, każdy 2–3 kategorie na rozłącznych plikach roboczych | tak (maks. 4) |
| **D. Audyt** | Duplikaty w kategorii i między nimi, pisownia PL, długość, zbyt bliskie pary, niejednoznaczność, ocena trudności, zgodność z kryteriami. Odsiew do ~50–55 na kategorię | 1× audytor (`general-purpose`), potem drugi audytor na wynikach pierwszego (świeże oko) | kolejno |
| **E. Przegląd właściciela** | Interaktywna strona z listą haseł: zostaw, usuń, zmień kategorię lub trudność. Decyzje wracają do bazy | orchestrator (artefakt) + właściciel | — |
| **F. Integracja** | Zapis do `src/lib/data/words.ts` + testy: liczności, unikalność, długość, brak pustych | `unit-testing:test-automator` | — |

Pliki robocze faz C–D trzymamy w `docs/words/` (JSON per kategoria), żeby było widać historię zmian.

## Format danych

```ts
export interface Category { id: string; name: string; icon: string; words: Word[] }
export interface Word { text: string; level: 1 | 2 | 3 }   // 1 łatwe, 2 średnie, 3 trudne
export const CATEGORIES: readonly Category[] = [ /* ... */ ];
```

## Kryteria akceptacji

- ≥ 500 haseł łącznie, każda kategoria ≥ 40 (chyba że właściciel zdecyduje inaczej w fazie B).
- 0 duplikatów, 0 haseł > 22 znaki, 0 wulgaryzmów w bazie podstawowej.
- Każde hasło ma poziom trudności, a rozkład w kategorii wynosi mniej więcej 40/40/20.
- Właściciel przejrzał listę w fazie E.

## Decyzje właściciela (2026-12-14)

1. Lista proponowanych kategorii jest punktem wyjścia. Finalną zatwierdzamy w fazie B.
2. **SGGW i wewnętrzne żarty z v1** nie trafiają do bazy wbudowanej. Ewentualnie wrócą jako przyszła funkcja „własne kategorie”.
3. **Bez kategorii 18+.**

## Decyzje właściciela, faza B (2026-12-15)

Przyjęte rekomendacje z [02-kategorie.md](../words/research/02-kategorie.md):

1. **12 kategorii** z pkt 2.1 (`food`, `animals`, `places`, `home`, `jobs`, `sports`, `vehicles`, `world`, `poland`, `movies`, `characters`, `occasions`), cel ok. 620 haseł.
2. **Muzyka do rezerwy.** Ok. 10 legend muzyki trafia do Postaci.
3. **Prawdziwe osoby w Postaciach do 40%**, bez polityków, postaci religijnych i influencerów.
4. **Bez alkoholu** w Jedzeniu i piciu.
5. **Bez Rosji** w „Dookoła świata” (domyślna rekomendacja researchu, lekki klimat gry).
6. **Ubrania poza bazą.** 13. kategorią w przyszłości będzie raczej rezerwa nr 1 „Internet i technologia”.

Status: faza B zamknięta, faza C (generowanie) w realizacji. Pliki robocze: `docs/words/candidates/<id>.json`.
7. **Chleb, Lis i Klucze zostają** (decyzja 2026-12-15). Zamiast nich zmieniamy ikony kategorii food, animals i home. Zasada: ikona nie przedstawia żadnego hasła ze swojej kategorii (sprawdza to audytor D2 dla wszystkich 12 ikon).
8. **Baza przyjęta po audycie D1** (2026-12-15): 644 hasła w 12 kategoriach. Audyt D2 (przerwany, bez zmian w plikach) i faza E pominięte na rzecz prototypu gry; można do nich wrócić. **Bez hazardu** (Las Vegas, Lotto odrzucone).

## Integracja (faza F)

Źródło prawdy: `docs/words/audited/<id>.json`. Po każdej zmianie: `npm run build:words` (skrypt `scripts/build-words.mjs`) generuje `src/lib/data/words.ts`. Testy liczności, unikalności i długości dochodzą w etapie 4.
