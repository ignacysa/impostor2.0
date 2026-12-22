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
      types.ts             # Player, Role, Settings, Round, Vote...
      random.ts            # RNG na crypto.getRandomValues, Fisher–Yates
      round.ts             # losowanie hasła i ról
      voting.ts            # głosy, wyłanianie „topki”
      scoring.ts           # punktacja i warunki wygranej
    data/
      words.ts             # baza haseł: kategoria → lista słów (PL)
    state/
      game.svelte.ts       # stan aplikacji (runes), wywołuje core, zapisuje do storage
      storage.ts           # adapter localStorage z wersjonowaniem schematu
  screens/                 # Setup, Cards, Discussion, Voting, Results
  components/              # wspólne komponenty UI
  styles/                  # tokeny (zmienne CSS), reset, czcionki lokalne
android/                   # projekt Capacitor, commitowany do repo
.github/workflows/         # build i release APK
```

Przepływ ekranów: `Setup → Cards → Discussion → Voting → Results → (nowa runda) Setup`.

### Zasady implementacji

- **Losowość:** tylko przez `core/random.ts`, czyli `crypto.getRandomValues` i tasowanie Fisher–Yates. Nigdy `Math.random()` do ról i haseł. Funkcje core przyjmują RNG jako parametr, żeby testy mogły użyć ziarna.
- **Bez powtórek haseł:** pamiętamy użyte hasła w storage i losujemy z nieużytych. Gdy pula kategorii się wyczerpie, resetujemy ją.
- **Prywatność kart:** karta gracza jest zakryta, dopóki gracz jej świadomie nie odsłoni. Po zakryciu ekran przejściowy „podaj telefon: <imię>” nie może zdradzać poprzedniej karty, także w animacji ani po cofnięciu.
- **Mobile first:** układ pionowy, duże cele dotyku (min. 48 px), obsługa `safe-area-inset-*`, przycisk „wstecz” Androida obsłużony świadomie (bez przypadkowego wyjścia z rundy).
- **Wydajność:** animujemy tylko `transform` i `opacity`. Budżet to **≤ 60 KB gzip JS** na starcie. Czcionki są lokalne, w formacie WOFF2 i z podzbiorem znaków PL.
- **Storage:** każdy zapis ma pole `version`. Przy zmianie schematu dopisujemy migrację, nie kasujemy danych gracza po cichu.
- **Język:** UI po polsku. Kod, identyfikatory i komentarze techniczne po angielsku.

## Dystrybucja: APK przez GitHub Releases

- Wypchnięcie tagu `vX.Y.Z` uruchamia workflow, który wykonuje `npm ci → test → build → cap sync android → gradle assembleRelease`. Następnie podpisuje APK i dołącza go do GitHub Release.
- APK jest podpisywany **zawsze tym samym kluczem** (keystore w GitHub Secrets jako base64 razem z hasłami). Dzięki temu nowa wersja instaluje się na starą bez odinstalowywania i bez utraty danych. Keystore **nigdy** nie trafia do repo.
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
npx cap sync android # kopiuje dist/ do projektu Android
```

## Agenci i narzędzia Claude Code

Wtyczki z marketplace [wshobson/agents](https://github.com/wshobson/agents) (`claude-code-workflows`) są włączone dla projektu w `.claude/settings.json`:

| Wtyczka | Agenci i skille | Kiedy używać |
|---|---|---|
| `javascript-typescript` | `typescript-pro`, `javascript-pro`, skille `typescript-advanced-types` i `javascript-testing-patterns` | Typy w `core/`, refaktoryzacja logiki |
| `frontend-mobile-development` | `frontend-developer`, `mobile-developer` | Ekrany i komponenty, Capacitor i Android. Agenci domyślnie myślą w React, więc zawsze podawaj im, że projekt jest w **Svelte 5 (runes)** |
| `unit-testing` | `test-automator`, `debugger`, `/test-generate` | Testy Vitest dla `core/`, diagnoza błędów |
| `ui-design` | `ui-designer`, `accessibility-expert`, `design-system-architect`, skille `mobile-android-design` i `interaction-design` | Wygląd, tokeny, animacja odwracania karty, dostępność |

Celowo pominięte: wtyczki chmurowe, backendowe i k8s (np. `cicd-automation`, który zawiera głównie agentów Terraform i Kubernetes). Workflow release APK piszemy ręcznie.

## Zasada orchestratora

W tym projekcie **główna sesja Claude Code działa jako orchestrator**. Planuje etapy, deleguje pracę do wyspecjalizowanych agentów, łączy wyniki i weryfikuje je. Właściciel projektu z góry zgodził się, żeby w trakcie realizacji orchestrator uruchamiał agentów, także kilku naraz. Nie pyta o to przy każdym zadaniu.

### Cykl pracy nad etapem

1. **Plan:** orchestrator rozpisuje etap w `docs/plan/` na zadania. Każde zadanie ma zakres plików, zależności, kryteria akceptacji i przypisanego agenta. Plan zatwierdza właściciel, zanim ruszy realizacja.
2. **Realizacja:** orchestrator uruchamia agentów według planu. Zadania niezależne idą równolegle, zależne po kolei.
3. **Weryfikacja:** po kodowaniu wchodzą agenci audytu i testów. Orchestrator sam uruchamia `npm test` i `npm run check` i czyta diff. Nie przyjmuje raportu agenta na słowo.
4. **Domknięcie:** orchestrator aktualizuje status w `docs/plan/ROADMAP.md` i raportuje właścicielowi, co zrobiono, co sprawdzono, a co zostało otwarte. Commit i push robi po akceptacji.

### Dobór agentów

Orchestrator sam dobiera agenta do zadania. Agenci z wtyczek mają `subagent_type` w formacie `wtyczka:agent`.

| Rodzaj zadania | Agent |
|---|---|
| Rozpoznanie kodu, szukanie w repo | `Explore` |
| Projekt techniczny etapu, podział na zadania | `Plan` |
| Logika gry i typy w `core/` | `javascript-typescript:typescript-pro` |
| Ekrany i komponenty Svelte | `frontend-mobile-development:frontend-developer` |
| Capacitor, Android, APK | `frontend-mobile-development:mobile-developer` |
| Testy Vitest | `unit-testing:test-automator` |
| Diagnoza błędu | `unit-testing:debugger` |
| Wygląd, tokeny, animacje | `ui-design:ui-designer`, `ui-design:design-system-architect` |
| Dostępność | `ui-design:accessibility-expert` |
| Audyt kodu po etapie | skill `/code-review` lub `/simplify`; `security-review` przed release |
| Podgląd UI w widoku mobilnym | Playwright (zrzuty 360×800) |
| Zadanie spoza tabeli | `general-purpose` |

### Zasady delegowania

- **Pełny brief:** agent startuje bez kontekstu rozmowy. Brief zawiera cel, pliki, które wolno zmieniać, kryteria akceptacji, format raportu i przypomnienie: *Svelte 5 z runes, TypeScript strict, nie React*. Agent ma też przestrzegać zasad z tego pliku.
- **Równoległość bez konfliktów:** agenci pracujący jednocześnie mają **rozłączne zbiory plików**. Jeśli dwa zadania muszą zmienić te same pliki, idą po kolei albo w osobnych worktree (`isolation: "worktree"`), a orchestrator scala wyniki.
- **Limit:** najwyżej **6 agentów naraz**. Agenci myślą w chmurze, lokalnie obciążają komputer (6 rdzeni, 8 GB RAM) głównie poleceniami w terminalu. Dlatego naraz najwyżej **2 agentów z ciężkimi poleceniami** (`npm install`/`ci`, `build`, Playwright). Pozostali to zadania „lekkie” (pisanie plików, research, audyt).
- **Kolejność typowa:** najpierw `core` i jego testy, potem UI, które z nich korzysta, na końcu audyt.
- **Większe etapy:** gdy etap wymaga wielu agentów w kilku fazach (np. kodowanie, potem weryfikacja każdego wyniku), orchestrator może użyć narzędzia Workflow. Zapowiada to w jednym zdaniu przed startem.
- **Drobne poprawki** (literówka, jedna linia) orchestrator robi sam, bez delegowania.
- **Gdy agentów z wtyczek nie ma w sesji** (np. Claude Code uruchomiono poza folderem projektu, a wtyczki są w zakresie projektu), orchestrator uruchamia `general-purpose` i każe mu najpierw wczytać plik agenta z `~/.claude/plugins/cache/claude-code-workflows/<wtyczka>/<wersja>/agents/<agent>.md` oraz potrzebne `skills/*/SKILL.md`. Najlepiej jednak uruchamiać Claude Code w folderze projektu.

### Dobór wtyczek i narzędzi

- Gdy do zadania brakuje specjalisty, orchestrator szuka go w marketplace `claude-code-workflows` (wshobson/agents) albo wśród innych zainstalowanych narzędzi.
- **Przed instalacją nowej wtyczki** orchestrator sprawdza jej zawartość. Wtyczki z hookami lub serwerami MCP wymagają wyraźnej zgody właściciela, bo obciążają komputer. Instaluje tylko w zakresie projektu (`--scope project`) i dopisuje wpis do „Dziennika decyzji”.
- Zbędne wtyczki wyłączamy, zamiast trzymać je „na zapas”.

## Definicja „gotowe” dla zmiany

1. `npm test` i `npm run check` przechodzą.
2. Nowa logika w `core/` ma testy (role, punktacja, losowanie z ziarnem).
3. UI sprawdzone w widoku mobilnym (np. 360×800) w trybie pionowym.
4. Brak zapytań sieciowych w czasie działania.

## Dziennik decyzji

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
