# Primordial – plan budowy

> **Dla agentów wykonujących plan:** WYMAGANY PODSKILL: użyj `superpowers:subagent-driven-development` (zalecane) albo `superpowers:executing-plans`, żeby wykonać plan zadanie po zadaniu. Kroki mają pola wyboru (`- [ ]`) do śledzenia postępu.

**Cel:** Zbudować i wgrać na Reddita grę Primordial (codzienna gra o projektowaniu gatunków) tak, żeby zdążyć ze zgłoszeniem do konkursu Reddit's Game of the Day Hackathon.

**Architektura:** Cała logika gry (DNA, środowisko, symulacja populacji, narrator, serwis dnia) to czysty TypeScript w `src/shared`, testowany w Vitest bez Devvit. Cienka warstwa serwerowa (`src/server`) mapuje żądania HTTP i Redis na ten serwis. Klient React (`src/client`) pokazuje kreator, próbną noc i raport. Rozstrzygnięcie nocy liczy się leniwie przy pierwszym wejściu po północy UTC i trafia do Redis.

**Stos:** TypeScript, Devvit Web (szablon React), Redis z Devvit, Vitest, React, SVG.

**Spec:** `docs/superpowers/specs/2026-12-02-primordial-design.md`

## Ograniczenia globalne (ze specyfikacji)

- Termin zgłoszeń: wtorek 8.12.2026, 18:00 PT (9.12, 3:00 czasu polskiego). **Własny termin oddania: 8.12, 20:00 czasu polskiego.**
- Język gry, README i opisu zgłoszenia: angielski.
- 4 cechy (`size`, `speed`, `armor`, `senses`), 10 punktów DNA, 3 diety (`plants`, `meat`, `scavenger`). Bez wyboru rozmnażania.
- Symulacja: ok. 100 kroków, model populacyjny, deterministyczna, ta sama funkcja dla „próbnej nocy” i prawdziwej nocy.
- Rozstrzygnięcie dnia „leniwie” po północy UTC; scheduler i flair są tylko dodatkiem.
- Walidacja po stronie serwera: suma DNA = 10, jeden gatunek na gracza na dobę.
- Filtr nazw gatunków, zakres 3–24 znaków.
- Dzikie gatunki NPC jawnie oznaczone jako „wild”.
- Aplikacji **nie publikujemy** do App Review; wgrywamy ją i testujemy prywatnie.
- Nie ma w zakresie: film z nocy, drzewo życia, muzeum skamieniałości, PvP na żywo.
- **Styl: pixel art.** Stworzenia to siatka 32×24 pikseli generowana z DNA (`src/shared/pixelSprite.ts`), skalowana wyłącznie w całkowitych wielokrotnościach (64, 128, 224 px szerokości), z `shape-rendering: crispEdges`. Ograniczona paleta (3 warianty na dietę + stałe: biel, czerń, złoto), pikselowe ramki bez zaokrągleń, wykres schodkowy, klocki zamiast pasków. Czcionka pikselowa tylko do nagłówków i przycisków; tekst opowieści zostaje w czytelnym monospace.
- **Kamień milowy 4.12:** cała pętla (kreator → próbna noc → raport) działa od początku do końca.
- **Koniec prac nad funkcjami: wieczór 6.12.**

## Ważne zastrzeżenie o Devvit

Dokumentacji Devvit nie dało się otworzyć narzędziami, z których powstał ten plan. Kod w `src/shared`, testy, interfejs i `src/server/handlers.ts` zostały uruchomione i sprawdzone (40 testów przechodzi, `tsc` bez błędów, a interfejs został obejrzany w przeglądarce na podglądzie z prawdziwymi obsługami żądań i pamięcią zamiast Redis). **Nie zostały sprawdzone** pliki z kontaktem do Devvit: `devvit.json`, `src/server/index.ts` i zakładane nazwy importów z `@devvit/web/server`. Zadanie 0 i zadanie 5 mówią, jak je zweryfikować i poprawić względem szablonu. Gdy szablon różni się od kodu z planu, szablon ma rację.

## Mapa plików

| Plik | Odpowiedzialność |
|---|---|
| `src/shared/types.ts` | wspólne typy (gatunek, środowisko, wynik symulacji) |
| `src/shared/rng.ts` | haszowanie tekstu na ziarno, generator liczb |
| `src/shared/dna.ts` | walidacja DNA, lista buildów, losowy build, przesunięcie punktów |
| `src/shared/environment.ts` | talia środowisk, prognoza, klucz dnia UTC |
| `src/shared/sim.ts` | symulacja populacji i strojenie (`TUNING`) |
| `src/shared/wild.ts` | dzikie gatunki NPC |
| `src/shared/names.ts` | losowe nazwy i filtr nazw |
| `src/shared/narrator.ts` | analiza losu gatunku, sugestia naprawy, opowieść, karta wyniku |
| `src/shared/game.ts` | serwis dnia: wypuszczenie, próba, rozstrzygnięcie, raport, stan |
| `src/server/handlers.ts` | obsługa żądań niezależna od frameworka |
| `src/server/redisStore.ts` | adapter Redis z Devvit do interfejsu `Store` |
| `src/server/index.ts` | trasy Express (dopasować do szablonu) |
| `src/shared/pixelSprite.ts` | generator pikselowych stworzeń: siatka 32×24, palety, scalanie pikseli w ścieżki SVG |
| `src/client/*` | interfejs React w stylu pixel art |
| `tests/*.test.ts` | testy Vitest |

---

### Zadanie 0: Szkielet i test platformy (2.12, pierwszy wieczór)

**Pliki:**
- Utwórz: katalog projektu `primordial` w `C:\moje\GitHub\reddit`
- Utwórz: `docs/superpowers/notes/2026-12-02-platform-check.md`

**Interfejsy:**
- Daje: działający szkielet Devvit wgrany na testowy subreddit, repozytorium git oraz zapisane odpowiedzi na pytania, od których zależą zadania 5 i 8.

- [ ] **Krok 1: Załóż konta i testowy subreddit**

Obie osoby: konto na developers.reddit.com i rejestracja w hackathonie na redditgameofday2026.devpost.com (przycisk „Join Hackathon”). Osoba od kodu: utwórz **publiczny** subreddit testowy (poniżej 200 członków), np. `r/PrimordialTest`.

- [ ] **Krok 2: Wygeneruj projekt z szablonu React**

Run (PowerShell, w `C:\moje\GitHub\reddit`):

```powershell
npm create devvit@latest
```

Wybierz szablon React i nazwę `primordial`; kreator może zapytać o logowanie na Reddita i subreddit testowy. Potem:

```powershell
cd primordial
npm install
git init
git add -A
git commit -m "chore: scaffold from Devvit React template"
```

Oczekiwane: katalog `primordial` z `devvit.json`, `src/client`, `src/server`, `src/shared` i plikiem README z komendami szablonu. Jeśli struktura jest inna, zapisz to w notatce z kroku 6 i dostosuj ścieżki w kolejnych zadaniach.

- [ ] **Krok 3: Uruchom playtest na testowym subreddicie**

Użyj komendy z README szablonu (zwykle `npm run dev` lub `npx devvit playtest r/PrimordialTest`). Oczekiwane: na subreddicie da się utworzyć post testowej aplikacji i zobaczyć ekran szablonu.

- [ ] **Krok 4: Sprawdź Redis, scheduler i czas żądania**

Dodaj tymczasową trasę `GET /api/ping` zgodnie z wzorem tras w szablonie: zapisuje w Redis klucz `ping` z bieżącym czasem i zwraca go. Wywołaj ją z klienta lub z przeglądarki. Następnie według dokumentacji Devvit (sekcje „Scheduler” i „Redis”) dodaj zadanie cron zapisujące czas w Redis i sprawdź po zdarzeniu, czy się wykonało. Zanotuj: czy cron działa i jaki jest najkrótszy dopuszczalny interwał, jakie limity czasu żądania i rozmiaru danych podaje dokumentacja, czy `hSet`/`hGetAll` działają tak, jak zakłada `src/server/redisStore.ts`.

- [ ] **Krok 5: Sprawdź pracę we dwoje**

W dokumentacji Devvit i na Discordzie/r/Devvit ustal: czy druga osoba może wgrywać (`upload`) i uruchamiać playtest tej samej aplikacji, czy jedno konto jest właścicielem. Jeśli nie ma współdzielenia, ustal zasadę: kod we wspólnym repozytorium Git, jedna osoba wgrywa.

- [ ] **Krok 6: Zapisz wyniki i zatwierdź**

Utwórz `docs/superpowers/notes/2026-12-02-platform-check.md` z sekcjami: „Redis działa (tak/nie)”, „Scheduler działa i minimalny interwał”, „Limity czasu i rozmiaru”, „Flair przez API (nieprzetestowane/tak/nie)”, „Praca we dwoje: ustalenie”. Następnie usuń trasę `/api/ping` i zatwierdź:

```powershell
git add -A
git commit -m "docs: record Devvit platform check"
```

**Jeśli scheduler lub Redis nie działają tak, jak zakłada plan:** nie zmienia to głównej ścieżki gry (rozstrzygnięcie jest leniwe); zadanie 8 pomiń.

---

### Zadanie 1: Podstawy współdzielone (DNA, środowisko, losowość)

**Pliki:**
- Utwórz: `src/shared/types.ts`, `src/shared/rng.ts`, `src/shared/dna.ts`, `src/shared/environment.ts`
- Utwórz: `tests/dna.test.ts`, `tests/environment.test.ts`, `vitest.config.ts`
- Zmień: `package.json` (dodanie Vitest)

**Interfejsy:**
- Daje: typy `Species`, `Dna`, `Environment`, `SimResult`; `validateDna`, `allBuilds`, `randomBuild`, `shiftDna`; `environmentForDate`, `forecastForDate`, `utcDateKey`; `hashSeed`, `mulberry32`, `pick`.

- [ ] **Krok 1: Zainstaluj Vitest i dodaj konfigurację**

```powershell
npm install --save-dev vitest
```

Utwórz `vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { globals: true, include: ['tests/**/*.test.ts'] },
});
```

W `package.json` dodaj do `scripts`: `"test": "vitest run"`.

- [ ] **Krok 2: Napisz testy, które na razie nie przejdą**

`tests/dna.test.ts`:

```ts
import { allBuilds, randomBuild, shiftDna, validateDna } from '../src/shared/dna';

describe('dna', () => {
  it('accepts a valid build and rejects bad ones', () => {
    expect(validateDna({ size: 4, speed: 2, armor: 2, senses: 2 })).toBeNull();
    expect(validateDna({ size: 5, speed: 5, armor: 5, senses: 5 })).toMatch(/exactly 10/);
    expect(validateDna({ size: 10.5, speed: -0.5, armor: 0, senses: 0 })).toMatch(/integer/);
    expect(validateDna({ size: 10, speed: 0, armor: 0 })).toMatch(/senses/);
    expect(validateDna(null)).toMatch(/object/);
  });

  it('enumerates all 286 builds that sum to 10', () => {
    const builds = allBuilds();
    expect(builds).toHaveLength(286);
    expect(builds.every((b) => validateDna(b) === null)).toBe(true);
  });

  it('randomBuild is deterministic and valid', () => {
    const a = randomBuild(42);
    expect(randomBuild(42)).toEqual(a);
    expect(validateDna(a.dna)).toBeNull();
  });

  it('shiftDna moves points and never goes negative', () => {
    expect(shiftDna({ size: 5, speed: 2, armor: 2, senses: 1 }, 'size', 'armor', 2)).toEqual({ size: 3, speed: 2, armor: 4, senses: 1 });
    expect(shiftDna({ size: 1, speed: 4, armor: 4, senses: 1 }, 'size', 'armor', 3)).toEqual({ size: 0, speed: 4, armor: 5, senses: 1 });
  });
});
```

`tests/environment.test.ts`:

```ts
import { ENVIRONMENTS, environmentForDate, forecastForDate, utcDateKey } from '../src/shared/environment';

describe('environment', () => {
  it('is deterministic per date and varies across dates', () => {
    expect(environmentForDate('2026-12-02')).toEqual(environmentForDate('2026-12-02'));
    const ids = new Set(Array.from({ length: 60 }, (_, i) => environmentForDate(`2026-12-${String((i % 28) + 1).padStart(2, '0')}-${i}`).id));
    expect(ids.size).toBeGreaterThan(4);
  });

  it('forecast shows a chance between 55 and 90 and a known environment', () => {
    for (let d = 1; d <= 28; d++) {
      const f = forecastForDate(`2026-12-${String(d).padStart(2, '0')}`);
      expect(f.chance).toBeGreaterThanOrEqual(55);
      expect(f.chance).toBeLessThanOrEqual(90);
      expect(ENVIRONMENTS.some((e) => e.id === f.envId)).toBe(true);
    }
  });

  it('utcDateKey formats as YYYY-MM-DD in UTC', () => {
    expect(utcDateKey(new Date('2026-12-02T23:59:59Z'))).toBe('2026-12-02');
  });
});
```

- [ ] **Krok 3: Uruchom testy i potwierdź niepowodzenie**

Run: `npx vitest run`
Oczekiwane: FAIL z błędem rozwiązywania importu (`../src/shared/dna` nie istnieje).

- [ ] **Krok 4: Utwórz implementację**

`src/shared/types.ts`:

```ts
export type Diet = 'plants' | 'meat' | 'scavenger';

export interface Dna {
  size: number;
  speed: number;
  armor: number;
  senses: number;
}

export interface Species {
  id: string;
  name: string;
  owner: string; // Reddit username, or 'wild' for NPC species
  dna: Dna;
  diet: Diet;
  wild: boolean;
  shielded?: boolean; // first species of a player: predators hit it less
}

export interface Environment {
  id: string;
  name: string;
  blurb: string;
  plants: number; // multiplier on plant supply
  chill: number; // extra upkeep for small bodies
  predation: number; // multiplier on kill chance
  hazard: number; // extra mortality for low armor
}

export type SimEventKind = 'extinct' | 'boom' | 'crash';

export interface SimEvent {
  step: number;
  kind: SimEventKind;
  speciesId: string;
}

export interface SpeciesResult {
  id: string;
  start: number;
  end: number;
  peak: number;
  series: number[]; // population after each step, index 0 = start
  eatenTotal: number;
  eatenBy: Record<string, number>; // predator id -> kills of this species
  extinctAt: number | null;
  survived: boolean;
}

export interface SimResult {
  env: Environment;
  steps: number;
  order: string[];
  results: Record<string, SpeciesResult>;
  events: SimEvent[];
}
```

`src/shared/rng.ts`:

```ts
/** FNV-1a 32-bit hash of a string, used to turn a date or name into a seed. */
export function hashSeed(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Small deterministic PRNG. Returns a function producing floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick<T>(rng: () => number, items: readonly T[]): T {
  const item = items[Math.floor(rng() * items.length)];
  if (item === undefined) throw new Error('pick() on an empty list');
  return item;
}
```

`src/shared/dna.ts`:

```ts
import type { Diet, Dna } from './types';
import { mulberry32 } from './rng';

export const TOTAL_DNA = 10;
export const TRAITS = ['size', 'speed', 'armor', 'senses'] as const;
export const DIETS: readonly Diet[] = ['plants', 'meat', 'scavenger'];

export function dnaSum(dna: Dna): number {
  return dna.size + dna.speed + dna.armor + dna.senses;
}

/** Returns an error message, or null when the DNA is valid. */
export function validateDna(dna: unknown): string | null {
  if (typeof dna !== 'object' || dna === null) return 'DNA must be an object';
  const d = dna as Record<string, unknown>;
  for (const t of TRAITS) {
    const v = d[t];
    if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > TOTAL_DNA) {
      return `Trait "${t}" must be an integer from 0 to ${TOTAL_DNA}`;
    }
  }
  if (dnaSum(d as unknown as Dna) !== TOTAL_DNA) {
    return `DNA points must add up to exactly ${TOTAL_DNA}`;
  }
  return null;
}

export function isDiet(value: unknown): value is Diet {
  return value === 'plants' || value === 'meat' || value === 'scavenger';
}

/** All integer DNA splits of 10 points over 4 traits (286 builds). */
export function allBuilds(): Dna[] {
  const out: Dna[] = [];
  for (let size = 0; size <= TOTAL_DNA; size++) {
    for (let speed = 0; speed <= TOTAL_DNA - size; speed++) {
      for (let armor = 0; armor <= TOTAL_DNA - size - speed; armor++) {
        out.push({ size, speed, armor, senses: TOTAL_DNA - size - speed - armor });
      }
    }
  }
  return out;
}

/** Random valid species traits for "Quick start" and for tests. */
export function randomBuild(seed: number): { dna: Dna; diet: Diet } {
  const rng = mulberry32(seed);
  const counts: Dna = { size: 0, speed: 0, armor: 0, senses: 0 };
  for (let i = 0; i < TOTAL_DNA; i++) {
    const t = TRAITS[Math.floor(rng() * TRAITS.length)] as (typeof TRAITS)[number];
    counts[t] += 1;
  }
  const diet = DIETS[Math.floor(rng() * DIETS.length)] as Diet;
  return { dna: counts, diet };
}

/** Moves `points` DNA points from one trait to another (used by "Try with +2 armor"). */
export function shiftDna(dna: Dna, from: keyof Dna, to: keyof Dna, points: number): Dna {
  const moved = Math.min(points, dna[from]);
  return { ...dna, [from]: dna[from] - moved, [to]: dna[to] + moved };
}
```

`src/shared/environment.ts`:

```ts
import type { Environment } from './types';
import { hashSeed, mulberry32 } from './rng';

export const ENVIRONMENTS: readonly Environment[] = [
  { id: 'calm', name: 'A suspiciously calm day', blurb: 'Nothing special. Nature is up to something.', plants: 1, chill: 0, predation: 1, hazard: 0 },
  { id: 'drought', name: 'Drought', blurb: 'Plants wither. Herbivores get dramatic.', plants: 0.55, chill: 0, predation: 1, hazard: 0 },
  { id: 'ice', name: 'Ice age', blurb: 'Small bodies freeze. Big ones have a moment.', plants: 0.8, chill: 1, predation: 1, hazard: 0 },
  { id: 'bloom', name: 'Algae bloom', blurb: 'Free lunch for everyone, briefly.', plants: 1.5, chill: 0, predation: 0.9, hazard: 0 },
  { id: 'volcano', name: 'Volcanic ash', blurb: 'Thin skin is out of fashion today.', plants: 0.8, chill: 0.3, predation: 1, hazard: 1 },
  { id: 'flood', name: 'Flood', blurb: 'Everyone is in the same puddle now.', plants: 1.1, chill: 0, predation: 1.25, hazard: 0.3 },
  { id: 'harvest', name: 'Bumper harvest', blurb: 'Plants everywhere, predators bored.', plants: 1.4, chill: 0, predation: 0.8, hazard: 0 },
  { id: 'hunt', name: 'Predator season', blurb: 'Hungry jaws all around.', plants: 1, chill: 0, predation: 1.4, hazard: 0 },
  { id: 'heat', name: 'Heatwave', blurb: 'Hot, dry and grumpy.', plants: 0.7, chill: 0, predation: 1.1, hazard: 0.4 },
  { id: 'meteor', name: 'Small meteor', blurb: 'Armor finally pays off.', plants: 0.9, chill: 0.2, predation: 1, hazard: 1.4 },
];

/** The environment for a UTC date string like "2026-12-02". Deterministic. */
export function environmentForDate(dateKey: string): Environment {
  const rng = mulberry32(hashSeed(`env:${dateKey}`));
  return ENVIRONMENTS[Math.floor(rng() * ENVIRONMENTS.length)] as Environment;
}

export interface Forecast {
  envId: string;
  chance: number; // 0..100 shown to the player
  text: string;
}

/**
 * The forecast shown to players before the night of `dateKey`. It names the
 * real environment with the stated chance, otherwise a different one, so the
 * player has to take a risk. Deterministic from the date.
 */
export function forecastForDate(dateKey: string): Forecast {
  const real = environmentForDate(dateKey);
  const rng = mulberry32(hashSeed(`forecast:${dateKey}`));
  const chance = 55 + Math.floor(rng() * 36); // 55..90
  let shown = real;
  if (rng() * 100 >= chance) {
    const others = ENVIRONMENTS.filter((e) => e.id !== real.id);
    shown = others[Math.floor(rng() * others.length)] as Environment;
  }
  return { envId: shown.id, chance, text: `${chance}% chance: ${shown.name}` };
}

export function utcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}
```

- [ ] **Krok 5: Uruchom testy**

Run: `npx vitest run`
Oczekiwane: PASS, 7 testów (4 w `dna`, 3 w `environment`).

- [ ] **Krok 6: Zatwierdź**

```powershell
git add -A
git commit -m "feat: add DNA, environment and RNG primitives"
```

---

### Zadanie 2: Symulacja populacji i bramka balansu

**Pliki:**
- Utwórz: `src/shared/sim.ts`, `src/shared/wild.ts`
- Utwórz: `tests/sim.test.ts`, `tests/balance.test.ts`

**Interfejsy:**
- Konsumuje: `Dna`, `Species`, `Environment`, `SimResult`, `ENVIRONMENTS`, `allBuilds`, `DIETS`, `mulberry32` (zadanie 1).
- Daje: `simulate(species: Species[], env: Environment): SimResult`, `advantage(a: Dna, b: Dna): number`, `STEPS`, `START_POP`, `TUNING`, `WILD_SPECIES: readonly Species[]`.

- [ ] **Krok 1: Napisz testy**

`tests/sim.test.ts`:

```ts
import { advantage, simulate, STEPS } from '../src/shared/sim';
import { ENVIRONMENTS } from '../src/shared/environment';
import { WILD_SPECIES } from '../src/shared/wild';
import type { Dna, Species } from '../src/shared/types';

const calm = ENVIRONMENTS[0]!;
const mk = (id: string, dna: Dna, diet: Species['diet'], extra: Partial<Species> = {}): Species => ({ id, name: id, owner: 'tester', dna, diet, wild: false, ...extra });
const even: Dna = { size: 3, speed: 3, armor: 2, senses: 2 };

describe('advantage', () => {
  it('is antisymmetric', () => {
    const a: Dna = { size: 6, speed: 1, armor: 2, senses: 1 };
    const b: Dna = { size: 1, speed: 5, armor: 3, senses: 1 };
    expect(advantage(a, b)).toBeCloseTo(-advantage(b, a), 10);
  });

  it('follows the cycle: armor > size > senses > speed > armor', () => {
    const pure = (k: keyof Dna): Dna => ({ size: 0, speed: 0, armor: 0, senses: 0, [k]: 10 });
    expect(advantage(pure('armor'), pure('size'))).toBeGreaterThan(0);
    expect(advantage(pure('size'), pure('senses'))).toBeGreaterThan(0);
    expect(advantage(pure('senses'), pure('speed'))).toBeGreaterThan(0);
    expect(advantage(pure('speed'), pure('armor'))).toBeGreaterThan(0);
  });

  it('an even spread is neutral against anyone', () => {
    const flat: Dna = { size: 2.5, speed: 2.5, armor: 2.5, senses: 2.5 };
    for (const b of [{ size: 10, speed: 0, armor: 0, senses: 0 }, { size: 1, speed: 6, armor: 2, senses: 1 }]) {
      expect(advantage(flat, b)).toBeCloseTo(0, 10);
    }
  });
});

describe('simulate', () => {
  const field = [...WILD_SPECIES, mk('a', even, 'plants'), mk('b', { size: 1, speed: 1, armor: 6, senses: 2 }, 'scavenger')];

  it('is deterministic', () => {
    expect(simulate(field, calm)).toEqual(simulate(field, calm));
  });

  it('records a full series for every species', () => {
    const r = simulate(field, calm);
    for (const s of field) expect(r.results[s.id]!.series).toHaveLength(STEPS + 1);
  });

  it('never produces NaN or negative populations', () => {
    for (const env of ENVIRONMENTS) {
      const r = simulate(field, env);
      for (const res of Object.values(r.results)) expect(res.series.every((v) => Number.isFinite(v) && v >= 0)).toBe(true);
    }
  });

  it('marks extinction with the step it happened', () => {
    const doomed = [mk('p', { size: 10, speed: 0, armor: 0, senses: 0 }, 'meat')];
    const r = simulate(doomed, calm);
    expect(r.results.p!.survived).toBe(false);
    expect(r.results.p!.extinctAt).not.toBeNull();
    expect(r.events.some((e) => e.kind === 'extinct' && e.speciesId === 'p')).toBe(true);
  });

  it('a shield makes the same species lose fewer individuals to predators', () => {
    const mkField = (shielded: boolean) => [...WILD_SPECIES, mk('me', { size: 2, speed: 2, armor: 2, senses: 4 }, 'plants', { shielded })];
    const eaten = (shielded: boolean) => simulate(mkField(shielded), calm).results.me!.eatenTotal;
    expect(eaten(true)).toBeLessThan(eaten(false));
  });

  it('records who ate whom', () => {
    const r = simulate([...WILD_SPECIES, mk('me', { size: 1, speed: 1, armor: 1, senses: 7 }, 'plants')], calm);
    const predators = new Set(['wild-stalker', 'wild-ripper']);
    const keys = Object.keys(r.results.me!.eatenBy);
    expect(keys.length).toBeGreaterThan(0);
    expect(keys.every((k) => predators.has(k))).toBe(true);
  });
});
```

`tests/balance.test.ts` (bramka balansu; ma się nie zepsuć po zmianach strojenia):

```ts
import { allBuilds, DIETS } from '../src/shared/dna';
import { ENVIRONMENTS } from '../src/shared/environment';
import { mulberry32 } from '../src/shared/rng';
import { simulate } from '../src/shared/sim';
import type { Diet, Dna, Species } from '../src/shared/types';

// Balance gate: random ecosystems must stay interesting. No diet or specialty may
// dominate or be hopeless. If this fails after a tuning change, the sim is unbalanced.
describe('balance', () => {
  it('keeps survival rates in a healthy band for every diet and specialty', () => {
    const rng = mulberry32(12345);
    const builds = allBuilds();
    const total = { n: 0, s: 0 };
    const diet: Record<string, { n: number; s: number }> = {};
    const group: Record<string, { n: number; s: number }> = {};

    for (let e = 0; e < 600; e++) {
      const count = 6 + Math.floor(rng() * 8);
      const species: Species[] = Array.from({ length: count }, (_, i) => ({
        id: `s${i}`,
        name: `s${i}`,
        owner: 'x',
        dna: builds[Math.floor(rng() * builds.length)] as Dna,
        diet: DIETS[Math.floor(rng() * DIETS.length)] as Diet,
        wild: false,
      }));
      const env = ENVIRONMENTS[Math.floor(rng() * ENVIRONMENTS.length)]!;
      const sim = simulate(species, env);
      for (const s of species) {
        const ok = sim.results[s.id]!.survived ? 1 : 0;
        total.n++;
        total.s += ok;
        (diet[s.diet] ??= { n: 0, s: 0 }).n++;
        diet[s.diet]!.s += ok;
        const top = (Object.entries(s.dna).sort((a, b) => b[1] - a[1])[0] as [string, number])[0];
        const key = `${top}/${s.diet}`;
        (group[key] ??= { n: 0, s: 0 }).n++;
        group[key]!.s += ok;
      }
    }

    const overall = total.s / total.n;
    expect(overall).toBeGreaterThan(0.4);
    expect(overall).toBeLessThan(0.75);
    for (const d of Object.values(diet)) {
      expect(d.s / d.n).toBeGreaterThan(0.35);
      expect(d.s / d.n).toBeLessThan(0.8);
    }
    for (const g of Object.values(group)) {
      expect(g.s / g.n).toBeGreaterThan(0.3);
      expect(g.s / g.n).toBeLessThan(0.85);
    }
  });
});
```

- [ ] **Krok 2: Uruchom testy i potwierdź niepowodzenie**

Run: `npx vitest run tests/sim.test.ts tests/balance.test.ts`
Oczekiwane: FAIL (brak `src/shared/sim`).

- [ ] **Krok 3: Zaimplementuj symulację i dzikie gatunki**

`src/shared/wild.ts`:

```ts
import type { Species } from './types';

/** Clearly marked NPC species that keep the ecosystem alive with few players. */
export const WILD_SPECIES: readonly Species[] = [
  { id: 'wild-mossback', name: 'Mossback Crawlers', owner: 'wild', dna: { size: 3, speed: 1, armor: 5, senses: 1 }, diet: 'plants', wild: true },
  { id: 'wild-hopper', name: 'Dune Hoppers', owner: 'wild', dna: { size: 1, speed: 6, armor: 1, senses: 2 }, diet: 'plants', wild: true },
  { id: 'wild-grazer', name: 'Gloom Grazers', owner: 'wild', dna: { size: 5, speed: 1, armor: 2, senses: 2 }, diet: 'plants', wild: true },
  { id: 'wild-stalker', name: 'Needle Stalkers', owner: 'wild', dna: { size: 2, speed: 5, armor: 1, senses: 2 }, diet: 'meat', wild: true },
  { id: 'wild-ripper', name: 'Dusk Rippers', owner: 'wild', dna: { size: 4, speed: 2, armor: 1, senses: 3 }, diet: 'meat', wild: true },
  { id: 'wild-scav', name: 'Ash Scavengers', owner: 'wild', dna: { size: 2, speed: 2, armor: 3, senses: 3 }, diet: 'scavenger', wild: true },
];
```

`src/shared/sim.ts`:

```ts
import type { Dna, Environment, SimEvent, SimResult, Species, SpeciesResult } from './types';

export const STEPS = 100;
export const START_POP = 40;
export const EXTINCT_BELOW = 1;

// "X beats Y": armor > size, speed > armor, senses > speed, size > senses.
// Every trait beats exactly one other and loses to exactly one, so no build
// dominates and an even build is neutral against everyone.
const BEATS: ReadonlyArray<readonly [keyof Dna, keyof Dna]> = [
  ['armor', 'size'],
  ['speed', 'armor'],
  ['senses', 'speed'],
  ['size', 'senses'],
];

/** Antisymmetric edge of `a` over `b`, roughly in [-1, 1]. */
export function advantage(a: Dna, b: Dna): number {
  let sum = 0;
  for (const [x, y] of BEATS) sum += a[x] * b[y] - b[x] * a[y];
  return sum / 100;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function killChance(pred: Species, prey: Species, env: Environment): number {
  const base = clamp(0.3 + 0.4 * advantage(pred.dna, prey.dna), 0.03, 0.9);
  const shield = prey.shielded ? 0.5 : 1;
  return clamp(base * env.predation * shield, 0, 0.95);
}

function upkeep(s: Species, env: Environment): number {
  return 0.8 + 0.05 * s.dna.size + 0.03 * s.dna.speed + env.chill * (10 - s.dna.size) * 0.02;
}

export const TUNING = {
  plantSupply: 280,
  scrapSupply: 80,
  carrionDecay: 0.4,
  encountersPerPredator: 0.3,
  preyHalfSaturation: 25,
  foodPerKill: 12,
  birthRate: 0.1,
  baseDeath: 0.02,
  hungerDeath: 0.08,
  maxKillShare: 0.3,
  maxPop: 120,
};

export function simulate(species: Species[], env: Environment): SimResult {
  const T = TUNING;
  const order = species.map((s) => s.id);
  const pop: Record<string, number> = {};
  const results: Record<string, SpeciesResult> = {};
  for (const s of species) {
    pop[s.id] = START_POP;
    results[s.id] = {
      id: s.id,
      start: START_POP,
      end: START_POP,
      peak: START_POP,
      series: [START_POP],
      eatenTotal: 0,
      eatenBy: {},
      extinctAt: null,
      survived: true,
    };
  }
  const events: SimEvent[] = [];
  let carrion = 0;

  for (let step = 1; step <= STEPS; step++) {
    const alive = species.filter((s) => (pop[s.id] as number) >= EXTINCT_BELOW);
    const demand: Record<string, number> = {};
    const intake: Record<string, number> = {};
    for (const s of alive) {
      demand[s.id] = (pop[s.id] as number) * upkeep(s, env);
      intake[s.id] = 0;
    }

    // Plants: shared by plant eaters in proportion to demand and senses.
    const grazers = alive.filter((s) => s.diet === 'plants');
    const grazeWeight = grazers.map((s) => (demand[s.id] as number) * (1 + 0.05 * s.dna.senses));
    const grazeTotal = grazeWeight.reduce((a, b) => a + b, 0);
    grazers.forEach((s, i) => {
      const share = grazeTotal > 0 ? (grazeWeight[i] as number) / grazeTotal : 0;
      intake[s.id] = Math.min(demand[s.id] as number, T.plantSupply * env.plants * share);
    });

    // Hunting: raw kills per (prey, predator), then capped per prey species.
    const raw: Record<string, Record<string, number>> = {};
    for (const pred of alive.filter((s) => s.diet === 'meat')) {
      const preyList = alive.filter((p) => p.id !== pred.id);
      const weights = preyList.map((p) => {
        const n = pop[p.id] as number;
        return n / (n + T.preyHalfSaturation);
      });
      const total = weights.reduce((a, b) => a + b, 0);
      if (total === 0) continue;
      const encounters = (pop[pred.id] as number) * T.encountersPerPredator;
      preyList.forEach((prey, i) => {
        const k = encounters * ((weights[i] as number) / total) * killChance(pred, prey, env);
        const row = (raw[prey.id] ??= {});
        row[pred.id] = k;
      });
    }
    const eatenOf: Record<string, number> = {};
    for (const prey of alive) {
      const row = raw[prey.id];
      if (!row) continue;
      const sum = Object.values(row).reduce((a, b) => a + b, 0);
      const cap = (pop[prey.id] as number) * T.maxKillShare;
      const scale = sum > cap ? cap / sum : 1;
      const result = results[prey.id] as SpeciesResult;
      for (const [predId, k] of Object.entries(row)) {
        const real = k * scale;
        eatenOf[prey.id] = (eatenOf[prey.id] ?? 0) + real;
        result.eatenBy[predId] = (result.eatenBy[predId] ?? 0) + real;
        intake[predId] = (intake[predId] as number) + real * (T.foodPerKill + 0.3 * prey.dna.size);
      }
      result.eatenTotal += eatenOf[prey.id] ?? 0;
    }

    // Scavengers: scraps plus carrion.
    const scavs = alive.filter((s) => s.diet === 'scavenger');
    const scavWeight = scavs.map((s) => (demand[s.id] as number) * (1 + 0.05 * s.dna.senses));
    const scavTotal = scavWeight.reduce((a, b) => a + b, 0);
    const scraps = T.scrapSupply * env.plants;
    const pool = scraps + carrion;
    let eatenCarrion = 0;
    scavs.forEach((s, i) => {
      const share = scavTotal > 0 ? (scavWeight[i] as number) / scavTotal : 0;
      const got = Math.min(demand[s.id] as number, pool * share);
      intake[s.id] = got;
      eatenCarrion += got;
    });
    carrion = Math.max(0, carrion - Math.max(0, eatenCarrion - scraps));

    // Population update.
    let newCarrion = 0;
    for (const s of alive) {
      const n = pop[s.id] as number;
      const fed = clamp((intake[s.id] as number) / (demand[s.id] as number), 0, 1);
      const births = n * T.birthRate * fed * Math.max(0, 1 - n / T.maxPop);
      const hunger = n * T.hungerDeath * (1 - fed);
      const base = n * T.baseDeath;
      const hazard = n * env.hazard * 0.03 * ((10 - s.dna.armor) / 10);
      const eaten = eatenOf[s.id] ?? 0;
      const next = n + births - hunger - base - hazard - eaten;
      newCarrion += hunger + base + hazard + eaten * 0.3;
      if (next < EXTINCT_BELOW) {
        pop[s.id] = 0;
        (results[s.id] as SpeciesResult).extinctAt = step;
        events.push({ step, kind: 'extinct', speciesId: s.id });
      } else {
        pop[s.id] = next;
      }
    }
    carrion = carrion * (1 - T.carrionDecay) + newCarrion;

    for (const s of species) {
      const result = results[s.id] as SpeciesResult;
      const v = pop[s.id] as number;
      result.series.push(v);
      if (v > result.peak) result.peak = v;
    }
  }

  for (const s of species) {
    const result = results[s.id] as SpeciesResult;
    result.end = pop[s.id] as number;
    result.survived = result.end >= EXTINCT_BELOW;
    const peakStep = result.series.indexOf(result.peak);
    if (result.peak >= result.start * 2 && peakStep > 0) {
      events.push({ step: peakStep, kind: 'boom', speciesId: s.id });
    }
    if (result.survived && result.peak > result.start && result.end <= result.peak * 0.4) {
      events.push({ step: STEPS, kind: 'crash', speciesId: s.id });
    }
  }
  events.sort((a, b) => a.step - b.step);

  return { env, steps: STEPS, order, results, events };
}
```

- [ ] **Krok 4: Uruchom testy**

Run: `npx vitest run tests/sim.test.ts tests/balance.test.ts`
Oczekiwane: PASS, 10 testów (9 w `sim`, 1 w `balance`). Przy początkowym strojeniu przeżywalność losowych gatunków wychodziła ok. 56% (rośliny 63%, mięsożercy 58%, padlinożercy 47%).

- [ ] **Krok 5: Zatwierdź**

```powershell
git add -A
git commit -m "feat: add population simulation with balance gate"
```

**Uwaga o strojeniu:** jeśli później zmienisz `TUNING`, uruchom `tests/balance.test.ts`. Silne zależności: zbyt duże `encountersPerPredator` albo `foodPerKill` powoduje wymieranie prawie wszystkiego (przeżywalność poniżej 5%), a `scrapSupply` decyduje o szansach padlinożerców.

---

### Zadanie 3: Nazwy i narrator

**Pliki:**
- Utwórz: `src/shared/names.ts`, `src/shared/narrator.ts`
- Utwórz: `tests/names.test.ts`, `tests/narrator.test.ts`

**Interfejsy:**
- Konsumuje: `mulberry32`, `pick`, `hashSeed` (zadanie 1), `simulate`, `WILD_SPECIES`, `ENVIRONMENTS` (zadanie 2).
- Daje: `randomName(seed)`, `checkName(raw): NameCheck`; `analyzeFate(sim, speciesId, all): Fate`, `writeStory(input): Story`, `resultCard(dayLabel, species, fate, result): string`.

- [ ] **Krok 1: Napisz testy**

`tests/names.test.ts`:

```ts
import { checkName, randomName } from '../src/shared/names';

describe('names', () => {
  it('trims and accepts normal names', () => {
    expect(checkName('  Armored   Pancake ')).toEqual({ ok: true, name: 'Armored Pancake' });
    expect(checkName("Gran's-Revenge 2")).toEqual({ ok: true, name: "Gran's-Revenge 2" });
  });

  it('rejects bad length, characters and non-strings', () => {
    expect(checkName('ab').ok).toBe(false);
    expect(checkName('x'.repeat(25)).ok).toBe(false);
    expect(checkName('<script>').ok).toBe(false);
    expect(checkName(42).ok).toBe(false);
  });

  it('catches blocked words, including simple disguises', () => {
    expect(checkName('Big Sh1t').ok).toBe(false);
    expect(checkName('f u c k').ok).toBe(false);
    expect(checkName('Scunthorpe Pancake').ok).toBe(false); // known false positive of simple filters, accepted
  });

  it('randomName is deterministic and passes its own filter', () => {
    expect(randomName(7)).toBe(randomName(7));
    for (let i = 0; i < 200; i++) expect(checkName(randomName(i)).ok).toBe(true);
  });
});
```

`tests/narrator.test.ts`:

```ts
import { analyzeFate, resultCard, writeStory } from '../src/shared/narrator';
import { ENVIRONMENTS } from '../src/shared/environment';
import { simulate } from '../src/shared/sim';
import { WILD_SPECIES } from '../src/shared/wild';
import type { Species } from '../src/shared/types';

const calm = ENVIRONMENTS[0]!;
const tasty: Species = { id: 'me', name: 'Juicy Hopper', owner: 'kasia', dna: { size: 1, speed: 1, armor: 1, senses: 7 }, diet: 'plants', wild: false };
const tank: Species = { id: 'tank', name: 'Mossy Tank', owner: 'marek', dna: { size: 0, speed: 3, armor: 6, senses: 1 }, diet: 'plants', wild: false };

describe('narrator', () => {
  it('explains an extinction caused by predators and suggests a counter', () => {
    const all = [...WILD_SPECIES, tasty];
    const sim = simulate(all, calm);
    const fate = analyzeFate(sim, 'me', all);
    if (fate.kind === 'extinct' || fate.kind === 'barely') {
      expect(fate.suggestion).not.toBeNull();
      expect(fate.suggestion!.points).toBe(2);
    }
    expect(['thrived', 'survived', 'barely', 'extinct']).toContain(fate.kind);
  });

  it('forces an extinction scenario and checks cause and suggestion', () => {
    const all: Species[] = [
      { id: 'hunter', name: 'Big Biter', owner: 'x', dna: { size: 10, speed: 0, armor: 0, senses: 0 }, diet: 'meat', wild: false },
      { id: 'hunter2', name: 'Big Biter 2', owner: 'y', dna: { size: 10, speed: 0, armor: 0, senses: 0 }, diet: 'meat', wild: false },
      { id: 'hunter3', name: 'Big Biter 3', owner: 'z', dna: { size: 10, speed: 0, armor: 0, senses: 0 }, diet: 'meat', wild: false },
      { id: 'prey', name: 'Squishy', owner: 'q', dna: { size: 0, speed: 0, armor: 0, senses: 10 }, diet: 'plants', wild: false },
    ];
    const sim = simulate(all, calm);
    const fate = analyzeFate(sim, 'prey', all);
    expect(fate.kind).toBe('extinct');
    expect(fate.cause).toBe('eaten');
    expect(fate.suggestion!.to).toBe('armor'); // armor counters a size-heavy predator
    expect(fate.suggestion!.label).toBe('Try with +2 armor');
  });

  it('writes a deterministic story that names rivals', () => {
    const all = [...WILD_SPECIES, tasty, tank];
    const sim = simulate(all, calm);
    const fate = analyzeFate(sim, 'me', all);
    const a = writeStory({ sim, speciesId: 'me', all, fate, seedKey: '2026-12-02' });
    const b = writeStory({ sim, speciesId: 'me', all, fate, seedKey: '2026-12-02' });
    expect(a).toEqual(b);
    expect(a.headline.length).toBeGreaterThan(5);
    expect(a.lines.join(' ')).toContain('Juicy Hopper');
    expect(a.lines[0]).toContain(calm.name);
  });

  it('builds a pasteable result card', () => {
    const all = [...WILD_SPECIES, tasty];
    const sim = simulate(all, calm);
    const fate = analyzeFate(sim, 'me', all);
    const card = resultCard('2026-12-02', tasty, fate, sim.results.me!);
    expect(card).toContain('Primordial 2026-12-02');
    expect(card).toContain('Juicy Hopper');
    expect(card).toContain('S1 V1 A1 N7');
  });
});
```

- [ ] **Krok 2: Uruchom testy i potwierdź niepowodzenie**

Run: `npx vitest run tests/names.test.ts tests/narrator.test.ts`
Oczekiwane: FAIL (brak modułów).

- [ ] **Krok 3: Zaimplementuj**

`src/shared/names.ts`:

```ts
import { mulberry32, pick } from './rng';

const ADJECTIVES = [
  'Grumpy', 'Armored', 'Sneaky', 'Fluffy', 'Midnight', 'Dramatic', 'Tiny', 'Colossal', 'Suspicious', 'Glorious',
  'Anxious', 'Velvet', 'Spiky', 'Sleepy', 'Reckless', 'Polite', 'Cursed', 'Radiant', 'Wobbly', 'Feral',
];
const CREATURES = [
  'Pancake', 'Lurker', 'Snapper', 'Nibbler', 'Hopper', 'Stomper', 'Skitterer', 'Gobbler', 'Drifter', 'Basher',
  'Muncher', 'Prowler', 'Wriggler', 'Bumbler', 'Crawler', 'Glider', 'Chomper', 'Waddler', 'Pouncer', 'Scuttler',
];

export function randomName(seed: number): string {
  const rng = mulberry32(seed);
  return `${pick(rng, ADJECTIVES)} ${pick(rng, CREATURES)}`;
}

const BLOCKED = [
  'fuck', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy', 'whore', 'slut', 'nazi', 'hitler', 'rape', 'porn', 'nigg', 'fagg', 'retard',
];

function normalizeForFilter(text: string): string {
  const map: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', $: 's', '!': 'i' };
  return text
    .toLowerCase()
    .replace(/[0134578@$!]/g, (c) => map[c] ?? '')
    .replace(/[^a-z]/g, '');
}

export type NameCheck = { ok: true; name: string } | { ok: false; reason: string };

/** Cleans and checks a species name typed by a player. */
export function checkName(raw: unknown): NameCheck {
  if (typeof raw !== 'string') return { ok: false, reason: 'Give your species a name' };
  const name = raw.replace(/\s+/g, ' ').trim();
  if (name.length < 3 || name.length > 24) return { ok: false, reason: 'Names need 3 to 24 characters' };
  if (!/^[A-Za-z0-9 '\-]+$/.test(name)) return { ok: false, reason: 'Use letters, numbers, spaces, apostrophes and hyphens only' };
  const flat = normalizeForFilter(name);
  if (BLOCKED.some((w) => flat.includes(w))) return { ok: false, reason: 'Nature has standards. Pick another name' };
  return { ok: true, name };
}
```

`src/shared/narrator.ts`:

```ts
import { hashSeed, mulberry32, pick } from './rng';
import type { Dna, SimResult, Species } from './types';

export type FateKind = 'thrived' | 'survived' | 'barely' | 'extinct';
export type Cause = 'eaten' | 'starved' | 'hazard' | null;

export interface Suggestion {
  from: keyof Dna;
  to: keyof Dna;
  points: number;
  label: string;
}

export interface Fate {
  kind: FateKind;
  cause: Cause;
  rivalId: string | null; // who ate the most of us
  victimId: string | null; // whom we ate the most
  eatenByRival: number;
  ateOfVictim: number;
  suggestion: Suggestion | null;
}

// Pairs [winner, loser]: the winner trait beats the loser trait (same cycle as the simulation).
const COUNTER: Record<keyof Dna, keyof Dna> = {
  size: 'armor', // armor beats size
  armor: 'speed', // speed beats armor
  speed: 'senses', // senses beat speed
  senses: 'size', // size beats senses
};

function dominantTrait(dna: Dna): keyof Dna {
  return (Object.entries(dna).sort((a, b) => b[1] - a[1])[0] as [keyof Dna, number])[0];
}

function biggestOther(dna: Dna, not: keyof Dna): keyof Dna {
  const entries = (Object.entries(dna) as [keyof Dna, number][]).filter(([k]) => k !== not);
  return entries.sort((a, b) => b[1] - a[1])[0]![0];
}

export function analyzeFate(sim: SimResult, speciesId: string, all: Species[]): Fate {
  const mine = all.find((s) => s.id === speciesId);
  const result = sim.results[speciesId];
  if (!mine || !result) throw new Error(`Unknown species ${speciesId}`);

  let rivalId: string | null = null;
  let eatenByRival = 0;
  for (const [pid, n] of Object.entries(result.eatenBy)) {
    if (n > eatenByRival) {
      eatenByRival = n;
      rivalId = pid;
    }
  }
  let victimId: string | null = null;
  let ateOfVictim = 0;
  for (const other of Object.values(sim.results)) {
    const n = other.eatenBy[speciesId] ?? 0;
    if (n > ateOfVictim) {
      ateOfVictim = n;
      victimId = other.id;
    }
  }

  let kind: FateKind;
  if (!result.survived) kind = 'extinct';
  else if (result.end >= result.start * 1.5) kind = 'thrived';
  else if (result.end >= result.start * 0.35) kind = 'survived';
  else kind = 'barely';

  let cause: Cause = null;
  let suggestion: Suggestion | null = null;
  if (kind === 'extinct' || kind === 'barely') {
    const rival = all.find((s) => s.id === rivalId);
    if (rival && result.eatenTotal >= result.start * 0.6) {
      cause = 'eaten';
      const rivalTrait = dominantTrait(rival.dna);
      const to = COUNTER[rivalTrait];
      const from = biggestOther(mine.dna, to);
      suggestion = { from, to, points: 2, label: `Try with +2 ${to}` };
    } else if (sim.env.hazard >= 0.8 && mine.dna.armor <= 3) {
      cause = 'hazard';
      suggestion = { from: biggestOther(mine.dna, 'armor'), to: 'armor', points: 2, label: 'Try with +2 armor' };
    } else {
      cause = 'starved';
      const from: keyof Dna = mine.dna.size >= 3 ? 'size' : biggestOther(mine.dna, 'senses');
      suggestion = { from, to: 'senses', points: 2, label: 'Try with +2 senses' };
    }
  }
  return { kind, cause, rivalId, victimId, eatenByRival, ateOfVictim, suggestion };
}

const HEADLINE: Record<FateKind, string[]> = {
  thrived: ['A triumph of questionable taste', 'Evolution nods approvingly', 'Your lineage is suddenly everywhere'],
  survived: ['Still here, still weird', 'Alive, and mildly smug about it', 'A quiet victory by not dying'],
  barely: ['Hanging on by a claw', 'The survivors would like a word', 'Technically alive. Spiritually exhausted'],
  extinct: ['The fossil record will remember. Briefly.', 'A short but bold chapter', 'Nature has left the chat'],
};

export interface StoryInput {
  sim: SimResult;
  speciesId: string;
  all: Species[];
  fate: Fate;
  seedKey: string; // e.g. the date, so the same night always reads the same
}

export interface Story {
  headline: string;
  lines: string[];
}

function owner(s: Species | undefined): string {
  if (!s) return 'someone';
  return s.wild ? 'the wild' : `u/${s.owner}`;
}

export function writeStory(input: StoryInput): Story {
  const { sim, speciesId, all, fate, seedKey } = input;
  const mine = all.find((s) => s.id === speciesId) as Species;
  const result = sim.results[speciesId]!;
  const rival = all.find((s) => s.id === fate.rivalId);
  const victim = all.find((s) => s.id === fate.victimId);
  const rng = mulberry32(hashSeed(`${seedKey}:${speciesId}`));
  const lines: string[] = [];
  const start = Math.round(result.start);
  const end = Math.round(result.end);

  lines.push(`Conditions: ${sim.env.name}. ${sim.env.blurb}`);
  if (fate.kind === 'extinct') {
    const day = result.extinctAt ?? sim.steps;
    lines.push(`The ${mine.name} lasted ${day} of ${sim.steps} steps. Population ${start} → 0.`);
  } else {
    lines.push(`The ${mine.name} went from ${start} to ${end}${result.peak > start * 1.2 ? `, peaking at ${Math.round(result.peak)}` : ''}.`);
  }
  if (fate.cause === 'eaten' && rival) {
    const n = Math.round(fate.eatenByRival);
    lines.push(
      pick(rng, [
        `Your biggest enemy: the ${rival.name} (${owner(rival)}), who ate ${n} of yours and did not even send a thank-you note.`,
        `The ${rival.name} (${owner(rival)}) treated your species as a buffet. ${n} went missing.`,
        `${n} of yours became lunch for the ${rival.name} (${owner(rival)}). It was nothing personal. It was very personal.`,
      ]),
    );
  } else if (fate.cause === 'starved') {
    lines.push(pick(rng, ['Food ran short, and so did patience.', 'There was simply not enough dinner to go around.', 'Hunger did the work that predators did not.']));
  } else if (fate.cause === 'hazard') {
    lines.push(pick(rng, ['Thin skin was not a good look today.', 'The weather had opinions about your armor.']));
  } else if (rival && fate.eatenByRival >= 5) {
    lines.push(`The ${rival.name} (${owner(rival)}) took ${Math.round(fate.eatenByRival)} of yours. You shrugged it off. Mostly.`);
  }
  if (victim && fate.ateOfVictim >= 5) {
    lines.push(`Meanwhile you ate ${Math.round(fate.ateOfVictim)} of the ${victim.name} (${owner(victim)}). Circle of life, extra crunchy.`);
  }
  return { headline: pick(rng, HEADLINE[fate.kind]), lines };
}

/** Plain-text result card, ready to paste into a Reddit comment. */
export function resultCard(dayLabel: string, species: Species, fate: Fate, result: { start: number; end: number }): string {
  const icon = { thrived: '🧬', survived: '🌿', barely: '🦴', extinct: '💀' }[fate.kind];
  const trend = fate.kind === 'extinct' ? 'extinct' : `${Math.round(result.start)} → ${Math.round(result.end)}`;
  return `${icon} Primordial ${dayLabel}\n${species.name}: ${trend}\nS${species.dna.size} V${species.dna.speed} A${species.dna.armor} N${species.dna.senses} · ${species.diet}`;
}
```

- [ ] **Krok 4: Uruchom testy**

Run: `npx vitest run tests/names.test.ts tests/narrator.test.ts`
Oczekiwane: PASS, 8 testów (4 + 4).

- [ ] **Krok 5: Zatwierdź**

```powershell
git add -A
git commit -m "feat: add name filter and narrator"
```

**Zadanie dla osoby od tekstów (równolegle, bez kodu do czwartku 4.12):** w `narrator.ts` rozbuduj tablice `HEADLINE` i warianty zdań w `writeStory` do 5–8 wersji na każdy rodzaj zdarzenia, ton nature-documentary, po angielsku, bez naśladowania konkretnej osoby. Po każdej zmianie uruchom `npx vitest run tests/narrator.test.ts`.

---

### Zadanie 4: Serwis dnia, obsługa żądań, adapter Redis

**Pliki:**
- Utwórz: `src/shared/game.ts`, `src/server/handlers.ts`, `src/server/redisStore.ts`
- Utwórz: `tests/game.test.ts`, `tests/handlers.test.ts`

**Interfejsy:**
- Konsumuje: wszystko z zadań 1–3.
- Daje: `GameService` z metodami `release`, `trial`, `resolve`, `report`, `state`, `today`; `MemoryStore`, interfejs `Store`; `GameState`, `Report`, `TrialResult`; `createHandlers(game)` z `state`, `trial`, `release`; `RedisStore`.

- [ ] **Krok 1: Napisz testy**

`tests/game.test.ts`:

```ts
import { addDays, GameService, MemoryStore } from '../src/shared/game';

const input = (name = 'Armored Pancake') => ({ name, dna: { size: 2, speed: 2, armor: 4, senses: 2 }, diet: 'plants' });

function setup(start = '2026-12-02T12:00:00Z') {
  let current = new Date(start);
  const store = new MemoryStore();
  const game = new GameService(store, () => current);
  return { store, game, advance: (days: number) => (current = new Date(current.getTime() + days * 86400000)) };
}

describe('GameService', () => {
  it('addDays works across month ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-12-01', -1)).toBe('2026-11-30');
  });

  it('rejects invalid input with a clear message', async () => {
    const { game } = setup();
    const bad = await game.release('kasia', { name: 'x', dna: { size: 5, speed: 5, armor: 5, senses: 5 }, diet: 'plants' });
    expect(bad.ok).toBe(false);
    const badDna = await game.release('kasia', { name: 'Fine Name', dna: { size: 5, speed: 5, armor: 5, senses: 5 }, diet: 'plants' });
    expect(badDna).toEqual({ ok: false, error: 'DNA points must add up to exactly 10' });
    const badDiet = await game.release('kasia', { ...input(), diet: 'rocks' });
    expect(badDiet.ok).toBe(false);
  });

  it('keeps one species per player per day, and the first species is shielded', async () => {
    const { game } = setup();
    const first = await game.release('kasia', input('First One'));
    expect(first.ok && first.value.shielded).toBe(true);
    const second = await game.release('kasia', input('Second One'));
    expect(second.ok && second.value.name).toBe('Second One');
    const state = await game.state('kasia');
    expect(state.ecosystem.filter((s) => s.owner === 'kasia')).toHaveLength(1);
    expect(state.ecosystem[0]!.shielded).toBe(true);
  });

  it('trial does not save anything', async () => {
    const { game } = setup();
    const t = await game.trial('kasia', input());
    expect(t.ok).toBe(true);
    expect((await game.state('kasia')).ecosystem).toHaveLength(0);
  });

  it('trial report includes a chart line for every species and marks the player', async () => {
    const { game } = setup();
    await game.release('marek', input('Other Beast'));
    const t = await game.trial('kasia', input());
    if (!t.ok) throw new Error('expected ok');
    expect(t.value.report.chart.filter((c) => c.mine)).toHaveLength(1);
    expect(t.value.report.chart.length).toBe(6 + 2);
  });

  it('resolves a night lazily the next day and gives each player a report once', async () => {
    const { game, advance } = setup();
    await game.release('kasia', input('Night Runner'));
    expect(await game.report('kasia', '2026-12-02')).toBeNull(); // the day is not over
    advance(1);
    const state = await game.state('kasia');
    expect(state.report).not.toBeNull();
    expect(state.report!.dayKey).toBe('2026-12-02');
    expect(state.report!.species.name).toBe('Night Runner');
    // Asking again must not double count the lineage.
    await game.state('kasia');
    const after = (await game.state('kasia')).profile;
    expect(after.lineageDays + after.extinctions).toBe(1);
  });

  it('tells a player who did not play nothing', async () => {
    const { game, advance } = setup();
    await game.release('kasia', input());
    advance(1);
    expect((await game.state('marek')).report).toBeNull();
  });

  it('the night result is identical for everyone and cached', async () => {
    const { game, store, advance } = setup();
    await game.release('kasia', input('A One'));
    await game.release('marek', input('B Two'));
    advance(1);
    const a = await game.report('kasia', '2026-12-02');
    const b = await game.report('marek', '2026-12-02');
    expect(a!.env).toEqual(b!.env);
    expect(a!.chart.map((c) => c.series)).toEqual(b!.chart.map((c) => c.series));
    expect(await store.get('day:2026-12-02:result')).not.toBeNull();
  });
});
```

`tests/handlers.test.ts`:

```ts
import { GameService, MemoryStore } from '../src/shared/game';
import { createHandlers } from '../src/server/handlers';

const good = { name: 'Armored Pancake', dna: { size: 2, speed: 2, armor: 4, senses: 2 }, diet: 'plants' };

describe('handlers', () => {
  const make = () => createHandlers(new GameService(new MemoryStore(), () => new Date('2026-12-02T10:00:00Z')));

  it('refuses anonymous users', async () => {
    const h = make();
    expect((await h.state(null)).status).toBe(401);
    expect((await h.release(null, good)).status).toBe(401);
  });

  it('returns 400 with a message for bad input and 200 for good input', async () => {
    const h = make();
    const bad = await h.release('kasia', { ...good, dna: { size: 9, speed: 9, armor: 9, senses: 9 } });
    expect(bad.status).toBe(400);
    expect(bad.json).toEqual({ error: 'DNA points must add up to exactly 10' });
    expect((await h.release('kasia', good)).status).toBe(200);
    expect((await h.trial('kasia', good)).status).toBe(200);
    expect((await h.trial('kasia', null)).status).toBe(400);
  });
});
```

- [ ] **Krok 2: Uruchom testy i potwierdź niepowodzenie**

Run: `npx vitest run tests/game.test.ts tests/handlers.test.ts`
Oczekiwane: FAIL (brak modułów).

- [ ] **Krok 3: Zaimplementuj**

`src/shared/game.ts`:

```ts
import { isDiet, validateDna } from './dna';
import { environmentForDate, forecastForDate, utcDateKey } from './environment';
import type { Forecast } from './environment';
import { checkName } from './names';
import { analyzeFate, resultCard, writeStory } from './narrator';
import type { Fate, Story } from './narrator';
import { simulate } from './sim';
import type { Diet, Dna, Environment, SimResult, Species, SpeciesResult } from './types';
import { WILD_SPECIES } from './wild';

/** Minimal async storage. Backed by Devvit Redis in production, memory in tests. */
export interface Store {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  hGetAll(key: string): Promise<Record<string, string>>;
  hSet(key: string, field: string, value: string): Promise<void>;
}

export class MemoryStore implements Store {
  private kv = new Map<string, string>();
  private hashes = new Map<string, Map<string, string>>();
  async get(key: string) {
    return this.kv.get(key) ?? null;
  }
  async set(key: string, value: string) {
    this.kv.set(key, value);
  }
  async hGetAll(key: string) {
    return Object.fromEntries(this.hashes.get(key) ?? []);
  }
  async hSet(key: string, field: string, value: string) {
    const h = this.hashes.get(key) ?? new Map<string, string>();
    h.set(field, value);
    this.hashes.set(key, h);
  }
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export interface SpeciesInput {
  name: unknown;
  dna: unknown;
  diet: unknown;
}

export interface Profile {
  user: string;
  hasPlayed: boolean;
  lineageDays: number;
  bestLineage: number;
  extinctions: number;
  lastAppliedDay: string | null;
  lastSpecies: Species | null;
}

export interface ChartLine {
  id: string;
  name: string;
  owner: string;
  wild: boolean;
  mine: boolean;
  series: number[];
}

export interface Report {
  dayKey: string;
  env: Environment;
  species: Species;
  fate: Fate;
  story: Story;
  result: SpeciesResult;
  chart: ChartLine[];
  card: string;
}

export interface TrialResult {
  report: Report;
  rivals: number;
}

export interface ResolvedDay {
  dayKey: string;
  sim: SimResult;
  species: Species[];
}

export interface GameState {
  today: string;
  forecast: Forecast;
  entry: Species | null;
  profile: Profile;
  report: Report | null; // the night that just ended, if the player took part
  ecosystem: Species[]; // species entered for tonight
}

export function addDays(dayKey: string, days: number): string {
  const d = new Date(`${dayKey}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return utcDateKey(d);
}

const MAX_PLAYER_SPECIES = 300;

function newProfile(user: string): Profile {
  return { user, hasPlayed: false, lineageDays: 0, bestLineage: 0, extinctions: 0, lastAppliedDay: null, lastSpecies: null };
}

export function speciesIdFor(user: string): string {
  return `u-${user}`;
}

export class GameService {
  constructor(
    private readonly store: Store,
    private readonly now: () => Date = () => new Date(),
  ) {}

  today(): string {
    return utcDateKey(this.now());
  }

  private async loadProfile(user: string): Promise<Profile> {
    const raw = await this.store.get(`profile:${user}`);
    return raw ? (JSON.parse(raw) as Profile) : newProfile(user);
  }

  private async saveProfile(profile: Profile): Promise<void> {
    await this.store.set(`profile:${profile.user}`, JSON.stringify(profile));
  }

  private async entries(dayKey: string): Promise<Species[]> {
    const raw = await this.store.hGetAll(`day:${dayKey}:entries`);
    return Object.keys(raw)
      .sort()
      .slice(0, MAX_PLAYER_SPECIES)
      .map((u) => JSON.parse(raw[u] as string) as Species);
  }

  private build(user: string, input: SpeciesInput, profile: Profile): Result<Species> {
    const name = checkName(input.name);
    if (!name.ok) return { ok: false, error: name.reason };
    const dnaError = validateDna(input.dna);
    if (dnaError) return { ok: false, error: dnaError };
    if (!isDiet(input.diet)) return { ok: false, error: 'Pick a diet: plants, meat or scavenger' };
    return {
      ok: true,
      value: {
        id: speciesIdFor(user),
        name: name.name,
        owner: user,
        dna: input.dna as Dna,
        diet: input.diet as Diet,
        wild: false,
        shielded: !profile.hasPlayed,
      },
    };
  }

  /** Saves the player's species for tonight. One per player per day; re-releasing replaces it. */
  async release(user: string, input: SpeciesInput): Promise<Result<Species>> {
    const profile = await this.loadProfile(user);
    const built = this.build(user, input, profile);
    if (!built.ok) return built;
    const today = this.today();
    // Keep the shield if this player already released a first species today.
    const existing = (await this.entries(today)).find((s) => s.id === built.value.id);
    const species = existing?.shielded ? { ...built.value, shielded: true } : built.value;
    await this.store.hSet(`day:${today}:entries`, user, JSON.stringify(species));
    profile.lastSpecies = species;
    profile.hasPlayed = true;
    await this.saveProfile(profile);
    return { ok: true, value: species };
  }

  /** A practice night against tonight's population. Nothing is saved. */
  async trial(user: string, input: SpeciesInput): Promise<Result<TrialResult>> {
    const profile = await this.loadProfile(user);
    const built = this.build(user, input, profile);
    if (!built.ok) return built;
    const today = this.today();
    const others = (await this.entries(today)).filter((s) => s.id !== built.value.id);
    const all = [...WILD_SPECIES, ...others, built.value];
    const sim = simulate(all, environmentForDate(today));
    return { ok: true, value: { report: this.makeReport(today, sim, all, built.value.id), rivals: all.length - 1 } };
  }

  private makeReport(dayKey: string, sim: SimResult, all: Species[], speciesId: string): Report {
    const species = all.find((s) => s.id === speciesId) as Species;
    const fate = analyzeFate(sim, speciesId, all);
    const story = writeStory({ sim, speciesId, all, fate, seedKey: dayKey });
    const result = sim.results[speciesId] as SpeciesResult;
    return {
      dayKey,
      env: sim.env,
      species,
      fate,
      story,
      result,
      chart: all.map((s) => ({
        id: s.id,
        name: s.name,
        owner: s.owner,
        wild: s.wild,
        mine: s.id === speciesId,
        series: (sim.results[s.id] as SpeciesResult).series,
      })),
      card: resultCard(dayKey, species, fate, result),
    };
  }

  /** Runs (once) and caches the night that ended on `dayKey`. Only past days can be resolved. */
  async resolve(dayKey: string): Promise<ResolvedDay | null> {
    if (dayKey >= this.today()) return null;
    const cached = await this.store.get(`day:${dayKey}:result`);
    if (cached) return JSON.parse(cached) as ResolvedDay;
    const species = [...WILD_SPECIES, ...(await this.entries(dayKey))];
    const sim = simulate(species, environmentForDate(dayKey));
    const resolved: ResolvedDay = { dayKey, sim, species };
    await this.store.set(`day:${dayKey}:result`, JSON.stringify(resolved));
    return resolved;
  }

  /** The player's report for a finished night, or null if they did not take part. Updates their lineage once. */
  async report(user: string, dayKey: string): Promise<Report | null> {
    const resolved = await this.resolve(dayKey);
    if (!resolved) return null;
    const id = speciesIdFor(user);
    if (!resolved.species.some((s) => s.id === id)) return null;
    const profile = await this.loadProfile(user);
    if (!profile.lastAppliedDay || profile.lastAppliedDay < dayKey) {
      const survived = (resolved.sim.results[id] as SpeciesResult).survived;
      if (survived) profile.lineageDays += 1;
      else {
        profile.extinctions += 1;
        profile.lineageDays = 0;
      }
      profile.bestLineage = Math.max(profile.bestLineage, profile.lineageDays);
      profile.lastAppliedDay = dayKey;
      await this.saveProfile(profile);
    }
    return this.makeReport(dayKey, resolved.sim, resolved.species, id);
  }

  async state(user: string): Promise<GameState> {
    const today = this.today();
    const yesterday = addDays(today, -1);
    const report = await this.report(user, yesterday);
    const profile = await this.loadProfile(user);
    const ecosystem = await this.entries(today);
    return {
      today,
      forecast: forecastForDate(today),
      entry: ecosystem.find((s) => s.id === speciesIdFor(user)) ?? null,
      profile,
      report,
      ecosystem,
    };
  }
}
```

`src/server/handlers.ts`:

```ts
import type { GameService } from '../shared/game';

export interface HandlerResponse {
  status: number;
  json: unknown;
}

const unauthenticated: HandlerResponse = { status: 401, json: { error: 'Log in to Reddit to play' } };

/** Framework-free request handlers. The Express wiring in index.ts only forwards to these. */
export function createHandlers(game: GameService) {
  return {
    async state(user: string | null): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      return { status: 200, json: await game.state(user) };
    },
    async trial(user: string | null, body: unknown): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      const result = await game.trial(user, (body ?? {}) as Record<string, unknown> as never);
      return result.ok ? { status: 200, json: result.value } : { status: 400, json: { error: result.error } };
    },
    async release(user: string | null, body: unknown): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      const result = await game.release(user, (body ?? {}) as Record<string, unknown> as never);
      return result.ok ? { status: 200, json: { species: result.value } } : { status: 400, json: { error: result.error } };
    },
  };
}
```

`src/server/redisStore.ts`:

```ts
import type { Store } from '../shared/game';

/** The slice of the Devvit Redis client that Primordial uses. */
export interface DevvitRedisLike {
  get(key: string): Promise<string | undefined | null>;
  set(key: string, value: string): Promise<unknown>;
  hGetAll(key: string): Promise<Record<string, string>>;
  hSet(key: string, fieldValues: Record<string, string>): Promise<unknown>;
}

export class RedisStore implements Store {
  constructor(private readonly redis: DevvitRedisLike) {}

  async get(key: string) {
    return (await this.redis.get(key)) ?? null;
  }
  async set(key: string, value: string) {
    await this.redis.set(key, value);
  }
  async hGetAll(key: string) {
    return (await this.redis.hGetAll(key)) ?? {};
  }
  async hSet(key: string, field: string, value: string) {
    await this.redis.hSet(key, { [field]: value });
  }
}
```

- [ ] **Krok 4: Uruchom wszystkie testy**

Run: `npx vitest run`
Oczekiwane: PASS, 35 testów w 8 plikach.

- [ ] **Krok 5: Zatwierdź**

```powershell
git add -A
git commit -m "feat: add game service, request handlers and Redis adapter"
```

---

### Zadanie 5: Podłączenie do Devvit (serwer)

**Pliki:**
- Zmień: `src/server/index.ts` (plik z szablonu; zachowaj jego sposób tworzenia serwera)
- Zmień: `devvit.json` (dopisz, nie zastępuj)

**Interfejsy:**
- Konsumuje: `createHandlers`, `GameService`, `RedisStore` (zadanie 4).
- Daje: trasy `GET /api/state`, `POST /api/trial`, `POST /api/release`.

**Ostrzeżenie:** ten kod nie został uruchomiony. Najpierw otwórz `src/server/index.ts` z szablonu i skopiuj z niego, jak tworzy się serwer, pobiera nazwę użytkownika i Redis. Poniższy kod pokazuje cel; nazwy importów z `@devvit/web/server` mogą być inne.

- [ ] **Krok 1: Dopisz trasy w `src/server/index.ts`**

```ts
import express from 'express';
import { createServer, getServerPort, reddit, redis } from '@devvit/web/server';
import { GameService } from '../shared/game';
import { createHandlers } from './handlers';
import { RedisStore } from './redisStore';

const game = new GameService(new RedisStore(redis));
const handlers = createHandlers(game);

const app = express();
app.use(express.json());

async function currentUser(): Promise<string | null> {
  return (await reddit.getCurrentUsername()) ?? null;
}

function route(fn: (body: unknown) => Promise<{ status: number; json: unknown }>) {
  return async (req: express.Request, res: express.Response) => {
    try {
      const out = await fn(req.body);
      res.status(out.status).json(out.json);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Something went wrong. Try again.' });
    }
  };
}

app.get('/api/state', route(async () => handlers.state(await currentUser())));
app.post('/api/trial', route(async (body) => handlers.trial(await currentUser(), body)));
app.post('/api/release', route(async (body) => handlers.release(await currentUser(), body)));

const server = createServer(app);
server.on('error', (err) => console.error(`server error; ${err.stack}`));
server.listen(getServerPort());
```

- [ ] **Krok 2: Sprawdź `devvit.json`**

Upewnij się, że plik z szablonu zawiera: wejście postu (`post`) wskazujące na klienta, sekcję `server` oraz uprawnienia do Redis i Reddit API (nazwy pól według dokumentacji/szablonu). Nie zastępuj pliku, tylko dopisz brakujące.

- [ ] **Krok 3: Uruchom playtest i sprawdź trasy**

Uruchom playtest jak w zadaniu 0. W przeglądarce na testowym subreddicie otwórz grę i sprawdź w narzędziach deweloperskich (zakładka Network), że `GET /api/state` zwraca 200 z polami `today`, `forecast`, `ecosystem`. Oczekiwane: odpowiedź JSON, bez błędu 500.

- [ ] **Krok 4: Zatwierdź**

```powershell
git add -A
git commit -m "feat: wire game service into Devvit server"
```

---

### Zadanie 6: Interfejs (klient React)

**Pliki:**
- Utwórz: `src/shared/pixelSprite.ts`, `tests/pixelSprite.test.ts`, `src/client/CreatureSprite.tsx`, `src/client/api.ts`, `src/client/Creator.tsx`, `src/client/PopulationChart.tsx`, `src/client/ReportView.tsx`, `src/client/Ecosystem.tsx`, `src/client/App.tsx`, `src/client/styles.css`, `src/client/css.d.ts`
- Zmień: punkt wejścia gry z szablonu, żeby renderował `App` (patrz krok 3)

**Interfejsy:**
- Konsumuje: `GameState`, `Report`, `TrialResult` z `src/shared/game.ts`; trasy z zadania 5.
- Daje: kompletny ekran gry w stylu pixel art: kreator, próbna noc, raport z animowanym wykresem schodkowym, ekosystem.

Kod poniżej przeszedł `tsc --strict` i został obejrzany w przeglądarce w izolowanym podglądzie (zrzuty w `docs/preview/`), ale nie był uruchomiony w Devvit ani na telefonie.

- [ ] **Krok 1: Generator pikselowych stworzeń (najpierw test)**

Każde stworzenie to siatka 32×24 pikseli zwrócona do prawej: rozmiar = większe ciało, prędkość = bardziej płaskie ciało, dłuższe nogi i smugi ruchu, pancerz = płytki na grzbiecie, zmysły = większe oko i czułki, dieta = pysk (uśmiech, zęby, dziób). Kolor to jeden z 3 wariantów palety diety, wybierany z nazwy gatunku.

`tests/pixelSprite.test.ts`:

```ts
import { allBuilds, DIETS } from '../src/shared/dna';
import { gridToPaths, makeSprite, SPRITE_H, SPRITE_W } from '../src/shared/pixelSprite';

const pixels = (g: number[][]) => g.flat().filter((v) => v !== 0).length;

describe('pixel sprites', () => {
  it('has the right size and only palette slots 0-7', () => {
    const g = makeSprite({ size: 3, speed: 3, armor: 2, senses: 2 }, 'plants');
    expect(g).toHaveLength(SPRITE_H);
    for (const row of g) {
      expect(row).toHaveLength(SPRITE_W);
      for (const v of row) expect(v >= 0 && v <= 7).toBe(true);
    }
  });

  it('is deterministic and changes with the DNA and the diet', () => {
    const a = makeSprite({ size: 5, speed: 2, armor: 2, senses: 1 }, 'meat');
    expect(makeSprite({ size: 5, speed: 2, armor: 2, senses: 1 }, 'meat')).toEqual(a);
    expect(makeSprite({ size: 2, speed: 5, armor: 2, senses: 1 }, 'meat')).not.toEqual(a);
    expect(makeSprite({ size: 5, speed: 2, armor: 2, senses: 1 }, 'plants')).not.toEqual(a);
  });

  it('every possible build and diet gets a body, an eye and a mouth that stay on the grid', () => {
    for (const dna of allBuilds()) {
      for (const diet of DIETS) {
        const g = makeSprite(dna, diet);
        expect(pixels(g)).toBeGreaterThan(60);
        expect(g.flat()).toContain(6); // black pupil
        expect(g.flat()).toContain(5); // white of the eye
        // Something must be drawn in the first and last used columns' neighbourhood only inside the grid.
        expect(g.every((row) => row.length === SPRITE_W)).toBe(true);
      }
    }
  });

  it('bigger size means more pixels', () => {
    const small = pixels(makeSprite({ size: 0, speed: 5, armor: 5, senses: 0 }, 'plants'));
    const big = pixels(makeSprite({ size: 10, speed: 0, armor: 0, senses: 0 }, 'plants'));
    expect(big).toBeGreaterThan(small * 2);
  });

  it('gridToPaths merges runs and keeps every pixel', () => {
    const grid = [
      [0, 2, 2, 2, 0],
      [3, 0, 0, 0, 3],
    ];
    const paths = gridToPaths(grid);
    expect(paths[2]).toBe('M1 0h3v1h-3z');
    expect(paths[3]).toBe('M0 1h1v1h-1zM4 1h1v1h-1z');
    expect(Object.keys(paths).sort()).toEqual(['2', '3']);
  });
});
```

Run: `npx vitest run tests/pixelSprite.test.ts`
Oczekiwane: FAIL (brak `src/shared/pixelSprite`).

`src/shared/pixelSprite.ts`:

```ts
import type { Diet, Dna } from './types';

export const SPRITE_W = 32;
export const SPRITE_H = 24;

/** Palette slots used inside a sprite grid. 0 is transparent. */
export const LINE = 1;
export const BASE = 2;
export const LIGHT = 3;
export const DARK = 4;
export const WHITE = 5;
export const BLACK = 6;
export const ACCENT = 7;

export type Grid = number[][]; // grid[y][x]

function blank(): Grid {
  return Array.from({ length: SPRITE_H }, () => Array<number>(SPRITE_W).fill(0));
}

/**
 * Builds a 32x24 pixel-art creature facing right. The body is shaped by the DNA:
 * size = bigger body, speed = flatter body, longer legs and motion lines,
 * armor = back plates, senses = bigger eyes and antennae. Diet decides the mouth.
 */
export function makeSprite(dna: Dna, diet: Diet): Grid {
  const g = blank();
  const set = (x: number, y: number, v: number) => {
    if (x >= 0 && x < SPRITE_W && y >= 0 && y < SPRITE_H) (g[y] as number[])[x] = v;
  };
  const get = (x: number, y: number) => (x >= 0 && x < SPRITE_W && y >= 0 && y < SPRITE_H ? (g[y] as number[])[x] as number : 0);

  const rx = 4 + Math.round(dna.size * 0.75); // 4..12
  const ry = Math.max(3, 4 + Math.round(dna.size * 0.45 - dna.speed * 0.2)); // 3..9
  const legLen = 2 + Math.round(dna.speed * 0.6); // 2..8
  const cx = 14;
  const cy = Math.max(ry + 2, Math.round((SPRITE_H - (legLen + 2)) / 2));

  // Body.
  for (let y = cy - ry - 1; y <= cy + ry + 1; y++) {
    for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d <= 1) set(x, y, BASE);
    }
  }
  // Shading: light belly, light back highlight, dark underside.
  for (let y = 0; y < SPRITE_H; y++) {
    for (let x = 0; x < SPRITE_W; x++) {
      if (get(x, y) !== BASE) continue;
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (y > cy + ry * 0.25 && d < 0.8) set(x, y, LIGHT);
      else if (y < cy - ry * 0.45 && x < cx && d > 0.35) set(x, y, LIGHT);
      else if (y > cy + ry * 0.6 && x > cx) set(x, y, DARK);
    }
  }
  // Outline: body pixels that touch empty space.
  const edge: Array<[number, number]> = [];
  for (let y = 0; y < SPRITE_H; y++) {
    for (let x = 0; x < SPRITE_W; x++) {
      if (get(x, y) === 0) continue;
      if (get(x - 1, y) === 0 || get(x + 1, y) === 0 || get(x, y - 1) === 0 || get(x, y + 1) === 0) edge.push([x, y]);
    }
  }
  for (const [x, y] of edge) set(x, y, LINE);

  // Legs: four, drawn behind the body edge, with small feet.
  for (const f of [-0.6, -0.25, 0.2, 0.55]) {
    const x = cx + Math.round(rx * f);
    let y = cy;
    while (get(x, y) !== 0 && y < SPRITE_H) y++;
    for (let i = 0; i < legLen; i++) set(x, y + i, LINE);
    set(x + 1, y + legLen - 1, LINE);
  }

  // Armor plates on the back.
  const plates = Math.min(Math.round(dna.armor * 0.8), Math.floor((rx * 1.3) / 3) + 1);
  const plateH = Math.min(3, 1 + Math.floor(dna.armor / 4));
  for (let i = 0; i < plates; i++) {
    const x = Math.round(cx - rx * 0.7 + i * 3);
    let y = cy - ry - 1;
    while (get(x, y) === 0 && y < cy) y++;
    for (let h = 1; h <= plateH; h++) {
      set(x, y - h, DARK);
      set(x + 1, y - h, DARK);
    }
    set(x, y - plateH - 1, LINE);
    set(x + 1, y - plateH - 1, LINE);
    set(x - 1, y - 1, LINE);
    set(x + 2, y - 1, LINE);
  }

  // Motion lines for fast creatures, only when there is room on the left.
  const room = cx - rx - 3;
  if (dna.speed >= 4 && room >= 2) {
    const lines = Math.min(3, Math.floor(dna.speed / 3));
    for (let i = 0; i < lines; i++) {
      const y = cy - 2 + i * 3;
      for (let x = 0; x < Math.min(5, room + 1); x++) set(cx - rx - 2 - x, y, DARK);
    }
  }

  // Antennae for sharp senses, as far as the top margin allows.
  if (dna.senses >= 5) {
    const wanted = 2 + Math.floor(dna.senses / 3);
    const top = Math.max(0, Math.min(wanted, cy - ry - 3));
    for (const dx of [0.2, 0.5]) {
      const x = cx + Math.round(rx * dx);
      let y = cy - ry - 1;
      while (get(x, y) === 0 && y < cy) y++;
      for (let i = 1; i <= top; i++) set(x + (i > top - 1 ? 1 : 0), y - i, LINE);
      if (top > 0) set(x + 1, y - top, ACCENT);
    }
  }

  // Eye.
  const eye = 2 + (dna.senses >= 4 ? 1 : 0) + (dna.senses >= 8 ? 1 : 0);
  const ex = cx + Math.round(rx * 0.5) - 1;
  const ey = cy - Math.round(ry * 0.35) - 1;
  for (let y = 0; y < eye; y++) for (let x = 0; x < eye; x++) set(ex + x, ey + y, WHITE);
  for (let x = -1; x <= eye; x++) {
    set(ex + x, ey - 1, LINE);
    set(ex + x, ey + eye, LINE);
  }
  for (let y = -1; y <= eye; y++) {
    set(ex - 1, ey + y, LINE);
    set(ex + eye, ey + y, LINE);
  }
  const pupil = eye >= 4 ? 2 : 1;
  for (let y = 0; y < pupil; y++) for (let x = 0; x < pupil; x++) set(ex + eye - pupil + x, ey + Math.floor((eye - pupil) / 2) + y, BLACK);

  // Mouth at the front of the body.
  const mx = cx + rx - 1;
  const my = cy + Math.round(ry * 0.3);
  if (diet === 'meat') {
    for (const [dx, dy] of [[-4, 0], [-3, 1], [-2, 0], [-1, 1], [0, 0]] as const) set(mx + dx, my + dy, WHITE);
    for (let x = -4; x <= 0; x++) set(mx + x, my + 2, BLACK);
  } else if (diet === 'scavenger') {
    for (const [dx, dy] of [[1, -1], [2, -1], [1, 0], [2, 0], [3, 0], [1, 1], [2, 1]] as const) set(mx + dx, my + dy, ACCENT);
    for (const [dx, dy] of [[1, -2], [2, -2], [3, -1], [4, 0], [3, 1], [1, 2], [2, 2]] as const) set(mx + dx, my + dy, LINE);
  } else {
    for (const [dx, dy] of [[-4, 0], [-3, 1], [-2, 1], [-1, 1], [0, 0]] as const) set(mx + dx, my + dy, BLACK);
  }
  return g;
}

/** Merges neighbouring pixels of one colour into horizontal runs: one SVG path per palette slot. */
export function gridToPaths(grid: Grid): Record<number, string> {
  const paths: Record<number, string> = {};
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y] as number[];
    let x = 0;
    while (x < row.length) {
      const v = row[x] as number;
      if (v === 0) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < row.length && row[end] === v) end++;
      paths[v] = `${paths[v] ?? ''}M${x} ${y}h${end - x}v1h-${end - x}z`;
      x = end;
    }
  }
  return paths;
}

export interface Palette {
  line: string;
  base: string;
  light: string;
  dark: string;
}

export const PALETTES: Record<Diet, readonly Palette[]> = {
  plants: [
    { line: '#1d3a2c', base: '#6bbf59', light: '#a6e085', dark: '#3b8a45' },
    { line: '#17353a', base: '#4fb3a1', light: '#93e0cf', dark: '#2e7f80' },
    { line: '#2d3a17', base: '#a2c84a', light: '#d4ec86', dark: '#6f9632' },
  ],
  meat: [
    { line: '#3b1620', base: '#e0533d', light: '#f7926b', dark: '#a73338' },
    { line: '#3b2012', base: '#ee8a3d', light: '#ffc27a', dark: '#b8582a' },
    { line: '#331a33', base: '#c4476f', light: '#ee8fa8', dark: '#8e2f55' },
  ],
  scavenger: [
    { line: '#251c3d', base: '#9a7bd0', light: '#c9b3ee', dark: '#6a4fa5' },
    { line: '#3a2c12', base: '#c9a227', light: '#ecd36f', dark: '#8f7016' },
    { line: '#2f2420', base: '#a08670', light: '#cdb8a2', dark: '#6e5a4a' },
  ],
};

export const SPRITE_FIXED = { white: '#fff7e6', black: '#14161f', accent: '#ffd23f' } as const;
```

Run: `npx vitest run tests/pixelSprite.test.ts`
Oczekiwane: PASS, 5 testów. Jeśli chcesz zobaczyć arkusz przykładowych stworzeń, otwórz `docs/preview/creatures-sheet.png` (wygenerowany z tego samego kodu).

- [ ] **Krok 2: Utwórz komponenty**

`src/client/CreatureSprite.tsx`:

```tsx
import { useMemo } from 'react';
import { gridToPaths, makeSprite, PALETTES, SPRITE_FIXED, SPRITE_H, SPRITE_W } from '../shared/pixelSprite';
import { hashSeed } from '../shared/rng';
import type { Diet, Dna } from '../shared/types';

interface Props {
  dna: Dna;
  diet: Diet;
  name: string;
  /** Use a multiple of 32 (64, 128, 224...) so every sprite pixel is a whole number of screen pixels. */
  width?: number;
}

/** A pixel-art creature shaped by its DNA. Same input, same picture. */
export function CreatureSprite({ dna, diet, name, width = 224 }: Props) {
  const { size, speed, armor, senses } = dna;
  const paths = useMemo(() => gridToPaths(makeSprite({ size, speed, armor, senses }, diet)), [size, speed, armor, senses, diet]);
  const pal = PALETTES[diet][hashSeed(name) % PALETTES[diet].length] as (typeof PALETTES)[Diet][number];
  const fill: Record<number, string> = {
    1: pal.line,
    2: pal.base,
    3: pal.light,
    4: pal.dark,
    5: SPRITE_FIXED.white,
    6: SPRITE_FIXED.black,
    7: SPRITE_FIXED.accent,
  };
  return (
    <svg
      viewBox={`0 0 ${SPRITE_W} ${SPRITE_H}`}
      width={width}
      height={(width * SPRITE_H) / SPRITE_W}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`${name}: size ${size}, speed ${speed}, armor ${armor}, senses ${senses}, eats ${diet}`}
    >
      {Object.entries(paths).map(([slot, d]) => (
        <path key={slot} d={d} fill={fill[Number(slot)]} />
      ))}
    </svg>
  );
}
```

`src/client/api.ts`:

```ts
import type { GameState, Report, TrialResult } from '../shared/game';
import type { Diet, Dna } from '../shared/types';

export interface SpeciesDraft {
  name: string;
  dna: Dna;
  diet: Diet;
}

async function call<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = (await res.json()) as T & { error?: string };
  if (!res.ok) throw new Error(json.error ?? `Request failed (${res.status})`);
  return json;
}

export const api = {
  state: () => call<GameState>('/api/state'),
  trial: (draft: SpeciesDraft) => call<TrialResult>('/api/trial', draft),
  release: (draft: SpeciesDraft) => call<{ species: unknown }>('/api/release', draft),
};

export type { GameState, Report, TrialResult };
```

`src/client/Creator.tsx`:

```tsx
import { useState } from 'react';
import { DIETS, randomBuild, TOTAL_DNA, TRAITS } from '../shared/dna';
import { randomName } from '../shared/names';
import type { Diet, Dna } from '../shared/types';
import type { SpeciesDraft } from './api';
import { CreatureSprite } from './CreatureSprite';

const TRAIT_INFO: Record<keyof Dna, { label: string; icon: string; hint: string }> = {
  size: { label: 'Size', icon: '●', hint: 'Hits harder and survives cold. Eats more. Beats senses, loses to armor.' },
  speed: { label: 'Speed', icon: '➤', hint: 'Catches and escapes. Burns energy. Beats armor, loses to senses.' },
  armor: { label: 'Armor', icon: '■', hint: 'Shrugs off bites and ash. Beats size, loses to speed.' },
  senses: { label: 'Senses', icon: '◉', hint: 'Finds food and sees danger. Beats speed, loses to size.' },
};

const DIET_INFO: Record<Diet, { label: string; hint: string }> = {
  plants: { label: 'Plants', hint: 'Eats plants. Safe, but droughts hurt.' },
  meat: { label: 'Meat', hint: 'Hunts other species. Feast or famine.' },
  scavenger: { label: 'Scavenger', hint: 'Eats scraps and leftovers.' },
};

interface Props {
  draft: SpeciesDraft;
  onChange: (draft: SpeciesDraft) => void;
  forecast: string;
  busy: boolean;
  error: string | null;
  onTrial: () => void;
  onRelease: () => void;
}

export function Creator({ draft, onChange, forecast, busy, error, onTrial, onRelease }: Props) {
  const [diceCount, setDiceCount] = useState(1);
  const used = TRAITS.reduce((sum, t) => sum + draft.dna[t], 0);
  const left = TOTAL_DNA - used;

  const bump = (trait: keyof Dna, delta: number) => {
    const next = draft.dna[trait] + delta;
    if (next < 0 || next > TOTAL_DNA || left - delta < 0) return;
    onChange({ ...draft, dna: { ...draft.dna, [trait]: next } });
  };

  const quickStart = () => {
    const seed = Date.now() % 1_000_000;
    const build = randomBuild(seed);
    onChange({ name: randomName(seed + 1), dna: build.dna, diet: build.diet });
  };

  const rollName = () => {
    setDiceCount((c) => c + 1);
    onChange({ ...draft, name: randomName(Date.now() % 1_000_000 + diceCount) });
  };

  return (
    <section className="panel" aria-label="Species designer">
      <div className="creature-stage">
        <CreatureSprite dna={draft.dna} diet={draft.diet} name={draft.name || 'creature'} width={224} />
      </div>

      <div className="name-row">
        <input
          className="name-input"
          value={draft.name}
          maxLength={24}
          placeholder="Name your species"
          aria-label="Species name"
          onChange={(e) => onChange({ ...draft, name: e.target.value })}
        />
        <button type="button" className="btn btn-ghost" onClick={rollName} aria-label="Random name" title="Random name">
          {'🎲'}
        </button>
      </div>

      <p className="points" aria-live="polite">
        {left === 0 ? 'All 10 DNA points placed' : `${left} DNA point${left === 1 ? '' : 's'} left`}
      </p>

      {TRAITS.map((t) => (
        <div className="trait" key={t}>
          <div className="trait-head">
            <span className="trait-name">
              <span aria-hidden="true">{TRAIT_INFO[t].icon}</span> {TRAIT_INFO[t].label}
            </span>
            <span className="stepper">
              <button type="button" className="btn btn-round" onClick={() => bump(t, -1)} disabled={draft.dna[t] === 0} aria-label={`Less ${TRAIT_INFO[t].label}`}>
                {'−'}
              </button>
              <strong className="trait-value">{draft.dna[t]}</strong>
              <button type="button" className="btn btn-round" onClick={() => bump(t, 1)} disabled={left === 0} aria-label={`More ${TRAIT_INFO[t].label}`}>
                +
              </button>
            </span>
          </div>
          <div className="blocks" aria-hidden="true">
            {Array.from({ length: TOTAL_DNA }, (_, i) => (
              <span key={i} className={i < draft.dna[t] ? 'on' : ''} />
            ))}
          </div>
          <p className="hint">{TRAIT_INFO[t].hint}</p>
        </div>
      ))}

      <div className="diets" role="radiogroup" aria-label="Diet">
        {DIETS.map((d) => (
          <button
            key={d}
            type="button"
            role="radio"
            aria-checked={draft.diet === d}
            className={`btn diet ${draft.diet === d ? 'is-on' : ''}`}
            onClick={() => onChange({ ...draft, diet: d })}
          >
            {DIET_INFO[d].label}
          </button>
        ))}
      </div>
      <p className="hint">{DIET_INFO[draft.diet].hint}</p>

      <p className="forecast">Tonight: {forecast}</p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="actions">
        <button type="button" className="btn btn-ghost" onClick={quickStart} disabled={busy}>
          Quick start
        </button>
        <button type="button" className="btn" onClick={onTrial} disabled={busy || left !== 0}>
          Trial night
        </button>
        <button type="button" className="btn btn-primary" onClick={onRelease} disabled={busy || left !== 0}>
          Release into the wild
        </button>
      </div>
    </section>
  );
}
```

`src/client/PopulationChart.tsx`:

```tsx
import { useEffect, useState } from 'react';
import type { ChartLine } from '../shared/game';

const W = 320;
const H = 150;
const PAD = 6;

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

/** Animated race of population lines. The player's species is the thick amber line. */
export function PopulationChart({ lines, durationMs = 9000 }: { lines: ChartLine[]; durationMs?: number }) {
  const steps = (lines[0]?.series.length ?? 1) - 1;
  const [shown, setShown] = useState(prefersReducedMotion() ? steps : 0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(steps);
      return;
    }
    let raf = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - started) / durationMs);
      setShown(Math.round(p * steps));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [steps, durationMs]);

  const max = Math.max(60, ...lines.flatMap((l) => l.series));
  const x = (i: number) => Math.round(PAD + (i / steps) * (W - PAD * 2));
  const y = (v: number) => Math.round(H - PAD - (v / max) * (H - PAD * 2));
  // Stair-step line on whole pixels, so it matches the pixel-art look.
  const path = (l: ChartLine) =>
    l.series
      .slice(0, shown + 1)
      .map((v, i) => (i === 0 ? `M${x(0)} ${y(v)}` : `H${x(i)}V${y(v)}`))
      .join('');

  const ordered = [...lines].sort((a, b) => Number(a.mine) - Number(b.mine)); // mine drawn last, on top
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" role="img" aria-label="Population of every species over the night">
        <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="currentColor" strokeOpacity={0.4} strokeWidth={2} />
        {ordered.map((l) => (
          <path
            key={l.id}
            d={path(l)}
            fill="none"
            stroke={l.mine ? 'var(--accent)' : l.wild ? 'var(--muted)' : 'var(--leaf)'}
            strokeWidth={l.mine ? 4 : 2}
            strokeOpacity={l.mine ? 1 : 0.8}
            strokeDasharray={l.wild ? '4 4' : undefined}
            strokeLinejoin="miter"
            strokeLinecap="square"
          />
        ))}
      </svg>
      <figcaption className="legend">
        <span className="swatch swatch-mine" /> you <span className="swatch swatch-player" /> other players <span className="swatch swatch-wild" /> wild
      </figcaption>
    </figure>
  );
}
```

`src/client/ReportView.tsx`:

```tsx
import { useState } from 'react';
import type { Report } from '../shared/game';
import { CreatureSprite } from './CreatureSprite';
import { PopulationChart } from './PopulationChart';

interface Props {
  report: Report;
  practice: boolean;
  onApplySuggestion: () => void;
  onPrimary: () => void;
  primaryLabel: string;
}

export function ReportView({ report, practice, onApplySuggestion, onPrimary, primaryLabel }: Props) {
  const [copied, setCopied] = useState(false);
  const { fate, story, species } = report;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(report.card);
      setCopied(true);
    } catch {
      window.prompt('Copy your result card:', report.card);
    }
  };

  return (
    <section className="panel" aria-label="Night report">
      <p className="eyebrow">{practice ? 'Practice night (not final)' : `Night of ${report.dayKey}`}</p>
      <h2 className="headline">{story.headline}</h2>
      <div className="creature-stage small">
        <CreatureSprite dna={species.dna} diet={species.diet} name={species.name} width={128} />
        <p className={`verdict verdict-${fate.kind}`}>{fate.kind === 'extinct' ? 'Extinct' : fate.kind === 'thrived' ? 'Thriving' : fate.kind === 'barely' ? 'Barely alive' : 'Survived'}</p>
      </div>
      <PopulationChart lines={report.chart} />
      {story.lines.map((line, i) => (
        <p className="story" key={i}>
          {line}
        </p>
      ))}
      {fate.suggestion && (
        <button type="button" className="btn" onClick={onApplySuggestion}>
          {fate.suggestion.label}
        </button>
      )}
      <div className="actions">
        <button type="button" className="btn btn-ghost" onClick={copy}>
          {copied ? 'Copied!' : 'Copy result card'}
        </button>
        <button type="button" className="btn btn-primary" onClick={onPrimary}>
          {primaryLabel}
        </button>
      </div>
    </section>
  );
}
```

`src/client/Ecosystem.tsx`:

```tsx
import type { Species } from '../shared/types';
import { WILD_SPECIES } from '../shared/wild';
import { CreatureSprite } from './CreatureSprite';

/** Everyone who has entered tonight's ecosystem, plus the wild species that keep it alive. */
export function Ecosystem({ players }: { players: Species[] }) {
  const shown = [...players].slice(0, 24);
  return (
    <section className="panel" aria-label="Tonight's ecosystem">
      <p className="eyebrow">Tonight's ecosystem</p>
      <p className="hint">
        {players.length} player species and {WILD_SPECIES.length} wild ones will share the night.
      </p>
      <ul className="eco-list">
        {shown.map((s) => (
          <li key={s.id}>
            <CreatureSprite dna={s.dna} diet={s.diet} name={s.name} width={64} />
            <span>
              <strong>{s.name}</strong>
              <br />
              <span className="hint">u/{s.owner}</span>
            </span>
          </li>
        ))}
        {WILD_SPECIES.map((s) => (
          <li key={s.id} className="wild">
            <CreatureSprite dna={s.dna} diet={s.diet} name={s.name} width={64} />
            <span>
              <strong>{s.name}</strong>
              <br />
              <span className="hint">wild</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

`src/client/App.tsx`:

```tsx
import { useEffect, useState } from 'react';
import { randomBuild, shiftDna } from '../shared/dna';
import type { Report } from '../shared/game';
import { randomName } from '../shared/names';
import { api, type GameState, type SpeciesDraft } from './api';
import { Creator } from './Creator';
import { Ecosystem } from './Ecosystem';
import { ReportView } from './ReportView';

type View = 'loading' | 'report' | 'create' | 'trial' | 'released';

function startingDraft(state: GameState): SpeciesDraft {
  const prev = state.entry ?? state.profile.lastSpecies;
  if (prev) return { name: prev.name, dna: prev.dna, diet: prev.diet };
  const seed = Date.now() % 1_000_000;
  const build = randomBuild(seed);
  return { name: randomName(seed + 1), dna: build.dna, diet: build.diet };
}

export function App() {
  const [state, setState] = useState<GameState | null>(null);
  const [view, setView] = useState<View>('loading');
  const [draft, setDraft] = useState<SpeciesDraft | null>(null);
  const [trial, setTrial] = useState<Report | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const s = await api.state();
      setState(s);
      setDraft(startingDraft(s));
      setView(s.report ? 'report' : s.entry ? 'released' : 'create');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the game');
    }
  };

  useEffect(() => {
    void load();
  }, []);

  if (error && !state) return <main className="app"><p className="error" role="alert">{error}</p></main>;
  if (!state || !draft) return <main className="app"><p className="hint">Waking the ecosystem…</p></main>;

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  const applySuggestion = (report: Report) => {
    const s = report.fate.suggestion;
    if (!s) return;
    setDraft({ name: report.species.name, diet: report.species.diet, dna: shiftDna(report.species.dna, s.from, s.to, s.points) });
    setView('create');
  };

  return (
    <main className="app">
      <header className="top">
        <h1 className="logo">Primordial</h1>
        <p className="tagline">Design a creature. Reddit's ecosystem decides if it lives.</p>
        <p className="streak">
          {state.profile.lineageDays > 0 ? `🧬 Dynasty: ${state.profile.lineageDays} night${state.profile.lineageDays === 1 ? '' : 's'}` : 'Day 1 of your dynasty'}
          {state.profile.extinctions > 0 ? ` · 🦴 ${state.profile.extinctions} fossil${state.profile.extinctions === 1 ? '' : 's'}` : ''}
        </p>
      </header>

      {view === 'report' && state.report && (
        <ReportView
          report={state.report}
          practice={false}
          onApplySuggestion={() => applySuggestion(state.report as Report)}
          onPrimary={() => setView(state.entry ? 'released' : 'create')}
          primaryLabel="Design tonight's species"
        />
      )}

      {view === 'create' && (
        <Creator
          draft={draft}
          onChange={setDraft}
          forecast={state.forecast.text}
          busy={busy}
          error={error}
          onTrial={() =>
            run(async () => {
              const result = await api.trial(draft);
              setTrial(result.report);
              setView('trial');
            })
          }
          onRelease={() =>
            run(async () => {
              await api.release(draft);
              await load();
              setView('released');
            })
          }
        />
      )}

      {view === 'trial' && trial && (
        <ReportView
          report={trial}
          practice
          onApplySuggestion={() => applySuggestion(trial)}
          onPrimary={() => setView('create')}
          primaryLabel="Back to the designer"
        />
      )}

      {view === 'released' && (
        <>
          <section className="panel">
            <p className="eyebrow">Released</p>
            <h2 className="headline">{state.entry?.name ?? draft.name} is out there</h2>
            <p className="story">The night runs at 00:00 UTC. Come back tomorrow to read what happened to your lineage.</p>
            <button type="button" className="btn" onClick={() => setView('create')}>
              Tweak it before midnight
            </button>
          </section>
          <Ecosystem players={state.ecosystem} />
        </>
      )}
    </main>
  );
}
```

- [ ] **Krok 3: Utwórz style i deklarację CSS**

`src/client/styles.css`:

```css
/* Pixel-art look: hard edges, chunky borders, stepped shadows, limited palette, whole-pixel scaling. */
:root {
  --bg: #121f1d;
  --panel: #1b3330;
  --panel-2: #254640;
  --line: #0b1413;
  --shadow: #0b1413;
  --text: #f5eed8;
  --muted: #9db8ac;
  --accent: #ffd23f;
  --leaf: #7bd88f;
  --danger: #ff7a6b;
  --pixel: 'Silkscreen', 'Press Start 2P', ui-monospace, 'Courier New', monospace;
  --body: ui-monospace, 'Cascadia Mono', 'Courier New', monospace;
  color-scheme: dark;
}

* { box-sizing: border-box; border-radius: 0; }

html, body, #root { margin: 0; min-height: 100%; background: var(--bg); color: var(--text); }
body { font-family: var(--body); font-size: 14px; line-height: 1.45; }
svg { image-rendering: pixelated; }

.app { max-width: 480px; margin: 0 auto; padding: 12px 12px 32px; }
.top { text-align: center; margin-bottom: 10px; }
.logo { font-family: var(--pixel); font-size: 30px; letter-spacing: 0.08em; margin: 4px 0 2px; color: var(--accent); text-shadow: 3px 3px 0 var(--line); text-transform: uppercase; }
.tagline { margin: 0; color: var(--muted); font-size: 12px; }
.streak { margin: 6px 0 0; font-size: 12px; }

.panel { background: var(--panel); border: 4px solid var(--line); box-shadow: 4px 4px 0 var(--shadow); padding: 14px; margin-top: 14px; }
.eyebrow { font-family: var(--pixel); text-transform: uppercase; letter-spacing: 0.1em; font-size: 11px; color: var(--muted); margin: 0 0 6px; }
.headline { font-family: var(--pixel); font-size: 18px; line-height: 1.3; margin: 0 0 10px; color: var(--accent); }
.story { margin: 10px 0; font-size: 14px; }
.hint { margin: 2px 0 0; font-size: 12px; color: var(--muted); }
.error { color: var(--danger); font-size: 13px; margin: 8px 0; }
.forecast { font-family: var(--pixel); font-size: 12px; color: var(--accent); margin: 12px 0 0; }

.creature-stage { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; background: linear-gradient(#4a7c6d 0 78%, #365a4a 78% 100%); border: 4px solid var(--line); padding: 8px 8px 4px; }
.creature-stage.small { flex-direction: row; justify-content: center; gap: 14px; margin-bottom: 10px; }

.name-row { display: flex; gap: 8px; margin-top: 12px; }
.name-input { flex: 1; min-width: 0; font: inherit; font-size: 16px; color: var(--text); background: var(--bg); border: 4px solid var(--line); padding: 8px 10px; }
.name-input:focus-visible { outline: 4px solid var(--accent); outline-offset: 0; }

.points { font-family: var(--pixel); margin: 12px 0 6px; color: var(--accent); font-size: 12px; }
.trait { margin: 8px 0 12px; }
.trait-head { display: flex; justify-content: space-between; align-items: center; }
.trait-name { font-family: var(--pixel); font-size: 13px; text-transform: uppercase; }
.stepper { display: flex; align-items: center; gap: 10px; }
.trait-value { font-family: var(--pixel); min-width: 2ch; text-align: center; font-size: 18px; }
.blocks { display: flex; gap: 3px; margin-top: 6px; }
.blocks span { flex: 1; height: 12px; background: var(--bg); border: 2px solid var(--line); }
.blocks span.on { background: var(--leaf); box-shadow: inset -2px -2px 0 rgba(0, 0, 0, 0.3), inset 2px 2px 0 rgba(255, 255, 255, 0.3); }

.btn { font-family: var(--pixel); font-size: 12px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text); background: var(--panel-2); border: 4px solid var(--line); box-shadow: inset -4px -4px 0 rgba(0, 0, 0, 0.35), inset 4px 4px 0 rgba(255, 255, 255, 0.14); padding: 10px 12px; cursor: pointer; min-height: 44px; }
.btn:hover:not(:disabled) { background: #2f5a52; }
.btn:active:not(:disabled) { transform: translate(2px, 2px); box-shadow: inset 4px 4px 0 rgba(0, 0, 0, 0.35); }
.btn:focus-visible { outline: 4px solid var(--accent); outline-offset: 2px; }
.btn:disabled { opacity: 0.45; cursor: not-allowed; }
.btn-primary { background: var(--accent); color: #1c1a10; }
.btn-primary:hover:not(:disabled) { background: #ffe07a; }
.btn-ghost { background: transparent; box-shadow: none; }
.btn-round { min-width: 44px; padding: 0; font-size: 18px; }

.diets { display: flex; gap: 8px; margin-top: 4px; }
.diet { flex: 1; padding: 8px 4px; }
.diet.is-on { background: var(--leaf); color: #10261a; }

.actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.actions .btn { flex: 1 1 auto; }

.verdict { font-family: var(--pixel); font-weight: 400; text-transform: uppercase; letter-spacing: 0.08em; align-self: center; margin: 0; font-size: 14px; background: var(--line); padding: 6px 8px; }
.verdict-extinct { color: var(--danger); }
.verdict-thrived { color: var(--leaf); }
.verdict-survived, .verdict-barely { color: var(--accent); }

.chart { margin: 10px 0; }
.chart svg { width: 100%; height: auto; background: var(--panel-2); border: 4px solid var(--line); color: var(--muted); }
.legend { font-size: 12px; color: var(--muted); display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-top: 6px; }
.swatch { display: inline-block; width: 14px; height: 4px; }
.swatch-mine { background: var(--accent); height: 6px; }
.swatch-player { background: var(--leaf); }
.swatch-wild { background: var(--muted); }

.eco-list { list-style: none; margin: 10px 0 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.eco-list li { display: flex; align-items: center; gap: 6px; background: var(--panel-2); border: 4px solid var(--line); padding: 4px; font-size: 12px; }
.eco-list li.wild { opacity: 0.75; }

@media (prefers-reduced-motion: reduce) {
  .btn:active:not(:disabled) { transform: none; }
}
```

`src/client/css.d.ts` (pomiń, jeśli szablon ma już typy `vite/client`):

```ts
declare module '*.css';
```

- [ ] **Krok 4 (opcjonalny): Czcionka pikselowa**

Bez niej gra używa zapasowego monospace i też wygląda poprawnie. Jeśli chcecie pikselową czcionkę: człowiek pobiera darmową czcionkę Silkscreen (licencja OFL, np. z Google Fonts) jako `Silkscreen-Regular.woff2` do `src/client/assets/`. Potem utwórz `src/client/font.css`:

```css
@font-face {
  font-family: 'Silkscreen';
  src: url('./assets/Silkscreen-Regular.woff2') format('woff2');
  font-display: swap;
}
```

i dodaj `import './font.css';` w pliku wejścia gry obok importu `styles.css`. Nie dodawaj tego importu, dopóki plik czcionki nie leży w `assets`, bo build się wywali.

- [ ] **Krok 5: Podłącz `App` do punktu wejścia gry**

Szablon ma dwa wejścia: ekran karty w feedzie (splash, z przyciskiem otwierającym tryb rozszerzony) i właściwą grę. Zachowaj splash z szablonu (zmień tylko teksty na „Primordial” i hasło „Design a creature. Reddit's ecosystem decides if it lives.”). W wejściu właściwej gry (zwykle `src/client/game.tsx` lub `main.tsx`) użyj:

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

Jeśli szablon ma własny `main.tsx`/`index.html`, zamiast tworzyć nowy plik dopisz do jego `render` komponent `<App />` i import `./styles.css`.

- [ ] **Krok 6: Sprawdź typy i testy**

Run: `npx tsc --noEmit -p .` (lub komenda typowania z szablonu, np. `npm run type-check`)
Oczekiwane: brak błędów. Jeśli szablon wymaga innych ustawień tsconfig (np. `jsx`), popraw je w pliku szablonu, nie w kodzie planu.

Run: `npx vitest run`
Oczekiwane: PASS, 40 testów.

- [ ] **Krok 7: Przejdź cały przepływ w playtest**

W grze na testowym subreddicie: 1) „Quick start” → zmienia się stworzenie, 2) „Trial night” → pojawia się raport z animowanym wykresem i tekstem narratora, 3) „Back to the designer” i „Release into the wild”, 4) ekran „Released” z listą gatunków. Zanotuj, co wygląda źle (przycinanie, przewijanie, zbyt małe przyciski).

- [ ] **Krok 8: Zatwierdź**

```powershell
git add -A
git commit -m "feat: add pixel-art React client (designer, trial night, report, ecosystem)"
```

**KAMIEŃ MILOWY (koniec 4.12):** kroki 1–4 z kroku 7 przechodzą od początku do końca w playtest. Jeśli nie, przerwij wszystko inne i napraw to.

---

### Zadanie 7: Test całej nocy i dane demo (5–6.12)

**Pliki:**
- Utwórz: `docs/superpowers/notes/demo-setup.md`

- [ ] **Krok 1: Symuluj kolejny dzień**

Na testowym subreddicie wypuść 3 gatunki z różnych kont (własne i znajomych). Następnego dnia (po północy UTC) wejdź do gry: oczekiwane, że pierwszy ekran to raport z poprzedniej nocy, a profil (`Dynasty`) wzrósł o 1 albo pojawiło się „fossil”. Jeśli nie, sprawdź `day:{data}:result` w Redis i logi serwera.

- [ ] **Krok 2: Zaproś znajomych**

6–7.12 zaproś 5–10 osób na subreddit testowy, niech każda wypuści gatunek. Zapisz w `docs/superpowers/notes/demo-setup.md`: lista osób, kto kiedy wypuścił, zrzuty ekranu ekosystemu.

- [ ] **Krok 3: Zatwierdź**

```powershell
git add -A
git commit -m "docs: record demo setup"
```

---

### Zadanie 8 (OPCJONALNE, tylko jeśli zadanie 0 potwierdziło scheduler i do 6.12 jest czas): post „Chronicle”

**Pliki:**
- Zmień: `devvit.json` (zadanie cron), `src/server/index.ts` (trasa)

Kod zależy od API postów i flair w Devvit, którego nie zweryfikowano. Wykonuj tylko według dokumentacji i wzorów z szablonu.

- [ ] **Krok 1:** Dodaj w `devvit.json` zadanie cron `0 0 * * *` wskazujące na trasę `/internal/scheduler/chronicle` (nazwy pól według dokumentacji schedulera).
- [ ] **Krok 2:** W `src/server/index.ts` dodaj trasę, która wywołuje `game.resolve(<wczorajszy klucz dnia>)` i tworzy post z tytułem „Primordial – night of <data>: <środowisko>” oraz tekstem z podsumowaniem (liczba gatunków, kto wymarł). Użyj funkcji tworzenia postów z `reddit` z `@devvit/web/server` według dokumentacji.
- [ ] **Krok 3:** Jeśli dokumentacja potwierdza `setUserFlair`, dodaj nadawanie flair „Dynasty N” po rozstrzygnięciu; jeśli nie, pomiń.
- [ ] **Krok 4:** Sprawdź w playtest i zatwierdź (`git commit -m "feat: add daily Chronicle post"`).

---

### Zadanie 9: Szlif, README, film i zgłoszenie (7–8.12)

**Pliki:**
- Utwórz: `README.md` (w katalogu głównym aplikacji)

- [ ] **Krok 1: Szlif (7.12)**

Lista kontrolna: gra mieści się w widoku telefonu bez poziomego przewijania; sprite’y skalują się tylko w całkowitych wielokrotnościach (żadnych rozmytych pikseli); wszystkie przyciski mają min. 44 px; kontrast tekstu czytelny; zero błędów w konsoli; „Quick start” → „Trial night” działa w 10 sekund; pierwszy ekran pokazuje stworzenie od razu; komunikaty błędów są po angielsku i zrozumiałe.

- [ ] **Krok 2: README (po angielsku)**

Utwórz `README.md`:

```markdown
# Primordial

**Design a creature. Reddit's ecosystem decides if it lives.**

Primordial is a daily game for Reddit. Every day you design one species and release it into your subreddit's shared ecosystem. At 00:00 UTC every species in the subreddit, including a few clearly marked wild ones, competes for survival. In the morning you read the story of what happened to your lineage.

## How to play

1. Spread **10 DNA points** over four traits: Size, Speed, Armor, Senses. Pick a diet: Plants, Meat or Scavenger. Name your species (or roll a random name).
2. Press **Trial night** to see a practice night against tonight's ecosystem, as often as you like.
3. Press **Release into the wild** to enter tonight. You can tweak it until midnight UTC.
4. Come back tomorrow for your report: a population chart, a short story, who ate whom, and a result card you can paste into a comment.
5. Survived? Your dynasty grows. Extinct? You get a fossil and a clear hint on what to change.

## The rules of nature

Every trait beats exactly one other trait and loses to one: Armor beats Size, Speed beats Armor, Senses beat Speed, Size beats Senses. An even build is safe but never wins big. Each day brings a different environment (drought, ice age, algae bloom...) that changes what pays off.

## Built with

Devvit Web, React, TypeScript, Redis. All creatures are pixel-art sprites generated from their DNA. The simulation is deterministic: the same night always gives the same result. See `src/shared` for the game logic and `tests` for the balance test.
```

- [ ] **Krok 3: Film (poniżej 1 minuty, opcjonalny)**

Scenariusz: 0–8 s stworzenie i „Quick start”; 8–20 s zmiana punktów DNA; 20–35 s „Trial night” i wyścig wykresu; 35–50 s raport, narrator, karta wyniku; 50–58 s ekosystem z gatunkami znajomych. Nagraj ekran telefonu lub okno przeglądarki w szerokości telefonu; wgraj publicznie na YouTube.

- [ ] **Krok 4: Opis zgłoszenia (po angielsku, według czterech kryteriów)**

Nagłówki opisu: *Delightful UX* (quick start, creature drawn from DNA, trial night, animated chart), *Polish* (mobile-fit, accessible, server-validated, tested balance), *Reddit-y* (shared ecosystem per subreddit, named species, rivals, result cards for comments), *Daily Content* (new environment and forecast every night, evolving ecosystem). Dodaj link do aplikacji, demo posta, subreddita i repozytorium.

- [ ] **Krok 5: Zgłoszenie na Devpost (do 8.12, 20:00 czasu polskiego)**

Przedstawiciel zespołu wypełnia formularz „Enter a Submission”: link do aplikacji (`developers.reddit.com/apps/primordial`), opis, link do filmu (opcjonalnie), link do testowego subreddita i posta z grą, README w katalogu głównym, opcjonalnie repozytorium i ankieta o platformie (nagroda za opinię 200 $). Upewnij się, że subreddit jest publiczny i ma poniżej 200 członków. **Nie publikuj aplikacji do App Review.**

- [ ] **Krok 6: Zatwierdź i otaguj**

```powershell
git add -A
git commit -m "docs: add README and prepare submission"
git tag submission-2026-12-08
```

---

## Samoocena planu względem specyfikacji

- Pętla gracza (kreator, próbna noc, wypuszczenie, raport, mutacja, naprawa po porażce): zadania 3, 4, 6.
- Cechy i balans z testem automatycznym: zadanie 2.
- Środowisko dnia i prognoza: zadanie 1.
- Symulacja populacyjna, NPC: zadanie 2.
- Rozstrzygnięcie leniwe, walidacja po stronie serwera, jeden gatunek na dobę: zadanie 4.
- Filtr nazw, losowa nazwa: zadanie 3.
- Narrator, karta wyniku: zadanie 3 (teksty rozbudowuje osoba od tekstów).
- Animowany wykres, dostępność, pierwszy ekran: zadanie 6.
- Prawdziwi gracze w demie: zadanie 7. Film, README, opis, zgłoszenie: zadanie 9.
- Chronicle, flair: zadanie 8 (opcjonalne). „Share to comments”: w MVP jest tylko „Copy result card”; wstawienie komentarza z aplikacji wymaga uprawnień Devvit, których nie zweryfikowano, więc zostaje poza zakresem, dopóki zadanie 0 tego nie potwierdzi.
- Ryzyka (Devvit, praca we dwoje): zadanie 0.
