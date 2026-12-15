# Etap 6: notatki z etapu 3 (do planu Android/APK)

Zebrane przy S3 (Capacitor 9.2.0, 2026-12-15). To wejście do planu etapu 6, nie plan.

## Wymagania budowania
- **JDK 21** (Capacitor kompiluje z `JavaVersion.VERSION_21`): `actions/setup-java` z Temurin 21.
- **Gradle 9.8.2** (wrapper), **AGP 9.4.1**. Dodać `gradle/actions/wrapper-validation`.
- **compileSdk/targetSdk 37, minSdk 26**: `platforms;android-37` i build-tools w CI (np. `android-actions/setup-android`).
- Kolejność: `npm ci → npm run build → npx cap sync android → ./gradlew assembleRelease`, bo `settings.gradle` wskazuje na `../node_modules/@capacitor/android`, a sync generuje ignorowane pliki.
- Wersja: `-PversionCode=… -PversionName=…` (obsłużone w `android/app/build.gradle`). Propozycja: `versionCode = major·10000 + minor·100 + patch`.
- Podpisywanie: keystore z GitHub Secrets (base64), jeszcze nie skonfigurowane.

## Do sprawdzenia na urządzeniu
- Release bez `INTERNET` ładuje stronę (Capacitor serwuje assety bez gniazda sieciowego; `src/release/AndroidManifest.xml` dodatkowo usuwa `INTERNET` i `ACCESS_NETWORK_STATE`).
- R8 (`minifyEnabled true`) niczego nie psuje.
- Na Androidzie 16+ z targetSdk ≥ 36 blokada pionu jest ignorowana na dużych ekranach (sw ≥ 600dp): na tabletach aplikacja się obraca.
- `EdgeToEdge.enable` w `MainActivity`: WebView pod paskami systemu, więc etap 5 musi obsłużyć `env(safe-area-inset-*)` i jasne ikony paska statusu.

## Na etap 5
- Przycisk wstecz: dodać `@capacitor/app` (9.0.x), `App.addListener('backButton', …)`; bez wtyczki wstecz zamyka aplikację.
- Ikona: brak warstwy `monochrome` (Android 13, ikony motywowe). Potrzebna osobna sylwetka.
