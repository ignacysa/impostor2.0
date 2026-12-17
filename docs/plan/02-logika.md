# Etap 2.2: specyfikacja logiki gry (`src/lib/core`)

Status: ✅ zaakceptowany 2026-12-15 (pytania Q1–Q3 rozstrzygnięte zgodnie z rekomendacjami, patrz sekcja 6). Podstawa: [02-projekt-gry.md](02-projekt-gry.md) (z „Decyzjami właściciela”), zasady v1, [02a-hasla.md](02a-hasla.md) (format bazy haseł).
Ten dokument jest kontraktem dla etapu 4: implementacja `core/` i testy Vitest mają się z nim zgadzać 1:1. Zmiana zasad oznacza zmianę tego pliku.

## 0. Konwencje

- **Czystość:** `core/` nie importuje Svelte, DOM, `localStorage`, Capacitora ani `data/words.ts`. Baza haseł i RNG wchodzą jako parametry. Jedyny „efekt” to zużywanie wartości z wstrzykniętego RNG.
- **Niemutowalność:** wszystkie pola są `readonly`, funkcje zwracają nowe obiekty (współdzielenie struktury dozwolone), nigdy nie modyfikują argumentów. Bez klas w stanie (wyjątek: `GameError`). Testy podają wejścia zamrożone przez `deepFreeze`.
- **Serializowalność:** stan (`Session` i wszystko w nim) to czysty JSON: bez `Set`, `Map`, `Date`, `undefined` i funkcji. `storage.ts` zapisuje go bez konwersji (plus pole `version`). W Svelte stan trzymamy w `$state.raw(session)` i podmieniamy w całości.
- **Błędy:** dwa rodzaje.
  - Błędne dane od użytkownika (imię) → `Result<T, E>` (UI pokazuje komunikat).
  - Naruszenie reguły, którą UI powinno było zablokować (zła faza, głos na siebie, ponowne odkrycie karty) → `throw new GameError(code)`. Stan wejściowy zostaje nietknięty.
- **tsconfig (etap 3):** `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`.

## 1. Model domeny

### 1.1 Typy (`core/types.ts`, `core/errors.ts`)

```ts
declare const brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [brand]: B };

export type PlayerId = Brand<string, 'PlayerId'>;     // nadaje warstwa state (crypto.randomUUID)
export type CategoryId = Brand<string, 'CategoryId'>; // = Category.id z data/words.ts

export type Role = 'player' | 'impostor' | 'jester' | 'chaos';
export type Phase = 'setup' | 'draw' | 'voting' | 'results';

export interface Player {
  readonly id: PlayerId;
  readonly name: string;                 // po normalizeName (NFC, przycięte, max 20 znaków)
}

export interface Settings {
  readonly impostorCount: number;                      // zawsze w [1, maxImpostors(players.length)]
  readonly disabledCategoryIds: readonly CategoryId[]; // patrz uzasadnienie niżej
  readonly jester: boolean;
  readonly chaos: boolean;
}

/** Strukturalnie zgodne z `Category` z data/words.ts, więc CATEGORIES podajemy wprost. */
export interface WordBankCategory {
  readonly id: CategoryId;
  readonly words: readonly { readonly text: string }[];
}
export type WordBank = readonly WordBankCategory[];

/** categoryId → teksty haseł użytych w bieżącym cyklu, w kolejności użycia. */
export type UsedWords = Readonly<Partial<Record<CategoryId, readonly string[]>>>;

interface RoundBase {
  readonly categoryId: CategoryId;
  readonly word: string;                 // losowane także w Chaosie (ujawniane w wynikach)
  readonly chaos: boolean;
  readonly impostorCount: number;        // efektywne k w chwili losowania (limit głosu, rozmiar topki)
  readonly order: readonly PlayerId[];   // kolejność graczy = siatka kart = kolejność głosowania
  readonly roles: Readonly<Record<PlayerId, Role>>;
}

export interface DrawRound extends RoundBase {
  readonly phase: 'draw';
  readonly seen: readonly PlayerId[];    // karty odkryte (= zablokowane), w kolejności odkrycia
}

export interface Ballot {
  readonly voter: PlayerId;
  readonly targets: readonly PlayerId[]; // [] = „Pomiń”
}

export interface VotingRound extends RoundBase {
  readonly phase: 'voting';
  readonly ballots: readonly Ballot[];   // ballots[i].voter === order[i]
}

export interface ResultsRound extends RoundBase {
  readonly phase: 'results';
  readonly ballots: readonly Ballot[];   // ballots.length < order.length ⇔ „Wyniki głosowania” (koniec przed czasem)
  readonly result: RoundResult;
}

export type Round = DrawRound | VotingRound | ResultsRound;

export type Outcome =
  | { readonly kind: 'chaos' }           // nikt nie wygrywa, 0 pkt
  | { readonly kind: 'noVotes' }         // koniec przed czasem i 0 oddanych wskazań: tylko ujawnienie
  | {
      readonly kind: 'decided';
      readonly winner: 'players' | 'impostors';
      readonly jesterWins: boolean;
      readonly escapedImpostors: readonly PlayerId[]; // Impostorzy spoza topki (pusta ⇔ winner = players)
    };

export interface RoundResult {
  readonly tally: Readonly<Record<PlayerId, number>>;  // każdy gracz, także 0
  readonly totalVotes: number;                         // suma wskazań (puste głosy = 0)
  readonly topka: readonly PlayerId[];                 // kolejność: głosy malejąco, potem `order`
  readonly outcome: Outcome;
  readonly deltas: Readonly<Record<PlayerId, number>>; // punkty za rundę, każdy gracz, także 0
}

export interface Session {
  readonly players: readonly Player[];                 // kolejność dodania
  readonly settings: Settings;
  readonly scores: Readonly<Record<PlayerId, number>>; // klucz dla każdego gracza i tylko dla nich
  readonly usedWords: UsedWords;
  readonly round: Round | null;                        // null ⇔ faza 'setup'
}

/** Co pokazuje awers karty. Impostor i Chaos dają IDENTYCZNY obiekt. */
export type CardView =
  | { readonly kind: 'word'; readonly role: 'player' | 'jester'; readonly categoryId: CategoryId; readonly word: string }
  | { readonly kind: 'impostor'; readonly categoryId: CategoryId };

export type StartBlocker =
  | { readonly kind: 'notEnoughPlayers'; readonly missing: number }
  | { readonly kind: 'noCategories' };

export type NameError = 'empty' | 'tooLong' | 'duplicate';
export type Result<T, E> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };

export type GameErrorCode =
  | 'wrongPhase' | 'notEnoughPlayers' | 'noCategories' | 'unknownPlayer' | 'duplicatePlayerId'
  | 'cardAlreadySeen' | 'cardsNotSeen'
  | 'notCurrentVoter' | 'selfVote' | 'duplicateTarget' | 'tooManyTargets';

export class GameError extends Error {
  constructor(readonly code: GameErrorCode, message?: string) { super(message ?? code); this.name = 'GameError'; }
}
```

Decyzje w modelu:
- **Faza wynika ze stanu:** `phaseOf(s) = s.round?.phase ?? 'setup'`. Nie ma osobnego pola `phase` w `Session`, więc faza i dane rundy nie mogą się rozjechać. Unia `Round` po `phase` daje kontrolę faz w czasie kompilacji (np. `castVote` przyjmuje tylko `VotingRound`), a funkcje i tak sprawdzają fazę w czasie działania (stan z `storage` to niesprawdzony JSON).
- **`ballots` jako tablica**, nie `Record`: głosowanie jest sekwencyjne, więc bieżący głosujący to `order[ballots.length]`. Koniec przed czasem wynika z `ballots.length < order.length`, nie trzeba flagi `skippedToResults`.
- **`disabledCategoryIds` zamiast listy włączonych:** kategoria dodana w aktualizacji aplikacji jest od razu włączona, a usunięta znika sama. Ustawienie domyślne to `[]`, czyli wszystkie włączone.
- **`seen` ustawiane przy odkryciu, nie przy zakryciu:** gdy aplikacja zginie z odkrytą kartą, karta i tak jest zablokowana. Stan „karta właśnie otwarta” należy do UI.
- **Impostor widzi kategorię** (wymóg z 02a: „Impostor z samą kategorią musi mieć szansę blefować”). Jester widzi hasło i swoją rolę.

### 1.2 Maszyna stanów

| Z | Zdarzenie (`session.ts`) | Do | Warunek (inaczej `GameError`) | Skutki |
|---|---|---|---|---|
| setup | `addPlayer`, `removePlayer`, `setImpostorCount`, `toggleCategory`, `setAllCategories`, `setJester`, `setChaos`, `resetScores` | setup | faza = setup (`wrongPhase`) | patrz 3.2–3.3 |
| setup | `play` (GRAJ) | draw | `startBlockers(s, bank)` puste | nowa runda, `usedWords` zaktualizowane |
| draw | `reveal(id)` | draw | `id` w rundzie (`unknownPlayer`), karta nieodkryta (`cardAlreadySeen`) | `seen += id` |
| draw | `beginVoting` | voting | wszystkie karty odkryte (`cardsNotSeen`) | `ballots = []` |
| draw | `abortRound` („Koniec gry”) | setup | — | `round = null`, 0 pkt, hasło zostaje zużyte |
| voting | `vote(voter, targets)` | voting lub results | reguły z 3.8 | dopisany głos; po ostatnim automatycznie `results` + punkty |
| voting | `finishVotingEarly` („Wyniki głosowania”) | results | — | rozstrzygnięcie z oddanych głosów + punkty |
| voting | `abortRound` (wstecz Androida po potwierdzeniu) | setup | — | jak wyżej, 0 pkt |
| results | `nextRound` („Następna runda”) | draw | `startBlockers` puste | nowa runda, ci sami gracze i ustawienia |
| results | `backToMenu` („Menu”) | setup | — | `round = null`, punkty zostają |

Każde inne zdarzenie w danej fazie rzuca `GameError('wrongPhase')`. **Punkty zmieniają się wyłącznie przy przejściu voting → results** (dokładnie raz na rundę) oraz w `resetScores`.

### 1.3 Niezmienniki (sprawdzane w testach)

- I1. `players[].id` są unikalne. `keys(scores)` = zbiór id graczy.
- I2. `1 ≤ settings.impostorCount ≤ maxImpostors(players.length)`.
- I3. `round ≠ null` ⇒ `round.order` jest równe `players.map(p => p.id)` (lista graczy jest zamrożona poza fazą setup).
- I4. Runda zwykła: dokładnie `k` ról `impostor`, `jester ? 1 : 0` ról `jester`, reszta `player`, przy czym `player` ≥ 1. Runda Chaosu: wszystkie role `chaos`.
- I5. `ballots[i].voter === order[i]`. W `voting`: `ballots.length < order.length`.
- I6. `usedWords[c]` nie ma duplikatów i (po `normalizeSession`) zawiera tylko hasła obecne w banku.

## 2. API modułów (`src/lib/core`)

Wszystkie funkcje są czyste względem argumentów. RNG to jedyne wejście ze stanem wewnętrznym.

```ts
// random.ts
export type Rng = () => number;                     // liczba całkowita z [0, 2^32)
export function createCryptoRng(fill?: (buf: Uint32Array) => Uint32Array): Rng; // domyślnie globalThis.crypto.getRandomValues, bufor 64 wartości
export function createSeededRng(seed: number): Rng; // mulberry32, tylko testy i debug
export function randomInt(rng: Rng, n: number): number;   // jednostajnie z [0, n); RangeError gdy n nie jest liczbą całkowitą w [1, 2^32]
export function chance(rng: Rng, num: number, den: number): boolean; // randomInt(rng, den) < num
export function shuffle<T>(rng: Rng, items: readonly T[]): T[];      // Fisher–Yates, kopia
export function pick<T>(rng: Rng, items: readonly T[]): T;           // RangeError dla pustej tablicy

// players.ts
export const MAX_NAME_LENGTH = 20;
export function normalizeName(raw: string): string;          // wersja do wyświetlania
export function nameKey(name: string): string;               // klucz do porównań (duplikaty)
export function validateName(raw: string, existing: readonly Player[]): Result<string, NameError>;
export function maxImpostors(playerCount: number): number;   // max(1, ⌊(n−1)/2⌋)
export function clampImpostorCount(k: number, playerCount: number): number;

// words-pool.ts
export function availableCategories(bank: WordBank, settings: Settings): readonly WordBankCategory[]; // włączone, niepuste, w kolejności banku
export function drawWord(rng: Rng, category: WordBankCategory, used: readonly string[]): { word: string; used: readonly string[] };
export function pruneUsedWords(used: UsedWords, bank: WordBank): UsedWords;

// round.ts
export interface StartRoundInput {
  readonly players: readonly Player[]; readonly settings: Settings;
  readonly bank: WordBank; readonly usedWords: UsedWords;
}
export function startRound(input: StartRoundInput, rng: Rng): { round: DrawRound; usedWords: UsedWords };
export function assignRoles(rng: Rng, order: readonly PlayerId[], impostorCount: number, jester: boolean): Readonly<Record<PlayerId, Role>>;
export function cardFor(round: Round, playerId: PlayerId): CardView;
export function canReveal(round: DrawRound, playerId: PlayerId): boolean;
export function revealCard(round: DrawRound, playerId: PlayerId): DrawRound;
export function cardsRemaining(round: DrawRound): number;
export function startVoting(round: DrawRound): VotingRound;

// voting.ts
export function currentVoter(round: VotingRound): PlayerId | null;   // order[ballots.length] albo null
export function candidatesFor(round: VotingRound, voter: PlayerId): readonly PlayerId[]; // order bez voter
export function castVote(round: VotingRound, voter: PlayerId, targets: readonly PlayerId[]): VotingRound;
export function isVotingComplete(round: VotingRound): boolean;
export function tallyVotes(order: readonly PlayerId[], ballots: readonly Ballot[]): Readonly<Record<PlayerId, number>>;
export function computeTopka(tally: Readonly<Record<PlayerId, number>>, order: readonly PlayerId[], k: number): readonly PlayerId[];
export function rankPlayers(result: RoundResult, order: readonly PlayerId[]): readonly PlayerId[]; // do tabeli wyników

// scoring.ts
export const POINTS = { playersWin: 1, impostorWin: 1, jesterWin: 1 } as const;
export const CHAOS_CHANCE = { num: 1, den: 5 } as const;
export function resolveOutcome(round: VotingRound, topka: readonly PlayerId[], totalVotes: number): Outcome;
export function scoreDeltas(round: RoundBase, outcome: Outcome): Readonly<Record<PlayerId, number>>;
export function resolveRound(round: VotingRound): ResultsRound;     // tally + topka + outcome + deltas
export function applyDeltas(scores: Session['scores'], deltas: RoundResult['deltas']): Session['scores'];

// session.ts — jedyne miejsce, które składa przejścia z 1.2
export function createSession(): Session;            // [], {k:1, disabled:[], jester:false, chaos:false}, {}, {}, null
export function phaseOf(s: Session): Phase;
export function addPlayer(s: Session, rawName: string, id: PlayerId): Result<Session, NameError>; // id zajęte → GameError('duplicatePlayerId')
export function removePlayer(s: Session, id: PlayerId): Session;
export function setImpostorCount(s: Session, k: number): Session;   // z clampem
export function toggleCategory(s: Session, id: CategoryId): Session;
export function setAllCategories(s: Session, bank: WordBank, enabled: boolean): Session;
export function setJester(s: Session, on: boolean): Session;
export function setChaos(s: Session, on: boolean): Session;
export function resetScores(s: Session): Session;
export function startBlockers(s: Session, bank: WordBank): readonly StartBlocker[];
export function play(s: Session, bank: WordBank, rng: Rng): Session;
export function reveal(s: Session, id: PlayerId): Session;
export function beginVoting(s: Session): Session;
export function vote(s: Session, voter: PlayerId, targets: readonly PlayerId[]): Session;
export function finishVotingEarly(s: Session): Session;
export function abortRound(s: Session): Session;
export function nextRound(s: Session, bank: WordBank, rng: Rng): Session;
export function backToMenu(s: Session): Session;
export function normalizeSession(raw: Session, bank: WordBank): Session; // po wczytaniu ze storage, patrz 3.11
```

Pomocnik testowy (poza `core/`, np. `src/lib/core/__tests__/helpers.ts`): `sequenceRng(...values: number[]): Rng` zwraca kolejne wartości i **rzuca, gdy się skończą**. Dzięki temu test wykrywa nieoczekiwane zużycie RNG.

## 3. Algorytmy

### 3.1 RNG

- `createCryptoRng`: wypełnia `Uint32Array(64)` przez `crypto.getRandomValues` i oddaje wartości po kolei, a po wyczerpaniu dolosowuje bufor. Nigdy `Math.random()`.
- `createSeededRng(seed)` to mulberry32 w dokładnie tej postaci (wartości referencyjne w T02):
  ```ts
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; };
  ```
- `randomInt(rng, n)` działa przez **odrzucanie** (bez obciążenia modulo): `limit = 2^32 − (2^32 mod n)`, potem losujemy `x = rng()` aż `x < limit`, i zwracamy `x mod n`. Zawsze zużywa ≥ 1 wartość, także dla `n = 1` (bez skrótów, żeby kolejność zużycia była przewidywalna).
- `shuffle` to Fisher–Yates: kopia tablicy, a dla `i` od `len−1` do `1` liczymy `j = randomInt(rng, i+1)` i zamieniamy `[i]` z `[j]`.
- Chaos: `chance(rng, 1, 5)`, czyli dokładnie 1/5 bez liczb zmiennoprzecinkowych.

### 3.2 Imiona i gracze

- `normalizeName(raw)`: `raw.normalize('NFC')`, usunięcie znaków sterujących (`\p{Cc}`, `\p{Cf}`), zamiana każdej sekwencji białych znaków na jedną spację, `trim()`. Wielkość liter zostaje.
- `nameKey(name)` = `normalizeName(name)` → `toLocaleLowerCase('pl')` → `ł→l` → NFD i usunięcie znaków łączących (`\p{M}`). Dzięki temu **„Zośka”, „zoska”, „ ZOŚKA ” i „Zośka” to duplikaty**, a „Łukasz” i „Lukasz” też. Uzasadnienie: imię jest jedyną etykietą karty, więc dwa imiona różniące się ogonkiem łatwo pomylić przy podawaniu telefonu.
- `validateName` sprawdza kolejno: `empty` (po normalizacji pusto) → `tooLong` (`[...name].length > 20`, liczone w punktach kodowych po NFC, więc „ą” to 1 znak) → `duplicate` (ten sam `nameKey` co istniejący gracz). Przy sukcesie zwraca znormalizowane imię.
- `addPlayer` dopisuje gracza na koniec listy z `scores[id] = 0`. `removePlayer` usuwa gracza i **jego punkty** (ponowne dodanie to nowe id i 0 pkt), po czym robi clamp `impostorCount`. Nieznane id → `GameError('unknownPlayer')`.

### 3.3 Liczba Impostorów

- `maxImpostors(n) = max(1, ⌊(n − 1) / 2⌋)`. Dla n = 0…9 daje: 1, 1, 1, 1, 1, 2, 2, 3, 3, 4.
- `clampImpostorCount(k, n) = min(max(1, ⌊k⌋), maxImpostors(n))`, a gdy `k` nie jest liczbą skończoną, wynik to 1.
- Clamp jest **trwały**: `removePlayer` zapisuje obniżoną wartość, a ponowne dodanie graczy jej nie przywraca. Suwak zawsze pokazuje to, co zapisane. `setImpostorCount` też robi clamp, a `startRound` liczy clamp ponownie (obrona przed uszkodzonym storage).
- Z `k ≤ (n−1)/2` wynika `n − k ≥ k + 1 ≥ 2`. Jester (gdy włączony) **zawsze** się mieści i zostaje ≥ 1 zwykły Gracz. Warunek z v1 `n > k` zostaje w kodzie jako straż.

### 3.4 Start rundy (`startRound`): kolejność zużycia RNG

Kolejność jest częścią kontraktu, bo testy z `sequenceRng` na niej polegają.

```
n = players.length;               n < 3      → GameError('notEnoughPlayers')
cats = availableCategories(...);  cats = []  → GameError('noCategories')
k = clampImpostorCount(settings.impostorCount, n)
cat   = cats[randomInt(rng, cats.length)]                       // RNG #1
{word, used} = drawWord(rng, cat, usedWords[cat.id] ?? [])      // RNG #2
chaos = settings.chaos && chance(rng, 1, 5)                     // RNG #3, tylko gdy Chaos włączony
roles = chaos ? wszyscy 'chaos' : assignRoles(rng, order, k, settings.jester)  // RNG #4… (n−1 wywołań randomInt)
return { round: { phase:'draw', categoryId:cat.id, word, chaos, impostorCount:k,
                  order: players.map(id), roles, seen: [] },
         usedWords: { ...usedWords, [cat.id]: used } }
```

Hasło jest losowane i oznaczane jako użyte **także w Chaosie** (ekran wyników je ujawnia) oraz gdy rundę przerwano przez „Koniec gry” (część graczy mogła je już widzieć).

### 3.5 Wybór kategorii i hasła

- **Kategoria: jednostajnie spośród dostępnych** (`availableCategories`: włączone, obecne w banku, z ≥ 1 hasłem, w kolejności banku, niezależnie od kolejności przełączania).
  Dlaczego nie ważona liczbą pozostałych haseł:
  1. Kategoria to jednostka widoczna dla graczy („temat rundy”). Włączenie kategorii ma dawać jej równy udział.
  2. Kategorie mają podobne rozmiary (40–55 haseł, 02a), więc różnica względem losowania „po hasłach” jest mała.
  3. Ważenie pozostałymi hasłami zmienia prawdopodobieństwa z rundy na rundę. Tuż po resecie puli kategoria nagle dominuje, a mała kategoria jest stale karana.
  4. Prosty i stabilny rozkład 1/m łatwo przetestować.
- **Hasło (`drawWord`)**:
  ```
  words  = unikalne teksty kategorii w kolejności banku
  used'  = used ∩ words (z zachowaniem kolejności; nieaktualne wpisy znikają)
  remaining = words \ used'
  if remaining = []:                          // pula wyczerpana → reset
      last  = ostatni element used'
      used' = (words.length > 1) ? [last] : []
      remaining = words \ used'               // ostatnie hasło nie wraca od razu po resecie
  word = remaining[randomInt(rng, remaining.length)]
  return { word, used: [...used', word] }
  ```
  Pusta kategoria nie trafia do `availableCategories`. Gdy mimo to trafi do `drawWord`, funkcja rzuca `GameError('noCategories')`.
- Pule są niezależne per kategoria. To samo hasło w dwóch kategoriach (02a tego zabrania) liczy się osobno. `usedWords` wyłączonej kategorii zostaje, więc po ponownym włączeniu cykl jest kontynuowany.

### 3.6 Role

```
shuffled  = shuffle(rng, order)
impostors = shuffled[0 .. k−1]
jesterId  = (jester && n > k) ? shuffled[k] : brak
reszta    = 'player'
```
Chaos (wylosowany w 3.4) nadpisuje wszystko: każdy dostaje `chaos`, nie ma Jestera, a `assignRoles` nie jest wywoływane (RNG #4 nie jest zużywane).

### 3.7 Karty

- `cardFor`: role `player` i `jester` dają `{kind:'word', role, categoryId, word}`. Role `impostor` i `chaos` dają `{kind:'impostor', categoryId}`, czyli obiekt identyczny co do struktury i wartości, więc UI nie ma jak odróżnić Chaosu.
- `revealCard` wymaga fazy `draw`, gracza z rundy i karty jeszcze nieodkrytej (w przeciwnym razie `cardAlreadySeen`). Funkcja dopisuje id do `seen`. `canReveal` to wersja bez wyjątku dla UI.
- `cardsRemaining = order.length − seen.length` (UI: „Zostały N karty”). `startVoting` wymaga `cardsRemaining = 0` (`cardsNotSeen`).

### 3.8 Głosowanie

`castVote(round, voter, targets)` sprawdza warunki w tej kolejności, a pierwszy niespełniony daje błąd:
1. `phase === 'voting'`, inaczej `wrongPhase`.
2. `voter === currentVoter(round)`, inaczej `notCurrentVoter` (także gdy wszyscy już głosowali).
3. Każdy cel jest w `order`, inaczej `unknownPlayer`.
4. Żaden cel nie jest równy `voter`, inaczej `selfVote`.
5. Cele bez powtórzeń, inaczej `duplicateTarget`.
6. `targets.length ≤ round.impostorCount`, inaczej `tooManyTargets`.

Pusta lista `[]` oznacza „Pomiń” i jest poprawnym głosem. Cele zapisujemy w podanej kolejności. Głos każdej roli (Impostor, Jester, Chaos) liczy się tak samo, a Impostor może wskazać innego Impostora. W Chaosie limit to także `round.impostorCount`.
`session.vote` po dopisaniu głosu sprawdza `isVotingComplete`. Gdy jest spełnione, wykonuje `resolveRound` i `applyDeltas`. `finishVotingEarly` robi to samo z bieżącymi głosami, także przy 0 głosów.

### 3.9 Zliczanie i topka

```
tally[id] = 0 dla każdego id z order;  za każdy cel każdego głosu: tally[cel] += 1
totalVotes = Σ tally
ranked = order posortowane: tally malejąco, przy remisie pozycja w order (sort stabilny)
firstLeftOut = tally[ranked[k]]      // pierwszy gracz poza k miejscami
topka = ranked.filter(id ⇒ tally[id] > firstLeftOut ∧ tally[id] > 0)
```
> **Zmiana 2026-12-17 (decyzja właściciela):** topka ma zawsze `k` miejsc, czyli tyle, ilu jest Impostorów, i nigdy więcej niż `k` osób.
- Remis na granicy (gracz na miejscu `k` ma tyle głosów co gracz na miejscu `k+1`) wyklucza **całą remisującą grupę**: nikt z niej nie wchodzi, a te miejsca zostają puste. Remis sprzyja więc Impostorom. `tiedAtBoundary` zwraca tę grupę, żeby ekran wyników mógł to wyjaśnić.
- Remis wewnątrz topki (obaj mieszczą się w `k` miejscach) nie przeszkadza: obaj wchodzą.
- Gdy mniej niż `k` graczy ma > 0 głosów, wolne miejsca zostają puste (nie dopełniamy graczami bez głosów).
- Gracz z 0 głosów nigdy nie jest w topce.
- `rankPlayers` używa tego samego porządku dla tabeli wyników.

### 3.10 Rozstrzygnięcie i punktacja

```
endedEarly = ballots.length < order.length
if round.chaos                      → { kind:'chaos' }
if endedEarly ∧ totalVotes = 0      → { kind:'noVotes' }
impostors = order.filter(rola = impostor);  escaped = impostors \ topka
winner    = escaped = [] ? 'players' : 'impostors'
jesterWins = istnieje jester ∧ jester ∈ topka
→ { kind:'decided', winner, jesterWins, escapedImpostors: escaped }
```

| Rozstrzygnięcie | `player` | `impostor` | `jester` | `chaos` |
|---|---|---|---|---|
| `chaos` | — | — | — | 0 |
| `noVotes` | 0 | 0 | 0 | — |
| `decided`, `winner = players` | **+1** | 0 | +1 jeśli `jesterWins`, inaczej 0 | — |
| `decided`, `winner = impostors` | 0 | **+1 każdy** (także złapany) | +1 jeśli `jesterWins`, inaczej 0 | — |

> **Zmiana 2026-12-17 (decyzja właściciela):** 1 punkt za każdą wygraną, dla każdej roli (wcześniej Gracze +2, Impostorzy i Jester +3).
- Jester nie dostaje punktu za wygraną Graczy, bo nie jest rolą `player`. Ponieważ topka ma najwyżej `k` miejsc, Jester w topce zawsze wypycha z niej któregoś Impostora, więc Jester wygrywa tylko razem z Impostorami.
- W Chaosie `tally` i `topka` są liczone normalnie (do pokazania w tabeli), ale nikt nie wygrywa i wszystkie delty są równe 0.
- `deltas` zawiera wpis dla każdego gracza (także 0). `applyDeltas` dodaje je do `scores`.

### 3.11 Normalizacja po wczytaniu (`normalizeSession`)

Uruchamiana po odczycie ze storage i migracji wersji. Nie kasuje graczy po cichu.
- Gracze: odrzucamy wpisy bez poprawnego `id`/`name` i powtórzone `id` (zostaje pierwsze wystąpienie), a imiona przepuszczamy przez `normalizeName`. Duplikaty po `nameKey` zostają (mogą pochodzić tylko z ręcznej edycji danych).
- `scores`: brakujący gracz dostaje 0. Usuwamy klucze nieistniejących graczy. Wartość nie będąca skończoną liczbą zamieniamy na 0.
- `settings`: clamp `impostorCount`, `disabledCategoryIds ∩ id z banku`, brakujące flagi ustawiamy na `false`.
- `usedWords`: `pruneUsedWords` (usuwa nieznane kategorie i hasła oraz duplikaty).
- `round`: jeśli jest niespójna (np. `order` ≠ id graczy, brak roli, zła długość `ballots`, nieznana faza), zamieniamy ją na `null`. Rundy nie przeliczamy na nowo.

## 4. Przypadki brzegowe

| # | Sytuacja | Zachowanie | Test |
|---|---|---|---|
| E1 | Ubywa graczy poniżej progu dla `k` (7→5→4) | `k` spada trwale 3→2→1. Dodanie graczy nie podnosi `k` | T13 |
| E2 | 3–4 graczy | `maxImpostors = 1`, suwak ma jedną wartość | T12 |
| E3 | Imiona różniące się wielkością liter, spacjami, NFC/NFD, ogonkami (ś/s, ł/l) | `duplicate` | T09 |
| E4 | Imię z samych spacji lub znaków sterujących | `empty` | T10 |
| E5 | 20 polskich liter / 21 znaków / emoji | 20 punktów kodowych OK, 21 to `tooLong`. Emoji złożone liczy się jako kilka punktów kodowych (akceptowalne) | T11 |
| E6 | Usunięcie gracza między rundami | Znikają jego punkty, pozostali zachowują swoje. Ponowne dodanie = 0 pkt | T14 |
| E7 | Zmiana graczy lub ustawień w trakcie rundy | Niemożliwa: `wrongPhase`. Lista jest edytowalna tylko w setup | T15 |
| E8 | 3 graczy, `k = 1`, Jester | Dokładnie 1 Impostor, 1 Jester, 1 Gracz | T21 |
| E9 | `impostorCount` uszkodzone w storage (np. 5 przy 4 graczach) | `normalizeSession` i `startRound` robią clamp do 1 | T22, T47 |
| E10 | Chaos i Jester włączone, wypada Chaos | Wszyscy `chaos`, brak Jestera, `assignRoles` nie zużywa RNG | T23 |
| E11 | Runda Chaosu: głosowanie i koniec przed czasem | Limit głosu `k`. Wynik zawsze `chaos` (ma pierwszeństwo przed `noVotes`), 0 pkt | T39 |
| E12 | Wyczerpana pula kategorii | Reset, a ostatnie hasło nie wypada w pierwszym losowaniu nowego cyklu | T29 |
| E13 | Jedyna włączona kategoria ma 1 hasło | Zawsze to samo hasło, bez błędu i bez pętli | T30 |
| E14 | Kategoria usunięta z banku w aktualizacji | Ignorowana i wycinana z ustawień. Gdy nic nie zostaje, blokada `noCategories` | T18, T47 |
| E15 | Nowa kategoria w aktualizacji | Włączona od razu (model `disabledCategoryIds`) | T18 |
| E16 | Hasło usunięte lub przemianowane w banku | Nieaktualne wpisy `usedWords` są pomijane i wycinane | T32 |
| E17 | „Żadna” kategoria | Blokada `noCategories`, GRAJ nieaktywny | T17 |
| E18 | Impostor lub Jester głosuje, także na innego Impostora | Głos liczy się normalnie | T35 |
| E19 | Wszyscy głosują na Jestera | Jester +1, Impostorzy uciekli: każdy +1. Gracze 0 | T38 |
| E20 | Remis na granicy topki, łącznie z „każdy ma 1 głos” | Nikt z remisujących nie wchodzi, miejsca zostają puste. Remis sprzyja Impostorom (zmiana 2026-12-17, wcześniej remis wciągał wszystkich) | T33 |
| E21 | Mniej niż `k` graczy z głosami | Topka mniejsza niż `k`, nieobjęci Impostorzy uciekają | T34 |
| E22 | `k = 2`, złapany jeden Impostor | Wygrywają Impostorzy, **obaj** +1 (wygrana drużynowa), `escapedImpostors` = ten drugi | T37 |
| E23 | Pełne głosowanie, wszyscy „Pomiń” | `totalVotes = 0`, topka pusta → wygrywają Impostorzy (+1), jak v1. Patrz Q1 | T42 |
| E24 | „Wyniki głosowania” przed pierwszym głosem albo po samych „Pomiń” | `noVotes`: tylko ujawnienie, 0 pkt. Patrz Q1 | T40 |
| E25 | „Wyniki głosowania” po ≥ 1 wskazaniu | Normalne rozstrzygnięcie z oddanych głosów (nawet 1 głos decyduje) | T41 |
| E26 | „Koniec gry” w losowaniu lub wstecz w głosowaniu | `round = null`, 0 pkt, hasło zostaje zużyte | T45 |
| E27 | „Następna runda” | Ci sami gracze, kolejność i ustawienia, punkty zostają, nowe losowanie | T44 |
| E28 | „Menu” po wynikach | Punkty zostają (patrz Q2) | T44 |
| E29 | Podwójne dotknięcie karty | Drugie `revealCard` rzuca `cardAlreadySeen`. UI ma używać `canReveal` | T25 |
| E30 | Aplikacja w tle z odkrytą kartą | UI zamyka kartę, a w core karta jest już w `seen` od chwili odkrycia | T25 |
| E31 | Bardzo dużo graczy (np. 40) | Brak limitu, `k ≤ 19`, algorytmy O(n·k) | T20 |
| E32 | Głos po zakończeniu głosowania lub głos złej osoby | `notCurrentVoter` albo `wrongPhase`, stan bez zmian | T35, T43 |
| E33 | Uszkodzona runda w storage | `normalizeSession` ustawia `round = null` | T47 |

## 5. Testy akceptacyjne (Vitest)

Fixtury: gracze `a, b, c, …` (id = mała litera, imię = wielka). Bank `BANK`: `zw` = [Kot, Pies, Lis, Żubr, Sowa], `kr` = [Polska, Chile], `one` = [Jedyne], `empty` = []. `seq(...)` = `sequenceRng`. `S(n, opts)` = sesja w setup z n graczami. Wszystkie wejścia są zamrożone przez `deepFreeze`.

**RNG (`random.ts`)**
- **T01** Given `createSeededRng(7)` dwa razy, when pobieramy po 10 wartości, then ciągi są równe. Dla ziarna 8 ciąg jest inny.
- **T02** Given `createSeededRng(42)`, then pierwsze trzy wartości to `2581720956, 1925393290, 3661312704`, a dla ziarna 1: `2693262067, 11749833, 2265367787` (zamraża algorytm).
- **T03** Given `seq(0xFFFFFFFF, 5)`, when `randomInt(rng, 3)`, then wynik to `2`: pierwsza wartość odrzucona, bo limit = 2^32−1.
- **T04** When `randomInt(rng, 0)`, `randomInt(rng, 1.5)` albo `pick(rng, [])`, then `RangeError`. `randomInt(seq(9), 1)` daje 0 i zużywa dokładnie 1 wartość.
- **T05** Given zamrożona `[1,2,3,4,5]`, when `shuffle`, then wynik jest permutacją, a wejście bez zmian. `shuffle(seq(0,0), ['a','b','c'])` daje `['b','c','a']`.
- **T06** (statystyczny) Given `createSeededRng(7)`, when 48 000 × `shuffle` tablicy 4 elementów, then występują wszystkie 24 permutacje i każda ma liczność w [1750, 2250].
- **T07** Given `createCryptoRng(fill)`, gdzie `fill` wpisuje 0,1,2,…, when pobieramy 130 wartości, then dostajemy 0…129, a `fill` wywołano 3 razy. Bez argumentu wartości są całkowite z [0, 2^32).

**Gracze i ustawienia**
- **T08** `normalizeName("  Ola \t  Nowak ")` daje `"Ola Nowak"`. `normalizeName("Zośka")` daje `"Zośka"` w NFC.
- **T09** Given gracz „Zośka” i „Łukasz”, when dodajemy „zośka”, „ ZOŚKA ”, „Zoska”, „Zośka”, „lukasz”, then każde daje `duplicate`, a „Zosia” przechodzi.
- **T10** `""`, `"   "`, `"\t\n"`, `"​"` dają `empty`.
- **T11** 20 znaków `"ąęółżźćńśąęółżźćńśąę"` przechodzi. 21 znaków daje `tooLong`. Kontrola: `validateName` sprawdza `empty` przed `tooLong`.
- **T12** `maxImpostors(n)` dla n = 0…9 daje `[1,1,1,1,1,2,2,3,3,4]`.
- **T13** Given 7 graczy i `k = 3`, when usuwamy 2 graczy, then `k = 2`. When usuwamy kolejnych 1, then `k = 1`. When dodajemy 3 graczy, then `k` nadal 1. `setImpostorCount(s, 99)` przy 7 graczach daje 3.
- **T14** Given punkty a=5, b=3, c=2, d=0, when `removePlayer(b)`, then `scores = {a:5, c:2, d:0}`. When dodajemy „B” z nowym id, then ma 0.
- **T15** Given sesja w `draw`, `voting` lub `results`, when wywołujemy dowolny reduktor setup z 1.2, then `GameError('wrongPhase')` i stan bez zmian. Dla `addPlayer` z zajętym id: `duplicatePlayerId`.
- **T16** `createSession()` daje fazę `setup`, `k = 1`, wszystkie kategorie włączone, Jester i Chaos wyłączone, puste punkty.

**Start rundy**
- **T17** Given 2 graczy i `setAllCategories(false)`, then `startBlockers` = `[{notEnoughPlayers, missing:1}, {noCategories}]`. Przy 3 graczach i 1 kategorii: `[]`. `play` z blokadą rzuca odpowiedni kod.
- **T18** Given wyłączone wszystko poza `empty` i id spoza banku `xx`, then `noCategories`. Given bank z nową kategorią, której nie ma w `disabledCategoryIds`, then jest dostępna.
- **T19** (determinizm) Given ta sama sesja i `createSeededRng(123)` dwa razy, when `play`, then rundy i `usedWords` są głęboko równe. Zamrożone wejście nie zostało zmienione.
- **T20** Given 7 graczy, `k = 3`, Jester, when 200 rund (`createSeededRng(1)`), then każda ma 3 Impostorów, 1 Jestera i 3 Graczy. Given 40 graczy i `k = 19`: 19/1/20.
- **T21** Given 3 graczy, `k = 1`, Jester, włączona tylko `zw`, Chaos wyłączony, when `play` z `seq(0,0,2,1)`, then a = impostor, b = jester, c = player, hasło „Kot”. Z `seq(0,0,0,0)`: b = impostor, c = jester, a = player.
- **T22** Given 4 graczy i uszkodzone `k = 5` (bez clampa w sesji), when `startRound`, then `round.impostorCount = 1`.
- **T23** Given 3 graczy, Chaos i Jester, when `play` z `seq(0,0,0)`, then `chaos = true`, wszystkie role `chaos`, a `seq` nie rzuca (brak tasowania). Z `seq(0,0,1,2,1)`: zwykła runda, a = impostor, b = jester.
- **T24** (statystyczny) Given 6 graczy, `k = 2`, Jester, `createSeededRng(2026)`, when 60 000 × `assignRoles`, then dla każdego gracza częstość `impostor` ∈ 1/3 ± 0,01, `jester` ∈ 1/6 ± 0,008, `player` ∈ 1/2 ± 0,01. Given Chaos włączony i `createSeededRng(99)`, when 20 000 × `startRound`, then udział rund Chaosu ∈ 0,20 ± 0,015. Przy Chaosie wyłączonym: 0 rund Chaosu w 2 000.

**Karty**
- **T25** Given runda w `draw`, when `reveal(a)` dwa razy, then drugie rzuca `cardAlreadySeen`, a `canReveal(a)` = false. `cardsRemaining` maleje 3→2.
- **T26** Given role impostor (zwykła runda) i chaos (runda Chaosu) w tej samej kategorii, then `cardFor` zwraca w obu przypadkach `{kind:'impostor', categoryId}` (`toStrictEqual`). Player daje `{kind:'word', role:'player', …, word}`, a Jester `{kind:'word', role:'jester', …}`.
- **T27** Given 1 z 3 kart nieodkryta, when `beginVoting`, then `cardsNotSeen`. Po odkryciu wszystkich: faza `voting`, `currentVoter` = a.

**Hasła**
- **T28** Given tylko `zw` i puste `usedWords`, when 5 rund, then 5 różnych haseł, a `usedWords.zw` ma długość 5 w kolejności losowania.
- **T29** Given `usedWords.zw = [Kot, Lis, Żubr, Sowa, Pies]`, when `drawWord(seq(0), zw, used)`, then hasło to „Kot” (z puli bez „Pies”), a `used` = `[Pies, Kot]`. Dla `seq(3)`: „Sowa”, a nigdy „Pies”.
- **T30** Given tylko `one`, when 3 rundy, then za każdym razem „Jedyne”, a `usedWords.one` = `[Jedyne]`.
- **T31** (statystyczny) Given `zw` (5 haseł) i `kr` (2 hasła) włączone, `createSeededRng(5)`, when 20 000 rund, then udział każdej kategorii ∈ 0,5 ± 0,015 (wybór jednostajny po kategoriach, nie po hasłach).
- **T32** Given `usedWords.zw = [Kot, Pies, Lis, Żubr, Sowa, Stare]`, when `drawWord`, then traktujemy pulę jako wyczerpaną (reset), a „Stare” znika z wyniku. `pruneUsedWords` usuwa „Stare”, kategorię `xx` i duplikaty.

**Głosowanie i topka**
- **T33** `computeTopka` z kolejnością `[a,b,c,d]`:
  - `k=1`, `{a:3,b:2}` → `[a]`
  - `k=1`, `{a:2,b:2,c:1}` → `[]` (remis na granicy)
  - `k=2`, `{a:3,b:1,c:1,d:1}` → `[a]`
  - `k=1`, każdy po 1 → `[]`
  - `k=2`, `{d:2,a:2}` → `[a,d]` (remis wewnątrz topki, kolejność z `order`)
  - `tiedAtBoundary`: `k=1`, `{a:2,b:2,c:1}` → `[a,b]`; bez remisu na granicy → `[]`
- **T34** `k=2`, `{a:2}`, reszta 0 → `[a]`. Wszyscy 0 → `[]`.
- **T35** Given głosuje a (`k = 1`), then:
  - `castVote(b, [c])` → `notCurrentVoter`
  - `(a, [z])` → `unknownPlayer`
  - `(a, [a])` → `selfVote`
  - `(a, [b, b])` przy `k = 2` → `duplicateTarget`
  - `(a, [b, c])` przy `k = 1` → `tooManyTargets`
  - `(a, [a, a, b])` → `selfVote` (kolejność sprawdzania)

  Po każdym błędzie runda jest niezmieniona. Głos Impostora na innego Impostora jest przyjmowany.
- **T36** Given a = impostor, when a, b, c głosują kolejno `[b]`, `[]`, `[a]`, then `ballots` mają 3 wpisy, pusty głos przesuwa kolejkę, `tally = {a:1, b:1, c:0}`, `totalVotes = 2`.

**Rozstrzygnięcie i punkty**
- **T37** Given 6 graczy, `k = 2`, a i b = impostor, when topka = `[a, c]`, then `decided`, `winner = 'impostors'`, `escapedImpostors = [b]`, delty a = +1, b = +1, reszta 0. When topka = `[a, b]`, then `winner = 'players'` i każdy `player` +1. When a, b i c mają po 2 głosy (remis na granicy), then topka = `[]` i wygrywają Impostorzy.
- **T38** Given 4 graczy, a = impostor, b = jester, when wszyscy głosują na b (b na c), then `jesterWins = true`, `winner = 'impostors'`, a = +1, b = +1, c i d = 0. Wariant z remisem a i b po 2 głosy: topka = `[]`, `jesterWins = false`, a = +1. Jester poza topką nie dostaje nic, także przy wygranej Graczy.
- **T39** Given runda Chaosu, when pełne głosowanie z wskazaniami, then `outcome = {kind:'chaos'}`, `tally` i `topka` policzone, wszystkie delty 0, `scores` bez zmian. Koniec przed czasem z 0 głosów też daje `chaos`.
- **T40** Given `voting` bez głosów, when `finishVotingEarly`, then `noVotes` i delty 0. To samo po 2 pustych głosach.
- **T41** Given a = impostor i 1 głos `b → [a]`, when `finishVotingEarly`, then `decided`, `winner = 'players'`, Gracze +1.
- **T42** Given pełne głosowanie, wszyscy „Pomiń”, then `topka = []`, `winner = 'impostors'`, każdy Impostor +1.
- **T43** Given ostatni głos oddany przez `session.vote`, then faza `results` i punkty zastosowane raz. Kolejny `vote` lub `finishVotingEarly` rzuca `wrongPhase`, a punkty się nie zmieniają.

**Przepływ sesji**
- **T44** Given dwie rozegrane rundy (`play` → … → `nextRound` → … → `backToMenu`), then `scores` to suma delt obu rund, `nextRound` zachowuje `order` i ustawienia, a po `backToMenu` punkty zostają. `resetScores` zeruje wszystkich graczy, zostawia graczy.
- **T45** Given `draw` z odkrytą 1 kartą oraz osobno `voting` z 1 głosem, when `abortRound`, then faza `setup`, `scores` bez zmian, a hasło rundy jest w `usedWords`.
- **T46** Tabela przejść: dla każdej pary (faza, zdarzenie) spoza 1.2 zdarzenie rzuca `wrongPhase` (test generowany z tabeli, np. `beginVoting` w setup, `nextRound` w voting, `finishVotingEarly` w draw, `reveal` w results).
- **T47** `normalizeSession` z danymi:
  - `k = 9` przy 4 graczach
  - `disabledCategoryIds` z `xx`
  - `scores` z obcym id i `NaN`
  - powtórzonym id gracza
  - rundą z `order` ≠ graczy

  Wynik: `k = 1`, bez `xx`, obce id usunięte, `NaN` zamienione na 0, duplikat id usunięty, `round = null`.
- **T48** (niemutowalność) Każda publiczna funkcja z sekcji 2 wywołana na zamrożonym wejściu nie rzuca `TypeError` i zwraca nowy obiekt (`!==` wejścia) przy zmianie stanu.

## 6. Pytania do właściciela

> **Rozstrzygnięte 2026-12-15:** właściciel przyjął wszystkie trzy rekomendacje. Q1: pełne głosowanie z samymi „Pomiń” → wygrywają Impostorzy (+3), koniec przed czasem bez wskazań → `noVotes`. Q2: punkty zerowane tylko ręcznie przyciskiem „Zeruj punkty” na ekranie głównym (z potwierdzeniem). Q3: runda w toku jest zapisywana i wznawiana, odkryta karta wraca zablokowana.

1. **Pełne głosowanie, w którym wszyscy wybrali „Pomiń”.** Decyzja nr 1 dotyczy tylko „Wyników głosowania” (koniec przed czasem). Proponuję:
   - koniec przed czasem bez żadnego wskazania (także po samych „Pomiń”) → tylko ujawnienie, 0 pkt;
   - pełne głosowanie z samymi „Pomiń” → wygrywają Impostorzy (+3), jak w v1, bo nikt ich nie wskazał.

   Alternatywa to traktować oba przypadki jako „tylko ujawnienie”. **Rekomendacja: jak w v1** (Impostor, którego nikt nie oskarżył, wygrywa).
2. **Kiedy zerować punkty.** Proponuję:
   - punkty zostają po „Następnej rundzie”, „Menu” i restarcie aplikacji;
   - usunięcie gracza kasuje tylko jego punkty, nowy gracz startuje od 0;
   - zerowanie wszystkich tylko ręcznie, przyciskiem „Zeruj punkty” na ekranie głównym (z potwierdzeniem).

   Wymaga to dodania przycisku do makiety ekranu głównego (2.1/etap 5). Alternatywa to automatyczne zerowanie po „Menu”, ale wtedy zmiana ustawień między rundami kasowałaby wynik wieczoru. **Rekomendacja: ręczny reset.**
3. **Czy zapisywać rundę w toku.** Android potrafi zamknąć aplikację w tle (np. przy połączeniu telefonicznym w czasie dyskusji). Stan rundy jest w pełni serializowalny, a `seen` ustawia się przy odkryciu, więc wznowienie nie pozwala ponownie zajrzeć w kartę. **Rekomendacja: zapisywać `round` i wznawiać na tym ekranie** (otwarta karta wraca jako zablokowana). Alternatywa (jak v1): po restarcie zawsze ekran główny, a runda przepada.
