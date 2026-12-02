# Primordial: Gazeta dnia, skupiony przepływ i warstwa Reddit (plan)

> **Dla agentów wykonujących plan:** wykonanie inline w tej samej sesji (superpowers:executing-plans). Plan opisuje pliki, interfejsy, kolejność i testy; pełny kod powstaje przy wykonaniu każdego zadania, bo użytkownik poprosił o plan i budowę w jednym kroku. Kroki mają pola wyboru.

**Cel:** Dodać Gazetę dnia i bogatszego narratora, skupiony przepływ z kartą wyniku i animacją odsłonięcia nocy oraz warstwę Reddit za interfejsem (lokalnie), zgodnie ze specyfikacją `docs/superpowers/specs/2026-12-03-gazette-flow-reddit-design.md`.

**Architektura:** nowe czyste funkcje w `src/shared` (gazeta, linie narratora, Chronicle) z testami; serwis `GameService` dostaje opcjonalne `RedditActions`; klient React przechodzi na kroki Design → Test → Release z kartą wyniku; lokalny serwer w `dev-server` obsługuje nowe trasy.

**Stos:** TypeScript, React, Vite, Vitest (jak dotychczas, katalog `primordial/`).

## Ograniczenia globalne (ze specyfikacji)
- Język gry i tekstów w grze: angielski. Dokumentacja dla zespołu: polski.
- Tylko najważniejsze testy; zmiany lokalne, bez kont i stron zewnętrznych.
- Kod Devvit niezweryfikowany: trzymać w osobnym katalogu `devvit-draft/`, poza `tsconfig` i poza lokalnym serwerem.
- Dźwięk domyślnie wyłączony; `prefers-reduced-motion` wyłącza ruch.
- Gra mieści się w widoku telefonu bez poziomego przewijania.

## Mapa plików
| Plik | Zadanie |
|---|---|
| `src/shared/gazette.ts` | A1 Gazeta dnia (`buildGazette`) |
| `src/shared/lines.ts` | A2 ponad 150 zdań narratora i `fill()` |
| `src/shared/narrator.ts` | A2 nowy `writeStory` oparty na `lines.ts` |
| `src/client/GazettePanel.tsx` | A3 panel Gazety |
| `src/shared/game.ts` | A3 gazeta w raporcie i w Hall, C2 flair, share, summary |
| `src/client/storage.ts`, `sound.ts`, `Hints.tsx` | B1 pamięć, dźwięk, onboarding |
| `src/client/Stepper.tsx`, `ResultCard.tsx`, `ReportView.tsx`, `Creator.tsx`, `App.tsx`, `styles.css` | B2 przepływ i karta wyniku |
| `src/shared/redditActions.ts` (+ `src/server/handlers.ts`, `dev-server/localApi.ts`) | C1 interfejs i trasy |
| `src/shared/chronicle.ts` | C2 generator Chronicle |
| `splash.html`, `src/client/splash.tsx` | C3 karta w feedzie |
| `devvit-draft/*` | C4 szkic kodu pod Devvit |
| `tests/*.test.ts` | testy po zadaniach |

---

### Zadanie A1: Gazeta dnia
**Pliki:** utwórz `src/shared/gazette.ts`, `tests/gazette.test.ts`.
**Interfejs (daje):** `interface Gazette { headline: string; deck: string; stats: {label: string; value: string}[] }`, `buildGazette(sim: SimResult, species: Species[], dayKey: string): Gazette`.
- [ ] Test: deterministyczność; zawsze 7 statystyk o stałych etykietach; masowe wymieranie (3 z 4 gatunków) daje nagłówek z liczbą wymarłych; brak wydarzeń daje nagłówek awaryjny.
- [ ] Implementacja: statystyki (przeżyli, dieta, cecha ocalałych, wzrost, upadek, gatunek nocy, postrach), 7 reguł nagłówka w kolejności priorytetów z 2–4 wariantami wybieranymi z ziarna `dayKey`, mapa `ENV_SHORT` dla 20 środowisk.
- [ ] Uruchom `npx vitest run tests/gazette.test.ts`; oczekiwane: PASS.

### Zadanie A2: Narrator
**Pliki:** utwórz `src/shared/lines.ts`; zmień `src/shared/narrator.ts`; rozszerz `tests/narrator.test.ts`.
**Interfejs (daje):** `fill(template, vars)`, `LINES` (kategorie zdań), `ENV_LINES: Record<string, string[]>` (po 3 na środowisko), `LINE_COUNT: number`.
- [ ] Test: brak nierozwiązanych `{...}` we wszystkich wariantach; w jednym raporcie brak powtórzeń zdań; każde z 20 środowisk ma co najmniej 3 zdania; `LINE_COUNT >= 150`.
- [ ] Implementacja: kategorie (nagłówki ×4 rodzaje losu, podsumowanie, przyczyny, rywal, ofiara, wzrost, upadek, cudowne ocalenie, brak łupów, ewolucja/tarcza) po 4–8 wariantów + 60 zdań środowisk; `writeStory` wybiera z ziarna `data:gatunek` i dokłada zdanie środowiska.
- [ ] Uruchom `npx vitest run tests/narrator.test.ts`; oczekiwane: PASS.

### Zadanie A3: Gazeta w danych i interfejsie
**Pliki:** zmień `src/shared/game.ts` (`Report.gazette`, `Hall.gazette`, `hall:lastDay`), utwórz `src/client/GazettePanel.tsx`, zmień `src/client/Hall.tsx`.
- [ ] `makeReport` dodaje `gazette: buildGazette(sim, all, dayKey)`; `resolve` zapisuje `hall:lastDay`; `hall()` zwraca `gazette` z ostatniej rozstrzygniętej nocy lub `null`.
- [ ] `GazettePanel` pokazuje nagłówek, `deck` i statystyki w siatce; w Hall jako pierwszy blok.
- [ ] `npx tsc --noEmit` i `npx vitest run`; oczekiwane: bez błędów, testy przechodzą.

### Zadanie B1: Pamięć, dźwięk, onboarding
**Pliki:** utwórz `src/client/storage.ts`, `src/client/sound.ts`, `src/client/Hints.tsx`.
**Interfejsy:** `getItem(key)/setItem(key, value)` (z awaryjną pamięcią); `isSoundOn()`, `setSoundOn(on)`, `sfx(name: 'click'|'release'|'survive'|'extinct')`; `<Hints step={...} />`.
- [ ] `sound.ts` generuje tony Web Audio, nic nie gra przy wyłączonym dźwięku; `Hints` pokazuje podpowiedź kroku, dopóki nie została zamknięta (zapis w `storage`).
- [ ] `npx tsc --noEmit`; oczekiwane: bez błędów.

### Zadanie B2: Skupiony przepływ i karta wyniku
**Pliki:** utwórz `src/client/Stepper.tsx`, `src/client/ResultCard.tsx`; zmień `ReportView.tsx`, `Creator.tsx`, `App.tsx`, `styles.css`, `PopulationChart.tsx` (czas animacji), `CreatureSprite.tsx` (klasa `sprite`).
- [ ] `Stepper`: kroki Evolve (tylko gdy są punkty, z odznaką), Design, Test, Release; `Creator` traci przyciski Test/Release i dostaje „Next”.
- [ ] Krok Test uruchamia próbną noc przy wejściu; krok Release pokazuje podsumowanie gatunku i przycisk wypuszczenia.
- [ ] `ResultCard`: stworzenie na tle sceny, werdykt, trend, seria, rywal, chipy (ewolucja, mutacja, koniec linii), główna akcja, „Post as comment” (na razie wywołuje `api.share`, dodane w C1) i „Copy result card”, linia „co dalej”.
- [ ] Odsłonięcie nocy w `ReportView` dla realnej nocy: kolejne bloki co ok. 700 ms, przycisk „Skip”, brak sekwencji przy `prefers-reduced-motion` i dla próbnej nocy.
- [ ] Animacja oddychania stworzeń na scenie (CSS `steps`), wyłączana przy reduce motion; przełącznik „Sound” w nagłówku.
- [ ] `npx tsc --noEmit`, `npx vitest run`, ręcznie w przeglądarce: przejście Design → Test → Release → następna noc → karta wyniku → skip.

### Zadanie C1: Interfejs RedditActions i trasy
**Pliki:** utwórz `src/shared/redditActions.ts`; zmień `src/shared/game.ts`, `src/server/handlers.ts`, `dev-server/localApi.ts`, `src/client/api.ts`; rozszerz `tests/game.test.ts`.
**Interfejs (daje):** `RedditActions { postComment, setFlair, getSnoovatarUrl, createChroniclePost }`, `NoopRedditActions` (zapisuje wywołania), `GameService.share(user)`, `GameService.summary()`, `GameState.snoovatarUrl`, `GameState.nextNightAt`.
- [ ] Test: flair ustawiany raz na stosowany raport (ponowne `state` nie dubluje); `share` bez raportu zwraca błąd; `share` z raportem wysyła kartę zbudowaną na serwerze.
- [ ] Trasy: `POST /api/share`, `GET /api/summary`; klient `api.share()`, `api.summary()`.
- [ ] `npx vitest run`; oczekiwane: PASS.

### Zadanie C2: Chronicle
**Pliki:** utwórz `src/shared/chronicle.ts`, `tests/chronicle.test.ts`; zmień `game.ts` (`chronicle(dayKey)`, `postChronicle(dayKey)`), `handlers.ts`, `localApi.ts` (`GET /api/dev/chronicle`).
**Interfejs:** `buildChronicle(gazette: Gazette, dayKey: string): { title: string; body: string }`.
- [ ] Test: tytuł zawiera datę, treść zawiera nagłówek Gazety i wszystkie etykiety statystyk.
- [ ] `npx vitest run tests/chronicle.test.ts`; oczekiwane: PASS.

### Zadanie C3: Splash
**Pliki:** utwórz `splash.html`, `src/client/splash.tsx`; zmień `vite.config.ts` (drugie wejście).
- [ ] Splash: scena prognozy w `Stage`, liczba gatunków, odliczanie co sekundę do `nextNightAt`, przycisk „Enter” prowadzący do `/`.
- [ ] Ręcznie: `/splash.html` w przeglądarce.

### Zadanie C4: Szkic pod Devvit i dokumentacja
**Pliki:** utwórz `devvit-draft/devvitActions.ts` i `devvit-draft/server-routes.example.ts` (z `// @ts-nocheck` i uwagą „niezweryfikowane”); zmień `README.md`, `DEVVIT-TODO.md`.
- [ ] Szkic implementuje `RedditActions` i trasy `state`, `trial`, `release`, `evolve`, `hall`, `share`, `summary`, `/internal/chronicle`.
- [ ] README opisuje Gazetę, kroki, dźwięk, splash; `DEVVIT-TODO.md` listuje nowe trasy i niezweryfikowane elementy.
- [ ] Końcowo: `npx tsc --noEmit`, `npx vitest run`, `npm run build`; oczekiwane: bez błędów.

## Samoocena planu względem specyfikacji
- 3.1 Gazeta: A1, A3. 3.2 Narrator: A2.
- 4.1–4.3 Kroki, karta, odsłonięcie, oddychanie: B2. 4.4 Dźwięk, 4.5 onboarding: B1.
- 5.1–5.2 `RedditActions`, flair, komentarz, snoovatar, Chronicle: C1, C2. 5.3 splash: C3.
- 6 Dane i trasy: A3, C1, C2. 7 Testy: A1, A2, C1, C2. 8 Ryzyka: C4.
- Typy i nazwy: `Gazette`, `buildGazette`, `RedditActions`, `NoopRedditActions`, `GameService.share/summary/chronicle` użyte spójnie w zadaniach.
