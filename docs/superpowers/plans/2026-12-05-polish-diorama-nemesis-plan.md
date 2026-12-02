# Primordial: diorama, nemesis, różnorodność (plan)

> **Dla agentów wykonujących plan:** wykonanie inline w tej sesji (superpowers:executing-plans); pełny kod powstaje przy wykonaniu, bo użytkownik poprosił o plan i budowę razem.

**Cel:** zrealizować `docs/superpowers/specs/2026-12-05-polish-diorama-nemesis-design.md`.
**Architektura:** dane polowań w `SimResult.chomps`; czysta oś czasu w `src/shared/diorama.ts` i rysunek na `canvas` w kliencie; nemezis liczony przy stosowaniu raportu w `GameService`; sprite'y rozbudowane o seed.
**Stos:** TypeScript, React, Vite, Vitest (jak dotąd).

## Zadania
1. **Różnorodność** (`pixelSprite.ts`, `CreatureSprite.tsx`, `tests/pixelSprite.test.ts`): `makeSprite` z `seed`, wzory, ogon, płetwa, róg, listek; test dla wszystkich buildów; podgląd w przeglądarce.
2. **Zdarzenia polowań** (`types.ts`, `sim.ts`, `tests/sim.test.ts`): `chomps`, test spójności z `eatenBy` i niezmienności wyniku.
3. **Diorama** (`diorama.ts`, `Diorama.tsx`, `ReportView.tsx`, `styles.css`, `tests/diorama.test.ts`): oś czasu, rysunek, „Skip”, „Show chart”, reduce motion; w raporcie, próbie i trybie widza.
4. **Nemesis i zemsta** (`game.ts`, `handlers`/`api`, `NemesisPanel.tsx`, `ResultCard.tsx`, `Hall.tsx`, `tests/nemesis.test.ts`): `profile.rivals`, `GameState.nemesis`, zemsta raz na noc, „Top feuds”.
5. **Audyt** (`App.tsx`, `ReportView.tsx`, `tests/scale.test.ts`): ekran błędu, aria, fokus, kontrast, test 300 gatunków.
6. **Dokumentacja i kontrola:** README, TODO, opis zgłoszenia; `tsc`, `vitest`, `build`; sprawdzenie w przeglądarce.

## Samoocena planu względem specyfikacji
Sekcja 1: zadania 2–3. Sekcja 2: zadanie 4. Sekcja 3: zadanie 1. Sekcja 4: zadanie 5. Sekcja 5: zadania 1–5. Sekcja 6: zadanie 6.
