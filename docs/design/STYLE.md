# Impostor 2.0: przewodnik stylu

Tokeny: [`tokens.css`](tokens.css) (jedyne źródło prawdy, aplikacja importuje je jako `src/styles/tokens.css`). Logo i emblemat błaznów: `docs/design/logo/` (osobne zadanie 1.2).

## 1. Nastrój

Gra wygląda jak talia kart rozłożona na ciemnym stole w karczmie. Wszystko, co ważne, jest wydrukowane na grubym, kremowym kartonie z delikatnym włóknem i wyraźną krawędzią. Klimat to średniowieczni błaźni i tarot: ornamentalne ramki, druk w stylu drzeworytu, woskowa pieczęć. Obsługa jest jednak w pełni współczesna. Tekst jest duży i czytelny, przyciski są oczywiste, a animacje krótkie. Dekoracja nigdy nie konkuruje z hasłem na karcie.

**Tak**
- Ciepła paleta: orzech, karton, atrament w kolorze sepii, bordo, musztarda.
- Jedna metafora fizyczna, czyli karton. Ma grubość (krawędź), cień rzucany na stół i lekko wciska się przy dotyku.
- Ornament tylko na ramkach, nagłówkach i rewersie karty.
- Kolor roli zawsze z podpisem tekstowym i ikoną.
- Hasło na karcie to największy i najczytelniejszy tekst w całej aplikacji.

**Nie**
- Fraktura ani pismo gotyckie w tekście ciągłym i w haśle.
- Gradienty „glossy”, neon, czysta biel (#fff) i czysta czerń (#000).
- Animowane filtry, rozmycia (`backdrop-filter`) i animacja `box-shadow`.
- Różne układy lub kolory dużych powierzchni zależne od roli, bo to zdradza rolę osobom obok (patrz 5.3).
- Ikony z gotowych zestawów w stylu Material. Ikony rysujemy w stylu drzeworytu (patrz 8).

## 2. Paleta

| Token | Nazwa | Hex | Użycie |
|---|---|---|---|
| `--c-table` | Stół (orzech) | `#2A1C14` | tło aplikacji |
| `--c-table-raised` | Blat jaśniejszy | `#3B2819` | panele i pasek akcji na stole |
| `--c-table-edge` | Cień stołu | `#1A110B` | winieta, tylko dekoracja |
| `--c-paper` | Karton | `#F2E6CC` | karta, arkusze, przyciski drugorzędne |
| `--c-paper-shade` | Karton przybrudzony | `#E7D5B0` | żetony graczy, co drugi wiersz tabeli |
| `--c-paper-edge` | Krawędź kartonu | `#D6BE93` | grubość karty, separatory |
| `--c-paper-edge-dark` | Krawędź ciemna | `#B39468` | dolna linia grubości, tylko dekoracja |
| `--c-ink` | Atrament | `#2A1A10` | tekst na kartonie |
| `--c-ink-soft` | Sepia | `#5A4130` | tekst drugorzędny na kartonie |
| `--c-ink-faint` | Popiół | `#8A7058` | **tylko** obramowania i nieaktywne UI, nigdy tekst |
| `--c-oxblood` | Bordo | `#7E2222` | akcja główna (pieczęć), błąd, Impostor |
| `--c-oxblood-deep` | Bordo głębokie | `#5E1717` | krawędź pieczęci, wciśnięcie |
| `--c-gold` | Musztarda | `#C9982F` | żetony głosów, ornament, duże napisy na stole |
| `--c-gold-light` | Złoto jasne | `#E2BC5C` | tekst złoty i focus na stole |
| `--c-gold-dark` | Złoto ciemne | `#7A5812` | ornament i tekst złoty na kartonie |
| `--c-forest` | Las | `#3E5C37` | sukces, przełącznik „wł.”, Gracz |
| `--c-plum` | Śliwka błazna | `#5D3466` | Jester |
| `--c-ember` | Żar | `#9A3E14` | tryb Chaosu |

Warianty `*-light` (`#E8897B`, `#9DBB8C`, `#CDA6D6`, `#EE9A62`) służą do tekstu i ikon ról **bezpośrednio na stole**.

**Kolory ról** (`--role-*`). Na kartonie używamy koloru bazowego jako tekstu, obramowania pieczątki albo wypełnienia pod tekstem w kolorze kartonu. Na stole używamy wariantu `-on-table`.

| Rola | Na kartonie | Na stole | Motyw |
|---|---|---|---|
| Gracz | Las `#3E5C37` | `#9DBB8C` | kaptur/ludzik |
| Impostor | Bordo `#7E2222` | `#E8897B` | maska |
| Jester | Śliwka `#5D3466` | `#CDA6D6` | czapka z dzwoneczkami, wzór arlekina |
| Chaos (tryb) | Żar `#9A3E14` | `#EE9A62` | wir/kości |

Motyw arlekina (romby: bordo, musztarda, las, śliwka) to wyłącznie dekoracja: rewers, Jester, baner Chaosu.

### Kontrast (WCAG 2.x, wzór luminancji względnej; policzone skryptem)

| Tekst / element | Tło | Kontrast | Próg | Gdzie |
|---|---|---|---|---|
| ink | paper | 13.53 | 4.5 | tekst na karcie i arkuszach |
| ink | paper-shade | 11.60 | 4.5 | żetony graczy, wiersze tabeli |
| ink | paper-edge | 9.29 | 4.5 | wciśnięty przycisk kartonowy |
| ink-soft | paper | 7.60 | 4.5 | etykiety, podpowiedzi na karcie |
| ink-soft | paper-shade | 6.51 | 4.5 | opisy w wierszach |
| gold-dark | paper | 5.25 | 4.5 | złote napisy na kartonie |
| oxblood / forest / plum / ember | paper | 7.93 / 6.08 / 7.90 / 5.52 | 4.5 | pieczątka roli, tekst roli |
| ember | paper-shade | 4.73 | 4.5 | baner Chaosu w ustawieniach |
| paper | oxblood | 7.93 | 4.5 | przycisk główny |
| paper | oxblood-deep | 10.53 | 4.5 | przycisk główny wciśnięty |
| paper | forest / plum / ember | 6.08 / 7.90 / 5.52 | 4.5 | wypełnione odznaki ról |
| ink | gold | 6.39 | 4.5 | żeton głosu |
| ink | gold-light | 9.24 | 4.5 | żeton wybrany/podświetlony |
| paper (on-table) | table | 13.31 | 4.5 | tekst na stole |
| paper | table-raised | 11.28 | 4.5 | tekst w pasku akcji |
| on-table-soft `#CDB896` | table / table-raised | 8.55 / 7.24 | 4.5 | tekst drugorzędny na stole |
| gold-light | table / table-raised | 9.09 / 7.70 | 4.5 | złoty tekst na stole, focus |
| gold | table | 6.29 | 4.5 | nagłówki na stole |
| role *-light | table | 6.51–7.86 | 4.5 | nazwy ról na stole (wyniki) |
| ink-faint | paper / paper-shade | 3.74 / 3.20 | 3 (UI) | obramowania pól, tor przełącznika „wył.” |
| gold-light | oxblood | 5.41 | 3 (UI) | złoty rant pieczęci na stole |

Świadomie **nie** używamy: bordo/lasu/śliwki/żaru na stole (1.7–2.8:1), musztardy na kartonie jako tekstu (2.12:1) ani popiołu jako tekstu. Faktura papieru ma krycie ≤ 6%, więc nie obniża kontrastu poniżej progów. Stan `disabled` to `opacity: .45` i brak cienia (WCAG zwalnia go z wymogu kontrastu), ale zawsze z czytelną etykietą przyczyny obok, np. „Dodaj co najmniej 3 graczy”.

**Focus:** pierścień 3 px z odstępem 2 px. Na stole jest złoty (`--focus-ring-on-table`), na kartonie bordowy (`--focus-ring-on-paper`). Kolor zależy od powierzchni **wokół** elementu.

## 3. Typografia

| Rola | Krój | Licencja | Pliki |
|---|---|---|---|
| Display: tytuły, nagłówki kart, **hasło**, imię w „podaj telefon” | **Texturina** (Guillermo Torres, Omnibus-Type) | SIL OFL 1.1 | 1 plik zmienny, `wght` przycięty do 500–800, `opsz` przypięty do 36 |
| Tekst i UI: treść, przyciski, listy, tabele | **Alegreya Sans** (Juan Pablo del Peral, HT Fonts) | SIL OFL 1.1 | 400, 500, 700 (3 pliki statyczne) |

**Dlaczego.** Texturina to krój inspirowany średniowieczną teksturą, ale zaprojektowany jako czytelny. Ma średniowieczny charakter bez fraktury i przy 44 px „Źdźbło”, „Gęślarz” czy „Łąka” czyta się od razu. Alegreya Sans to humanistyczny bezszeryfowy krój o kaligraficznym rodowodzie, który pasuje do Textury i ma kapitaliki (`smcp`, `c2sc`) oraz cyfry tabelaryczne (`tnum`, `lnum`).

**Weryfikacja polskich znaków (nie zgadywana).** Pobrałem pliki TTF z repo `google/fonts`. W `METADATA.pb` obie rodziny mają `latin-ext` i licencję `OFL`. Następnie sprawdziłem `cmap` przez fontTools: wszystkie 18 znaków `ąćęłńóśźżĄĆĘŁŃÓŚŹŻ` mają glify z konturami, a także `„ ” – — … ’`. Wyrenderowałem też próbkę, żeby obejrzeć ogonki i kreski. Kroje odrzucone:
- **Almendra** mimo flagi `latin-ext` **nie ma** 12 z 18 polskich znaków (brak ą ć ę ś ź ż i ich wersalików).
- **Grenze Gotisch** i **Pirata One** mają komplet znaków, ale frakturowe wersaliki (Ł, Ą, Ę) są nieczytelne w haśle.
- **IM Fell English** i **Uncial Antiqua** mają polskie znaki, mimo że metadane podają tylko `latin`. Odpadły przez czytelność i styl.
- **MedievalSharp** jest za cienki do hasła.

**Pliki i podzbiór.** W `src/styles/fonts.css` używamy `@font-face` z `font-display: swap` i lokalnymi plikami WOFF2. Podzbiór to Basic Latin, `ÓóĄąĆćĘęŁłŃńŚśŹźŻż`, `«»·„”’–—…•` i NBSP. Zachowujemy cechy `kern liga locl ccmp mark mkmk case lnum tnum smcp c2sc`. Zmierzone rozmiary po podzbiorze (WOFF1): Texturina ok. 27 KB, każda Alegreya Sans ok. 23 KB. W WOFF2 łącznie wyjdzie szacunkowo ok. 70 KB. Czcionki nie wliczają się do budżetu JS. Do `docs/` lub `src/assets/fonts/` dołączamy plik `OFL.txt` obu rodzin.

**Skala dla 360×800** (rem przy root = 16 px; układ musi przetrwać systemowe powiększenie tekstu 130%):

| Token | px | Krój / waga | Użycie |
|---|---|---|---|
| `--fs-secret` | 44 | Texturina 800, lh 1.1 | hasło ≤ 10 znaków |
| `--fs-secret-m` | 34 | Texturina 800 | hasło 11–14 znaków |
| `--fs-secret-s` | 28 | Texturina 800, może się łamać | 15+ znaków lub kilka słów |
| `--fs-display` | 48 | Texturina 700 | imię na ekranie „podaj telefon” (≤ 2 linie, przy dłuższym 36) |
| `--fs-h1` | 36 | Texturina 700 | wyniki, tytuł ekranu startowego |
| `--fs-h2` | 28 | Texturina 600 | tytuły ekranów |
| `--fs-h3` | 22 | Texturina 600 | kategoria na karcie, sekcje |
| `--fs-body-lg` | 19 | Alegreya Sans 700 (przyciski) / 500 (wiersze) | przyciski, listy |
| `--fs-body` | 17 | Alegreya Sans 400/500, lh 1.45 | tekst |
| `--fs-label` | 15 | Alegreya Sans 500, kapitaliki, `letter-spacing .06em` | etykiety („KATEGORIA”, „TWOJE HASŁO”) |
| `--fs-caption` | 14 | Alegreya Sans 500 | metadane, nigdy informacja kluczowa |

Zasady:
- Texturiny nie używamy poniżej 18 px. Małe etykiety to kapitaliki Alegreya Sans.
- Dobór rozmiaru hasła zależy od długości ciągu (`[...word].length`). Hasło ma `text-wrap: balance`, nie dzielimy go łącznikiem, a `overflow-wrap: anywhere` zostaje tylko jako ostateczność.
- Liczby w tabelach i licznikach mają `font-variant-numeric: lining-nums tabular-nums`.
- Tekst ciągły w Alegreya Sans ma domyślnie cyfry nautyczne. W UI włączamy `lining-nums` globalnie.

## 4. Faktura papieru i grubość karty

| Kryterium | A: kafelek WebP z kanałem alfa (zalecane) | B: SVG `feTurbulence` jako data-URI |
|---|---|---|
| Koszt w runtime | dekodowanie raz, potem tekstura GPU | rasteryzacja filtra przy każdym nowym rozmiarze i skali warstwy. Przy `rotateY` w czasie obrotu i DPR 3 grozi to przycięciem na słabym telefonie |
| Rozmiar | 256×256 px, szum + włókna, ok. 3–6 KB | ok. 0.4 KB |
| Kontrola wyglądu | pełna (można dorysować włókna i plamki) | sam szum, wygląd zależy od silnika |
| Spójność między WebView | identyczna | różnice w implementacjach filtrów |

**Decyzja: A.** Generujemy kafelek **raz, offline** (np. z `feTurbulence` wyrenderowanego do PNG, z ręcznie dodanymi włóknami), zapisujemy jako `src/assets/paper-grain.webp` (alfa, ciemne drobinki, krycie ≤ 6%) i nakładamy tak:

```css
background: var(--tex-paper) 0 0 / var(--tex-paper-size) repeat, var(--c-paper);
```

Bez `background-blend-mode` i bez filtrów. Opcjonalnie analogiczny kafelek słojów drewna `wood-grain.webp` dla stołu plus statyczny `radial-gradient` winiety (`--c-table` → `--c-table-edge` na brzegach).

**Grubość i ramka karty:**
- **Krawędź:** `--shadow-card` to trzy twarde linie 1 px pod spodem (karton → ciemniejszy karton → brąz) plus miękki cień na stół. Cień leży na **statycznym gnieździe karty**, nie na obracanych ściankach, bo przy obrocie cień nie może się obracać.
- **Narożniki:** `--r-card` 14 px (ok. 4.5% szerokości, jak w tarocie).
- **Ramka ornamentalna:** wewnętrzna linia 1.5 px `--c-ink-soft` w odległości `--card-frame-inset` (10 px) od krawędzi i druga, cienka linia 1 px `--c-gold-dark` 4 px dalej. W czterech rogach mały fleuron SVG w `--c-gold-dark`.
- **Talia** (np. na ekranie „podaj telefon”): `--shadow-card-stack` imituje kilka kart pod spodem.

## 5. Anatomia karty

### 5.1 Proporcje (360×800)
Karta ma proporcje **7:12** (tarot), szerokość `--card-w = min(82vw, 62dvh·7/12, 340px)`, czyli ok. 295×506 px na 360×800. Układ ekranu „Karty” od góry:
1. Pasek górny: safe-top + 56 px, z tekstem „Karta 3 z 6” i imieniem gracza.
2. Karta wyśrodkowana.
3. Pasek akcji: 88 px + safe-bottom, z jednym przyciskiem głównym 56 px.

### 5.2 Rewers (wspólny dla wszystkich)
Pole w kolorze bordo z siatką rombów arlekina (romby `--c-oxblood-deep`, linie złote z kryciem 40%). Wzór jest statycznym SVG `<pattern>` (ok. 2 KB, bez filtrów). Na nim podwójna ramka kartonowa i pośrodku kartonowy medalion o średnicy 55% szerokości karty z **emblematem trzech błaznów** w kolorze atramentu. Rewers jest identyczny dla każdego gracza i każdej rundy.

### 5.3 Awers: układ izomorficzny
Każda rola ma **ten sam układ, te same powierzchnie i tę samą długość tekstów w strefach**. Osoba obok nie może rozpoznać roli po kolorze ani kształcie z 2 metrów.

| Strefa (wysokość) | Zawartość |
|---|---|
| Nagłówek (≈ 20%) | etykieta „KATEGORIA” (label, sepia) + nazwa kategorii (h3, atrament) |
| Separator | linia z rombem, gold-dark |
| Środek (≈ 45%) | etykieta „TWOJE HASŁO” + **hasło** (secret, atrament, wyśrodkowane) |
| Dół (≈ 25%) | **pieczątka roli** + jedna linia podpowiedzi (body 15–17 px, sepia) |
| Narożniki | mały emblemat błazna, taki sam dla wszystkich ról (żadnych „pipów” roli) |

- **Gracz:** w środku jest hasło, pieczątka „GRACZ” w kolorze lasu.
- **Impostor:** w strefie hasła jest napis „Jesteś Impostorem” w tym samym kroju, rozmiarze i **kolorze atramentu**. Pieczątka „IMPOSTOR” jest bordowa. Podpowiedź: „Nie znasz hasła. Udawaj, że znasz.”
- **Jester:** pieczątka „JESTER” w kolorze śliwki z drobnym wzorem arlekina wewnątrz ramki pieczątki. Treść strefy hasła zależy od zasad v1 (pytanie otwarte).
- **Chaos:** gdy tryb jest aktywny, karta dostaje identyczny dla **wszystkich** graczy znacznik „Tryb Chaosu” w nagłówku (kolor żaru), więc nie zdradza ról.

**Pieczątka roli:** tekst kapitalikami Alegreya Sans 700, 17 px, w kolorze roli, obramowanie 2 px w kolorze roli, `--r-xs`, obrót −3°, ikona roli 20 px. Jest konturowa, nie wypełniona, bo mała powierzchnia koloru słabiej widać z daleka.

### 5.4 Obrót karty
- **Struktura:** rodzic ma `perspective: var(--card-perspective)`, a `.card__inner` ma `transform-style: preserve-3d`. Dwie ścianki leżą `position:absolute; inset:0` z `backface-visibility:hidden` i `-webkit-backface-visibility:hidden`. Awers ma `rotateY(180deg)`.
- **Odkrycie:** `--dur-flip` 480 ms, `--ease-card`. Keyframes: 0% `rotateY(0) scale(1)` → 50% `rotateY(90deg) scale(var(--lift-scale))` → 100% `rotateY(180deg) scale(1)`. Ciężki karton startuje powoli i ląduje pewnie.
- **Zakrycie:** `--dur-flip-hide` 320 ms (szybciej niż odkrycie, bo chowamy).
- Po zakończeniu (`animationend` plus zapasowy timeout) można zdjąć 3D i pokazać awers płasko, bo niektóre WebView rozmywają tekst w warstwie 3D.

### 5.5 Prywatność: „podaj telefon: <imię>”
1. Awers jest **montowany w DOM dopiero przy starcie odkrycia** i **odmontowany po zakończeniu zakrycia**. Hasło nie istnieje w DOM, gdy karta leży rewersem do góry.
2. Ekran przejściowy jest pełnoekranową, nieprzezroczystą warstwą (`--z-overlay`) na kolorze stołu. Pokazuje tylko: „Podaj telefon”, imię następnego gracza (display 48 px), talię rewersem do góry (`--shadow-card-stack`) i przycisk „Jestem <imię>”. Przejście na ten ekran startuje **wyłącznie ze stanu rewersu**, jako przenikanie `opacity`.
3. Przycisk „wstecz” Androida podczas odkrytej karty **zakrywa ją**, nie nawiguje. Cofnięcie z ekranu przejściowego wraca do rewersu poprzedniej karty, nigdy do awersu.
4. Gdy aplikacja traci widoczność (`visibilitychange` lub `pause` Capacitora), karta zakrywa się natychmiast, bez animacji, a warstwa `--z-privacy` przykrywa ekran. Zalecamy też `FLAG_SECURE`, żeby miniatura w „ostatnich aplikacjach” nie pokazała hasła (pytanie otwarte).
5. Odkrycie wymaga świadomego, dwuetapowego działania: „Jestem <imię>” → rewers → „Odkryj kartę”.

## 6. Komponenty

Wszystkie cele dotyku mają co najmniej `--touch-min` (48 px). Akcje główne i wiersze list mają `--touch-comfort` (56 px). Odstęp między sąsiednimi celami wynosi co najmniej 8 px. Ekrany mają `padding` z `--screen-pad-x` + `--safe-left/right`. Paski górny i dolny dodają `--safe-top` i `--safe-bottom`.

- **Przycisk główny („pieczęć”):** tło bordo, tekst kartonowy, Alegreya Sans 700 19 px wersalikami (`--ls-button`), wysokość 56 px, `--r-md`. Na stole ma złoty rant 1.5 px `--c-gold-light`. Pod licem jest fizyczna krawędź `--btn-edge-h` 4 px w `--c-oxblood-deep` (pseudo-element) i `--shadow-face-highlight`. Wciśnięcie to `translateY(var(--btn-edge-h)) scale(var(--press-scale))` w `--dur-instant`. Animujemy tylko `transform`, a cień się nie zmienia, bo lico zasłania krawędź. Na ekranie jest jeden przycisk główny.
- **Przycisk drugorzędny („kartonik”):** tło `--c-paper` z fakturą, tekst atramentowy, krawędź `--shadow-btn-secondary`, ta sama mechanika wciśnięcia. Na kartonie wariant **„stempel konturowy”**: przezroczysty, obramowanie 2 px atramentem.
- **Przycisk tekstowy:** podkreślony, złoty na stole lub bordowy na kartonie, z polem dotyku 48 px.
- **Żetony graczy (lista):** `--c-paper-shade`, `--r-sm`, wysokość 48 px. Na początku medalion z inicjałem (koło 32 px, atrament na złocie), dalej imię (body-lg 500). Na końcu przycisk „×” z polem 48×48 i `aria-label="Usuń <imię>"`. Dodanie i usunięcie żetonu to `opacity` + `translateY(4px)`, `--dur-fast`.
- **Przełącznik ustawień:** cały wiersz jest celem (min. 56 px), z tytułem (body-lg 500) i opisem (body, sepia). Tor ma 52×32: „wył.” to tor `--c-paper-shade` z obramowaniem `--c-ink-faint`, „wł.” to tor `--c-forest`, a dla Chaosu `--c-ember`. Gałka jest kartonowa i przesuwa się `translateX`, `--dur-fast`. Element ma `role="switch"` i `aria-checked`. Stan pokazuje też etykieta „wł./wył.”, nie tylko kolor.
- **Żetony głosu:** monety 64 px (`--token-size`) w kolorze musztardy, z inicjałami atramentem, cienkim wewnętrznym pierścieniem `--c-gold-dark` i `--shadow-inset` dla pustego slotu. Wybór to bordowa „pieczęć” wciśnięta w monetę: `scale(1.15→1)`, `--ease-stamp`, `--dur-stamp`. Głosowanie jest tajne, więc przy podawaniu telefonu obowiązują zasady z 5.5.
- **Tabela wyników:** arkusz kartonu (`--shadow-sheet`, `--r-md`). Nagłówek to Texturina 22 px. Wiersze mają 48 px i naprzemiennie `paper` / `paper-shade`. Punkty: Alegreya Sans 700 z `tabular-nums`, wyrównane do prawej. Zwycięzca ma koronę i złoty pasek z lewej (4 px `--c-gold-dark`). Rola ujawniona po rundzie to mała pieczątka w kolorze roli.
- **Pola tekstowe:** tło kartonowe, obramowanie 2 px `--c-ink-faint`, `--r-sm`, wysokość 56 px, placeholder w kolorze `--c-ink-soft` (nie popiół). Focus według zasady z sekcji 2.

## 7. Ruch

1. **Ruch ma wagę:** karton jest ciężki. Elementy wchodzą z `--ease-out`, wychodzą z `--ease-in`. Sprężyste przestrzelenie (`--ease-stamp`) mają tylko pieczęcie i żetony.
2. **Tylko `transform` i `opacity`.** Nie animujemy `box-shadow`, `filter`, `background`, `width/height` ani `top/left`.
3. **Czasy:** reakcja na dotyk 90 ms, małe zmiany 150 ms, przejścia ekranów 220–320 ms, obrót karty 480 / 320 ms. Nic dłuższego niż 500 ms.
4. **Przejścia ekranów:** przenikanie i przesunięcie o 12–16 px. Bez przesuwania całych ekranów w bok, żeby nie mignęła treść poprzedniego.
5. **Nie blokujemy:** dotyk w trakcie animacji kończy ją od razu w stanie docelowym. Wyjątek to zakrycie karty, które zawsze kończy się zakryciem.

**`prefers-reduced-motion: reduce`** (Android: „Usuń animacje”): tokeny w `tokens.css` skracają czasy i zerują przestrzelenie oraz uniesienie. Komponent karty dodatkowo **zamienia obrót na przenikanie** ścianek (`opacity`, 150 ms) bez `rotateY`. Przejścia ekranów to samo przenikanie 120 ms. Zasady prywatności z 5.5 obowiązują bez zmian.

## 8. Ikonografia

- Inline SVG, `viewBox="0 0 24 24"` i `fill="currentColor"`. **Styl drzeworytu:** sylwetki wypełnione z „nacięciami” (negatywne linie 1.5–2 px), lekko nieregularne krawędzie, kreskowanie zamiast gradientów, jeden kolor.
- Rozmiary to `--icon-sm` 20, `--icon-md` 24 i `--icon-lg` 32. Emblematy (rewers, ekran startowy) mają 48–120 px i pochodzą z zadania 1.2.
- Zestaw startowy: dodaj gracza, usuń (×), wstecz, ustawienia (zwój), zasady (księga), odkryj (oko), zakryj (zamknięte oko), karta, głos (pieczęć), wynik (korona), czas (klepsydra), Gracz (kaptur), Impostor (maska), Jester (czapka z dzwoneczkami), Chaos (wir/kości).
- Ikony dekoracyjne mają `aria-hidden="true"`. Przycisk z samą ikoną ma `aria-label` po polsku. Ikona nigdy nie jest jedynym nośnikiem stanu ani roli.
- Ścieżki upraszczamy ręcznie: zaokrąglone do 1 miejsca po przecinku, bez metadanych edytora, docelowo poniżej 1 KB na ikonę.

## Pytania otwarte do właściciela

1. **Jester w v1:** czy Jester widzi hasło, czy (jak Impostor) tylko kategorię? Od tego zależy treść środka jego karty.
2. **Chaos w v1:** co dokładnie zmienia tryb Chaosu? Od tego zależy, czy znacznik na karcie jest potrzebny i czy może być wspólny dla wszystkich.
3. **`FLAG_SECURE`:** blokuje zrzuty ekranu i miniaturę w „ostatnich”. Czy blokować zawsze, czy tylko na ekranie kart?
4. **Odkrywanie:** zostajemy przy dwóch stuknięciach („Jestem X” → „Odkryj”), czy wolisz „przytrzymaj, by podejrzeć” (karta widoczna tylko podczas trzymania palca)?
5. **Stół:** ciemny orzech (zalecany) czy ciemnobordowe sukno? Paleta zakłada orzech.
6. **Wordmark:** czy napis „Impostor 2.0” w logo (zadanie 1.2) ma być złożony Texturiną dla spójności, czy rysowany ręcznie?
