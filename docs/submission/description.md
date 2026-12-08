# Primordial: submission description (Devpost)

## Tagline
**Design a creature. Reddit's ecosystem decides if it lives.**

## What it is
Primordial is a daily pixel-art evolution game that lives in a Reddit post. Every day you design one species (10 DNA points over Size, Speed, Armor and Senses, plus a diet) and release it into your subreddit's shared ecosystem. At midnight US East (05:00 UTC) every species, yours, other players' and a few clearly marked wild ones, competes for survival. In the morning you read what happened: a population chart, a short story in the voice of a nature documentary, who ate whom, and a result card you can paste into a comment.

## How to judge it in two minutes
1. **Press "Play now"** on the Play tab to release a species that suits tonight's forecast with one tap, then **open the "Watch" tab** at the bottom. You see a full night report without waiting: the reveal, the result card, the chart race, the story and the Daily Gazette. (If no real night has been played yet, you get a clearly labelled sample night.)
2. **Open the "5 nights" tab** to feel the whole loop in one sitting: design a species, play five nights back to back against 8 sample species, earn evolution points and spend them between nights, and see your dynasty (or your fossils) at the end. It is a sandbox: the real daily game is not touched.
3. **Or design your own:** press "Smart start", then "Next: practice night". A practice night runs under tonight's forecast (which can be wrong) so you can iterate.
4. **Open the "Hall" tab** for the Daily Gazette, leaderboards, feuds and the museum of fossils.
5. **Open the "Puzzle" tab** for today's puzzle: one rule for everyone, the same rivals and weather, and a leaderboard of best scores.
6. Everything fits a phone screen, and sound is optional (8-bit, off by default).

## How the project was significantly updated during the submission period
- **A daily puzzle with its own leaderboard:** eight rotating rules (for example "armor at least 5"). Everybody plays the same rivals and weather, so scores are comparable.
- **Habitats:** Meadow, Forest, Wetland, Badlands and Tundra, each with a small gift and a small price.
- **Abilities unlocked by evolution:** at 3 and 7 evolution points earned, a lineage gets a slot for Camouflage, Venom, Burrow, Forager or Pack instinct.
- **Fossil relics:** a fossil of yours gives one free level in its strongest trait, once per lineage.
- **Weekly eras:** each week has a theme (the Cambrian Burst, the Great Swamps, the Dry Age, the Age of Giants, the Long Winter, the Quiet Garden) that gently changes the world for everyone.
- **A new bottom tab bar** (Play, Puzzle, Hall, Watch, 5 nights), a tidier header, an even layout, and no decorative emoji.
- All new options are kept within about 12% of the plain build by automated balance tests.

## Delightful UX
- **Play now** releases a good species in one tap; for those who want to tinker there are three clear steps: **Design, Test, Release** (plus an optional **Evolve** step when you have points). One panel at a time, no walls of text, three short tips on first play.
- "Smart start" tries six builds against tonight's forecast and fills in the best one, so a new player gets a good start in ten seconds.
- Every creature is a pixel sprite drawn from its DNA, so your design is visible instantly. Evolution shows on the sprite (gold stars, eggs, a heart).
- One result card per night: creature, verdict, trend, streak, rival, and a single next step. The story, the population chart and the Gazette wait under a "More" button instead of crowding the screen.
- **The night is replayed as a pixel diorama:** creatures of every species wander the backdrop of the event, hunters lunge at prey, and a skull marks each extinction. You watch your species fight for its life instead of reading a number.
- Creatures are visibly different: skin patterns from the name, and a tail, fin, horn or leaf that depend on the traits.

## Polish
- Pixel-art everywhere, on a fixed palette, with whole-pixel scaling and no blur.
- Server-validated rules: the client cannot grant itself DNA, levels or results. The simulation is deterministic, so the same night always gives the same result.
- A balance gate in the test suite keeps every diet and specialty viable, so no single build wins.
- Reduced-motion support, keyboard-friendly buttons, clear error messages, a species-name filter.

## Reddit-y
- Shared ecosystems of up to 40 players ("regions"): your species is named by you and eaten by u/someone you actually share the night with, so rivalries are personal.
- **Nemesis and revenge:** the game remembers who eats whom. Your nemesis is shown with their latest species so you can plan a counter, and eating 10 of theirs in a night, or outliving them when their species dies out, earns a revenge bonus. The Hall of Fame lists the top feuds.
- A story for every night that names real rivals, a Daily Gazette that turns the night into a headline people can argue about, and a result card made for comments.
- A flair ("Dynasty N") after each night, a "Post as comment" button, your Snoovatar on the result card, and a live feed card with tonight's forecast and a countdown to the night.

## Daily Content
- **20 events** with their own pixel backdrops: some last several nights (ice age, drought), the same event never repeats back to back, and rare ones (the Great Dying, volcanic winter, a golden age) are spaced out.
- A forecast with a stated chance, so each day is a decision with risk. Multi-night events are announced as "night 2 of 3", rare catastrophes get a day-ahead omen (sometimes false), and weather nudges the numbers.
- **Weekly seasons** with standings and a champion, a **community goal** the whole ecosystem works on together, tappable **player cards**, and a result card you can save as a **PNG**.
- **Fair play and quiet-day fixes:** tonight's builds stay secret until the night is over, wild hunters join small ecosystems, the season champion earns a flair and title, and the night ends at midnight US East, shown in the player's own time.
- A **daily puzzle** with a rotating rule and a leaderboard, and a **weekly era** that changes the feel of the whole week.
- After all 10 evolution points, a lineage can **ascend** and earn a golden crown, so there is always a next goal.
- Surviving earns evolution points and sometimes a free mutation, so a dynasty grows; extinction leaves a fossil in the museum.
- A narrator with 250+ lines, including lines for every event and the night's weather, that avoids repeating what you read lately, and a Daily Gazette written from the night's results.

## Built with
Devvit Web, React, TypeScript, Hono and Redis, with the Silkscreen pixel font. All game rules live in plain TypeScript with automated tests (simulation, balance, game rules, narrator, sprites).

## Links
- App listing: developers.reddit.com/apps/primordial-game (replace with the exact link from your app page)
- Demo post: https://www.reddit.com/r/PrimordialGameLab/comments/1ygarhj/primordial_design_a_creature_survive_the_night/
- Public repository: https://github.com/aurumtechnology/reddit-game (only if the repository is public)
- Video (optional, under one minute): add the link
