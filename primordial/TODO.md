# TODO: co zostało w grze Primordial

Gra jest skończona jako kod działający lokalnie (`npm run dev`). Poniżej to, co zostało: rzeczy wymagające kont, rzeczy niezweryfikowane i znane ograniczenia. Szczegóły podłączenia do Devvit są w `DEVVIT-TODO.md`, a lista zgłoszenia w `../docs/submission/checklist.md`.

## 1. Wymaga was (konta i strony; ja ich nie mam)
- [ ] Konta na developers.reddit.com (obie osoby) i na Devpost; „Join Hackathon” na redditgameofday2026.devpost.com.
- [ ] Wybrać przedstawiciela zespołu (zgłasza projekt i odbiera nagrodę).
- [ ] Publiczny subreddit testowy (poniżej 200 członków).
- [ ] Szkielet Devvit (`npm create devvit@latest`, szablon React) i przeniesienie kodu z `primordial/`.
- [ ] Podłączyć trasy: `state`, `trial`, `release`, `evolve`, `hall`, `share`, `summary`, `spectate` oraz zadanie `/internal/chronicle` (handlery gotowe, trasy Express są szkicem w `devvit-draft/`).
- [ ] Wgrać aplikację (nie publikować do App Review) i utworzyć w subreddicie post z grą.
- [ ] Wspólne repozytorium Git (folder `reddit` nie jest repozytorium).
- [ ] Opis zgłoszenia, film (opcjonalny), ankieta o platformie, dane demo od znajomych: zob. `../docs/submission/`.

## 2. Niezweryfikowane (napisane bez dostępu do dokumentacji Devvit lub niesprawdzone na urządzeniu)
- [ ] **Devvit Rules:** nie czytałem ich. Sprawdzić zgodność, w tym moderację treści od graczy (nazwy gatunków przechodzą prosty filtr, ale nie ma narzędzia zgłaszania ani usuwania nazw).
- [ ] `devvit-draft/devvitActions.ts` i `server-routes.example.ts`: nazwy importów, uprawnienia (komentarz w imieniu użytkownika, flair, tworzenie postów), format `devvit.json`.
- [ ] `src/server/redisStore.ts`: czy `hSet`/`hGetAll` działają tak, jak zakładam.
- [ ] Limity czasu żądania i rozmiaru danych w Devvit (symulacja jest szybka, ale nie mierzyłem jej na dużym ekosystemie, np. 300 gatunków).
- [ ] Wygląd i działanie w oknie Devvit i na prawdziwym telefonie (podgląd w przeglądarce o szerokości ok. 440 px wyglądał dobrze).
- [ ] **Diorama nocy** (`Diorama.tsx`, canvas): sprawdzić płynność i czytelność w oknie Devvit i na prawdziwym telefonie; przy wielu gatunkach (ponad 14) sprite'y są mniejsze, a scena zatłoczona. Starsze zapisane noce bez pola `chomps` pokazują scenę bez „chrupnięć”.
- [ ] **Nemesis:** rywalizacje liczą się tylko przy stosowaniu raportu gracza; przy równoległych wejściach z dwóch kart możliwy wyścig zapisu (nie testowane).
- [ ] Dźwięk w webview Devvit (może być blokowany; domyślnie wyłączony) i `localStorage` (jest zapas w pamięci).
- [ ] Adres snoovatara z platformy (pole opcjonalne, lokalnie zawsze puste).
- [ ] Praca dwóch osób nad jedną aplikacją Devvit (kto może wgrywać).

## 2b. Regiony i skalowanie (po analizie 1000 graczy)
- [ ] **Regiony po 40 graczy:** przypisanie następuje przy pierwszym wypuszczeniu gatunku i się nie zmienia. Post „Chronicle” i podgląd widza (dla gości) dotyczą na razie regionu 0; Hall of Fame (rankingi, muzeum) jest wspólny, a Gazeta w Hall pochodzi z regionu gracza.
- [ ] Decyzje do podjęcia: czy region ma odpowiadać subreddictowi (w Devvit każda instalacja ma własny Redis, więc zwykle jest jeden subreddit na instalację) i czy Chronicle ma być pisany osobno dla każdego regionu.
- [ ] Nie sprawdziłem w praktyce prędkości rozstrzygania przy bardzo wielu regionach (każdy region liczy się osobno przy pierwszym wejściu po północy).

## 2c. Po zmianach „1–5” (smart start, omeny, zemsta, teksty, wniebowstąpienie)
- [ ] Smart start liczy 6 symulacji na żądanie; nie mierzyłem tego w Devvit przy dużym regionie. Wynik nie jest gwarancją przeżycia (prognoza bywa błędna).
- [ ] Pamięć powtórzeń narratora trzyma 60 ostatnich zdań na gracza; gracze sprzed tej zmiany zaczynają z pustą pamięcią.
- [ ] Wniebowstąpienie: maks. 5 koron; po nim droga do kolejnej korony to ok. 8 nocy. Korony nie znikają po wymarciu. Tablica „Most ascended” aktualizuje się przy następnym raporcie gracza.
- [ ] Zemsta „outlive” liczy się tylko, gdy gatunek nemezis wymarł tej samej nocy, a mój przeżył.

## 2d. Sezony, cel społeczności, karta gracza, PNG
- [ ] Sezon liczy się z całej instalacji (nie z regionu); punkty dopisują się przy raporcie gracza, więc gracz, który nie wchodzi, nie dostaje punktów. Brak flair-a dla mistrza sezonu.
- [ ] Cel społeczności nie daje nagrody mechanicznej, tylko pasek i komunikat; ewentualną nagrodę trzeba zaprojektować.
- [ ] Zapis wyniku sezonu to odczyt-modyfikacja-zapis bez blokady (możliwy wyścig przy równoległych raportach).
- [ ] Karta gracza jest jawna dla każdego zalogowanego; sprawdzić w Devvit Rules, czy ujawnianie statystyk graczy jest dozwolone.
- [ ] PNG jest pobierany lokalnie (Devvit webview może blokować pobieranie); publikacja obrazka jako komentarza wymaga osobnej obsługi w Reddit API.

## 2e. Tajność, boty, nagrody, godzina
- [ ] Godzina nocy jest stała: 05:00 UTC (północ w USA, 06:00 w Polsce zimą). Latem czas wschodnich USA przesuwa się o godzinę względem UTC; w razie potrzeby zmienić `NIGHT_HOUR_UTC` w `src/shared/clock.ts`. Harmonogram Chronicle w Devvit trzeba ustawić na 05:05 UTC.
- [ ] Praktyka i Smart start liczą się na graczach z poprzedniej nocy (nie z dzisiejszej, bo ta jest tajna), więc wynik może się różnić od prawdziwej nocy. Pomiar: boty obniżają przeżywalność w pustym ekosystemie (przy jednym graczu ok. 87% z tarczą i ok. 50% bez, dla losowych buildów).
- [ ] Boty to dzikie drapieżniki (do 3, gdy graczy jest mniej niż 5); jeśli któryś zostanie nemezis, jego gatunek nie jest pokazywany, bo bot nie ma raportu.
- [ ] Zamknięcie sezonu (tytuł, flair, bonus za cel) odbywa się przy pierwszym wejściu po jego końcu; równoległe wejścia mogą je zdublować (nie testowane).
- [ ] Samouczek pierwszej nocy pokazuje się raz na sesję przeglądarki (nie zapamiętuje „widziałem").

## 3. Z projektu, czego nie zrobiłem
- [ ] **Linia „co dalej” i prośba o subskrypcję na karcie wyniku** (były w specyfikacji `docs/superpowers/specs/2026-12-03-gazette-flow-reddit-design.md`, ale nie zostały zbudowane).
- [ ] Audyt dostępności (klawiatura w całym przepływie, kontrast, ikony zamiast samych kolorów) i stany błędów (brak sieci, puste ekrany).
- [ ] Cel społeczności (tygodniowy wspólny cel subreddita) i prawdziwe biomy: świadomie odłożone.

## 4. Znane ograniczenia i drobiazgi
- Nowy gracz ma tarczę przed drapieżnikami przez pierwsze trzy noce, więc zwykle przeżywa; potem przeżywalność spada. To zamierzone, ale nadal może być klif w czwartej nocy.
- Po wymarciu gracz zachowuje spuściznę: połowę zdobytych punktów ewolucji, maksymalnie 3.
- Lokalnie przycisk „Post as comment” zawsze pokazuje sukces, bo udawana wersja nic nie publikuje (sprawdza się to w `GET /api/dev/actions`).
- Filtr nazw jest prosty i blokuje też niewinne słowa zawierające zakazany fragment.
- Sprite pokazuje maksymalnie 10 punktów na cechę; wyższe poziomy ewolucji widać w panelu i w sile gatunku, a na obrazku tylko jako gwiazdki, jajka i serduszko.
- Rzadkie zdarzenia (Wielkie Wymieranie, wulkaniczna zima) są brutalne i mogą zabić dużą część gatunków.
- W rankingu „Top hunters” liczby są duże (suma zjedzonych osobników ze wszystkich nocy).
- Lista gatunków w „Tonight's ecosystem” pokazuje do 24 gatunków graczy.
- Pikselowa czcionka (Silkscreen) nie jest dołączona; działa zapasowy monospace. Dołączenie wymaga ręcznego pobrania pliku (licencja OFL).
- Dokument `../docs/dla-zespolu.md` jest starszy niż gra: nie opisuje Gazety, kroków, trybu widza ani warstwy Reddit.

## 5. Pomysły na później
- Prawdziwe biomy (siedlisko wybierane przez gracza), tygodniowy cel społeczności.
- Karta wyniku jako obrazek (PNG) do udostępniania.
- Więcej zdarzeń i zdań narratora, mutacje z ujemnymi skutkami.
- Narzędzie dla moderatorów: zgłaszanie i usuwanie nazw gatunków.
