# Primordial: lista kontrolna zgłoszenia

Ważne daty: zgłoszenia do **wtorku 8.12.2026, 18:00 czasu Pacific, czyli 9.12 o 3:00 czasu polskiego**. Nasz własny termin: **8.12, 20:00 czasu polskiego**. Wyniki ok. 17–18.12.

## 1. Rzeczy, które robicie wy (ja nie mam kont ani dostępu)
- [ ] Konta na developers.reddit.com (obie osoby) i na Devpost; „Join Hackathon” na redditgameofday2026.devpost.com.
- [ ] Wybrać **przedstawiciela zespołu**: on zgłasza projekt, odbiera pieniądze i dzieli je w zespole. Wspólnie ustalić podział.
- [x] Publiczny **subreddit testowy** r/PrimordialCreatureLab (poniżej 200 członków; konkurs wymaga takiego subreddita).
- [x] Szkielet Devvit i przeniesienie kodu: aplikacja jest w `primordial-game/` (kod gry rozwijany w `primordial/` i kopiowany skryptem `sync-from-primordial.ps1`). Typecheck, lint i build przechodzą.
- [x] Trasy podłączone w `primordial-game/src/server/routes/` (state, trial, release, evolve, ascend, smartstart, hall, player, spectate, share, run, summary + menu, trigger, scheduler). **Nie sprawdzone na Reddicie** (patrz niżej).
- [ ] **Devvit Rules:** przeczytać reguły i sprawdzić, że gra je spełnia (nie czytałem ich, bo dokumentacja jest dla mnie niedostępna).
- [ ] Wgrać aplikację (**nie publikować** do App Review) i utworzyć w subreddicie **post z grą** (publiczny).
- [ ] Przetestować na prawdziwym telefonie i w oknie Devvit (mieści się w widoku, przyciski, dźwięk).
- [ ] Po teście na Reddicie: w README i opisie zostawić tylko to, co działa (flair, komentarz, snoovatar, Chronicle). W opisie takie linie mają adnotację „(only if it works on Reddit)”; usunąć adnotację albo całą linię.

## 2. Dane demo (zob. `demo-seeding.md`)
- [ ] 5–10 znajomych wypuszcza gatunki, najlepiej na dwie noce z rzędu.
- [ ] Zostaje co najmniej jedna **rozstrzygnięta prawdziwa noc**, żeby „Watch last night” pokazywało prawdziwych rywali.

## 3. Materiały do formularza Devpost
- [ ] Link do aplikacji: developers.reddit.com/apps/<nazwa>
- [x] Opis po angielsku: `docs/submission/description.md` (zaktualizowany do obecnej gry: „Play now”, jedna karta z „More”, godzina w czasie gracza). Do zrobienia: linki i adnotacje „(only if it works on Reddit)”.
- [x] README.md w katalogu głównym aplikacji: `primordial-game/README.md` (po angielsku, zastąpił szablon Devvit).
- [ ] Link do subreddita i posta z grą (publiczne).
- [ ] Film poniżej 1 minuty (opcjonalny): `docs/submission/video-script.md`; wgrać publicznie na YouTube, Vimeo, Facebook Video lub Youku.
- [ ] Publiczne repozytorium (opcjonalne).

## 4. Dodatkowe nagrody
- [ ] **Ankieta o platformie** (Most Valuable Feedback, 200 $, 5 osób): trzeba być zarejestrowanym i mieć rozpoczęty projekt; wypełnić w okresie zgłoszeń. Jedna ankieta na osobę.
- [ ] **Devvit Helper** (500 $, 6 osób): realnie pomagać innym na Discordzie i r/Devvit w trakcie konkursu; dobra robota dla osoby, która mniej koduje.

## 5. Sprawy formalne (regulamin)
- [ ] Konkurs jest otwarty dla pełnoletnich i zespołów; kraj zamieszkania nie może być na liście wykluczonych (Polska nie jest).
- [ ] Nagroda przypada przedstawicielowi, a podatki rozlicza każdy u siebie (osoby spoza USA mogą dostać do wypełnienia formularz W-8BEN).
- [ ] Jeden projekt wygrywa najwyżej jedną nagrodę. Zgłoszenie można zmieniać do końca okresu zgłoszeń.
- [ ] Projekt nie może mieć wsparcia finansowego od Reddita ani wygrać wcześniejszego hackathonu Reddita.
- [ ] Wszystkie materiały zgłoszenia po angielsku.

## 6. Dzień zgłoszenia
- [ ] 7.12: szlif, nagranie filmu, finalny test na telefonie.
- [ ] 8.12 do 20:00 czasu polskiego: wysłać zgłoszenie na Devpost (po sprawdzeniu, że link do posta i subreddit są publiczne).
- [ ] Po zgłoszeniu nie zmieniać aplikacji tak, żeby zepsuć demo post do końca oceniania (16.12).

## 7. Ryzyka
- Aplikacja Devvit się buduje, ale **nie była uruchomiona na Reddicie**: największe ryzyko to uprawnienia (komentarz jako aplikacja, flair, post Chronicle), działanie `seed-demo` i mieszczenie się w oknie posta. Gra działa bez flair, komentarzy i Chronicle.
- CI w `primordial-game` uruchamia `test:unit` z 0 testów (testy są w `primordial/tests`, uruchamiane przez `npm test` w tamtym katalogu).
- Skrypt `launch` (publikacja do App Review) został usunięty z `primordial-game/package.json`: nie publikować aplikacji.
- Brak graczy w demie: łagodzi to „Watch last night” z nocą pilotażową, ale lepsza jest prawdziwa noc.
- Dokumentacji Devvit ani Devvit Rules nie dało się otworzyć w moim środowisku, więc zgodność z regułami i praca we dwoje nad jedną aplikacją są niesprawdzone.
