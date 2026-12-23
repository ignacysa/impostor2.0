# CLAUDE.md

Ten plik prowadzi Claude Code przy pracy w tym repozytorium. Zapisane są tu decyzje projektowe. Zmieniaj je tylko po uzgodnieniu z właścicielem i dopisz wtedy wpis w sekcji „Dziennik decyzji”.

## Czym jest projekt

**Impostor 2.0** to imprezowa gra słowna dla 3+ graczy na **jednym telefonie** podawanym z rąk do rąk. Gra losuje kategorię i hasło. Gracze po kolei prywatnie podglądają swoją kartę, a Impostor nie zna hasła. Potem jest dyskusja, głosowanie i wyniki.

Jest to druga wersja gry [ignacysa/impostor](https://github.com/ignacysa/impostor), **pisana od zera**. Z v1 bierzemy wyłącznie zasady gry: role Gracz, Impostor i Jester oraz tryb Chaosu. Kodu v1 nie kopiujemy.

### Cel dystrybucji (najważniejsza zmiana względem v1)

- Gra trafia na telefon jako **aplikacja Android (APK)** pobierana z **GitHub Releases** tego repo. Gracz instaluje ją raz i gra w pełni offline.
- **Nie hostujemy gry przez GitHub Pages** ani żaden inny serwer. Nie dodawaj workflow Pages, `CNAME`, PWA ani service workera pod hosting.
- Aplikacja nie wykonuje żadnych zapytań sieciowych w czasie działania. Wszystkie zasoby (JS, CSS, czcionki, ikony, baza haseł) są w paczce. Nie używaj CDN.

## Stos technologiczny

| Warstwa | Wybór | Dlaczego |
|---|---|---|
| Język | **TypeScript** (strict) | Typy pilnują logiki ról i punktacji |
| UI | **Svelte 5** (runes) | Kompiluje się do czystego JS bez wirtualnego DOM, ma mały bundle i szybki start w WebView. Reaktywny stan ekranów zastępuje ręczne przełączanie DOM z v1 |
| Bundler | **Vite** | Szybki dev server i natywne wsparcie dla Svelte i TS |
| Opakowanie Android | **Capacitor** | Pakuje zbudowaną stronę do natywnego APK z lokalnymi zasobami. Przy jednej platformie to najprostsza droga |
| Style | Czysty CSS: zmienne CSS i style lokalne komponentów Svelte | Zero dodatkowych narzędzi i minimalny CSS. Bez Tailwinda |
| Testy | **Vitest** dla logiki, **svelte-check** dla typów | Logika gry jest czystym TS, więc testy są szybkie i bez przeglądarki |
| Pamięć lokalna | `localStorage` za małym adapterem (`storage.ts`) | Gracze, ustawienia, punkty i użyte hasła przetrwają restart. Adapter pozwala później podmienić je na `@capacitor/preferences` |
| CI/CD | **GitHub Actions** | Buduje podpisany APK i dołącza go do Release |

Wersje bierzemy najnowsze stabilne w chwili scaffoldingu i zapisujemy w `package.json`. Lokalnie wymagany jest Node 24+. Android SDK lokalnie **nie jest wymagany**, bo APK buduje CI.

## Architektura

Zasada nadrzędna: **logika gry jest oddzielona od UI**. `src/lib/core` to czysty TypeScript. Nie importuje Svelte, DOM, `localStorage` ani Capacitora i da się go w całości przetestować jednostkowo.

```
src/
  main.ts                  # montuje App
  App.svelte               # router ekranów (przełącza ekran na podstawie stanu)
  lib/
    core/                  # CZYSTA logika, bez efektów ubocznych
      types.ts, errors.ts  # model: Player, Role, Settings, Round, Session..., GameError
      random.ts            # RNG na crypto.getRandomValues, Fisher–Yates
      players.ts           # imiona, limit Impostorów
      words-pool.ts        # wybór hasła bez powtórek
      round.ts             # start rundy, role, karty
      voting.ts            # głosy, wyłanianie „topki”
      scoring.ts           # punktacja i warunki wygranej
      session.ts           # przejścia między fazami, normalizacja zapisu
    data/
      words.ts             # baza haseł, GENEROWANA z docs/words/audited (npm run build:words)
    state/
      game.svelte.ts       # stan aplikacji (runes), wywołuje core, zapisuje do storage
      storage.ts           # adapter localStorage z wersjonowaniem schematu
      back.ts              # przycisk „wstecz” Androida, zejście w tło
  screens/                 # Main, Draw, Voting, Results
  components/              # wspólne komponenty UI, ikony kategorii
  dev/                     # galeria komponentów (npm run dev, /?gallery), poza buildem
  styles/                  # tokeny (zmienne CSS), reset, czcionki lokalne
android/                   # projekt Capacitor, commitowany do repo
.github/workflows/         # build i release APK
```

Przepływ ekranów: `Main → Draw → Voting → Results`, potem następna runda (`Draw`) albo menu (`Main`). Dyskusja toczy się na żywo, bez osobnego ekranu.

Dokumentacja:

| Dokument | Co opisuje |
|---|---|
| `docs/ekrany.md` | ekrany, przepływ, prywatność kart, przycisk „wstecz” |
| `docs/logika.md` | zasady gry i `core/`, zgodne 1:1 z testami |
| `docs/words/README.md` | baza haseł i jak ją zmieniać |
| `docs/design/STYLE.md` | wygląd |
| `docs/wydawanie.md` | wydanie APK krok po kroku |
| `docs/historia.md` | co zrobiono do wersji 2.0.0 i co odłożono |
| `docs/audyt/` | raporty z audytów |
| `docs/plan/` | plany następnej wersji |

### Zasady implementacji

- **Losowość:** tylko przez `core/random.ts`, czyli `crypto.getRandomValues` i tasowanie Fisher–Yates. Nigdy `Math.random()` do ról i haseł. Funkcje core przyjmują RNG jako parametr, żeby testy mogły użyć ziarna.
- **Bez powtórek haseł:** pamiętamy użyte hasła w storage i losujemy z nieużytych. Gdy pula kategorii się wyczerpie, resetujemy ją.
- **Prywatność kart:** karta gracza jest zakryta, dopóki gracz jej świadomie nie odsłoni. Po zakryciu blokuje się na stałe i nic nie może zdradzać jej treści, także animacja, cofnięcie i miniatura w ostatnich aplikacjach.
- **Mobile first:** układ pionowy, duże cele dotyku (min. 48 px), obsługa `safe-area-inset-*`, przycisk „wstecz” Androida obsłużony świadomie (bez przypadkowego wyjścia z rundy).
- **Wydajność:** animujemy tylko `transform` i `opacity`. Budżet to **≤ 60 KB gzip JS** na starcie. Czcionki są lokalne, w formacie WOFF2 (podzbiory `latin` i `latin-ext`).
- **Storage:** każdy zapis ma pole `version`. Przy zmianie schematu dopisujemy migrację, nie kasujemy danych gracza po cichu.
- **Język:** UI po polsku. Kod, identyfikatory i komentarze techniczne po angielsku.

## Dystrybucja: APK przez GitHub Releases

- Wypchnięcie tagu `vX.Y.Z` uruchamia workflow, który wykonuje `npm ci → test → check → build → cap sync android → gradle assembleRelease`. Po zatwierdzeniu przez właściciela osobny job podpisuje APK i dołącza go do GitHub Release.
- APK jest podpisywany **zawsze tym samym kluczem** (keystore i hasła w sekretach chronionego środowiska `release` na GitHubie). Dzięki temu nowa wersja instaluje się na starą bez odinstalowywania i bez utraty danych. Keystore **nigdy** nie trafia do repo.
- `versionCode` i `versionName` w Androidzie wynikają z tagu.
- Usuwamy uprawnienie `INTERNET` z manifestu release, bo gra działa offline.
- Instalacja przez gracza: Releases → pobierz `impostor-X.Y.Z.apk` → zezwól na instalację z nieznanych źródeł → zainstaluj.

## Polecenia

Wymagany Node 24+ (w `.nvmrc`: 26). Zależności instalujemy przez `npm ci`, wersje są zapisane dokładnie (`.npmrc`: `save-exact=true`).

```
npm ci               # instalacja zależności z package-lock.json
npm run dev          # dev server Vite (npm run dev -- --host: podgląd na telefonie w tej samej sieci Wi-Fi)
npm run build        # build web do dist/ (ścieżki względne, base './')
npm run preview      # podgląd zbudowanego dist/
npm test             # Vitest, jednorazowo (src/**/*.test.ts, środowisko node)
npm run test:watch   # Vitest w trybie watch
npm run check        # svelte-check (bez ostrzeżeń) + tsc dla src/lib/core (bez DOM i bez importów pakietów) + tsc dla vite.config.ts
npm run check:bundle # po buildzie: budżet JS i brak zewnętrznych adresów
npm run build:words  # docs/words/audited/*.json → src/lib/data/words.ts
npx cap sync android # kopiuje dist/ do projektu Android
```

## Praca nad etapem

Doborem agentów i modeli zajmuje się globalna wtyczka oh-my-claudecode (OMC). Ten plik określa tylko zasady projektu i mają one pierwszeństwo przed domyślnym działaniem OMC:

1. **Plan:** etap rozpisujemy w `docs/plan/` (także plany tworzone przez OMC, a nie w `.omc/plans/`) na zadania z zakresem plików, zależnościami i kryteriami akceptacji. Plan zatwierdza właściciel, zanim ruszy realizacja.
2. **Realizacja:** najpierw `core` i jego testy, potem UI, które z nich korzysta, na końcu audyt. Najwyżej **6 agentów naraz**, w tym najwyżej **2 z ciężkimi poleceniami** (`npm install`/`ci`, `build`, Playwright), żeby nie przeciążać komputera (6 rdzeni, 8 GB RAM).
3. **Zlecenie dla agenta** zawsze przypomina: *Svelte 5 z runes, TypeScript strict, nie React*.
4. **Domknięcie:** aktualizacja statusu w `docs/plan/ROADMAP.md` i raport dla właściciela. Commit i push dopiero po akceptacji.

Wtyczki z hookami lub serwerami MCP wymagają wyraźnej zgody właściciela, bo obciążają komputer. Workflow release APK piszemy ręcznie.

## Definicja „gotowe” dla zmiany

1. `npm test` i `npm run check` przechodzą.
2. Nowa logika w `core/` ma testy (role, punktacja, losowanie z ziarnem).
3. UI sprawdzone w widoku mobilnym (np. 360×800) w trybie pionowym.
4. Brak zapytań sieciowych w czasie działania.

## Dziennik decyzji

Starsze wpisy odsyłają do planów etapów 1–8 z `docs/plan/`, usuniętych 2026-12-23. Są w historii gita: `git show v2.0.0:docs/plan/<plik>`. Obowiązujące opisy są w tabeli w sekcji „Architektura”.

- **2026-12-14:** Start v2 od zera. Gra na jednym urządzeniu, zasady jak v1.
- **2026-12-14:** Dystrybucja jako APK na Androida przez GitHub Releases. Bez GitHub Pages i bez hostingu.
- **2026-12-14:** Stos to Svelte 5 + TypeScript + Vite + Capacitor (Android), Vitest i czysty CSS.
- **2026-12-14:** Agenci z wshobson/agents: `javascript-typescript`, `frontend-mobile-development`, `unit-testing` i `ui-design`.
- **2026-12-14:** Styl karciany zaakceptowany: stół z orzecha, karton, Texturina + Alegreya Sans, logo trzech błaznów (`docs/design/`).
- **2026-12-14:** Ekrany: Główny → Losowanie (karty w 2 kolumnach, odkrycie raz, potem blokada) → Głosowanie (zasady v1, tablica głosów ukryta) → Wyniki. Szczegóły w `docs/plan/02-projekt-gry.md`.
- **2026-12-14:** Gracze: min. 3, bez górnego limitu. Baza haseł ≥ 500 w ~10 kategoriach, bez 18+ i bez SGGW (`docs/plan/02a-hasla.md`).
- **2026-12-14:** Zasada orchestratora: główna sesja planuje etapy w `docs/plan/` i deleguje realizację do agentów, maksymalnie 4 równolegle, na rozłącznych plikach.
- **2026-12-15:** Kategorie (faza B etapu 2a): 12 kategorii, Muzyka do rezerwy (legendy do Postaci), prawdziwe osoby w Postaciach ≤ 40%, bez alkoholu, bez Rosji, ubrania poza bazą.
- **2026-12-15:** Logika (`02-logika.md`, Q1–Q3): pełne głosowanie z samymi „Pomiń” → wygrywają Impostorzy; punkty zerowane tylko ręcznie („Zeruj punkty”); runda w toku zapisywana i wznawiana, odkryta karta wraca zablokowana.
- **2026-12-15:** Scaffolding (`docs/plan/03-scaffolding.md`): Node 26 LTS, TypeScript 6.0 (do wydania TS 7.1, które wspiera svelte-check), appId `io.github.ignacysa.impostor`, nazwa aplikacji „Impostor”.
- **2026-12-15:** Limit równoległych agentów podniesiony z 4 do 6, w tym najwyżej 2 z ciężkimi poleceniami lokalnymi (install, build, Playwright).
- **2026-12-15:** Hasła Chleb, Lis i Klucze zostają w bazie. Ikony kategorii Jedzenie (bochenek chleba), Zwierzęta (głowa lisa) i W domu (stary klucz) trzeba zmienić, bo podpowiadają hasło Impostorowi. Zasada: ikona kategorii nie może przedstawiać żadnego hasła z tej kategorii.
- **2026-12-15:** Baza haseł przyjęta po audycie D1 (644 hasła). Audyt D2 i przegląd właściciela (faza E) pominięte na rzecz prototypu, można do nich wrócić. Bez hazardu (jak alkohol). Źródło haseł: `docs/words/audited/*.json` → `npm run build:words` → `src/lib/data/words.ts`.
- **2026-12-15:** Etap 6 (`docs/plan/06-android.md`): keystore tworzy właściciel na swoim komputerze i sam wpisuje sekrety, klucz nie przechodzi przez sesje Claude. Pierwsze wydanie testowe `v0.1.0-rc.1` (prerelease), `v2.0.0` po etapie 7. APK budowany w CI przy tagu oraz przy zmianach Androida na gałęziach.
- **2026-12-15:** Klucz podpisu tylko w chronionym środowisku GitHub `release` (tagi `v*`, zatwierdzenie właściciela), nie w sekretach repo. Build APK zawsze niepodpisany; podpisuje osobny job bez checkoutu kodu (audyt B1, S1).
- **2026-12-17:** Etap 8 (`docs/plan/08-poprawki.md`): 1 punkt za każdą wygraną (Gracze, Impostorzy, Jester). Topka ma zawsze tyle miejsc, ilu jest Impostorów; remis na granicy wyklucza całą remisującą grupę, gracze bez głosów nie wchodzą. Skutek: Jester wygrywa już tylko razem z Impostorami.
- **2026-12-17:** Baza haseł po audycie v2 (`docs/words/research/03-audyt-v2.md`): 14 kategorii (nowe: Technologia i internet, Hobby i zabawy), 993 hasła. Hasło nie może zawierać innego hasła z bazy (poza tytułami i nazwami własnymi). Bez krajów kojarzonych z trwającą wojną lub polityką (jak Rosja). Nowe motywy ikon kategorii (sztućce, łapa, domek, teczka, puchar, maska, prezent, żarówka, kości); ikony rysowane w `src/components/category-icons.ts`.
- **2026-12-22:** Test właściciela na telefonie (`v0.1.0-rc.2`) bez zgłoszonych błędów. `v2.0.0` wychodzi z tym samym kodem gry. Nowe funkcje dopiero po wydaniu, jako osobny etap z planem.
- **2026-12-23:** Usunięte wtyczki wshobson/agents i projektowa zasada orchestratora. Zastępuje je globalny orkiestrator użytkownika. Limit agentów z 2026-12-15 zostaje.
- **2026-12-23:** Globalny orkiestrator użytkownika usunięty. Zastępuje go wtyczka oh-my-claudecode (OMC), zainstalowana globalnie za zgodą właściciela mimo hooków i serwera MCP. Limit agentów z 2026-12-15 zostaje.
- **2026-12-23:** Dokumentacja opisuje stan gry, a nie zakończone etapy: `docs/ekrany.md`, `docs/logika.md` (dawniej `docs/plan/02-logika.md`) i `docs/words/README.md`. Plany etapów 1–8 usunięte, ich skrót i lista rzeczy odłożonych są w `docs/historia.md`. `docs/plan/` jest puste i czeka na zakres wersji 3.
