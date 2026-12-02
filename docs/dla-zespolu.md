# Primordial: co robimy i dlaczego (opis dla zespołu)

Stan na 2.12.2026. Szczegóły techniczne są w specyfikacji (`docs/superpowers/specs/2026-12-02-primordial-design.md`) i w planie budowy (`docs/superpowers/plans/2026-12-02-primordial-implementation.md`). Ten dokument tłumaczy całość zwykłym językiem.

## 1. Konkurs
- **Nazwa:** Reddit's Game of the Day Hackathon (strona: redditgameofday2026.devpost.com).
- **Zadanie:** zbudować **nową grę „codzienną”**, która działa wewnątrz posta na Reddicie (na platformie Reddita o nazwie Devvit). Gracz wraca codziennie po nowy kawałek zabawy.
- **Termin:** zgłoszenia do wtorku 8.12.2026, 18:00 czasu Pacific, czyli **9.12 o 3:00 w nocy czasu polskiego**. Nasz własny termin oddania: **8.12 do 20:00 czasu polskiego** (zapas na awarie).
- **Wyniki:** ok. 17–18.12.
- **Nagrody (łącznie 35 000 $):** 15 000 $ za najlepszą grę (1 osoba), 6 000 $ za najlepszy port istniejącej gry (nie dotyczy nas), 10 × 1 000 $ wyróżnienia, 6 × 500 $ za pomaganie innym uczestnikom, 5 × 200 $ za opinię o platformie. Jeden projekt może dostać tylko jedną nagrodę.
- **Zespół:** dozwolony, bez limitu osób. Jedna osoba zostaje „przedstawicielem”: ona składa zgłoszenie, dostaje pieniądze i dzieli je w zespole. Każdy zarabia podatki u siebie (osoby spoza USA mogą dostać do wypełnienia formularz W-8BEN).
- **Co trzeba oddać:** link do aplikacji, opis gry po angielsku, plik README, link do publicznego subreddita (poniżej 200 członków) z postem, w którym gra działa. Opcjonalnie: film poniżej 1 minuty i repozytorium. **Aplikacji nie publikujemy do oficjalnego przeglądu Reddita**, wystarczy ją wgrać i testować.
- **Kryteria oceny (cztery, równe wagi):** (1) przyjemny UX, (2) dopracowanie, (3) „Reddit-owość” (społeczność, własna tożsamość), (4) codzienna świeża treść.
- **Czego organizatorzy nie chcą:** sztampowych gier (strzelanki kosmiczne, klony znanych gier, proste platformówki, quizy, wspólne pisanie historii), widocznego „AI slopu” i gry, która nie działa na Reddicie.
- **Realistycznie:** poprzedni podobny hackathon miał ponad 700 gier i 14 nagrodzonych. Wygrana głównej nagrody to loteria; realny cel to wyróżnienie albo miejsce w czołówce.

## 2. Nasza gra w jednym zdaniu
**„Primordial”: codziennie projektujesz gatunek stworzenia, w nocy wszystkie gatunki z subreddita walczą o przetrwanie we wspólnym ekosystemie, a rano czytasz zabawną opowieść o losach swojej linii.**

Hasło gry: *„Design a creature. Reddit's ecosystem decides if it lives.”*

**Styl: pixel art.** Każde stworzenie to mała pikselowa postać (siatka 32×24 piksele) rysowana automatycznie z jego DNA: większy rozmiar to większe ciało, prędkość to długie nogi i smugi, pancerz to płytki na grzbiecie, zmysły to duże oko i czułki. Cały interfejs też jest pikselowy (ostre ramki, klocki zamiast pasków, wykres schodkowy). Przykłady: `docs/preview/creatures-sheet.png`, `docs/preview/ui-designer.jpg`, `docs/preview/ui-trial-report.jpg`.

## 3. Dlaczego akurat ta gra
- Odrzuciliśmy pomysły, które już istnieją na platformie (wspólna wieża z klocków, „ciepło-zimno” na mapie, licytacja z najniższą unikalną ofertą, chowanego).
- Nie znalazłem gry z projektowaniem gatunku i nocną symulacją całego ekosystemu. To nie dowód, że takiej nie ma.
- Pasuje do kryteriów: wspólny świat i nazwy od graczy (Reddit-owość), nowe środowisko każdego dnia (codzienna treść), czytelna pętla (UX).

## 4. Jak wygląda gra z perspektywy gracza
1. **Wejście:** widzi kartę z hasłem, datą i dzisiejszą prognozą środowiska („70% szans na suszę”).
2. **Projektowanie (ok. 45 s):** rozdziela **10 punktów DNA** na 4 cechy, wybiera dietę i nazwę. Stworzenie na obrazku zmienia wygląd na żywo. Jest przycisk „Quick start” (losowy gatunek) i kostka do losowej nazwy.
3. **Próbna noc:** gracz od razu widzi symulację próbną przeciw dzisiejszej populacji (animowany wykres + krótka opowieść) i może poprawiać projekt, ile chce. To ważne także dla sędziów, którzy nie poczekają do rana.
4. **„Release into the wild”:** zatwierdza gatunek na dzisiejszą noc (jeden gatunek na gracza na dobę, do północy UTC można go zmienić).
5. **Rano:** raport z nocy: wykres, opowieść narratora, „kto zjadł mój gatunek”, karta wyniku do skopiowania i wklejenia w komentarz.
6. **Dalej:** gatunek przeżył → „dynastia” rośnie i można go zmutować; wymarł → dostaje „skamielinę” i podpowiedź, co zmienić (np. „Spróbuj z +2 pancerza”), a gracz od razu zaczyna nowy gatunek.

## 5. Zasady natury (to jest „gra”)
- **Cztery cechy:** Size (rozmiar), Speed (prędkość), Armor (pancerz), Senses (zmysły).
- **Kamień–papier–nożyce:** pancerz bije rozmiar, prędkość bije pancerz, zmysły biją prędkość, rozmiar bije zmysły. Nie ma jednego zwycięskiego projektu, a gatunek „po równo” jest bezpieczny, ale nigdy nie wygrywa dużo.
- **Trzy diety:** Plants (rośliny, bezpieczne, ale susze bolą), Meat (polowanie, „uczta albo głód”), Scavenger (padlinożerca, żyje z resztek).
- **Środowisko dnia:** ok. 10 zdarzeń (susza, epoka lodowa, zakwit glonów, wulkan, powódź, żniwa itd.), losowane z daty. Zmieniają, co się opłaca.
- **Dzikie gatunki:** 6 gatunków sterowanych przez komputer, wyraźnie oznaczonych „wild”, żeby ekosystem działał nawet wtedy, gdy graczy jest mało.
- **Ważne:** symulacja jest **deterministyczna**: te same dane zawsze dają ten sam wynik. Dzięki temu wynik jest uczciwy i powtarzalny.

## 6. Co dzieje się „w nocy”
Raz na dobę (północ UTC, czyli 1:00 w nocy w Polsce zimą) system liczy ok. 100 kroków: rozmnażanie, żerowanie, polowania, głód, zdarzenia środowiska. Wynik zapisuje się w bazie. Liczymy „leniwie”: przy pierwszym wejściu do gry po północy, więc nie zależy to od żadnego harmonogramu działającego w tle.

**Narrator** zamienia liczby w zabawny tekst w stylu filmu przyrodniczego, np. „Pancerniki zniosły suszę z godnością, której nikt od nich nie oczekiwał”. To główne źródło humoru i charakteru gry.

## 7. Dlaczego uważamy, że ma szansę
- Gra jest czytelna w 30 sekund, ma własną tożsamość wizualną (stworzenia rysowane z DNA) i humor (narrator).
- Spełnia wszystkie cztery kryteria: UX, dopracowanie, Reddit-owość, codzienna treść.
- Poprzedni zwycięzcy wygrywali dopracowaniem, wspólnym światem i czytelnością, a nie liczbą funkcji. Dlatego **tniemy zakres** i dopracowujemy to, co zostaje.

## 8. Jak to jest zbudowane (prosto)
- **Rdzeń gry** (reguły, symulacja, narrator, serwis dnia) to zwykły kod TypeScript, który działa i jest testowany bez Reddita. Mamy 35 testów, w tym test balansu: tysiące losowych gatunków muszą przeżywać w sensownych proporcjach, żaden build nie może dominować.
- **Serwer** to cienka warstwa, która łączy ten kod z bazą Reddita (Redis).
- **Klient** to interfejs w Reaktach: kreator, wykres, raport, lista gatunków.
- **Czego jeszcze nie sprawdziliśmy:** część łącząca z Devvit i interfejs w przeglądarce. Do tego służy zadanie 0 (test platformy).

## 9. Podział ról (do dostosowania)
**Osoba A (kod/IT/dane/AI):**
- szkielet projektu, wgrywanie aplikacji, serwer, testy, interfejs, strojenie balansu,
- praca z AI nad kodem według planu zadanie po zadaniu.

**Osoba B (teksty, testy, zgłoszenie):**
- **teksty narratora** (najważniejsze): 5–8 wariantów zdań na każdy rodzaj zdarzenia, po angielsku, ton filmu przyrodniczego,
- testowanie gry na telefonie i zgłaszanie błędów, sprawdzanie czytelności i literówek,
- zaproszenie 5–10 znajomych do testowego subreddita (6–7.12), żeby ekosystem miał prawdziwe gatunki,
- opis zgłoszenia i README po angielsku, scenariusz filmu,
- pomoc innym na Discordzie i r/Devvit (nagroda Devvit Helper, 500 $) oraz ankieta o platformie (nagroda 200 $),
- prawnicze rzeczy: regulamin konkursu, podatki, kto jest przedstawicielem, zgody znajomych-testerów.

## 10. Harmonogram
| Dzień | Cel |
|---|---|
| 2–3.12 | Szkielet, test platformy (czy działają Redis, harmonogram, praca we dwoje), silnik symulacji |
| 3–4.12 | Kreator i rysowanie stworzeń, próbna noc |
| **do końca 4.12** | **Kamień milowy: cała pętla działa od początku do końca, nawet brzydko** |
| 4–5.12 | Raport, wykres, narrator, karta wyniku |
| 5–6.12 | Rozstrzyganie dnia, dzikie gatunki, lista ekosystemu, filtr nazw. **Koniec prac nad funkcjami wieczorem 6.12.** |
| 6–7.12 | Znajomi wypuszczają gatunki w demie |
| 7.12 | Szlif, README, film, publiczny subreddit i post z grą |
| 8.12 | Rezerwa i zgłoszenie na Devpost **do 20:00 czasu polskiego** |

## 11. Ryzyka (uczciwie)
- **Czas:** bardzo mało, a kod pisze w praktyce jedna osoba. Dlatego najpierw działająca pętla, potem wygląd.
- **Balans:** sprawdzany testem automatycznym.
- **Devvit niezweryfikowany:** nie mogłem otworzyć dokumentacji platformy. Zadanie 0 sprawdza, co faktycznie działa; gra nie zależy od harmonogramu ani flair.
- **Praca we dwoje nad jedną aplikacją Devvit:** nie wiemy, czy obie osoby mogą ją wgrywać. Awaryjnie: wspólne repozytorium, wgrywa jedna osoba.
- **Treści od graczy:** nazwy gatunków przechodzą filtr, ale i tak trzeba przejrzeć demo.
- **Skala szans:** wyróżnienie jest realne, główna nagroda to loteria.

## 12. Co zrobić dziś
1. Obie osoby: założyć konta na developers.reddit.com i dołączyć do hackathonu na redditgameofday2026.devpost.com („Join Hackathon”).
2. Ustalić, **kto jest przedstawicielem zespołu** (zgłasza projekt i odbiera pieniądze).
3. Osoba A: założyć publiczny subreddit testowy i wykonać zadanie 0 z planu.
4. Osoba B: zacząć pisać teksty narratora, ułożyć listę 5–10 znajomych do testów i umówić się z nimi na 6–7.12.

## 13. Słowniczek
- **Devvit:** platforma Reddita, na której budujemy grę wewnątrz posta.
- **Devpost:** serwis, przez który składa się zgłoszenie do konkursu.
- **Redis:** prosta baza danych, w której gra zapisuje gatunki i wyniki.
- **UTC:** czas „światowy”; północ UTC to 1:00 w Polsce zimą.
- **Playtest:** wgranie aplikacji na testowy subreddit, żeby ją wypróbować.
- **App Review:** oficjalny przegląd Reddita przed publikacją, **którego nie robimy**.
- **Deterministyczne:** te same dane zawsze dają ten sam wynik.
- **NPC:** postać sterowana przez komputer (tu: dzikie gatunki).

## 14. Gdzie co leży
- Specyfikacja: `docs/superpowers/specs/2026-12-02-primordial-design.md`
- Plan budowy (z kodem): `docs/superpowers/plans/2026-12-02-primordial-implementation.md`
- Ten opis: `docs/dla-zespolu.md`
- Strona konkursu i regulamin: https://redditgameofday2026.devpost.com/ oraz https://redditgameofday2026.devpost.com/rules
