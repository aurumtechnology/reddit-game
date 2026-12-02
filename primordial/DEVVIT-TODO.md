# Co zostało na później (wymaga kont i stron)

Gra działa w całości lokalnie (`npm run dev`). Poniższe rzeczy wymagają kont, logowania albo decyzji człowieka, więc zostały zrobione tylko do połowy lub wcale.

## Do zrobienia przez człowieka
1. **Konta:** developers.reddit.com (obie osoby), Devpost, rejestracja w hackathonie ("Join Hackathon" na redditgameofday2026.devpost.com).
2. **Subreddit testowy:** publiczny, poniżej 200 członków.
3. **Wspólne repozytorium Git** (np. GitHub). Ten folder nie jest repozytorium.
4. **Szkielet Devvit:** `npm create devvit@latest` (szablon React) w osobnym katalogu, żeby zobaczyć, jak szablon jest ułożony (`devvit.json`, serwer, wejścia klienta).
5. **Czcionka pikselowa (opcjonalnie):** pobrać Silkscreen (licencja OFL) i dodać przez `@font-face`; bez niej działa zapasowy monospace.

## Podłączenie do Devvit (po założeniu kont)
Szczegóły w planach: `..\docs\superpowers\plans\2026-12-02-primordial-implementation.md` (zadania 0, 5) oraz `..\docs\superpowers\plans\2026-12-03-gazette-flow-reddit-plan.md`.

- Kod gry z `src/shared` i `src/client` przenosi się do projektu Devvit prawie bez zmian.
- `src/server/handlers.ts` i `src/server/redisStore.ts` są gotowe i niezależne od frameworka.
- **Trasy do podłączenia:** `GET /api/state`, `POST /api/trial`, `POST /api/release`, `POST /api/evolve`, `GET /api/hall`, `POST /api/share`, `GET /api/summary` oraz zadanie harmonogramu `POST /internal/chronicle`. Handlery: `state`, `trial`, `release`, `evolve`, `hall`, `share`, `summary`, `postChronicle`.
- **Szkic kodu pod Devvit** (NIEZWERYFIKOWANY, napisany z pamięci, nigdy nie uruchomiony) jest w katalogu `devvit-draft/`: `devvitActions.ts` (komentarz, flair, snoovatar, post Chronicle) i `server-routes.example.ts` (trasy Express). Porównaj go z szablonem Devvit i dokumentacją, zanim go użyjesz.
- Lokalny `dev-server/` i pasek `DevBar` nie idą do Reddita (są tylko w trybie `npm run dev`).
- Karta w feedzie: `splash.html` i `src/client/splash.tsx` (lokalnie pod `/splash.html`). W Devvit odpowiada jej wejście „splash” szablonu.
- Po stronie Devvit sprawdzić: Redis (`hSet`/`hGetAll`), scheduler (post Chronicle), nadawanie flair, komentarze w imieniu użytkownika, adres snoovatara, dźwięk w oknie Devvit oraz to, czy dwie osoby mogą wgrywać tę samą aplikację.

## Nie zrobione celowo
- Film do zgłoszenia, opis zgłoszenia, publiczny subreddit z postem gry, formularz Devpost.
- Cel społeczności (tygodniowy) i prawdziwe biomy.
- Prawdziwe wywołania API Reddita (lokalnie działa tylko udawana wersja, która zapisuje, o co ją poproszono: `GET /api/dev/actions`).

## Znane drobiazgi
- Pierwszy gatunek gracza ma tarczę przed drapieżnikami, więc w pierwszej nocy prawie zawsze przeżywa. To zamierzone.
- Filtr nazw jest prosty (blokuje też niewinne słowa zawierające zakazany fragment).
- Lokalnie przycisk „Post as comment” zawsze pokazuje sukces, bo udawana wersja nic nie publikuje.
