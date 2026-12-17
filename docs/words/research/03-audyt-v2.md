# Audyt v2: zestaw kategorii i cel ok. 1000 haseł

Data: 2026-12-17. Zadanie Z5 z `docs/plan/08-poprawki.md`. Źródło prawdy: `docs/words/audited/*.json`.
Kryteria: `01-kryteria.md` (checklista §6, rubryka §3, zakazane pary §4). Granice kategorii: `02-kategorie.md` (zmiany w pkt 3 niżej).

**Wynik w skrócie:** 14 kategorii (12 dotychczasowych + **Technologia i internet** i **Hobby i zabawy**). Po audycie jest **629 haseł** (644 − 15 odrzuconych). Cel to **999**, więc generatorzy dopisują **370**. Zmieniono 7 motywów ikon.

## 1. Kategorie

| id | Nazwa | Werdykt | Przed | Po audycie | Cel | Dopisać | Ikona (pole `icon`) |
|---|---|---|---|---|---|---|---|
| food | Jedzenie i picie | zostaje (1 poprawka poziomu) | 63 | 63 | **95** | 32 | Skrzyżowane widelec i łyżka *(było: Bochenek chleba)* |
| animals | Zwierzęta | zostaje (1 poprawka poziomu) | 59 | 59 | **85** | 26 | Odcisk łapy *(było: Głowa lisa)* |
| places | Miejsca | zostaje z poprawkami | 57 | 55 | **90** | 35 | Drogowskaz (bez zmian) |
| home | W domu | zmiana granic: elektronika osobista do `tech` | 54 | 50 | **80** | 30 | Domek z kominem *(było: Stary klucz)* |
| jobs | Zawody | zostaje z poprawkami | 54 | 53 | **80** | 27 | Teczka *(było: Młotek)* |
| sports | Sport | zostaje z poprawkami | 50 | 46 | **54** | 8 | Puchar *(było: Piłka)* |
| vehicles | Pojazdy | zostaje z poprawkami | 45 | 42 | **50** | 8 | Koło od wozu (bez zmian) |
| world | Dookoła świata | zostaje (1 poprawka pisowni) | 51 | 51 | **80** | 29 | Globus (bez zmian) |
| poland | Polskie klimaty | zmiana granic: czynności i zabawy do `hobbies` | 50 | 46 | **62** | 16 | Kogut z wycinanki łowickiej (bez zmian) |
| movies | Filmy i seriale | zostaje | 50 | 50 | **65** | 15 | Klaps filmowy (bez zmian) |
| characters | Postacie | zostaje z poprawkami | 65 | 64 | **80** | 16 | Maska teatralna *(było: Korona)* |
| occasions | Okazje i święta | zostaje z poprawkami | 46 | 43 | **53** | 10 | Prezent z kokardą *(było: Tort ze świeczkami)* |
| tech | Technologia i internet | **nowa** (rezerwa nr 1) | 0 | 4 | **60** | 56 | Żarówka |
| hobbies | Hobby i zabawy | **nowa** (rezerwa nr 2) | 0 | 3 | **65** | 62 | Dwie kości do gry |
| | **Razem** | | **644** | **629** | **999** | **370** | |

Żadnej kategorii nie usuwam. Każda z 12 działa w tej mechanice: nazwa jest jednoznaczna, a gracz wymienia z głowy ≥ 20 członków. Najsłabsze są Pojazdy i Okazje (dużo bliskich par), ale mają wyraźną tożsamość. Dlatego tylko lekko rosną.

**Muzyka** zostaje w rezerwie, bo tak zdecydował właściciel 2026-12-15. **Przyroda i pogoda** też zostaje w rezerwie: nakłada się na Miejsca (Las, Wulkan, Jaskinia), a zjawiska pogodowe dają za mało haseł. **Rośliny** odrzucam, bo kwiaty tworzą jeden wielki klaster (kolorowe, ogród, bukiet), w którym łatwo blefować.

### Uzasadnienie celów

Zasada A1 §2: populacja znanych członków ma być wielokrotnie większa niż liczba haseł. Kategorie szerokie dostają 80–95 haseł, wąskie zostają przy ok. 50.

| Kategoria | Cel | Dlaczego |
|---|---|---|
| food | 95 | Kilkaset znanych potraw, produktów, owoców, warzyw i napojów. Największa przestrzeń |
| places | 90 | Ok. 200 typów miejsc (miasto, usługi, przyroda, wieś, rozrywka) |
| animals | 85 | 150–200 zwierząt znanych każdemu. Ogranicza nas limit bliskich par (Łoś/Jeleń, Osa/Pszczoła) |
| home | 80 | Setki przedmiotów domowych. Po oddaniu elektroniki do `tech` wciąż dużo luk (kuchnia, sprzątanie, przybory) |
| jobs | 80 | Ok. 150 znanych zawodów. Odpadają ogólniki i homonimy |
| world | 80 | Ok. 200 krajów, miast, budowli i cudów natury. Ograniczenie: ≤ 3 hasła na kraj, Europa ≤ 40% |
| characters | 80 | Ogromna populacja, ale trzeba pilnować limitów (prawdziwe osoby ≤ 40%, archetypy ≤ 15%, klastry pełne) |
| movies | 65 | Tytułów jest dużo, ale test 17/50 i reguła świeżości odsiewają większość |
| hobbies | 65 | Ok. 100 gier, zabaw, zabawek i hobby. Ponadczasowe |
| poland | 62 | Duża populacja, ale geografia jest już na 41% kategorii, a klaster Tatr jest pełny. Rośnie codzienność i kultura |
| tech | 60 | Ok. 100 urządzeń i zjawisk cyfrowych. Hamulec: test 50-latka i starzenie się |
| sports | 54 | Po odsianiu bliźniaków (Judo/Karate, Rugby/Futbol) zostaje ok. 60–65 dyscyplin. Więcej nie bez spadku jakości |
| occasions | 53 | Ok. 70 okazji. Wiele odpada (religia, żałoba, polityka, alkohol, bliskie pary) |
| vehicles | 50 | Ok. 60–70 typów. Dużo bliskich par i nazw zawierających inne hasła |

Jeśli generator nie znajdzie w Pojazdach, Sporcie lub Okazjach pełnej liczby dobrych haseł, lepiej zostawić 2–3 mniej niż dopisać słabe. Suma 980 nadal mieści się w widełkach.

## 2. Zmiany w istniejących hasłach

### 2.1 Reguła stosowana w v2 (doprecyzowanie A1 §4, „wspólny rdzeń w obrębie bazy”)

Ta reguła porządkuje niespójności po D1. D1 odrzucił na przykład Remizę strażacką, ale zostawił Wóz strażacki.

1. **Test pary** (≥ 3 z 5 wspólnych skojarzeń) obowiązuje w kategorii i między kategoriami, jeśli hasła dotyczą tej samej rzeczy lub tej samej działalności (osoba, pojazd, miejsce, przedmiot).
2. **Hasło, które zawiera inne hasło z bazy** (także w odmianie) jako pospolita nazwa, odpada albo dostaje nową nazwę. Wzór: odrzucony w D1 Kierowca autobusu.
3. **Wyjątek: tytuły i nazwy własne** (Król Lew, Park Jurajski, Miś Uszatek, Orzeł Biały, Pszczółka Maja, Ptasie mleczko, Chiński Nowy Rok). Zostają, jeśli test pary daje ≤ 2 wspólne skojarzenia.
4. Wspólne zwykłe słowo w różnych znaczeniach (Piłka nożna/Piłka ręczna, Skoki narciarskie/Skoki do wody, Dzień Matki/Dzień świra) nie jest wspólnym rdzeniem. Decyduje test pary.

### 2.2 Odrzucone (15), wpisane do `rejected` z `reason` „v2: …”

Pole nazywa się `reason`, a nie `why`, bo tak wygląda tablica `rejected` we wszystkich plikach.

| Kategoria | Hasło | Powód (skrót) |
|---|---|---|
| vehicles | Wóz strażacki | rdzeń i ≥ 3 wspólne z jobs:Strażak (pożar, drabina, syrena) |
| vehicles | Lotniskowiec | zawiera całe hasło places:Lotnisko |
| vehicles | Kareta | rdzeń z Karetką w tej samej kategorii; ikona (koło od wozu) przedstawia jej koło |
| places | Schronisko dla psów | zawiera hasło animals:Pies; „Schronisko” to homonim w Miejscach |
| places | Biblioteka | rdzeń i ≥ 3 wspólne z jobs:Bibliotekarz (pierwszeństwo Zawodów, jak przy Piekarni) |
| jobs | Leśniczy | rdzeń (las/leś) i ≥ 3 wspólne z places:Las; bliski Drwalowi |
| sports | Piłka wodna | bliźniak Pływania i Piłki ręcznej; weto A=2, C=2 |
| sports | Narciarstwo | bliźniak Snowboardu (stok, wyciąg, gogle) i rdzeń ze Skokami narciarskimi |
| sports | Skok w dal | bliźniak Skoku o tyczce |
| sports | Motocross | bliźniak Żużla; rdzeń z vehicles:Motocykl |
| poland | Dywan na ścianie | bliźniak Meblościanki (PRL, babcia, kicz); zwalnia „Dywan” dla W domu |
| occasions | Jarmark świąteczny | rdzeń nazwy kategorii (kryterium 10); grzaniec (alkohol) |
| occasions | Pierwszy dzień szkoły | zawiera hasło places:Szkoła, ≥ 3 wspólne |
| occasions | Noc Muzeów | zawiera hasło places:Muzeum; poziom 3, słaba rozpoznawalność |
| characters | Wilkołak | zawiera całe hasło animals:Wilk |

### 2.3 Przeniesione (7), `source` bez zmian, `why` z powodem

| Hasło | Z → do | Powód |
|---|---|---|
| Telefon, Komputer, Słuchawki, Ładowarka | home → tech | elektronika osobista i komputerowa należy do nowej kategorii (AGD i RTV zostają w W domu) |
| Grzybobranie, Skakanie w gumę, Podchody | poland → hobbies | czynności, gry i zabawy należą do nowej kategorii (pierwszeństwo przed Polskimi klimatami) |

### 2.4 Nowe nazwy (pole `was`) i poprawki poziomu (`why`)

- places: **Myjnia samochodowa → Myjnia** (usuwa rdzeń hasła Samochód). **Wysypisko śmieci → Wysypisko** (usuwa rdzeń hasła Śmieciarz).
- world: **Tadź Mahal → Tadż Mahal** (poprawna pisownia PWN).
- Poziomy: Dynia 3→2, Struś 3→2, Prawnik 3→2 (według rubryki to hasła znane każdemu i z ≥ 5 skojarzeniami).
- Świadomie zostają (wpis w `crossCategory`): Kosz na śmieci/Śmieciarz, Piekarnik/Piekarz, Placki ziemniaczane/Ziemniak, Konik polny/Koń. Test pary daje tu ≤ 2 wspólne, a nazwa nie zawiera całego innego hasła.

Pozostałe 616 haseł (oraz 7 przeniesionych) przeszło checklistę §6 bez uwag. Bazę wyczyścił już audyt D1 (194 odrzucone).

## 3. Nowe kategorie i zmienione granice

### 3.1 `tech`: Technologia i internet

- **Co wchodzi:** urządzenia cyfrowe i elektronika osobista (telefon, komputer, słuchawki, konsola, tablet, drukarka, dron), łączność (Wi-Fi, Bluetooth, GPS, SMS, e-mail), zjawiska internetu i mediów społecznościowych (selfie, mem, emoji, lajk, hashtag, spam), oprogramowanie i usługi (aplikacja, przeglądarka, streaming, podcast, wideorozmowa) oraz nośniki retro (kaseta, płyta CD, dyskietka).
- **Co nie wchodzi:** AGD i RTV stacjonarne (Telewizor, Radio, Lodówka) → home. Polskie marki i usługi (BLIK, Paczkomat, Allegro, Librus, Empik) → poland. Ludzie (Haker, Youtuber, Influencer, Programista) → jobs lub poza bazą. Gry i granie → hobbies. Pojazdy załogowe → vehicles (wyjątek: Dron → tech).
- **Zasady:** jeden obiekt lub jedno zjawisko na hasło. Marki globalne najwyżej 5 i tylko takie, które zna 50-latek (np. YouTube, Facebook, Google). Zjawisko musi być w mowie potocznej ≥ 5 lat (test 17/50). Bez nazw modeli AI i asystentów (ChatGPT, Siri).

### 3.2 `hobbies`: Hobby i zabawy

- **Co wchodzi:** gry planszowe, towarzyskie i karciane bez hazardu (szachy, warcaby, chińczyk, kalambury, makao), zabawy podwórkowe i dziecięce (berek, chowany, klasy), zabawki (klocki, jojo, latawiec, kostka Rubika) oraz hobby i czynności w wolnym czasie (wędkowanie, szydełkowanie, origami, krzyżówki, karaoke, gry komputerowe, morsowanie).
- **Co nie wchodzi:** dyscypliny sportowe, także rekreacyjne, które już są w Sporcie (Bilard, Rzutki, Paintball, Ping-pong, Nordic walking) → sports. Miejsca (Escape room, Plac zabaw) → places. Instrumenty i muzykowanie → rezerwa Muzyka. Hazard → poza bazą.
- **Forma:** czynność jako rzeczownik odczasownikowy (Wędkowanie), gra lub zabawka pod nazwą potoczną w mianowniku (Szachy, Berek, Klocki).

### 3.3 Zmienione granice starych kategorii

- **home:** bez elektroniki osobistej (→ tech) i bez zabawek (→ hobbies). Części budynku (Drzwi, Okno, Schody, Komin) nadal poza bazą.
- **poland:** bez czynności, gier i zabaw (→ hobbies). Działka, Trzepak i Dobranocka zostają, bo to miejsce, przedmiot i program, a nie czynność.
- **sports:** Szachy, Warcaby i Brydż → hobbies. Imprezy sportowe (Maraton jako bieg masowy, Mundial) → occasions, jak dotąd.
- **characters:** po zmianie ikony (korona → maska) można dodawać polskich królów i władców sprzed 1989 r.

### 3.4 Pierwszeństwo przy kolizji (zastępuje 02-kategorie §2.2)

1 Postacie → 2 Filmy i seriale → 3 Okazje i święta → 4 Jedzenie i picie (także ryby jadalne: Karp, Śledź) → 5 Zwierzęta → 6 Sport → 7 Zawody → 8 Pojazdy → 9 Dookoła świata → 10 Polskie klimaty → **11 Hobby i zabawy** → **12 Technologia i internet** → 13 Miejsca → 14 W domu.

## 4. Ikony kategorii

Twarda zasada: ikona nie przedstawia żadnego hasła ze swojej kategorii. Ikony mają być płaskimi sylwetkami 24×24 w stylu drzeworytu i różnić się obrysem także przy 20 px.

| Kategoria | Motyw | Wskazówka do rysunku | Dlaczego bezpieczna | Zakazane do dodania (z powodu ikony) |
|---|---|---|---|---|
| food | Skrzyżowane widelec i łyżka | kształt X, łyżka po lewej | sztućce nie są jedzeniem | — (w **home** nie dodawać Widelca, Łyżki, Noża ani Sztućców, żeby ikona nie wskazywała hasła z innej kategorii) |
| animals | Odcisk łapy | poduszka i 4 palce, bez pazurów | nie przedstawia gatunku | Łapa, Ślad |
| places | Drogowskaz | słup z 2 strzałkami w przeciwne strony | to nie typ miejsca | Skrzyżowanie, Rozdroże, Drogowskaz |
| home | Domek z kominem | dach dwuspadowy, komin, bez okien i drzwi | dom nie jest przedmiotem w domu | Dom, Domek, Dach, Komin, Kominek |
| jobs | Teczka | szeroki płaski prostokąt, łukowata rączka, zapięcie | uniwersalny znak „praca”; młotek podpowiadał Kowala, Stolarza i Murarza | Teczka, Aktówka (nigdzie w bazie) |
| sports | Puchar | czara z dwoma uchami na stopce | nie przedstawia dyscypliny; piłka podpowiadała 3 hasła z „Piłka” w nazwie | Puchar, Medal |
| vehicles | Koło od wozu | 8 szprych, obręcz | koło nie jest pojazdem | pojazdy konne: Kareta, Dorożka, Bryczka, Furmanka, Wóz konny, Wóz drabiniasty, Rydwan, Dyliżans; Koło, Wóz |
| world | Globus | kula z południkami na łukowatym stojaku (stojak odróżnia go od koła) | to nie miejsce na świecie | Ziemia, Globus (także w home) |
| poland | Kogut z wycinanki łowickiej | profil koguta z wachlarzem ogona | — | Wycinanka (łowicka), Łowicz, Cepelia, Kogut |
| movies | Klaps filmowy | deska z ukośnie uniesionym ramieniem w paski | to nie tytuł | Klaps |
| characters | Maska teatralna | jedna uśmiechnięta maska, otwory oczu | nie przedstawia postaci; korona podpowiadała królewnę i wykluczała królów | postacie w maskach: Zorro, Fantomas, Arlekin, Pierrot, Upiór w operze; archetyp Maska |
| occasions | Prezent z kokardą | prawie kwadratowe pudełko, pionowa wstążka, duża kokarda z 2 pętli (inne proporcje niż teczka) | prezent łączy kilkanaście okazji, więc żadnej nie wskazuje; tort wskazywał Osiemnastkę i Imieniny | Prezent, Urodziny (i tak bliźniak Osiemnastki) |
| tech | Żarówka | gruszka z gwintem w paski | żarówka nie jest hasłem tech | Żarówka, Prąd, Elektryczność, Lampa |
| hobbies | Dwie kości do gry | dwie kostki w rzucie izometrycznym, oczka | gry w kości to hazard i są poza bazą | Kości, Gra w kości, Kostka (homonim) |

Ikona dla `tech` (żarówka) i dla `hobbies` (kości) pochodzi z rezerwy w 02-kategorie §2.1.

## 5. Instrukcje dla generatorów

### 5.1 Zasady wspólne

- Przed dopisaniem przeczytaj `01-kryteria.md` (§1, §3, §4, §6) i **wszystkie** pliki `docs/words/audited/*.json`. Pisownia ma być globalnie unikalna, bez rozróżniania wielkości liter. Stosuj też reguły z pkt 2.1 tego raportu.
- Przygotuj ok. 1,3× kandydatów, sprawdź ich checklistą §6 i wpisz do `words` **dokładnie** brakującą liczbę: `{ "text", "level", "source": "v2" }`, a w Postaciach także `"kind": "fictional" | "archetype" | "real"`. Pole `why` jest opcjonalne. Odrzuconych kandydatów dopisz do `rejected` (`{ "text", "reason" }`).
- Rozkład w całej kategorii po dopisaniu: 40/40/20 ±10 pp. Kolumna „Dopisać wg poziomu” niżej podaje, ile nowych haseł dać na poziom 1/2/3, żeby trafić w środek widełek.
- Limity: ≤ 3 hasła z wąskiego klastra (bliskie rodzeństwo), ≤ 15% kategorii z szerokiej podgrupy, prototypów (poziom 1 „z automatu”) najwyżej kilka.
- **Hasła odrzucone w D1** (tablice `rejected`) nie wracają, chyba że wiersz kategorii niżej wymienia je jako „do przywrócenia”. Takie hasło odpadło tylko z powodu limitu, który przy większym celu już nie obowiązuje.
- **Zakazy globalne:** alkohol, hazard (kasyno, lotto, poker, zdrapki), 18+, wulgaryzmy, narkotyki, religia jako temat (kościół, księża, święci, nabożeństwa), śmierć i żałoba (cmentarz, pogrzeb), wojna i przemoc jako temat, politycy i polityka, Rosja, SGGW, ubrania i buty, marki (wyjątki opisano w kategoriach), świeże memy i trendy młodsze niż 5 lat, hiperonimy (Ptak, Owoc, Sport) i warianty (Pizza hawajska).
- **Kolizje między generatorami pracującymi równolegle:** słowa wskazane niżej jako „należy do X” dopisuje tylko generator kategorii X. Orchestrator i tak sprawdzi unikalność w Z7.

| Kategoria | Dopisać | Dopisać wg poziomu 1/2/3 |
|---|---|---|
| food | 32 | 11/11/10 |
| animals | 26 | 7/10/9 |
| places | 35 | 14/13/8 |
| home | 30 | 14/9/7 |
| jobs | 27 | 10/9/8 |
| sports | 8 | 2/3/3 |
| vehicles | 8 | 2/4/2 |
| world | 29 | 12/12/5 |
| poland | 16 | 6/6/4 |
| movies | 15 | 6/6/3 |
| characters | 16 | 6/6/4 |
| occasions | 10 | 2/3/5 |
| tech | 56 | 21/23/12 |
| hobbies | 62 | 25/25/12 |

### 5.2 Per kategoria

**food (+32).** Obecnie są: dania polskie (~12), fast food (5), zupy (3), owoce (9), warzywa (8), słodycze i desery (~9), napoje (6), produkty podstawowe (Chleb, Mleko, Jajko, Miód), przyprawy i sosy (Cynamon, Ketchup).
- *Luki:* dania kuchni świata poza włoską (meksykańska, azjatycka, bliskowschodnia, francuska), ryby i owoce morza jako jedzenie (należą do food: Karp, Śledź, Łosoś, Krewetki), śniadania i kanapki, nabiał bez hiperonimów, dodatki i sosy (musztarda, chrzan), orzechy i bakalie, kasze i zboża, polskie słodycze i wypieki, przekąski.
- *Kierunki na poziom 3:* potrawy znane, ale z mniejszą liczbą skojarzeń (pasztet, galareta, czernina).
- *Do przywrócenia:* Tort (ikona Okazji to już nie tort; razem z Sernikiem i Szarlotką to klaster ciast = 3).
- *Limity:* zupy ≤ 4 (np. barszcz czerwony jako czwarta), włoskie ≤ 3 (są Pizza i Spaghetti), cytrusy ≤ 2, nic więcej z ziemniaka (Ziemniak, Frytki, Chipsy, Placki ziemniaczane).
- *Zakazane:* Kogel-mogel (jest w movies), Sok jabłkowy, Sok pomarańczowy i inne nazwy z podpowiedzią, Pierogi ruskie (wariant), Faworki (bliźniak Pączka), Pierniczki (bliźniak Piernika), Kremówka (skojarzenie religijne), Makaron, Ser, Kiełbasa, Kakao, Masło, Nachosy, Gofry, Kotlet mielony, Jajecznica, Lasagne, Hot dog, Wiśnie, Papryka, Budyń, Croissant, Brownie, Bułka z masłem, Lemoniada (bliźniak Oranżady), wszystko z alkoholem.

**animals (+26).** Obecnie są: domowe (4), gospodarskie (6), leśne PL (10, już ok. 15%), egzotyczne (~15), wodne (8), ptaki (7), owady i pająki (6), gady i płazy (5).
- *Luki:* ptaki (+4–5: wodne, leśne, egzotyczne), owady (+3), gryzonie (+2), zwierzęta morskie poza ssakami (+2), gady (+1), Ameryka i Australia (+2–3), najwyżej 2 zwierzęta wymarłe (np. mamut). Leśnych PL już nie dokładać.
- *Do przywrócenia:* Chomik, Krab.
- *Zakazane:* gatunki małp (Goryl, Szympans, Orangutan to hiponimy hasła Małpa), Łoś i Sarna (bliźniaki Jelenia), Zając (Królika), Ropucha (Żaby), Aligator (Krokodyla), Kobra i Żmija (Węża), Osa, Trzmiel i Mrówka (Pszczoły), Byk (Krowy), Baran (Owcy), Indyk i Kogut (Kury), Pantera, Jaguar, Lampart i Puma (klaster dużych kotów pełny), Bielik (Orzeł Biały), Niedźwiedź polarny, Konik morski i Świnka morska (rdzeń innych haseł), Kret, Mors, Renifer, Wielbłąd, Nosorożec, Komar, Dżdżownica, Wróbel, Złota rybka. Kaczka i Kaczor (rdzeń z planowanym w characters Kaczorem Donaldem). Ryby jadalne (należą do food). Kiwi (homonim z owocem). Z każdej pary Mysz/Szczur i Kruk/Wrona wybierz tylko jedno.

**places (+35).** Obecnie są: edukacja i kultura (6), instytucje (7), handel i gastronomia (5), transport (7), rozrywka i sport (12), przyroda (7), praca (4), nocleg (2), budowle (4).
- *Luki:* przyroda wodna i krajobraz (jezioro, rzeka, bagno, łąka, klif, wydma), sklepy i usługi (księgarnia, kwiaciarnia, targ, warsztat, stołówka), placówki dla dzieci i młodzieży (przedszkole, żłobek, akademik), wieś (stodoła, stajnia, młyn, sad), infrastruktura (elektrownia, tama, przystanek, garaż), rozrywka i turystyka (oceanarium, skansen, ogród botaniczny, park linowy, labirynt), media (studio telewizyjne). Na poziom 3: ambasada, kantor, oczyszczalnia.
- *Zakazane:* Kościół, Katedra, Klasztor, Meczet, Cmentarz, Kasyno, Pub, Bar i Klub nocny, Biblioteka, każde „Schronisko” (homonim), Pralnia (Pralka), Pizzeria (Pizza), Lodziarnia (Lody), Herbaciarnia (Herbata), Kurnik (Kura), Leśniczówka (Las), Sala weselna (Wesele), Salon tatuażu (Tatuażysta), Stacja metra (Metro), Dworzec autobusowy (Autobus), Park narodowy i Park wodny (Park), kolejne „Plac …”, Wodospad (rdzeń world:Wodospad Niagara), Skocznia, Kort, Tor wyścigowy i Skatepark (bliźniaki sportu i pojazdów), Lunapark (Wesołe miasteczko), Motel, Hostel i Pensjonat (Hotel), Pole namiotowe (Kemping), Pałac i Twierdza (Zamek), Spa (Sauna), Port lotniczy, Bar mleczny, Kiosk i Działka (poland). Sprawdź też odrzucone w D1: Aquapark, Urząd, Remiza, Parking, Salon fryzjerski, Piekarnia, Drapacz chmur, Kopalnia, Sąd, Gabinet dentystyczny, Pustynia, Stok narciarski, Stacja kosmiczna, Nawiedzony dom, Molo. Piwnica tylko po teście pary ze Strychem. Ikona: Skrzyżowanie, Rozdroże.

**home (+30).** Obecnie są: meble (8), AGD i RTV (9), kuchnia (4), łazienka (6), tekstylia (3), przybory (4), rzeczy osobiste (5), narzędzia i sprzątanie (4), inne (7).
- *Luki:* kuchnia (+6: naczynia, garnki, drobne urządzenia), sprzątanie i pranie (+3), dekoracje i ściany (+3), przybory szkolne i biurowe (+3), narzędzia (+2), zdrowie i higiena (+3), sypialnia (+2), rzeczy osobiste (+2).
- *Do przywrócenia:* Dywan (jego bliźniak w poland jest odrzucony), Toster, Młotek (nowe hasło, wolne po zmianie ikony Zawodów; test pary z Wiertarką).
- *Zakazane:* elektronika osobista (należy do tech: Smartfon, Laptop, Tablet, Konsola, Drukarka, Router, Pendrive, Powerbank, Głośnik, Mikrofon, Klawiatura, Myszka, Monitor, Kabel), Żarówka, zabawki (należą do hobbies), rośliny i Doniczka, ubrania, części budynku (Drzwi, Okno, Schody, Ściana), Dom, Dach, Komin, Kominek (ikona), Pilot, Zamek, Gumka i Wycieraczka (homonimy), Śmietnik (rdzeń śmieci), Budzik (Zegar), Firanka (Zasłona), Prasa do czosnku (Czosnek), Widelec, Łyżka, Nóż i Sztućce (ikona food), Teczka (ikona jobs), Globus (ikona world). Sprawdź też odrzucone w D1: Torba, Grzebień, Zmywarka, Fotel, Śrubokręt, Wentylator.

**jobs (+27).** Obecnie są: medycyna (5), służby (5), usługi (9), gastronomia (2), rzemiosło i budowa (7), przyroda i rolnictwo (5), transport (4), wiedza i biuro (8), show-biznes (8).
- *Luki:* handel i finanse (+2), sport i zdrowie, bez lekarzy (+3, np. trener, fizjoterapeuta), sztuka i projektowanie (+3), transport i granice (+3: konduktor, motorniczy, celnik), rzemiosło (+4: szklarz, dekarz, spawacz, jubiler, optyk), cyrk i rozrywka (+3: klaun, treser, żongler), wieś (+2: pasterz, sołtys), urzędy i usługi specjalistyczne (+2: notariusz, tłumacz), najwyżej 1 nowy zawód cyfrowy (np. youtuber). Na poziom 3: notariusz, dyrygent, spawacz, treser.
- *Zakazane:* ogólniki (Pracownik, Inżynier, Sprzedawca, Urzędnik, Kierownik, Biznesmen), homonimy (Malarz, Kosmetyczka, Bramkarz, Przewodnik, Sędzia), Leśnik i Leśniczy (Las), Taksówkarz (Taksówka), Ratownik medyczny i górski (Ratownik wodny), Strażnik miejski (rdzeń straż), Chirurg (hiponim Lekarza), Szef kuchni (Kucharz), Cukiernik (sprawdź test pary z Piekarzem), Kosmonauta (synonim), Ksiądz, Zakonnica, Polityk, Poseł, Burmistrz, Krupier, Barman, role fantastyczne (Pirat, Czarodziej należą do characters). Odrzucone w D1: Kierowca autobusu, Rzeźnik, Stewardesa, Kurier, Sekretarka, Reżyser, Pszczelarz, Zegarmistrz, Szewc, Farmaceuta, Ochroniarz.

**sports (+8).** Obecnie są: drużynowe z piłką (6), rakietowe (3, pełny), zimowe (7, pełne), walki (5, pełne), lekkoatletyka (2), wodne (6), motorowe (2), precyzyjne i rekreacyjne (5), ekstremalne (4).
- *Kierunki:* lekkoatletyka (+1, np. pchnięcie kulą), fitness (+1–2), woda i wiatr (+2, np. windsurfing, rafting), precyzyjne (+1, np. petanka), konne (+1, po teście pary z Jeździectwem), ekstremalne (+1, np. bungee), na poziom 3 rzadsze, ale znane (polo, pięciobój).
- *Zakazane:* odrzucone w D1 i v2 (Kręgle, Judo, MMA, Kulturystyka, Rugby, Rajdy samochodowe, Biegi narciarskie, Taniec towarzyski, Saneczkarstwo, Rzut dyskiem, Chód sportowy, Strzelectwo, E-sport, Wioślarstwo, Squash, Krykiet, Piłka wodna, Narciarstwo, Skok w dal, Motocross), kolejne hasła zimowe, walki i rakietowe, każde „Narciarstwo …”, „Hokej …” i kolejne „Piłka …”, Skok wzwyż i Trójskok (Skok o tyczce), Kitesurfing (jeśli jest Windsurfing), Kolarstwo górskie, BMX, Łyżwiarstwo szybkie, Szachy (należą do hobbies), ćwiczenia (Pompki, Przysiady), Joga (należy do hobbies), Maraton (należy do occasions), Strongman (bliźniak Pudzianowskiego), hiperonimy (Lekkoatletyka, Sporty walki), Puchar, Medal (ikona).

**vehicles (+8).** Obecnie są: drogowe (8), szynowe (4), wodne (6), powietrzne (5), kosmiczne (2), służby i wojsko (3), maszyny (7), osobiste i rekreacja (7).
- *Kierunki:* maszyny budowlane i komunalne (+2–3, np. dźwig, spychacz, pług śnieżny), statki specjalne (+2, np. lodołamacz, holownik), powietrzne (+1, np. hydroplan), osobiste i miejskie (+2, np. wózek golfowy, segway).
- *Zakazane:* pojazdy konne (ikona), odrzucone w D1 i v2 (Kajak, Śmieciarka, Betoniarka, Prom, Ponton, Rolki, Lokomotywa, Myśliwiec, Gondola, Tandem, Trolejbus, Drezyna, Wóz strażacki, Lotniskowiec, Kareta), marki i modele (należą do poland), hiponimy (Kabriolet, SUV, Wyścigówka, Bolid), nazwy zawierające inne hasła (Autobus piętrowy, Rower wodny, Statek kosmiczny, Statek piracki, Tramwaj wodny, Psi zaprzęg), synonimy i bliźniaki (Śmigłowiec, Okręt podwodny, Motor, Skuter, Łódka, Bus, Autokar, Sanki, Wahadłowiec), Dron (należy do tech), UFO (Kosmita), zabawki.

**world (+29).** Obecnie są: kraje 24 (Europa 12), miasta 10, budowle 9, przyroda 8. Docelowo przy 80: ok. 28 krajów, 18 miast, 18 budowli, 16 obiektów przyrody. **Europa ≤ 40% kategorii** i **≤ 3 hasła na jeden kraj** (kraj, miasto i budowla razem).
- *Luki:* kraje spoza Europy (Ameryka Łacińska, Azja, Afryka, Oceania), miasta spoza Europy, budowle w krajach bez reprezentacji, przyroda (góry, morza, wyspy, rafy, pustynie poza Saharą).
- *Pełne klastry:* Włochy (Włochy, Koloseum, Wenecja), Wielka Brytania (Wielka Brytania, Big Ben, Stonehenge), USA (Stany Zjednoczone, Nowy Jork, Wielki Kanion, Hawaje, Niagara). Nic więcej włoskiego, brytyjskiego ani amerykańskiego.
- *Zakazane:* Polska i wszystko z Polski; Rosja, Moskwa, Kreml, Syberia; kraje kojarzone dziś z wojną lub polityką (Ukraina, Białoruś, Izrael, Palestyna, Iran, Korea Północna, Afganistan, Syria, Irak — **do potwierdzenia przez właściciela**, przez analogię do Rosji); Watykan i Mekka (religia); Amsterdam (narkotyki); odrzucone w D1 (Paryż, Londyn, Rzym, Las Vegas, Hollywood, Lizbona, Piramidy, Statua Wolności, Krzywa Wieża w Pizie, Alpy, Biegun Północny, Disneyland, Nil, Wyspa Wielkanocna); stolice i atrakcje będące bliźniakiem obecnego hasła (Kair, Ateny, Bangkok, Marrakesz, Mur Berliński, Brama Brandenburska, Burdż Chalifa, Sagrada Família, Sfinks, Chrystus z Rio, Himalaje, Amazonka); kontynenty (Europa, Azja, Afryka, Ameryka); Czechy (bliźniak Pragi); Wodospad Wiktorii (rdzeń i bliźniak Niagary); Ziemia (ikona).

**poland (+16).** Obecnie są: geografia i miasta 19 (41%), budowle 3, PRL i codzienność 10, współczesność 10, symbole 4. **Geografii nie dokładać więcej niż 4** (w tym miast najwyżej 2).
- *Luki:* kultura masowa i TV (+3, programy ponadpokoleniowe), folklor i tradycje bez daty (+3, np. tańce narodowe, sztuka ludowa), historia bez wojny i polityki (+2, np. husaria), codzienność współczesna i PRL (+4), regiony i przyroda (+3, np. Kaszuby, Karkonosze).
- *Zakazane:* czynności, gry i zabawy (należą do hobbies), jedzenie (food), święta z datą (occasions), postacie (characters), filmy i seriale (movies); klaster Tatr pełny (Tatry, Krupówki, Kasprowy, Rysy); Łódź (homonim i zawiera się w vehicles:Łódź podwodna); Biedronka (homonim z animals); Syrenka (homonim z characters:Syrena); Orlik (rdzeń Orła); Śląsk (rdzeń Klusek śląskich); polityka (Sejm, Solidarność, Stocznia Gdańska, Westerplatte, programy socjalne); religia (Jasna Góra, Częstochowa, Licheń, Jan Paweł II, Kremówka); stereotypy obraźliwe (Janusz); alkohol (Żubrówka, Nalewka); ikona (Wycinanka, Łowicz, Kogut, Cepelia). Odrzucone w D1: Wawel, Wisła, Śnieżka, Puszcza Białowieska, Stadion Narodowy, Hejnał mariacki, Pewex, Polonez, Pralka Frania, Saturator, Ciupaga, PKP, Gra w kapsle, Lotto, Sklepik szkolny, Kulig, Zakopianka, Szklanka w koszyczku, Dywan na ścianie.

**movies (+15).** Obecnie są: polskie filmy 12, polskie seriale 7, zagraniczne filmy 22, zagraniczne seriale 9 (polskie 38%). Docelowo ok. 40% polskich: **+3 polskie filmy, +4 polskie seriale, +4 zagraniczne filmy, +4 zagraniczne seriale**.
- *Zasady (bez zmian):* premiera do 2021 r., tytuł żyje do dziś, jeden wpis na serię, polski tytuł dystrybucji, ≤ 22 znaki.
- *Limity:* animacje łącznie ≤ 6 (teraz 3), w tym ≤ 3 z jednego studia. Telenowele pełne (M jak miłość, Na dobre i na złe, Moda na sukces).
- *Do przywrócenia:* Jak wytresować smoka, Piękna i Bestia (odpadły tylko z limitu animacji ≤ 3).
- *Zakazane:* tytuły równe imieniu postaci (należą do characters: Shrek, Rambo, Rocky, E.T., Wiedźmin, Dr House, Akademia Pana Kleksa), tytuły będące zwykłym słowem (Joker, Avatar, Mumia, Potop, Lalka, Psy, Wesele), przemoc lub 18+ jako główna cecha (Pitbull, 365 dni), kolejne części serii (Hobbit), Simpsonowie (bliźniak Homera), odrzucone w D1 (Rejs, Vabank, Nie lubię poniedziałku, Poranek kojota, Krzyżacy, Czterej pancerni, Klan, Alternatywy 4, Czterdziestolatek, Kingsajz, Gladiator, Pulp Fiction, Kung Fu Panda, Szeregowiec Ryan, Breaking Bad, Chirurdzy, Peaky Blinders, Z archiwum X).

**characters (+16).** Obecnie są: fikcyjne 34, prawdziwe 23 (36%), archetypy 7. Przy 80 hasłach: **prawdziwe ≤ 32 (+9 maks.), archetypy ≤ 12 (+5 maks.)**, resztę dopisz jako fikcyjne.
- *Luki:* polscy władcy i postacie historyczne sprzed 1989 r. (+3–4, np. Bolesław Chrobry, Kazimierz Wielki, Jan III Sobieski), artyści i naukowcy świata (+2–3), sportowcy z różnych dyscyplin (+2, nie skoczkowie), bajki i literatura (+4–5, np. Piotruś Pan, Alicja, Robin Hood, Kaczor Donald), film i gry (+2–3, np. Rocky, Terminator, Yoda), archetypy (+2–3, np. Rycerz, Olbrzym, Ninja).
- *Do przywrócenia:* Scooby-Doo, Mały Książę, Terminator (odpadły tylko przez limit).
- *Pełne klastry:* superbohaterowie (Batman, Superman, Spider-Man), baśnie Grimma i Perraulta, polskie dobranocki, detektywi i agenci (Sherlock Holmes, James Bond, Indiana Jones), potwory (Wampir, Zombie, najwyżej +1).
- *Zakazane:* politycy (żyjący i zmarli po 1989 r.) oraz postacie dziś upolitycznione (Piłsudski, Dmowski, Wałęsa), postacie religijne (papieże, święci, Anioł, Diabeł), dyktatorzy i zbrodniarze, osoby znane ze skandalu, influencerzy, uczestnicy reality show, zespoły, postacie w maskach (ikona), nazwy zawierające hasło z innej kategorii (Kot w butach, Królik Bugs, Pies Pluto, Żółwie Ninja, Miś Paddington), bliźniaki (Myszka Minnie, Dracula, Czarownica, Kamil Stoch, Darth Vader, Iron Man, Pirat, Duch), odrzucone w D1 (Koziołek Matołek, Hans Kloss, Madonna, Bob Marley, Eminem, Doda, Cristiano Ronaldo, Magda Gessler), Wilkołak.

**occasions (+10).** Obecnie są: święta kalendarzowe 18, okazje życiowe 13, wydarzenia 12. Brakuje poziomu 3 (potrzeba +5).
- *Kierunki:* wydarzenia kulturalne i sportowe (koncert, maraton, jarmark, karnawał), okazje życiowe (przeprowadzka, egzamin na prawo jazdy, impreza-niespodzianka), na poziom 3 rzadsze wydarzenia (pasowanie na ucznia, targi, pokaz mody, premiera filmu).
- *Zakazane:* „Dzień X” (limit 3 pełny: Dzień Babci, Dzień Ojca, Dzień Ziemi itd.), nazwy z rdzeniem „święt-” (kryterium 10: Święto Dziękczynienia, Dzień Świętego Patryka), religia (Boże Ciało, Pasterka, Bierzmowanie, Odpust), żałoba, polityka (Wybory, 3 Maja, Święto Pracy, Marsz), alkohol (Oktoberfest, Pępkowe, Wieczór panieński i kawalerski), bliźniaki obecnych haseł (Urodziny, Boże Narodzenie, Nowy Rok, Święconka, Pisanka, Topienie Marzanny, Wianki, Ostatki, Bal maturalny, Bal maskowy, Ślub, Rocznica ślubu, Wycieczka szkolna, Obóz, Biwak, Igrzyska, Mistrzostwa, Zakończenie roku), imprezy sportowe bliźniacze z dyscypliną (Wimbledon, Super Bowl, Tour de France, Turniej Czterech Skoczni), nazwy z innym hasłem (Pierwsza randka, Spływ kajakowy, Karnawał w Rio), Prezent (ikona). Odrzucone w D1 i v2: Wszystkich Świętych, Trzech Króli, Święto Niepodległości, Baby shower, Obrona dyplomu, Wywiadówka, Domówka, Zielona szkoła, Wakacje, Juwenalia, Festiwal w Opolu, Jarmark świąteczny, Pierwszy dzień szkoły, Noc Muzeów.

**tech (+56).** Obecnie: Telefon, Komputer, Słuchawki, Ładowarka. Podgrupy (każda ≤ 15%, ok. 9 haseł):
- urządzenia osobiste (+5),
- łączność i sieć (+7),
- media społecznościowe i zjawiska (+9),
- oprogramowanie i usługi (+9),
- bezpieczeństwo i kłopoty (+6, np. spam, wirus komputerowy, rozładowana bateria),
- nośniki i sprzęt retro (+7, np. kaseta, płyta CD, dyskietka, walkman),
- roboty i nowe technologie (+5),
- marki (≤ 5).

Poziom 1 to rzeczy codzienne dla 50-latka (np. SMS, Wi-Fi, selfie). Poziom 3 to zjawiska znane, ale z mniejszą liczbą skojarzeń (np. captcha, drukarka 3D).
- *Zakazane:* Internet, Technologia i każda nazwa ze słowem „internet”, **Hasło** (homonim ze słowem „hasło” w samej grze), Smartfon i Komórka (Telefon), Laptop, Monitor, Klawiatura i Myszka (Komputer; Myszka też koliduje z Myszką Miki), Powerbank, Kabel i Wtyczka (Ładowarka), Głośnik (Słuchawki), Telewizor i Radio (należą do home), Pilot (jobs), polskie marki i usługi (poland), ludzie (Haker, Youtuber, Influencer), Programowanie (Programista), Gry komputerowe i E-sport (należą do hobbies), modele i asystenci AI, Twitter/X (spory polityczne), Żarówka, Prąd, Elektryczność, Lampa (ikona i home). Aparat tylko jako „Aparat fotograficzny” (homonim z aparatem na zęby).

**hobbies (+62).** Obecnie: Grzybobranie, Skakanie w gumę, Podchody. Podgrupy (każda ≤ 15%, ok. 10 haseł):
- gry planszowe i towarzyskie (+9),
- gry karciane bez hazardu (+4),
- zabawy podwórkowe i dziecięce (+8),
- zabawki (+9),
- hobby manualne i artystyczne (+9),
- hobby na świeżym powietrzu (+7),
- hobby domowe i umysłowe (+9),
- ruch rekreacyjny niebędący dyscypliną (+7, np. joga, jazda na rolkach, hula-hop).

Marki gier i zabawek najwyżej 3 (np. Monopoly, Lego).
- *Zakazane:* hazard (Poker, Oczko, Ruletka, Bingo, Zdrapki), Kości i gry w kości (ikona), dyscypliny ze Sportu (Bilard, Rzutki, Paintball, Ping-pong, Kręgle, Nordic walking), Escape room i Plac zabaw (places), Fotografia (Fotograf), Ogrodnictwo i Działkowanie (Ogrodnik, Działka), Taniec (Tancerz), Pieczenie (Piekarz, Piekarnik), Głuchy telefon (zawiera Telefon), Zabawa w dom, Jazda konna (Jeździectwo), Jazda na łyżwach (Łyżwiarstwo, Lodowisko), Sanki (Sanie), Biwakowanie (Kemping), instrumenty i gra na instrumentach (rezerwa Muzyka), hiperonimy (Gry planszowe, Planszówki, Zabawki), Gra w kapsle (odrzucona w D1, test 17-latka), Robienie na drutach razem z Szydełkowaniem (bliźniaki, wybierz jedno), Rysowanie razem z Malowaniem (wybierz jedno), Puszczanie latawca razem z Latawcem (wybierz jedną formę).

## 6. Dla orchestratora

- `scripts/build-words.mjs` ma stałą `ORDER` z 12 id. **Dopisz `hobbies` i `tech`**, inaczej nowe kategorie nie trafią do `words.ts`. Proponowana kolejność: po `occasions`. Testy liczności kategorii (jeśli liczą 12) trzeba zaktualizować.
- Ikony do narysowania (Z8): 7 nowych motywów i 2 dla nowych kategorii, według tabeli w pkt 4.
- Dziennik decyzji w CLAUDE.md (po akceptacji właściciela):
  - 14 kategorii i cel 999,
  - nowe motywy ikon,
  - reguła z pkt 2.1 (hasło nie może zawierać innego hasła z bazy),
  - wykluczenie krajów kojarzonych z wojną,
  - nowa kolejność pierwszeństwa (pkt 3.4).
