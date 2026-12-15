# Wydawanie APK (dla właściciela)

APK buduje i podpisuje GitHub Actions (`.github/workflows/release.yml`). Ty robisz dwie rzeczy: **raz** tworzysz klucz podpisu, a przy każdym wydaniu wypychasz tag.

## 0. Włączenie workflow (jednorazowo)

Sesje Claude nie mogą tworzyć plików w `.github/workflows/` (token bez uprawnienia `workflow`), więc workflow leży w `docs/ci/release.yml` i trzeba go raz przenieść przez stronę GitHuba:

1. Otwórz plik do edycji: [docs/ci/release.yml na gałęzi claude/zen-archimedes-8tcc3p](https://github.com/ignacysa/impostor2.0/edit/claude/zen-archimedes-8tcc3p/docs/ci/release.yml).
2. W polu z nazwą pliku na górze ustaw kursor na początku nazwy i naciskaj Backspace, aż znikną `docs/` i `ci/`. Potem wpisz `.github/workflows/release.yml` (każdy `/` tworzy folder).
3. Usuń pierwszą linię pliku (komentarz „Docelowo: …”).
4. **Commit changes…** → zostaw „Commit directly to the claude/zen-archimedes-8tcc3p branch” → **Commit changes**.

To uruchomi pierwszy próbny build APK (bez podpisu) w zakładce **Actions**.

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

### Dodaj sekrety w GitHubie

Skopiuj plik klucza jako tekst base64 do schowka:

```bash
base64 -i impostor-release.jks | pbcopy
```

Wejdź w repo na GitHubie: **Settings → Secrets and variables → Actions → New repository secret** i dodaj cztery sekrety:

| Nazwa | Wartość |
|---|---|
| `IMPOSTOR_KEYSTORE_BASE64` | zawartość schowka (base64 pliku `.jks`) |
| `IMPOSTOR_KEYSTORE_PASSWORD` | hasło z `keytool` |
| `IMPOSTOR_KEY_ALIAS` | `impostor` |
| `IMPOSTOR_KEY_PASSWORD` | to samo hasło co wyżej |

## 2. Wydanie nowej wersji

Na gałęzi `main`, z aktualnym kodem:

```bash
git tag v0.1.0-rc.1
```

```bash
git push origin v0.1.0-rc.1
```

Workflow buduje APK (ok. 10 minut) i tworzy Release `v0.1.0-rc.1` z plikiem `impostor-0.1.0-rc.1.apk` i jego sumą SHA-256. Postęp widać w zakładce **Actions**.

- Tag `vX.Y.Z-rc.N` to wydanie testowe (oznaczone jako prerelease).
- Tag `vX.Y.Z` to wydanie zwykłe. Numer wersji musi rosnąć: `versionCode = X·10000 + Y·100 + Z`, a Y i Z są mniejsze niż 100.
- Bez sekretów wydanie się nie uda (workflow nie opublikuje niepodpisanego APK).

## 3. Instalacja na telefonie

1. Na telefonie otwórz [Releases](https://github.com/ignacysa/impostor2.0/releases) i pobierz `impostor-X.Y.Z.apk`.
2. Otwórz pobrany plik. Android zapyta o zgodę na instalację z tego źródła (przeglądarki lub menedżera plików): zezwól.
3. Zainstaluj. Gra działa bez internetu.

Nowszą wersję instalujesz tak samo, na starą. Gracze, ustawienia i punkty zostają.
