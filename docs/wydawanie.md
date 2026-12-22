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

Wpisując wartość, **nie naciskaj Enter na końcu**: pole sekretu dopisze wtedy znak nowej linii, który staje się częścią hasła (tak dwa razy padł podpis `v0.1.0-rc.1`). Od następnego wydania workflow sam obcina wszystko od pierwszego znaku nowej linii, ale lepiej go nie wpisywać.

Po wpisaniu sekretów wyczyść schowek (skopiuj cokolwiek innego).

### Odcisk certyfikatu

Każde APK Impostora jest podpisane certyfikatem `CN=Impostor` o odcisku SHA-256:

```
e63ab0d6ae6f7628b37f55b30e0ae9ea80e640db3264c5f6b11285085024b314
```

Odcisk nie jest tajny: to „odcisk palca” klucza, po którym poznasz, że APK pochodzi od Ciebie. Workflow porównuje z nim każdy podpis i przerywa wydanie, jeśli w środowisku `release` jest inny keystore. Takiego APK telefon i tak nie zainstalowałby na starą wersję.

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

## 4. Test na telefonie (lista kontrolna)

Po każdym wydaniu testowym `rc` przejdź tę listę. Błędy zgłoś Claude'owi z numerem punktu.

1. **Instalacja:** APK z Releases instaluje się i uruchamia. Ikona i nazwa „Impostor”, ekran startowy w kolorach stołu, bez białego błysku.
2. **Pełna runda:** dodaj 3–5 graczy, wybierz kategorie i graj. Każdy odkrywa kartę raz, potem jest dyskusja, głosowanie i wyniki. Punkty się zgadzają.
3. **Prywatność karty:** po zakryciu karty nic nie zdradza poprzedniej. Otwórz listę ostatnich aplikacji z odkrytą kartą: miniatura nie może pokazać hasła.
4. **Przycisk wstecz** w każdej fazie: zamyka okienka i kartę, w rundzie pyta, zanim ją przerwie. Nigdy nie wychodzi z gry przypadkiem.
5. **Restart w trakcie rundy:** zamknij aplikację (usuń z ostatnich) w losowaniu i w głosowaniu. Po ponownym uruchomieniu runda wraca, a odkryte karty są zablokowane.
6. **Duża czcionka:** Ustawienia → Wyświetlacz → rozmiar czcionki na maksimum. Tekst się nie ucina i nie łamie w połowie słów, przyciski da się nacisnąć.
7. **TalkBack:** włącz go i przejdź jedną rundę. Czytnik ogłasza tytuł każdego ekranu, przyciski mają zrozumiałe nazwy.
8. **Bez internetu:** włącz tryb samolotowy i zagraj rundę.
9. **Aktualizacja** (przy następnym `rc`): zainstaluj nowszą wersję na starą. Gracze, ustawienia i punkty zostają.
