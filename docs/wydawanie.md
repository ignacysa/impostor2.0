# Wydawanie APK (dla właściciela)

APK buduje i podpisuje GitHub Actions (`.github/workflows/release.yml`). Ty robisz trzy rzeczy: **raz** tworzysz klucz podpisu i chronione środowisko `release`, przy każdym wydaniu wypychasz tag, a potem zatwierdzasz podpis jednym kliknięciem.

## 0. Workflow (`.github/workflows/release.yml`)

Workflow jest już w repo. Cała logika buildu siedzi w `scripts/ci/*.sh`, więc poprawki zwykle go nie dotykają.

Sesje Claude nie mogą zmieniać plików w `.github/workflows/` (token bez uprawnienia `workflow`). Jeśli Claude przygotuje nową wersję workflow, położy ją w `docs/ci/release.yml`. Wtedy przenieś ją w swoim klonie repo:

```bash
git pull && git mv -f docs/ci/release.yml .github/workflows/release.yml && git commit -m "Update release workflow" && git push
```

## 1. Klucz podpisu (jednorazowo)

Klucz (keystore) podpisuje każdą wersję. Android instaluje aktualizację na starą wersję tylko wtedy, gdy podpis się zgadza. **Jeśli zgubisz klucz, gracze będą musieli odinstalować grę (i stracić punkty), żeby dostać nowszą wersję.** Klucz nigdy nie trafia do repo.

### Utwórz klucz

Potrzebujesz `keytool`, który jest częścią JDK. Na Macu:

```bash
brew install openjdk@21
```

Potem, poza folderem repo (np. w katalogu domowym):

```bash
"$(brew --prefix openjdk@21)/bin/keytool" -genkeypair -v -keystore impostor-release.jks -alias impostor -keyalg RSA -keysize 4096 -validity 36500 -dname "CN=Impostor"
```

`keytool` poprosi o hasło (dwa razy). Wymyśl długie hasło i zapisz je. Klucz typu PKCS12 ma jedno hasło dla pliku i klucza.

### Zrób kopię zapasową

Zapisz w menedżerze haseł (lub innym bezpiecznym miejscu) **plik `impostor-release.jks`, hasło i alias `impostor`**. Bez nich nie wydasz aktualizacji.

### Utwórz chronione środowisko `release`

Klucz dostaje tylko osobny krok podpisu, który rusza wyłącznie przy tagu `v*` i dopiero po Twoim zatwierdzeniu. Build (npm, Gradle, skrypty, które może zmieniać Claude) klucza nigdy nie widzi. Dlatego sekrety wpisujesz w środowisko, **nie** w sekrety repozytorium.

W repo na GitHubie: **Settings → Environments → New environment**, nazwa `release`, potem:

1. **Required reviewers:** zaznacz i dodaj siebie. Odznacz „Prevent self-review”, bo jesteś jedynym recenzentem.
2. **Deployment branches and tags:** wybierz „Selected branches and tags” → **Add deployment branch or tag rule** → typ **Tag**, wzorzec `v*`.
3. **Environment secrets → Add environment secret**, cztery razy:

| Nazwa | Wartość |
|---|---|
| `IMPOSTOR_KEYSTORE_BASE64` | zawartość schowka (base64 pliku `.jks`) |
| `IMPOSTOR_KEYSTORE_PASSWORD` | hasło z `keytool` |
| `IMPOSTOR_KEY_ALIAS` | `impostor` |
| `IMPOSTOR_KEY_PASSWORD` | to samo hasło co wyżej |

Plik klucza skopiujesz jako tekst base64 do schowka tak:

```bash
base64 -i impostor-release.jks | pbcopy
```

**Nie dodawaj tych sekretów w „Secrets and variables → Actions” (sekrety repozytorium).** Stamtąd dostałby je każdy build na każdej gałęzi.

Po wpisaniu sekretów wyczyść schowek (skopiuj cokolwiek innego).

## 2. Wydanie nowej wersji

Na gałęzi `main`, z aktualnym kodem:

```bash
git tag v0.1.0-rc.1
```

```bash
git push origin v0.1.0-rc.1
```

Workflow buduje APK (ok. 10 minut). Potem krok **sign** czeka na Ciebie: w zakładce **Actions** otwórz uruchomienie, kliknij **Review deployments**, zaznacz `release` i **Approve and deploy**. GitHub wyśle Ci też powiadomienie. Po zatwierdzeniu workflow podpisuje APK i tworzy Release `v0.1.0-rc.1` z plikiem `impostor-0.1.0-rc.1.apk` i jego sumą SHA-256. Postęp widać w zakładce **Actions**.

- Tag `vX.Y.Z-rc.N` to wydanie testowe (oznaczone jako prerelease).
- Tag `vX.Y.Z` to wydanie zwykłe. Numer wersji musi rosnąć: `versionCode = X·10000 + Y·100 + Z`, a Y i Z są mniejsze niż 100.
- Bez sekretów w środowisku `release` wydanie się nie uda (workflow nie opublikuje niepodpisanego APK).
- Zatwierdzaj tylko tagi, które sam wypchnąłeś. Prośba o zatwierdzenie, której się nie spodziewasz, to sygnał, żeby odrzucić (**Reject**).

## 3. Instalacja na telefonie

1. Na telefonie otwórz [Releases](https://github.com/ignacysa/impostor2.0/releases) i pobierz `impostor-X.Y.Z.apk`.
2. Otwórz pobrany plik. Android zapyta o zgodę na instalację z tego źródła (przeglądarki lub menedżera plików): zezwól.
3. Zainstaluj. Gra działa bez internetu.

Nowszą wersję instalujesz tak samo, na starą. Gracze, ustawienia i punkty zostają.
