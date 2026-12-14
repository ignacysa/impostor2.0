# Etap 1: kierunek wizualny

Status: ✅ zaakceptowany 2026-12-14 (styl, paleta, typografia i logo w obecnej wersji). Plansza: https://claude.ai/artifact/CCwen19hkb32YtYYwsADiN

## Brief od właściciela
- Styl **karciany**, dominują **ciepłe kolory**.
- Faktura i gramatura **papieru kartonowego**, jak w grze planszowej.
- Logo: **trzech średniowiecznych błaznów tańczących w kółku**.
- Nazwa gry: **Impostor 2.0**.

## Zadania

| # | Zadanie | Agent | Pliki | Kryteria akceptacji |
|---|---|---|---|---|
| 1.1 | Przewodnik stylu i tokeny | `ui-design:ui-designer` | `docs/design/STYLE.md`, `docs/design/tokens.css` | Paleta z kontrastem WCAG AA, fonty OFL z polskimi znakami, faktura papieru bez kosztu wydajności, anatomia karty, kolory ról, zasady animacji |
| 1.2 | Logo i ikona | `ui-design:ui-designer` | `docs/design/logo/*` | Ręcznie pisany SVG, 3 błaznów w kole (symetria co 120°), wersja pełna z napisem i sam emblemat pod ikonę aplikacji |
| 1.3 | Plansza stylu do akceptacji | orchestrator | artefakt (poza repo) | Logo, paleta, typografia i makiety kart ról na jednej stronie |

Zadania 1.1 i 1.2 idą równolegle, bo dotyczą rozłącznych plików. Zadanie 1.3 rusza po ich zakończeniu.
