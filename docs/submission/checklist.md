# Primordial: lista kontrolna zgłoszenia

Ważne daty: zgłoszenia do **wtorku 8.12.2026, 18:00 czasu Pacific, czyli 9.12 o 3:00 czasu polskiego**. Nasz własny termin: **8.12, 20:00 czasu polskiego**. Wyniki ok. 17-18.12. Po terminie nie wolno zmieniać zgłoszenia ani wgrywać nowych wersji aplikacji.

## Zrobione
- [x] Kod gry z nowościami (biomy, zdolności, relikty, ery, zagadka dnia), nowy dolny pasek zakładek, porządki w układzie i usunięte emoji. Testy (81), typy i build przechodzą.
- [x] Kod wypchnięty na GitHub (`main`); wyjątek: ostatnie commity, jeśli `git status` pokazuje „ahead”.
- [x] Aplikacja wgrana na Reddita (`primordial-game`), publiczny subreddit testowy r/PrimordialCreatureLab.
- [x] Harmonogram z dziennym postem Chronicle **wyłączony** w `devvit.json` (mniejsze ryzyko wobec reguł).
- [x] README.md w katalogu głównym aplikacji (`primordial-game/README.md`), opis zgłoszenia (`description.md`), scenariusz wideo z zrzutami wzorcowymi (`video-script.md`, `screens/`), plan danych demo (`demo-seeding.md`).
- [x] Sprawdzenie zgodności z regulaminem Devpost: brak połączeń zewnętrznych, płatności, reklam; dane tylko w Redisie. (Devvit Rules: patrz niżej.)

## Do zrobienia (w tej kolejności)
1. [ ] **Wypchnąć ostatnie commity** (`git push` z `main`), jeśli nie są jeszcze na GitHubie.
2. [ ] **Zasiać dane demo:** w subreddicie jako moderator uruchomić z menu „Primordial: add 5 demo nights” (działa raz). Potem otworzyć post własnym kontem, nacisnąć Play now i poczekać na noc (lub użyć zakładki Watch).
3. [ ] **Zweryfikować zgodność z Devvit Rules.** Nie miałem dostępu do tekstu reguł (strona zablokowana w moim środowisku). Wkleić treść reguł albo przeczytać je samemu; sprawdzone w kodzie: brak połączeń zewnętrznych, brak płatności i reklam, dane tylko w Redisie, działania na Reddicie (flair, komentarz) tylko na przycisk gracza.
4. [ ] **Wideo (opcjonalne):** nagrać według `video-script.md` (poniżej 60 s), wgrać publicznie na YouTube, Vimeo, Facebook Video lub Youku. Jeśli otwarcie z Veo 3, dopisać w opisie filmu, że jest animowane ze zrzutu.
5. [ ] **Formularz Devpost** („Join Hackathon”, jeśli jeszcze nie): nazwa, opis (z `description.md`), link do aplikacji `developers.reddit.com/apps/<nazwa>`, link do subreddita i posta z grą (publiczne), link do repozytorium (opcjonalnie), link do wideo. Całość po angielsku.
6. [ ] W `description.md` usunąć adnotacje „(only if it works on Reddit)” i linie o funkcjach, które nie działają w uploadowanej wersji (np. wzmianka o dziennym Chronicle jest już usunięta).
7. [ ] Przed „Submit”: otworzyć wszystkie linki w oknie incognito (post musi działać bez logowania na konto autora).
8. [ ] **Wysłać zgłoszenie do 8.12, 20:00 czasu polskiego** (twardy termin 9.12, 03:00).
9. [ ] Po zgłoszeniu **nie zmieniać aplikacji ani posta** do końca oceniania (16.12).

## Pominięte decyzją zespołu
- Test na prawdziwym telefonie (ryzyko: nie sprawdzone, jak gra mieści się w oknie Devvit; w razie problemów wersja bez nowości jest bezpieczniejsza).
- Ankieta o platformie (Most Valuable Feedback) oraz Devvit Helpers.

## Sprawy formalne (regulamin)
- Wybrać **przedstawiciela zespołu**: on zgłasza projekt i odbiera nagrodę; ustalić podział w zespole.
- Konkurs jest otwarty dla pełnoletnich i zespołów; kraj zamieszkania nie może być na liście wykluczonych (Polska nie jest).
- Podatki rozlicza każdy u siebie (osoby spoza USA mogą dostać formularz W-8BEN).
- Jeden projekt wygrywa najwyżej jedną nagrodę. Projekt nie może mieć wsparcia finansowego od Reddita ani wygrać wcześniejszego hackathonu Reddita.
- Post demo musi być dostępny za darmo i bez ograniczeń do końca oceniania (16.12).

## Ryzyka
- Aplikacja nie była testowana na telefonie ani w oknie Devvit po ostatnich zmianach (nowy układ z dolnym paskiem, nowości). Jeśli nie zdążycie sprawdzić, rozważcie zgłoszenie wersji, która już działała na Reddicie, i usunięcie sekcji „New during the submission period” z opisu.
- Nowe trasy (`/api/ability`, `/api/relic`, `/api/puzzle`) są dodane w `primordial-game/src/server/routes/api.ts` i nie były wywołane na prawdziwym Redditcie.
- Devvit Rules nie zostały przeczytane w całości (zob. punkt 3).
- CI w `primordial-game` uruchamia `test:unit` z 0 testów (testy są w `primordial/tests`).
- Nie publikować aplikacji do App Review (skrypt `launch` został usunięty).
- Niezacommitowane poprawki responsywności leżą w katalogu `reddit-game-devvit` (gałąź `fix/ui-responsiveness`); nie są w `main`.
