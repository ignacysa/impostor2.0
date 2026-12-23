# Baza haseł

**993 hasła w 14 kategoriach**, wbudowane w aplikację. Stan z 2026-12-17.

## Jak zmienić hasła

1. Popraw plik kategorii w `docs/words/audited/<id>.json`. To jedyne źródło prawdy.
2. Uruchom `npm run build:words`. Skrypt `scripts/build-words.mjs` generuje `src/lib/data/words.ts`, którego nie edytujemy ręcznie.
3. Uruchom `npm test`. Warunki bazy sprawdza `src/lib/data/words.test.ts`.

Nowa kategoria wymaga też wpisu w `ORDER` w skrypcie i ikony w `src/components/category-icons.ts`.

## Kategorie

Kolejność w tabeli to kolejność w aplikacji (`ORDER` w skrypcie).

| id | Nazwa | Hasła |
|---|---|---|
| `food` | Jedzenie i picie | 95 |
| `animals` | Zwierzęta | 85 |
| `places` | Miejsca | 90 |
| `home` | W domu | 80 |
| `jobs` | Zawody | 80 |
| `sports` | Sport | 52 |
| `vehicles` | Pojazdy | 48 |
| `world` | Dookoła świata | 80 |
| `poland` | Polskie klimaty | 62 |
| `movies` | Filmy i seriale | 65 |
| `characters` | Postacie | 80 |
| `occasions` | Okazje i święta | 53 |
| `tech` | Technologia i internet | 60 |
| `hobbies` | Hobby i zabawy | 63 |

## Warunki sprawdzane testami

- Co najmniej 950 haseł łącznie i co najmniej 40 w każdej kategorii.
- Żadne hasło się nie powtarza w całej bazie, bez względu na wielkość liter.
- Hasło ma najwyżej 22 znaki, nie jest puste i nie ma spacji na brzegach.
- Poziom to 1 (łatwe), 2 (średnie) lub 3 (trudne). Orientacyjny rozkład w kategorii to 40/40/20, ale testy go nie sprawdzają.
- Każda kategoria ma ikonę.

## Zasady doboru

- Hasło zna każdy w grupie 16+ w Polsce. Jest konkretne i budzi wiele różnych skojarzeń.
- Hasło nie zawiera innego hasła z bazy. Wyjątkiem są tytuły i nazwy własne.
- Bez wulgaryzmów, treści 18+, alkoholu, hazardu i żartów wewnętrznych (SGGW z v1).
- Bez krajów kojarzonych z trwającą wojną lub polityką (np. Rosja).
- W Postaciach najwyżej 40% prawdziwych osób, bez polityków, postaci religijnych i influencerów.
- Ikona kategorii nie przedstawia żadnego hasła z tej kategorii.
- Muzyka i ubrania są poza bazą. Legendy muzyki trafiają do Postaci.

## Foldery

| Miejsce | Zawartość |
|---|---|
| `audited/` | obowiązująca baza, razem z odrzuconymi hasłami i powodami |
| `candidates/` | kandydaci sprzed audytu, tylko historia |
| `research/01-kryteria.md` | kryteria dobrego hasła i checklista (sekcja 6) |
| `research/02-kategorie.md` | wybór pierwszych 12 kategorii |
| `research/03-audyt-v2.md` | rozszerzenie do 14 kategorii, granice kategorii (3.3), pierwszeństwo przy kolizji (3.4) i ikony (4) |
