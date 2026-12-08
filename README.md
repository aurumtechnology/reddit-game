# Primordial

**Design a creature. Reddit's ecosystem decides if it lives.**

A daily pixel-art evolution game that lives in a Reddit post, built on Devvit Web for Reddit's *Game of the Day* hackathon. Full description, rules and tour: [primordial-game/README.md](primordial-game/README.md). Submission materials: [docs/submission/](docs/submission/).

## The Chronicle of Mossy Basin

*Read this first if you have two minutes and want to know what the game feels like.*

**The first day.** You arrive in a valley that already has a name, Mossy Basin, and dozens of small lives that will not wait for you. You have ten points of DNA to give a creature and nothing else. You press them into four traits: Size, Speed, Armor and Senses. Each one beats exactly one of the others and loses to one more. You choose a diet (plants, meat or scavenger), a habitat (meadow, forest, wetland, badlands or tundra), and a name. You call it Moss Crawler. The forecast says an ice age is coming tonight, though it only gives itself an 88% chance of being right. You let it go.

**The night.** At midnight on the US East coast the valley closes its eyes. Every species that entered, yours, your neighbours' and a handful of marked wild ones, spends a night eating, hunting, hiding and breeding. Nobody sees anyone else's design until the night is over.

**The morning.** You come back and the valley has written about you. A short story in the voice of a nature documentary tells you that Moss Crawler grew from 40 to 69 on the quiet slopes while a wild Old Snapper ate thirty-six of someone else's. A pixel diorama replays the night: hunters lunge, sparks fly, a skull rises over every species that did not make it. Your rival of the night has a name and a username. The Daily Gazette prints a headline, and you notice that, for a moment, it is about you.

**Growing.** Surviving gives you an evolution point. You spend it on size, speed, armor, senses, fertility or endurance, and it stays for as long as your lineage lives. After three points you unlock an ability, Camouflage, Venom, Burrow, Forager or Pack instinct, and every gift has a price. Each night is a small decision: the forecast might be wrong, your nemesis is watching, and the era of the week, the Great Swamps or the Long Winter, leans on the whole valley.

**Falling.** One cold night Moss Crawler does not wake up. It becomes a fossil in the museum, with the name you gave it and the number of nights it lived. Your next species starts again, with half of the points you earned (up to three) and a relic from the old bones: a free level in its strongest trait. The dynasty goes on.

**Climbing.** Beyond that is a long climb. A lineage that earns every point can ascend and wear a golden crown. Every week is a season with a champion and a goal the whole valley works on together. Every day there is a puzzle with one rule for everyone and a board of the best scores. If you only have five minutes you can play five nights back to back in a sandbox, and if you only have one, you can press **Play now** and let the valley decide.

Primordial is a daily ritual shared by a whole subreddit: one creature, one night, one story in the morning.

---

*Poniżej: notatki robocze dla zespołu (po polsku).*

# Primordial: projekt na hackathon Reddit's Game of the Day

Gra codzienna w stylu pixel art: projektujesz gatunek, w nocy wszystkie gatunki walczą o przetrwanie we wspólnym ekosystemie, a rano czytasz historię swojej linii. Gotowy kod działa lokalnie; do konkursu brakuje części wymagających kont (Devvit, Devpost).

## Gdzie co jest
| Ścieżka | Co zawiera |
|---|---|
| `primordial/` | Gra (kod, testy, README po angielsku do aplikacji, `TODO.md` z tym, co zostało, `DEVVIT-TODO.md` z podłączeniem do Devvit). |
| `docs/submission/` | Materiały do zgłoszenia: opis po angielsku, scenariusz filmu, lista kontrolna, plan danych demo. |
| `docs/dla-zespolu.md` | Opis projektu dla drugiej osoby w zespole (starszy niż gra). |
| `docs/superpowers/` | Specyfikacje i plany z kolejnych etapów. |
| `docs/preview/` | Zrzuty ekranu z wcześniejszego etapu. |

## Jak zacząć
1. Przeczytaj `primordial/TODO.md`.
2. Uruchom grę lokalnie:
   ```powershell
   cd primordial
   npm install
   npm run dev
   ```
   i otwórz `http://localhost:5173`. Pasek „Local dev tools” pozwala przeskoczyć do następnej nocy i dodać innych graczy.
3. Zgłoszenie: `docs/submission/checklist.md`.

## Ważne terminy konkursu
Zgłoszenia do **8.12.2026, 18:00 czasu Pacific, czyli 9.12 o 3:00 czasu polskiego**. Własny termin oddania: 8.12 do 20:00 czasu polskiego.

## Stan
Kod gry gotowy i przetestowany lokalnie (35 testów). Nie ma go jeszcze w Devvit, nie był sprawdzany na prawdziwym telefonie, a kod pod Devvit (`primordial/devvit-draft/`) jest niezweryfikowanym szkicem. Ten katalog nie jest repozytorium git.
