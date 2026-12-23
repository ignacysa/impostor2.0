# Ekrany i przepływ gry

Opis zachowania ekranów, zgodny z kodem wersji 2.0.0. Zmiana zachowania ekranu oznacza zmianę tego pliku.

- Zasady gry (losowanie, topka, punkty, przypadki brzegowe): [logika.md](logika.md).
- Wygląd: [STYLE.md](design/STYLE.md), makiety: `docs/design/canvas/`.
- Kod: `src/screens/`, wybór ekranu według fazy gry: `src/App.svelte`.

## Przepływ

```
Ekran główny ──[Graj]──▶ Losowanie ──[Etap głosowania]──▶ Głosowanie ──▶ Wyniki
     ▲                       │                                │            │
     ├──────[Koniec gry]─────┘                                │            │
     ├──────[„wstecz” + potwierdzenie]────────────────────────┘            │
     └──────────────────────────────[Menu]─────────────────────────────────┘
                                    [Następna runda] ──▶ Losowanie (ci sami gracze)
```

Runda w toku jest zapisywana i wznawiana po ponownym otwarciu gry. Karta, która była wtedy odkryta, wraca zablokowana.

## Ekran główny

Plik: `Main.svelte`. Jedna przewijana kolumna, od góry:

1. **Logo.**
2. **Gracze:** pole imienia z przyciskiem „Dodaj” (działa też Enter) i lista graczy w kolejności dodawania, z przyciskiem usuwania.
   - Puste, zdublowane i dłuższe niż 20 znaków imię jest odrzucane z komunikatem.
   - Gdy ktoś ma punkty, lista je pokazuje i pojawia się „Zeruj punkty” (z potwierdzeniem). Punkty nie zerują się same.
3. **Impostorzy:** od 1 do `max(1, ⌊(gracze − 1) / 2⌋)`, przyciskami − i +. Gdy graczy ubywa, wartość sama się zmniejsza.
4. **Kategorie:** kafelki z ikoną, nazwą i liczbą haseł, które włączają i wyłączają kategorię, oraz skróty „Wszystkie / Żadna”.
5. **Graj:** nieaktywny, dopóki nie ma co najmniej 3 graczy i 1 kategorii. Tekst pod przyciskiem mówi, czego brakuje. Górnego limitu graczy nie ma.
6. **Opcje dodatkowe:** Jester oraz Tryb Chaosu (20% szansy na rundę, że wszyscy są Impostorami).

Gdy zapis w telefonie nie działa, na dole widać ostrzeżenie, że gracze i punkty znikną po zamknięciu gry.

## Losowanie

Plik: `Draw.svelte`, karta: `CardReveal.svelte` i `PlayingCard.svelte`.

- Karty leżą rewersem do góry w 2 kolumnach, a na rewersie jest imię gracza.
- **Pierwsze dotknięcie** powiększa kartę i pokazuje awers: kategorię oraz hasło albo „Jesteś Impostorem”.
- **Drugie dotknięcie** zakrywa kartę i **blokuje ją na stałe**. Ponowne odkrycie jest niemożliwe.
- Przez 400 ms po wejściu na ekran i po odkryciu karty dotknięcia są ignorowane, żeby podwójne stuknięcie niczego nie odsłoniło ani nie zablokowało.
- **Etap głosowania** jest aktywny dopiero, gdy wszystkie karty są zablokowane. Do tego czasu widać, ile kart zostało do odkrycia.
- **Koniec gry** po potwierdzeniu przerywa rundę bez punktów. Gracze i ustawienia zostają.

### Prywatność kart

- Treść awersu jest w DOM tylko wtedy, gdy karta jest odkryta. Animacja zamykania pokazuje sam rewers.
- Przycisk „wstecz” Androida i zejście aplikacji w tło zakrywają i blokują odkrytą kartę.
- W Trybie Chaosu karta wygląda tak samo jak karta Impostora, więc do wyników nikt nie wie, że to Chaos.
- Miniatura w „ostatnich aplikacjach” nigdy nie pokazuje gry (`MainActivity.java`). Na Androidzie starszym niż 13 blokuje to też zrzuty ekranu.

## Głosowanie

Plik: `Voting.svelte`.

- Gracze głosują po kolei. Ekran pokazuje „Głosuje: <imię>”, a do wyboru są wszyscy pozostali gracze.
- Można wskazać najwyżej tylu podejrzanych, ilu jest Impostorów. „Pomiń” oddaje pusty głos.
- Przez 400 ms po zmianie głosującego dotknięcia są ignorowane.
- Oddane głosy są ukryte do ekranu wyników.
- **Wyniki głosowania** po potwierdzeniu pomija pozostałe głosy. Liczą się wtedy tylko oddane, a gdy nie ma żadnego głosu, widać role i hasło, bez zwycięzcy i bez punktów.

## Wyniki

Plik: `Results.svelte`. Zasady: [logika.md](logika.md) 3.9–3.10.

- Ujawnione hasło i kategoria, a pod nimi baner z rozstrzygnięciem: wygrana Graczy, wygrana Impostorów, Tryb Chaosu albo brak głosów. Wygrana Jestera jest dopisana do banera.
- **Topka** ma tyle miejsc, ilu jest Impostorów. Przy remisie na granicy nikt z remisujących nie wchodzi, a baner to wyjaśnia.
- **Punkty:** 1 punkt za każdą wygraną, niezależnie od roli.
- Tabela: gracz, głosy, rola, punkty łącznie i zdobyte w tej rundzie. Topka jest oznaczona koroną.
- **Następna runda** od razu losuje dla tych samych graczy i ustawień. **Menu** wraca do ekranu głównego, a punkty zostają.

## Przycisk „wstecz” Androida

Kod: `src/lib/state/back.ts`. Otwarte okno potwierdzenia zamyka się jako pierwsze. Poza tym:

| Ekran | Działanie |
|---|---|
| Główny | minimalizuje aplikację, nigdy jej nie zamyka |
| Losowanie | zakrywa i blokuje odkrytą kartę, a gdy żadna nie jest odkryta, pyta o koniec rundy |
| Głosowanie | pyta o koniec rundy |
| Wyniki | nic nie robi, wyjście tylko przyciskami na ekranie |
