# Primordial

**Design a creature. Reddit's ecosystem decides if it lives.**

Primordial is a daily pixel-art evolution game built for Reddit's *Game of the Day* hackathon. Every day you design one species and release it into a shared ecosystem. At 00:00 UTC every species, yours, other players' and a few clearly marked wild ones, competes for survival. In the morning you read what happened: a population chart, a short story in the voice of a nature documentary, who ate whom, and a result card you can paste into a comment.

## For judges: a 2-minute tour

1. Press **Watch last night** at the top. You see a full night report without waiting for midnight: the reveal, the result card, the chart race, the story and the Daily Gazette. If no real night has been played yet, it shows a clearly labelled sample night.
2. Press **Quick start**, then **Next: practice night** to see a practice night under tonight's forecast. Then **Next: release**.
3. Open **Hall of Fame** for the Gazette, leaderboards and the museum of fossils.

Everything fits a phone screen. Sound is optional and off by default.

## How to play

A night is a short path: **Evolve** (only when you have points) → **Design** → **Test** → **Release**.

1. **Design:** spread **10 DNA points** over four traits: Size, Speed, Armor, Senses. Pick a diet: Plants, Meat or Scavenger. Name your species (or roll a random name). "Quick start" fills it in for you.
2. **Test:** a practice night shows how your species would do against tonight's ecosystem, **under the forecast, which can be wrong**. Tweak and test as often as you like.
3. **Release:** enter tonight. You can still tweak until midnight UTC.
4. **Morning:** come back for your report. Survived? Your dynasty grows and you earn an evolution point. Extinct? You get a fossil and a one-tap suggestion for what to change.

## The rules of nature

Every trait beats exactly one other trait and loses to one: **Armor beats Size, Speed beats Armor, Senses beat Speed, Size beats Senses.** An even build is safe but never wins big. Your first **three nights** are protected by a beginner shield (predators hit you half as often), so the start is gentle.

## Regions and scaling

Players live in **regions**: separate ecosystems of at most 40 players (Mossy Basin, Dune Reach, Fern Hollow...). You are placed in the first region with room when you release your first species and stay there, so rivalries (nemesis, feuds, revenge) happen among people you actually share a night with, and a night is always quick to compute. Food grows with the square root of the number of species, so a crowded region stays tough without starving everyone. Leaderboards and the museum of fossils are shared across regions.

The simulation is deterministic: the same night always gives the same result, for everyone.

## Evolution and mutations

Every night your species survives earns one evolution point (up to 10 per lineage). Spend points on any of six traits, each up to level 5, on top of your 10 designer points:

- **Size, Speed, Armor, Senses:** the four core traits, so a veteran can go beyond 10.
- **Fertility:** breeds faster (+10% births per level).
- **Endurance:** starves less (-12% hunger deaths per level) and shrugs off ash and heat (-14% hazard deaths per level).

Every level costs a little extra food, so evolved species are stronger but hungrier. Upgrades are permanent while the lineage survives. When it goes extinct the next lineage starts fresh but keeps a **legacy**: half of the points you had earned, at most three, ready to spend. The server validates every upgrade. Evolution shows on the creature: gold stars for core upgrades, eggs for fertility, a heart for endurance. After a survived night there is also a 25% chance of a free **mutation** in a random trait.

## Nights and events

There are **20 events**, each with its own pixel-art backdrop. Some last several nights (ice age: 3, drought: 2), the same event never follows itself, and rare ones (the Great Dying, volcanic winter, a golden age) are spaced out. The schedule depends only on the date, so it is the same for everyone. The forecast names tonight's event with a 55 to 90% chance.

## The night, replayed (diorama)

The morning report replays the night as a little pixel world: creatures of every species wander the backdrop of the event, hunters lunge at prey with a "chomp", a skull marks every extinction, and your species wears a gold arrow. The simulation records the hunts (`chomps`), so the replay shows what really happened. **Skip night** jumps to the end, **Show population chart** keeps the data view, and reduced-motion players get the final frame.

## Nemesis and revenge

The game remembers who eats whom. The player who has eaten the most of your species (at least 20) becomes your **nemesis**: the Design step shows them with their latest species, so you can plan a counter. Eat 20 of theirs in one night for a **revenge** and a bonus evolution point. The Hall of Fame lists the **top feuds**.

## Creature variety

Each creature gets a skin pattern from its name (stripes, spots or a band) and traits shape the body: a tail grows with speed, fast and unarmored creatures get a dorsal fin, big ones a horn, and plant eaters a leaf.

## Daily Gazette and narrator

Every night has a **Daily Gazette**: a headline picked from the results (a mass extinction, one trait ruling the night, a species surviving dozens of bites...) and seven numbers (survival rate, popular diet, best trait, biggest boom and crash, species of the night, terror of the night). The narrator writes the story from a bank of 150+ lines, including three for each event, and never repeats a sentence in one report.

## Hall of Fame

Leaderboards for the longest dynasty, the biggest population and the top hunters, plus a **museum of fossils**: every extinct species is kept as a stone sprite with how many nights it lived and what got it.

## Reddit features

Behind one interface (`RedditActions`): a flair "🧬 Dynasty N" after each night, a **Post as comment** button on the result card (copying is the fallback), the player's Snoovatar on the card, a daily **Chronicle** post built from the Gazette, and a **feed card** (`/splash.html`) with tonight's forecast, the number of species and a countdown to 00:00 UTC.

**Status:** these run locally against a stand-in that only records what it was asked to do (`/api/dev/actions`). The real Devvit version is an unverified draft in `devvit-draft/`. See `TODO.md`.

## Run it locally

```powershell
npm install
npm run dev      # game + a local fake of the Reddit backend at http://localhost:5173
npm test         # the tests that matter
npm run build    # typecheck + production build
```

- The dev page has a **Local dev tools** bar: switch player, jump to the next night, seed four other players, reset the data. The bar and the fake backend exist only in `npm run dev`. Local data lives in `.local-data/store.json`.
- The feed card is at `http://localhost:5173/splash.html`.
- Developed and tested on Node.js 24; use a current Node.js release.

## How it is built

| Folder | What is in it |
|---|---|
| `src/shared` | All game logic in plain TypeScript: deterministic population simulation, events and schedule, evolution and mutations, narrator and text bank, Daily Gazette, Chronicle, pixel sprites and scenes, the sample night, and the game service (daily flow, lazy nightly resolution). |
| `src/server` | Framework-free request handlers and a Redis adapter for Reddit's Devvit platform. |
| `src/client` | The React interface (Vite): steps, designer, result card, report reveal, Hall of Fame, splash. Every creature is a 32x24 pixel sprite generated from its DNA. |
| `dev-server` | The local fake backend used by `npm run dev`. |
| `devvit-draft` | An unverified draft of the Devvit side (server routes and Reddit actions). Not type-checked, not part of the build. |
| `tests` | Simulation determinism and cycle, balance gates (no diet, specialty or evolution level dominates), the game service, evolution, events, gazette, narrator, sprites, the Reddit layer, spectator mode. |

Design decisions worth knowing: the server never trusts the client for DNA, evolution levels or results; the night is resolved lazily on the first visit after midnight UTC, so the game does not depend on a background scheduler; and the Reddit-specific code sits behind one small interface so the game runs without it.

## Docs

- `TODO.md`: what is left, what is unverified and what needs accounts.
- `DEVVIT-TODO.md`: how to connect the game to Devvit (in Polish).
- `../docs/submission/`: hackathon submission material (description, video script, checklist, demo seeding plan).
