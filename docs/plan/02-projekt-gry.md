# Etap 2: projekt gry (ekrany, przepływ, zasady)

Status: ✅ zaakceptowany 2026-12-14. W realizacji: 2.1, 2.2.
Styl wizualny: [STYLE.md](../design/STYLE.md), tokeny: [tokens.css](../design/tokens.css).

## Przepływ

```
Ekran główny ──[GRAJ]──▶ Losowanie ──[Etap głosowania]──▶ Głosowanie ──▶ Wyniki
     ▲                       │                               │             │
     └──────[Koniec gry]─────┘           [Wyniki głosowania] ┘             │
     └──────────────────────────────[Menu]─────────────────────────────────┘
                                     [Następna runda] ──▶ Losowanie (ci sami gracze)
```

## Ekran 1: główny (ustawienia gry)

Układ od góry do dołu, jedna przewijana kolumna na stole (tło orzechowe), sekcje na arkuszach kartonu:

1. **Logo** (`logo.svg`): emblemat trzech błaznów ze wstęgą „IMPOSTOR 2.0”, ok. 45% wysokości ekranu przy pierwszym uruchomieniu. Przy przewijaniu nie jest przyklejone.
2. **Pole imienia** + przycisk „Dodaj” (lub Enter na klawiaturze). Puste i zdublowane imiona są odrzucane z komunikatem, a limit to 20 znaków.
3. **Lista graczy**: żetony z inicjałem, imieniem i „×” do usunięcia. Kolejność jest taka jak przy dodawaniu. Lista zapisuje się lokalnie i przetrwa restart.
4. **Suwak liczby Impostorów**: od 1 do `max(1, ⌊(gracze − 1) / 2⌋)`, z wartością pokazaną obok. Gdy graczy ubywa, wartość sama się zmniejsza.
5. **Kategorie**: siatka przycisków-kafelków (2 kolumny) z nazwą, ikoną i liczbą haseł. Każdy kafelek włącza lub wyłącza kategorię, a nad siatką jest skrót „Wszystkie / Żadna”. Musi być włączona co najmniej 1 kategoria.
6. **GRAJ**: przycisk główny („pieczęć”). Jest nieaktywny, dopóki nie ma ≥ 3 graczy i ≥ 1 kategorii, a pod nim widać podpowiedź, czego brakuje.
7. **Opcje dodatkowe** (przełączniki):
   - **Jester:** gra z Jesterem lub bez niego.
   - **Tryb Chaosu:** w każdej rundzie 20% szansy, że wszyscy są Impostorami.
   - Miejsce na przyszłe opcje.

## Ekran 2: losowanie (karty graczy)

- Po kliknięciu GRAJ gra losuje kategorię, hasło i role, po czym **karty pojawiają się w 2 kolumnach**. Rewersem do góry każda karta pokazuje **imię gracza**, a karty „rozdają się” jedna po drugiej z krótką animacją.
- **Pierwsze kliknięcie karty:** karta się obraca (rotateY) i **powiększa na środek ekranu**, pokazując awers z kategorią, hasłem lub informacją „Jesteś Impostorem” i pieczątką roli. Reszta ekranu jest przyciemniona.
- **Drugie kliknięcie:** karta obraca się z powrotem, wraca na swoje miejsce w siatce i zostaje **zablokowana**. Rewers dostaje woskową pieczęć „ZOBACZONO”, a kartę trudno pomylić z nieodkrytą. Ponowne odsłonięcie jest **niemożliwe**.
- Przycisk „wstecz” Androida przy odkrytej karcie ją zamyka i blokuje, tak jak drugie kliknięcie. Gdy aplikacja schodzi w tło, odkryta karta zamyka się i blokuje.
- Hasło jest w DOM tylko wtedy, gdy karta jest odkryta. To zasada prywatności z STYLE.md 5.5.
- **Na dole są 2 przyciski:**
  - **Etap głosowania** (główny)
  - **Koniec gry** (drugorzędny): wraca do ekranu głównego z zachowanymi graczami i ustawieniami. Pyta o potwierdzenie, bo przerywa rundę.

> Ten projekt zastępuje z STYLE.md 5.5 ekran przejściowy „podaj telefon” i dwuetapowe odkrywanie. Aktualizację STYLE.md robimy w ramach etapu 5.

## Ekran 3: głosowanie (zasady z v1, styl 2.0)

- **Głosowanie jest sekwencyjne**, w kolejności graczy. Ekran pokazuje „Głosuje: <imię>” i listę pozostałych graczy jako żetony do wyboru (bez siebie).
- Każdy wybiera **maksymalnie tylu podejrzanych, ilu jest Impostorów**. Przyciski to „Zatwierdź głos” i „Pomiń” (pusty głos).
- **Tablica aktualnych głosów jest ukryta** do ekranu wyników (zmiana względem v1).
- **Wyniki głosowania**: przycisk pod głosowaniem, który **pomija pozostałe głosy** i od razu przechodzi do wyników z ujawnieniem ról. Przydaje się, gdy grupa głosowała na głos lub palcem.

## Ekran 4: wyniki (zasady z v1)

- **Ujawnienie hasła i kategorii.**
- **Topka:** `impostorCount` graczy z największą liczbą głosów. Remis na granicy wciąga wszystkich remisujących, a gracz z 0 głosów nigdy nie jest w topce.
- **Rozstrzygnięcie:**
  - Wszyscy Impostorzy w topce: **Gracze wygrywają**, każdy Gracz dostaje +2 pkt.
  - W przeciwnym razie **wygrywają Impostorzy**, a każdy Impostor dostaje +3 pkt.
  - Jester w topce: **Jester wygrywa**, +3 pkt. Może wygrać razem z Graczami.
  - **Tryb Chaosu:** wszyscy byli Impostorami, nikt nie znał hasła i nikt nie wygrywa.
- **Tabela:** imię, liczba głosów, rola (pieczątka), oznaczenie topki i **punkty łącznie** w sesji.
- **Przyciski:** „Następna runda” (ci sami gracze i ustawienia, od razu losowanie) oraz „Menu”.

## Zasady losowania (z v1, poprawione)

- Kategoria jest losowana spośród włączonych, a hasło spośród **nieużytych** w tej kategorii (pamięć lokalna, reset po wyczerpaniu puli).
- Role są przydzielane tasowaniem Fisher–Yates na `crypto.getRandomValues`. Impostorów jest `impostorCount`. Jester jest wtedy, gdy opcja jest włączona i zostaje gracz poza Impostorami.
- **Jester zna hasło** (jak w v1).
- **Chaos:** gdy opcja jest włączona, 20% na rundę. Wszyscy dostają rolę `chaos` i nie znają hasła, a karta pokazuje „Jesteś Impostorem”, więc nikt nie wie, że to Chaos, do wyników.

## Model danych (szkic dla `core/types.ts`)

```ts
type Role = 'player' | 'impostor' | 'jester' | 'chaos';
interface Player { id: string; name: string }
interface Settings { impostorCount: number; categories: string[]; jester: boolean; chaos: boolean }
interface Round {
  category: string; word: string; chaos: boolean;
  roles: Record<string, Role>;          // playerId → rola
  seen: Record<string, boolean>;        // karta odkryta i zablokowana
  votes: Record<string, string[]>;      // voterId → podejrzani
  skippedToResults: boolean;
}
interface Session { players: Player[]; settings: Settings; scores: Record<string, number>; usedWords: Record<string, string[]> }
```

## Zadania etapu

| # | Zadanie | Agent | Wynik |
|---|---|---|---|
| 2.1 | Makiety 4 ekranów na planszy stylu (390×844) | `ui-design:ui-designer` | artboardy: Główny, Losowanie (siatka + karta powiększona + zablokowana), Głosowanie, Wyniki |
| 2.2 | Specyfikacja logiki: przypadki brzegowe, tabela punktacji, testy akceptacyjne | `javascript-typescript:typescript-pro` | `docs/plan/02-logika.md` z listą przypadków do testów |
| 2.3 | Baza haseł | wg planu [02a-hasla.md](02a-hasla.md) | `src/lib/data/words.ts` |

2.1 i 2.2 mogą iść równolegle. 2.3 to osobny, duży strumień pracy.

## Decyzje właściciela (2026-12-14)

1. **„Wyniki głosowania” przy pominiętych głosach:** gdy oddano ≥ 1 głos, liczymy normalnie z oddanych głosów. Gdy nie oddano żadnego, pokazujemy tylko role i hasło, bez zwycięzcy i bez punktów.
2. **„Etap głosowania”** jest aktywny dopiero, gdy wszystkie karty są zablokowane. Do tego czasu widać „Zostały N karty”.
3. **Tablica aktualnych głosów** jest ukryta do wyników.
4. **Liczba graczy:** minimum 3, **bez górnego limitu**. Siatka 2 kolumn przewija się.
