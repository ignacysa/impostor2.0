# B3: audyt dostępności

Data: 2026-12-15. Zakres: zadanie B3 z [07-audyt.md](../plan/07-audyt.md). Audyt obejmował tylko raport, kod się nie zmienił.
Metoda: build produkcyjny (`npm run build` + `vite preview`) i Chromium z Playwright 1.63 w widoku 360×800, `deviceScaleFactor` 1, pion, `isMobile`, `hasTouch`. Rozegrałem pełną rundę z 4–5 graczami. Użyłem `locator.ariaSnapshot()` i drzewa AX przez CDP (`Accessibility.getFullAXTree`), pomiarów `getBoundingClientRect` i `document.getAnimations()`. Kontrast liczyłem wzorem WCAG 2.x z wartości tokenów.
Zrzuty ekranu leżą poza repo: `/tmp/claude-0/s/457466776164/scratchpad/a11y/shots/`.

## Podsumowanie i werdykt

**Werdykt: przy domyślnej wielkości czcionki dostępność jest dobra. Przy powiększonej czcionce systemowej i z czytnikiem ekranu są braki, które trzeba poprawić przed v2.0.0.**

Co działa dobrze:
- Kontrast wszystkich par tekst/tło przechodzi AA. Najsłabsza para to ember na paper-shade, 4,73:1.
- Wszystkie cele dotyku mają co najmniej 48×48 px.
- Etykiety po polsku są kompletne.
- Prywatność kart w drzewie dostępności jest zachowana: awers jest w drzewie tylko dla karty odkrytej w tej chwili, a tło pod modalem jest wycięte z drzewa.
- Dialogi są natywnymi `<dialog>` z etykietami.
- Przełączniki i żetony mają stan (`role="switch"`/`aria-checked`, `aria-pressed`).
- Ograniczenie ruchu wyłącza obrót karty.

Najważniejsze problemy:
1. **Duża czcionka (200%):** na ekranie Losowania dolny pasek zajmuje 781 z 800 px i zasłania karty. Przycisk „Etap głosowania” zwęża się do kolumny po jednej literze. Rundy nie da się sensownie rozegrać (D1).
2. **Duża czcionka (200%):** na odkrytej karcie pieczątka roli nachodzi na hasło, a kategoria na napis „Twoje hasło”. Hasło łamie się w środku słowa (D2). Tabela wyników jest nieczytelna (D3).
3. **TalkBack:** przy zmianie ekranu, po zamknięciu karty i po oddaniu głosu fokus spada na `<body>`. Nic nie ogłasza nowego ekranu ani nowego głosującego (D7–D9).

Przy 130% (częste ustawienie) gra jest grywalna, ale już widać łamanie słów w środku: „GŁOSOWAN|IA”, „MEN|U”, „Bartłomie|j”, „Maksy|milian” (D5).

> **Zastrzeżenie co do metody (duża czcionka):** powiększenie czcionki systemowej Androida przybliżyłem, ustawiając `document.documentElement.style.fontSize` na 130% i 200%. Skaluje to tylko rozmiary w `rem` i `em`. WebView w Capacitorze stosuje zwykle `WebSettings.textZoom` równy skali czcionki systemu, a ten mechanizm może skalować także rozmiary w `px` i działać inaczej niż zmiana `rem`. Wyniki z punktów D1–D6 są wiarygodne co do kierunku, ale **dokładny wygląd jest do sprawdzenia na urządzeniu**: Ustawienia → Wyświetlacz → Rozmiar czcionki, maksimum oraz około 130%.

## Ustalenia

| ID | Waga | Ekran, plik:linia | Problem (zmierzone) | Poprawka |
|---|---|---|---|---|
| D1 | **wysokie** | Losowanie, `src/screens/Draw.svelte:126-167` (`.bar`, `.actions`, zwłaszcza `:161-163` `flex: 0 0 auto`) | Przy 200% przyklejony pasek `.bar` ma **781 px wysokości przy viewporcie 800 px** i przykrywa całą siatkę kart. Karty są pod paskiem (zrzut `draw-200-viewport.png`, `dbg-draw-200.png`). „Koniec gry” zajmuje szerokość max-content, a „Etap głosowania” dostaje resztę i łamie się **po jednej literze** („E/T/A/P/G/Ł…”). Przy 130% pasek ma 188 px, a etykieta łamie się jako „ETAP GŁOSOWAN\|IA” (`draw-locked-130.png`). | Pozwól przyciskom zawijać się do osobnych wierszy zamiast ściskać drugi:<br>`.actions { flex-wrap: wrap; }`<br>`.actions > :global(.btn:first-child) { flex: 1 1 auto; }`<br>`.actions > :global(.btn:last-child) { flex: 1 1 auto; }`<br>Przy 100% oba nadal mieszczą się w jednym rzędzie (ok. 112 + 170 + 12 ≤ 320 px), przy dużej czcionce każdy dostaje pełną szerokość. Jeśli po tej zmianie pasek nadal będzie za wysoki na urządzeniu, zdejmij `position: sticky` przy dużym tekście za pomocą zapytania kontenerowego w `em` na `.draw` (`container-type: inline-size; @container (max-width: 17em) { .bar { position: static; } }`). |
| D2 | **wysokie** | Odkryta karta, `src/components/PlayingCard.svelte:164-170` (`.large` ze stałym `aspect-ratio`), `:198-209` (`.side` absolutne z `overflow: hidden`), `:472-475` (`.middle { min-height: 0 }`), `:484-491` (`.secret { overflow-wrap: anywhere }`); `src/components/CardReveal.svelte:98-118` | Przy 200% karta ma stały rozmiar 289×495 px, a treść się nie mieści. Kategoria „W domu” nachodzi na „TWOJE HASŁO”, a pieczątka „GRACZ”/„IMPOSTOR” przykrywa hasło. Hasło łamie się w środku słowa: „wycinan\|ki”, „Impost\|orem” (`reveal-word-200.png`, `reveal-impostor-200.png`). To najważniejsza informacja w grze. Przy 130% wszystko jest czytelne (`reveal-word-130.png`). | 1) Po zakończeniu obrotu (klasa `settled`, wtedy 3D jest już wyłączone) pozwól karcie rosnąć w pionie:<br>`.large.settled { aspect-ratio: auto; min-height: calc(var(--card-w) * 12 / 7); }`<br>`.large.settled .inner { position: relative; min-height: inherit; }`<br>`.large.settled .front { position: relative; min-height: inherit; }`<br>`.large.settled .middle { min-height: auto; }`<br>2) W `CardReveal.svelte` w `.reveal` dodaj `overflow-y: auto; justify-content: safe center;`, żeby wyższą kartę dało się przewinąć.<br>3) Ogranicz rozmiar hasła szerokością karty, żeby najdłuższe słowo nie łamało się w środku: `.large { container-type: inline-size; }`, a dalej `.large .secret.l { font-size: min(var(--fs-secret), 15cqi); }`, `.m: min(var(--fs-secret-m), 12cqi)`, `.s: min(var(--fs-secret-s), 10cqi)`, `.xs: min(1.375rem, 8cqi)`. Wartości `cqi` są do dostrojenia, a ich zachowanie przy `textZoom` jest do sprawdzenia na urządzeniu. |
| D3 | **wysokie** | Wyniki, `src/screens/Results.svelte:297` (`--cols`), `:370-378` (`.who`), `:244` (`clip-path` z `padding: 10px 30px`), `:450-453` (`.menu { width: 112px }`), `:487-523` (układ wąski tylko `@media (max-width: 359px)`) | Przy 200% imiona w tabeli mają **jedną literę na wiersz** (kolumna imienia ściśnięta przez głosy, pieczątkę i punkty). Nagłówki „GRACZ” i „GŁOSY” nachodzą na siebie, a „uciekł z topki” biegnie pionowo. Tytuł wstęgi „Impostor wygrywa!” jest ucięty przez `clip-path`. Przycisk „MENU” jest pionowy, a „NAS\|TĘP\|NA\|RU\|ND\|A” łamie się w środku słów (`results-200.png`). Przy 130% widać „MEN\|U” i „Maksy\|milian” (`results-130.png`). | 1) Wąski układ tabeli, który już istnieje (pieczątka pod imieniem), włączaj zapytaniem kontenerowym w `em` zamiast `@media (max-width: 359px)`: `.screen { container-type: inline-size; }` i `@container (max-width: 17em) { … ten sam blok … }`. Przy 100% kontener ma 320 px, czyli ok. 18,8 em, więc wąski układ się nie włącza. Przy 130% (ok. 14,5 em) i na telefonie 320 px (ok. 16,5 em) się włącza.<br>2) Przyciski: `.buttons { flex-wrap: wrap; }`, `.menu { flex: 1 0 auto; width: auto; min-width: 112px; }`, `.next { flex: 999 1 10em; }`.<br>3) Wstęga, w tym samym `@container`: `.banner-icon { display: none; } .banner { padding-inline: 18px; } .banner-text { min-width: 0; } .banner-title { overflow-wrap: break-word; hyphens: auto; }`. |
| D4 | średnie | Główny, `src/screens/Main.svelte:291-295` (`.tiles { grid-template-columns: 1fr 1fr }`), `:248-257` (`.add`); `src/components/Panel.svelte:67-87`; `src/components/Stepper.svelte:60-73` | Przy 200% występują cztery problemy: 1) **przewijanie w poziomie**: `scrollWidth` wynosi **490 px przy 360 px**, bo kolumny `1fr` nie schodzą poniżej szerokości słów „Zwierzęta” i „Dookoła”; 2) pole „Imię gracza” zwęża się do **34×52 px** (cel poniżej 48 px, wpisany tekst niewidoczny); 3) w nagłówku „Kategorie” tekst „12 z 12 · 644 hasła” **nachodzi** na „Wszystkie / Żadna”; 4) opis steppera i przełączników układa się po jednym słowie na wiersz (`main-200.png`). Przy 130% bez nakładania i bez poziomego przewijania (`main-130.png`). | `.tiles { grid-template-columns: repeat(auto-fill, minmax(min(100%, 8rem), 1fr)); }`: dwie kolumny do ok. 110%, potem jedna.<br>`.add { flex-wrap: wrap; } .name { flex: 1 1 10rem; }`: przy dużym tekście „Dodaj” schodzi pod pole.<br>Panel: `.header { flex-wrap: wrap; } .heading { flex: 1 1 10rem; }`.<br>Stepper: `.stepper { flex-wrap: wrap; } .text { flex: 1 1 10rem; }`. To samo dla `.toggle` i `.text` w `Toggle.svelte:49-66`. |
| D5 | średnie | Wiele ekranów: `src/components/Button.svelte:76-79` (`.label { overflow-wrap: break-word }` przy `uppercase` i `letter-spacing: 0.06em`, `:50-52`), `src/components/VoteToken.svelte:93-99`, `src/screens/Voting.svelte:234-237` (`repeat(3, …)`), `src/components/PlayerRow.svelte:54-58` (`anywhere`), `src/components/ScreenHeader.svelte:97-104` (`anywhere`), `src/components/Panel.svelte` (h2) | Słowa łamią się w środku już przy 130%: „ETAP GŁOSOWAN\|IA”, „MEN\|U”, „Bartłomie\|j” na żetonie, „Maksymil\|ian” (`voting-130.png`). Przy 200% jest gorzej: „ZATWIERD\|Ź GŁOS”, „WYNIKI GŁOSOWAN\|IA”, „Losowani\|e”, imiona na żetonach po 2–3 litery („Da\|mia\|n”). Nagłówek panelu „podejrzaneg(o)” wystaje poza kartkę (`voting-200.png`, `draw-locked-200.png`). | Żetony: `.tokens { grid-template-columns: repeat(auto-fill, minmax(min(100%, 5.5em), 1fr)); }`, czyli 3 kolumny przy 100%, 2 przy 130% i 1 przy 200%.<br>W etykietach przycisków, imionach i nagłówkach zamień twarde łamanie na `overflow-wrap: break-word; hyphens: auto;` (jest `lang="pl"`). Usuń `anywhere` z `PlayerRow .name` i `ScreenHeader .title`. To, czy Android WebView ma słownik dzielenia wyrazów dla polskiego, jest **do sprawdzenia na urządzeniu**. Jeśli go nie ma, wystarczą zmiany układu z D1, D3, D4 i siatka żetonów powyżej. |
| D6 | średnie | Siatka kart, `src/screens/Draw.svelte:103` (`--card-grid-h: clamp(160px, …, 188px)`), `src/components/PlayingCard.svelte:248-257` (`.medallion` 78 px), `:272-286` (`.plaque`), `:351-362` (`.seen`) | Wysokość karty w siatce jest w `px` i nie rośnie z tekstem, a `.side` ma `overflow: hidden`. Przy 200% tabliczka z imieniem wychodzi poza kartę i jest ucięta („Bartło\|miej”, „Dami\|an”), a „ZOBACZONO” jest ucięte do „OBACZON” (`draw-locked-200.png`). Przy 130% imiona łamią się jako „Bartłomi\|ej” i „Damia\|n” (`dbg-draw-130.png`). Gracz szuka swojej karty po imieniu, więc to istotne. | `--card-grid-h: clamp(10rem, calc((100dvh - var(--chrome-h)) / min(var(--rows), 3) - 14px), 11.75rem);` (rem rośnie z tekstem). Na karcie: `.grid { container-type: size; }` (wysokość jest jawna) i `@container (max-height: 9em) { .grid .medallion { display: none; } }`, żeby przy dużym tekście zostało miejsce na imię. `.seen { max-width: 100%; overflow-wrap: break-word; }`. |
| D7 | **wysokie** (TalkBack) | Zmiana ekranu, `src/App.svelte:14-22`; nagłówki: `src/components/ScreenHeader.svelte:45` (h1), `src/screens/Results.svelte:92`, brak h1 w `src/screens/Main.svelte:93` | Po „Graj”, „Etap głosowania”, ostatnim głosie, „Menu”, „Następna runda” i „Zakończ” fokus spada na `<body>` (`document.activeElement` = `body` po każdym przejściu). Nie ma regionu `aria-live` ani fokusu na nagłówku, więc użytkownik TalkBack nie wie, że ekran się zmienił. `role="status"` na wstędze wyników (`Results.svelte:105`) jest wstawiany razem z ekranem, a region aria-live wstawiony od razu z treścią zwykle nie jest ogłaszany. | Wspólny attachment, np. `src/components/focus.ts`:<br>`export const focusOnMount: Attachment<HTMLElement> = (el) => { el.focus({ preventScroll: true }); };`<br>Na h1 każdego ekranu dodaj `<h1 tabindex="-1" {@attach focusOnMount}>…</h1>`: w `ScreenHeader` przez prop, np. `focusOnMount?: boolean`, a w `Results.svelte:92` bezpośrednio. Dodaj też styl `h1[tabindex="-1"]:focus { outline: none; }`. TalkBack przeczyta wtedy „Losowanie, nagłówek”, „Głosuje: Ala”, „Wyniki rundy”, a w wynikach użytkownik przejdzie gestem do hasła i wstęgi. To, czy WebView przenosi fokus TalkBack za fokusem DOM na elemencie z `tabindex="-1"`, jest do sprawdzenia na urządzeniu. Zwykle tak. |
| D8 | średnie | Głosowanie, `src/screens/Voting.svelte:96-128` (`{#key shownVoter}`) | Po „Zatwierdź głos” albo „Pomiń” blok `{#key}` niszczy przycisk, który miał fokus, i fokus spada na `body`. Zmiana głosującego („Głosuje: Bartłomiej”) nie jest ogłaszana, a `aria-live` w `.status` jest tworzony od nowa dla każdego głosującego, więc też milczy. | Ten sam attachment co w D7 na h1 wewnątrz `{#key}`: `<ScreenHeader … focusOnMount />`. Blok `{#key}` tworzy nagłówek od nowa dla każdego głosującego, więc fokus i odczyt przejdą na „Głosuje: <imię>” przy każdej zmianie. |
| D9 | średnie | Losowanie, `src/components/CardReveal.svelte:43-50` (`close`), `:52-55` (`finishLeaving`); `src/screens/Draw.svelte:43-53` | Po zakryciu karty (dotknięcie, Enter albo Escape) fokus spada na `body`. Przycisk karty w siatce został zastąpiony slotem, a nowa karta jest zablokowana (`disabled`) i nie przyjmuje fokusu. Dla klawiatury i switch access to „zgubienie się”. Tab z `body` też nie wraca do siatki. | Dodaj do `CardReveal` prop `onclosed?: () => void` i wywołuj go w `finishLeaving()`, po zdjęciu modala (wcześniej tło jest inert). W `Draw.svelte`:<br>`onclosed={() => (document.querySelector<HTMLButtonElement>('.grid .card.hidden') ?? voteButton)?.focus({ preventScroll: true })}`<br>gdzie `voteButton` to przycisk „Etap głosowania” przez `bind:this` (na wrapperze albo przez `data-vote`). Prywatność jest zachowana, bo fokus trafia na rewers albo na przycisk. |
| D10 | niskie | Główny, `src/screens/Main.svelte:127-133`; `src/components/PlayerRow.svelte:101-105` | Po „Usuń <imię>” fokus spada na `body` (zmierzone), bo przycisk znika razem z wierszem. | Po usunięciu ustaw fokus na przycisku „Usuń” w wierszu, który zajął to miejsce, albo na polu imienia: `game.removePlayer(id); await tick(); (list.querySelectorAll<HTMLButtonElement>('.remove')[i] ?? input)?.focus();`. |
| D11 | niskie | Główny, `src/screens/Main.svelte:93-100` | Ekran główny nie ma `h1`, nagłówki zaczynają się od `h2` („Gracze”, „Kategorie”, „Opcje dodatkowe”). Pozostałe ekrany mają `h1`. | Opakuj logo w nagłówek: `<h1><img class="logo" src={logoUrl} alt="Impostor 2.0" … /></h1>`. Opis grafiki można skrócić, bo nazwa gry wystarcza. Ten `h1` jest też celem fokusu z D7 przy powrocie z gry. |
| D12 | niskie | Losowanie, `src/screens/Draw.svelte:31` | Korzeń ekranu to `<section>`, a nie `<main>` jak na pozostałych ekranach, więc na tym ekranie nie ma punktu orientacyjnego „main”. | `<main class="draw">…</main>` (style bez zmian). |
| D13 | niskie | Wyniki, `src/screens/Results.svelte:120-161` | `<p class="legend">` jest dzieckiem elementu z `role="table"`, a dziećmi tabeli ARIA mogą być tylko `row` i `rowgroup`. Na liście tabeli ARIA w Playwright legenda pojawia się jako akapit w tabeli. TalkBack może ją czytać jako część ostatniego wiersza: do sprawdzenia na urządzeniu. | Przenieś legendę za `</section>` i owiń oba elementy w `<div class="sheet">`. Tło, zaokrąglenie i cień przenieś z `.table` na `.sheet`. |
| D14 | niskie | Ruch, `src/components/CardReveal.svelte:138-140` i `:175-180` (`pop`: `scale(0.6)` + `translateY(16px)`); `src/components/ConfirmDialog.svelte:113-128` i `:183-188` (`rise`: `translateY(12px)`) | Przy `prefers-reduced-motion: reduce` obrót karty zastępuje przenikanie (OK), ale dwie animacje dalej przesuwają i skalują, tylko krócej, w 120 ms. Zmierzone przez `getAnimations()`: `pop on div.pop dur=120 props=transform,opacity` i `rise on div.sheet dur=120 props=transform,opacity`. | `CardReveal.svelte`: `@media (prefers-reduced-motion: reduce) { .pop { animation-name: fade-in; } }`, bo keyframes `fade-in` już istnieją.<br>`ConfirmDialog.svelte`: `@media (prefers-reduced-motion: reduce) { .sheet { animation-name: fade-in; } }`. |

## Wycinki drzewa dostępności (ariaSnapshot)

Losowanie, przed odkryciem (bez treści awersu):
```yaml
- heading "Losowanie" [level=1]
- text: 4 graczy · 1 Impostor
- paragraph: Kliknij swoją kartę
- list:
  - listitem:
    - 'button "Karta: Ala. Kliknij, aby odkryć"'
  - listitem:
    - 'button "Karta: Bartłomiej. Kliknij, aby odkryć"'
- paragraph: Zostały 4 karty do odkrycia
- button "Koniec gry"
- button "Etap głosowania" [disabled]
```

Karta odkryta. W drzewie AX z CDP przyciski kart w tle **nie występują** (modal robi je inert), widoczne teksty to tylko treść dialogu:
```yaml
- 'dialog "Karta: Ala"':
  - paragraph: Ala
  - button "Kategoria Polskie klimaty Twoje hasło Mazury Gracz Podaj skojarzenie, ale nie zdradź hasła. Kliknij, aby zakryć i zablokować kartę."
```
CDP, teksty nieignorowane przy odkrytej karcie: `["Ala","KATEGORIA","W domu","TWOJE HASŁO","Świeczka","GRACZ","Podaj skojarzenie, ale nie zdradź hasła.","Kliknij, aby zakryć i zablokować kartę."]`.

Zaraz po zakryciu (animacja wyjścia, 150 ms) dialog pokazuje już tylko rewers. `.front` występuje w DOM 0 razy:
```yaml
- 'dialog "Karta: Ala"':
  - paragraph: Ala
  - 'button "Karta: Ala. Zobaczona i zablokowana" [disabled]'
```

Głosowanie z wybranym żetonem:
```yaml
- 'heading "Głosuje: Ala" [level=1]'
- region "Wybierz jednego podejrzanego":
  - paragraph: Wybrano 1 z 1. Dotknij ponownie, aby odznaczyć.
  - group "Podejrzani":
    - button "Bartłomiej" [pressed]
    - button "Celina" [disabled]
    - button "Damian" [disabled]
```

Główny (fragment), dialog potwierdzenia i wiersz wyników:
```yaml
- group "Impostorzy":
  - 'button "Zmniejsz: Impostorzy" [disabled]'   # aria-disabled, fokus zostaje
  - status: "1"
- button "Jedzenie i picie 63 hasła" [pressed]
- switch "Jester": Jester Wygrywa, gdy trafi do topki głosowania
- dialog "Zakończyć rundę?":
  - heading "Zakończyć rundę?" [level=2]
  - paragraph: Runda zostanie przerwana i nikt nie dostanie punktów. …
  - button "Wróć"
  - button "Zakończ"
- row "w topce Ala 3 głosy Gracz Razem 0"
- row "Damian uciekł z topki 0 głosów Impostor Razem 3 w tej rundzie +3"
```

## Kontrast (WCAG 2.x)

Jako tło stołu przyjąłem najjaśniejszy realny piksel: środek gradientu `#2f2017` z jasnym pasem słojów `rgb(255 226 180 / .025)`, co daje `#34251b`. Winieta tylko przyciemnia brzegi, więc zwiększa kontrast jasnego tekstu. Tło zablokowanej karty to piksel na linii wzoru: `#483524`. Nakładka karty to `rgb(18 11 7 / .82)` na stole, czyli `#18100b`.

**Tekst (próg 4,5:1): wszystkie pary przechodzą.**

| Para | Kontrast |
|---|---|
| on-table `#f2e6cc` / stół `#34251b` | 11,89 |
| on-table-soft `#cdb896` / stół | 7,64 |
| on-table-soft / table-raised `#3b2819` (pasek Losowania, licznik kart) | 7,24 |
| gold-light `#e2bc5c` / stół (kicker, podtytuł, „Pomiń (pusty głos)”) | 8,12 |
| gold-light / nakładka karty (podpowiedź) | 10,36 |
| ink / paper; ink / paper-shade | 13,53; 11,60 |
| ink-soft `#5a4130` / paper; / paper-shade (opisy, punkty, nagłówki tabeli) | 7,60; 6,51 |
| oxblood `#7e2222` / paper; / paper-shade („Zeruj punkty”, „Wszystkie”, błędy, „uciekł z topki”) | 7,93; 6,80 |
| forest `#3e5c37` / paper-shade (pieczątka Gracz, „+3”) | 5,21 |
| plum `#5d3466` / paper-shade (Jester) | 6,77 |
| ember `#9a3e14` / paper-shade (Chaos), **najsłabsza para tekstowa** | 4,73 |
| paper / oxblood; / forest; / ember (przyciski główne, wstęgi) | 7,93; 6,08; 5,52 |
| ink / gold `#c9982f` (żeton, licznik, medalion) | 6,39 |
| on-table-soft / zablokowana karta; gold-light „ZOBACZONO” 14 px / zablokowana karta | 6,02; 6,40 |

**Komponenty UI i fokus (próg 3:1).** Przechodzą:
- ramka pola, kafelek wyłączony i tor przełącznika wyłączonego (ink-faint `#8a7058` / paper): 3,74,
- gałka wyłączona na torze (ink-faint / paper-shade): 3,20, najbliżej progu,
- tor włączony forest i ember na paper: 6,08 i 5,52,
- obwódka gold-light przycisku głównego na oxblood: 5,41,
- korona gold-dark na paper-shade: 4,50,
- pierścień fokusu: oxblood na paper 7,93, na paper-shade 6,80; gold-light na stole 8,12, na table-raised 7,70, na nakładce 10,36.

Trzy pary formalnie mają mniej niż 3:1, ale **nie są błędem**, bo stan lub granicę przenosi inny element:
- przycisk główny oxblood na stole: 1,50. Granicę wyznacza obwódka gold-light (8,12 do stołu);
- rewers karty oxblood na stole: 1,50. Kartę identyfikuje jasna tabliczka z imieniem, ramka i medalion;
- żeton wybrany i niewybrany (gold-light i gold): 1,44. Stan przenoszą pieczęć ✓ (oxblood/paper 7,93), pierścień oxblood i pogrubione imię.

Karta zablokowana na stole (`#3b2819` na `#34251b`) ma 1,05:1, ale jest `disabled`, więc nie podlega 1.4.11. Stan „zobaczona” przenosi pieczęć i napis „ZOBACZONO”.

Przyciski wyłączone (`opacity: .45`), np. „Graj” z kontrastem tekst/lico 3,10, są zwolnione z wymagań WCAG. Obok jest zawsze tekst wyjaśniający (`aria-describedby`).

## Cele dotyku (360×800, 100%)

Zmierzone wszystkie elementy interaktywne, wszystkie mają co najmniej 48×48 px:

| Ekran | Najmniejsze cele |
|---|---|
| Główny | „Usuń <imię>”: 48×48; „Zmniejsz/Zwiększ: Impostorzy”: 48×48; „Żadna”: 55,6×48; „Wszystkie”: 81,2×48; pole imienia: 166×52; „Dodaj”: 112×52; kafelki: 140×60 do 71,8; przełączniki: 288×72,7; „Graj”: 320×60 |
| Losowanie | karty: 153×188; „Koniec gry”: 111,6×56; „Etap głosowania”: 196,4×56 |
| Głosowanie | żetony: 96×108; „Pomiń (pusty głos)”: 320×48; pozostałe: 320×56 |
| Wyniki | „Menu”: 112×56; „Następna runda”: 196×67,4 |

Przy 200% jedyny cel poniżej progu to pole imienia, 34×52 px (D4).

## Duża czcionka: zestawienie

| Ekran | 130% | 200% |
|---|---|---|
| Główny | OK, bez przewijania w poziomie, opis steppera w 3 wierszach | przewijanie w poziomie (490 px), pole 34 px, nakładający się nagłówek (D4) |
| Losowanie | pasek 188 px, „GŁOSOWAN\|IA”, imiona łamane na kartach (D1, D6) | pasek przykrywa ekran, przycisk po jednej literze, imiona ucięte (D1, D6) |
| Karta odkryta | OK | treść nachodzi na siebie, hasło łamane (D2) |
| Dialog potwierdzenia | OK | arkusz przewija się wewnątrz (`overflow-y: auto`), „Zakończ” osiągalny po przewinięciu: OK |
| Głosowanie | „Bartłomie\|j”, „Maksymil\|ian” (D5) | żetony i przyciski łamane w środku słów, h2 wystaje (D5) |
| Wyniki | „MEN\|U”, „Maksy\|milian” (D3) | tabela nieczytelna, wstęga ucięta (D3) |

## Sprawdzone i w porządku

- **`lang="pl"`** na `<html>` (`index.html:2`), `<title>Impostor</title>`. Viewport nie blokuje powiększania (brak `user-scalable=no`).
- **Etykiety po polsku:** każdy element interaktywny ma nazwę dostępną, np. „Karta: Ala. Kliknij, aby odkryć”, „Usuń Ala”, „Zmniejsz: Impostorzy”, „Zwiększ: Impostorzy”. Pole ma `<label>` (ukryty wizualnie), a błąd pola jest w `role="alert"` z `aria-invalid` i `aria-describedby`.
- **Prywatność kart w drzewie dostępności:** w siatce `face={null}`, więc awers nigdy nie trafia do DOM (`.grid .front` = 0, także przy otwartym dialogu). Awers jest w drzewie tylko dla karty odkrytej w tej chwili. Podczas animacji zakrywania dialog ma już tylko rewers. Rewers ma `aria-hidden`, a etykiety stanów „ukryta” i „zablokowana” nie zawierają hasła. Impostor i Chaos dają identyczny DOM. Regiony `aria-live` (licznik kart, status głosu, podpowiedź pod „Graj”) nie zawierają haseł ani ról. Uwaga: przy włączonym TalkBack hasło odkrytej karty zostanie przeczytane na głos. Tego nie da się uniknąć i to sprawa graczy (słuchawki), nie kodu.
- **Dialogi:** oba to natywne `<dialog>` otwierane przez `showModal()`, więc tło jest inert i fokus zostaje w dialogu (Tab krąży w dialogu; w Chromium na komputerze wychodzi też do paska przeglądarki, którego w WebView nie ma).
  - `ConfirmDialog` ma `aria-labelledby` i `aria-describedby`. Fokus startuje na bezpiecznym „Wróć”/„Anuluj”, Escape zamyka, a fokus wraca do przycisku otwierającego (zmierzone: „Koniec gry”).
  - `CardReveal` ma `aria-label="Karta: <imię>"`, fokus trafia na kartę, a Escape zakrywa i blokuje kartę. Brak przywracania fokusu opisuje D9.
- **Stan kontrolek:** przełączniki mają `role="switch"` i `aria-checked`. Kafelki kategorii i żetony mają `aria-pressed`, a żetony ponad limitem `disabled`, co tekst statusu wyjaśnia. Stepper używa `aria-disabled` (fokus nie ucieka), a `<output aria-live="polite">` ogłasza wartość. Dodatkowe teksty „wł.”/„wył.” mają `aria-hidden`, więc stan nie jest czytany podwójnie.
- **Grafika dekoracyjna:** `Icon` bez `label` ma `aria-hidden` i `focusable="false"`. `Ornament`, `Medallion`, romby postępu i obrazki emblematu na karcie (`alt=""`) są ukryte. Korona w wierszu wyników ma etykietę „w topce”, a logo ma opis alternatywny.
- **Nagłówki:**
  - Losowanie: h1 „Losowanie”.
  - Głosowanie: h1 „Głosuje: <imię>”, h2 nazwy panelu.
  - Wyniki: h1 „Wyniki rundy”.
  - Dialogi: h2.
  - Brak h1 na ekranie głównym opisuje D11.
- **Informacja nie tylko kolorem:** role pokazują pieczątki z tekstem, topkę korona z etykietą i złoty pasek, a stan kategorii pokazują ramka (ciągła lub przerywana), medalion i tekst. Wstęga ma zawsze tytuł.
- **Tabela wyników:** `role="table"`, `row`, `columnheader` i `cell`. Liczby mają ukryte dopiski („3 głosy”, „Razem 0”, „w tej rundzie +3”).
- **Kolejność Tab na ekranie głównym** jest zgodna z kolejnością wizualną: pole → Dodaj → Usuń… → stepper → Wszystkie/Żadna → 12 kafelków → Graj → Jester → Tryb Chaosu. Zablokowane karty (`disabled`) są pomijane.
- **Widoczny fokus (`:focus-visible`):** wszędzie 3 px `solid` z odstępem 2 px. Na kartonie oxblood (zmierzone na `.tile`, `.step`, `.remove`, `input` i `[role=switch]`), na stole i w nakładce gold-light. Kontrast w sekcji „Kontrast”. Zrzuty: `focus-tile.png`, `focus-input.png`, `focus-reveal-keyboard.png`.
- **Ruch:** tokeny w `@media (prefers-reduced-motion: reduce)` skracają czasy i zerują `--lift-scale`/`--press-scale`. Obrót karty jest zastąpiony przenikaniem: zmierzone `fade-in on span.side front dur=150 props=opacity` zamiast `flip … props=transform`. Rozdanie kart i wejście głosującego przechodzą na samo przenikanie, a wyniki na `fade` bez opóźnienia. Wyjątki opisuje D14.
- **Brak zapytań sieciowych** w czasie całej rundy (wszystkie żądania do `localhost:4173`).

## Zrzuty (poza repo)

`/tmp/claude-0/s/457466776164/scratchpad/a11y/shots/`:
- 100%: `main-players-100.png`, `draw-100.png`, `reveal-100.png`, `draw-locked-100.png`, `confirm-100.png`, `voting-100.png`, `voting-selected-100.png`, `results-100.png`
- 130%: `main-130.png`, `draw-130.png`, `reveal-word-130.png`, `reveal-impostor-130.png`, `draw-locked-130.png`, `confirm-130.png`, `voting-130.png`, `results-130.png`
- 200%: `main-200.png`, `draw-200.png`, `draw-200-viewport.png`, `dbg-draw-200.png`, `reveal-word-200.png`, `reveal-impostor-200.png`, `draw-locked-200.png`, `confirm-200.png`, `voting-200.png`, `results-200.png`
- fokus: `focus-tile.png`, `focus-input.png`, `focus-reveal-keyboard.png`

Skrypty pomiarowe: `/tmp/claude-0/s/457466776164/scratchpad/a11y/{round,fontscale,contrast,motion,extra}.js`, surowe wyniki w `…/a11y/out/`.

## Stan poprawek (2026-12-15, B6)

Poprawione wszystkie uwagi D1–D14. Weryfikacja orchestratora na buildzie produkcyjnym (z CSP), 360×800, czcionka 100/130/200%: pełna runda z 5 graczami (w tym „Anna-Maria Kowalska”), brak przewijania w bok, brak błędów konsoli i zapytań sieciowych, fokus na nagłówku po każdej zmianie ekranu. Przy 100% wygląd bez zmian. Kompromisy: przy dużej czcionce imiona graczy, imiona na kartach i hasło na karcie zostają mniej więcej w rozmiarze ze 100%, bo ogranicza je szerokość ekranu. Kategorie przechodzą w jedną kolumnę od ok. 110%. **Do sprawdzenia na telefonie:** prawdziwe powiększenie czcionki Androida (`textZoom`) i TalkBack.
