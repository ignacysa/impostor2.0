# Etap 6: APK na Androida przez GitHub Releases

Status: ✅ gotowe 2026-12-16 (A1–A5); test na telefonie (A6) przechodzi do etapu 7 jako B7. Plan zatwierdzony 2026-12-15: decyzje 1A (keystore tworzy właściciel lokalnie), 2 (`v0.1.0-rc.1` testowo, `v2.0.0` po etapie 7), 3 (kontrola budowania tylko przy zmianach Androida).
Podstawa: [CLAUDE.md](../../CLAUDE.md) (sekcja „Dystrybucja”), [06-android-notatki.md](06-android-notatki.md) (wymagania z etapu 3), stan po prototypie ([ROADMAP.md](ROADMAP.md)).

## Cel

Wypchnięcie tagu `vX.Y.Z` buduje w GitHub Actions **podpisany** plik `impostor-X.Y.Z.apk` i dołącza go do GitHub Release. Gracz pobiera go z Releases, instaluje raz i gra offline. Każda kolejna wersja instaluje się na poprzednią bez utraty graczy i punktów, bo podpis jest zawsze ten sam.

## Postęp (2026-12-15)

- **A1–A4 gotowe.** Logika CI przeniesiona do `scripts/ci/*.sh`, bo sesje Claude nie mają uprawnienia `workflow` i nie mogą zmieniać `.github/workflows/`. Workflow tylko wywołuje skrypty, więc poprawki nie wymagają już właściciela.
- **A5 w połowie.** Build na gałęzi przechodzi (run 49637749011): APK 1,3 MB, bez `INTERNET`, wersja zgodna, na razie niepodpisany. Po drodze: nazwa pakietu platformy to `platforms;android-37.0` (skrypt wyszukuje ją sam), a Maven Central potrafi odpowiedzieć 429 (skrypt ponawia build do 3 razy).
- **Poprawka po audycie B1 (S1):** build nigdy nie dostaje klucza. Podpis robi osobny job `sign`, tylko przy tagu, w chronionym środowisku `release` z zatwierdzeniem właściciela. Nowy workflow w `docs/ci/release.yml` czeka na przeniesienie.
- **A5 gotowe (2026-12-16).** Po audycie B1 klucz jest tylko w środowisku `release`, a podpis robi osobny job bez checkoutu. Tag `v0.1.0-rc.1`, run 49740776559: APK `versionCode` 100, bez `INTERNET`, podpis v2+v3, certyfikat `CN=Impostor`, SHA-256 `e63ab0d6…b314`. [Release](https://github.com/ignacysa/impostor2.0/releases/tag/v0.1.0-rc.1) (prerelease) z `impostor-0.1.0-rc.1.apk` i sumą. Podpis padł 5 razy przez sekrety (brak sekretu, potem znaki nowej linii z Entera w polu sekretu). W `docs/ci/release.yml` jest poprawka: obcinanie nowej linii i kontrola odcisku certyfikatu. Właściciel musi przenieść plik przed kolejnym tagiem (`v0.1.0-rc.2` z 2026-12-17 wyszedł jeszcze bez tej poprawki).
- **A6 → B7:** test na telefonie, lista w `docs/wydawanie.md`, sekcja 4.

## Co już jest (etap 3)

- `android/` z Capacitora 9.2: appId `io.github.ignacysa.impostor`, tylko pion, `EdgeToEdge`, R8 w release.
- Brak `INTERNET` w manifeście, a nakładka `src/release/AndroidManifest.xml` usuwa go także z bibliotek.
- `build.gradle` przyjmuje `-PversionCode` i `-PversionName`.
- `ci.yml`: test, check, build i budżet bundla na push do `main` i PR. Nie buduje APK.
- `@capacitor/app` 9.0.2 dodany w etapie 5 (przycisk wstecz). Trafi do APK przez `cap sync`.

## Ograniczenie tej sesji

Android SDK pobiera się z `dl.google.com`, którego sieć tej sesji nie przepuszcza. **APK budujemy i sprawdzamy wyłącznie w GitHub Actions.** Orchestrator czyta logi i wyniki przez API GitHuba. Zainstalować APK na telefonie może tylko właściciel.

## Zadania

| # | Zadanie | Pliki | Zależy od | Agent |
|---|---|---|---|---|
| A1 | **Podpisywanie i wersja.** `signingConfigs.release` w `build.gradle` czyta keystore i hasła ze zmiennych środowiskowych (`IMPOSTOR_KEYSTORE`, `IMPOSTOR_KEYSTORE_PASSWORD`, `IMPOSTOR_KEY_ALIAS`, `IMPOSTOR_KEY_PASSWORD`). Bez nich release buduje się niepodpisany, zamiast się wywracać. Skrypt `scripts/version-from-tag.mjs`: `v1.2.3` → `versionName 1.2.3`, `versionCode = major·10000 + minor·100 + patch` (minor i patch < 100, inaczej błąd), sufiks `-rc.N` dozwolony (prerelease). Testy Vitest dla skryptu. `.gitignore`: `*.jks`, `*.keystore` | `android/app/build.gradle`, `scripts/version-from-tag.mjs`, `scripts/version-from-tag.test.ts`, `.gitignore` | — | mobile-developer |
| A2 | **Workflow `release.yml`.** Wyzwalacze: tag `v*.*.*` (wydanie) oraz push na dowolną gałąź, gdy zmienia się `android/**`, `capacitor.config.ts`, `package*.json` lub sam workflow (tylko kontrola budowania, bez wydania). Kroki: `npm ci → test → check → build → check:bundle → cap sync android`, JDK 21 (Temurin), Android SDK (platforma 37 i build-tools), `gradle/actions/wrapper-validation`, dekodowanie keystore z sekretu base64 do pliku tymczasowego, `./gradlew assembleRelease` z wersją z tagu. Kontrole na zbudowanym APK: `apksigner verify` (podpis, przy tagu obowiązkowy), `aapt dump permissions` (brak `INTERNET`), `versionCode` i `versionName` zgodne z tagiem. Przy tagu: Release z `impostor-X.Y.Z.apk`, sumą SHA-256 i instrukcją instalacji po polsku; tag z `-rc` → prerelease. Uprawnienia `contents: write` tylko w jobie wydania. Akcje przypięte do wersji | `.github/workflows/release.yml` | A1 | general-purpose (CI) |
| A3 | **Dopracowanie aplikacji pod Androida.** Jasne ikony paska stanu na ciemnym stole (`StatusBar` przez motyw w `styles.xml`, bez nowej wtyczki), kolor tła okna = `--c-table` (brak białego błysku przy starcie), ekran startowy w kolorach gry. Sprawdzenie, czy R8 nie usuwa klas Capacitora i `@capacitor/app` (reguły `proguard-rules.pro`, jeśli trzeba) | `android/app/src/main/res/**`, `android/app/proguard-rules.pro` | — | mobile-developer |
| A4 | **Instrukcja dla gracza i właściciela.** README: jak pobrać i zainstalować APK (zgoda na instalację z nieznanych źródeł), jak wydać nową wersję (tag), gdzie są sekrety. Krótko i po polsku | `README.md` | A2 | orchestrator |
| A5 | **Weryfikacja.** Push gałęzi → workflow buduje APK bez wydania (kontrola budowania, podpisu jeszcze nie ma). Po dodaniu sekretów przez właściciela: tag testowy (decyzja 2) → Release z podpisanym APK. Orchestrator sprawdza logi kontroli (`apksigner`, uprawnienia, wersja) | — | A1–A4, sekrety | orchestrator |
| A6 | **Test na telefonie (właściciel).** Instalacja z Releases, pełna rozgrywka, przycisk wstecz w każdej fazie, zejście w tło z odkrytą kartą, restart w trakcie rundy, potem instalacja wersji +1 na starą (dane zostają) | — | A5 | właściciel |

A1 i A3 idą równolegle (rozłączne pliki). A2 po A1. Wszystko lekkie: lokalnie nie budujemy Androida.

## Kryteria akceptacji

1. Push tagu `vX.Y.Z` daje Release z `impostor-X.Y.Z.apk` podpisanym kluczem z sekretów i `versionCode` z tagu.
2. W logach workflow widać, że APK nie ma uprawnienia `INTERNET`, a podpis jest poprawny.
3. Keystore ani hasła nie trafiają do repo, logów ani artefaktów.
4. Bez sekretów workflow na gałęzi nadal sprawdza, czy APK się buduje.
5. Właściciel zainstalował APK, przeszedł rundę i potwierdził działanie przycisku wstecz (A6).

## Decyzje właściciela

1. **Kto tworzy klucz podpisu (keystore).** To najważniejszy plik projektu: bez niego nie wydasz aktualizacji, którą da się zainstalować na starą wersję.
   - **A (rekomendacja):** tworzysz go na swoim komputerze jednym poleceniem `keytool` (przygotuję je, wymaga JDK: `brew install openjdk@21`) i sam wklejasz 4 sekrety w ustawieniach repo na GitHubie. Klucz nigdy nie przechodzi przez tę sesję. Kopię trzymasz np. w menedżerze haseł.
   - **B:** generuję go w tej sesji i przekazuję Ci plik i hasła do wklejenia w sekrety oraz do kopii zapasowej. Szybciej, ale klucz istniał na maszynie w chmurze.
2. **Pierwszy tag.** Rekomendacja: `v0.1.0-rc.1` jako wydanie testowe (prerelease, A5–A6), a `v2.0.0` dopiero po etapie 7 (audyt i testy). `versionCode` rośnie: 100 → 20000.
3. **Kontrola budowania na każdej gałęzi.** Rekomendacja: tak, ale tylko przy zmianach w `android/**`, `package*.json`, `capacitor.config.ts` i workflow, żeby nie palić minut Actions przy każdej zmianie UI.
