# Primordial: tryb widza i pakiet zgłoszeniowy (plan)

> **Dla agentów wykonujących plan:** wykonanie inline w tej samej sesji (superpowers:executing-plans); pełny kod powstaje przy wykonaniu, bo użytkownik poprosił o plan i budowę razem.

**Cel:** dodać tryb widza z nocą pilotażową oraz pakiet zgłoszeniowy według `docs/superpowers/specs/2026-12-04-spectator-submission-design.md`.
**Architektura:** czysta funkcja `pilotNight()`; `GameService.spectate()` wybiera ostatnią prawdziwą noc albo pilotażową i buduje raport gatunku nocy; klient pokazuje go w widoku `watch`.
**Stos:** TypeScript, React, Vitest (jak dotąd).

## Ograniczenia globalne
- Teksty w grze i dokumenty dla sędziów po angielsku; checklista i plan danych po polsku.
- Tylko najważniejsze testy; bez zapisu pilota w Redis; `spectate` bez skutków ubocznych.

## Zadania
### Zadanie 1: serwis i trasa (pliki: `src/shared/pilot.ts`, `src/shared/game.ts`, `src/server/handlers.ts`, `dev-server/localApi.ts`, `src/client/api.ts`, `devvit-draft/server-routes.example.ts`, `tests/spectate.test.ts`)
- [ ] Test: bez nocy `spectate` zwraca `sample: true`, `report.dayKey === 'sample'`, jest deterministyczny, a `hall().gazette` nie jest pusty; po prawdziwej nocy `sample: false`; profil gracza bez zmian.
- [ ] `pilotNight(): { sim, species }`, `GameService.spectate(): Promise<Spectate>`, fallback pilota w `hall()`, handler `spectate`, trasa `GET /api/spectate`, `api.spectate()`.
- [ ] `npx tsc --noEmit` i `npx vitest run`: PASS.

### Zadanie 2: interfejs (pliki: `src/client/App.tsx`, `ReportView.tsx`, `ResultCard.tsx`, `Hints.tsx`, `src/shared/narrator.ts`)
- [ ] Przycisk „Watch last night”, widok `watch` z odsłonięciem, etykietą gwiazdy nocy i powrotem do gry; podpowiedź kroku 1 z przyciskiem; „sample” czytane jako „a sample player”.
- [ ] W przeglądarce: nowy gracz bez nocy widzi „Sample night”; po nocy widzi prawdziwą.

### Zadanie 3: pakiet zgłoszeniowy (pliki: `docs/submission/*.md`, `primordial/README.md`)
- [ ] Napisać `description.md`, `video-script.md`, `checklist.md`, `demo-seeding.md` i sekcję „For judges” w README.
- [ ] Końcowo `npx tsc --noEmit`, `npx vitest run`, `npm run build`: bez błędów.

## Samoocena planu względem specyfikacji
Sekcja 2: zadania 1 i 2. Sekcja 3: zadanie 3. Sekcja 4: zadanie 1.
