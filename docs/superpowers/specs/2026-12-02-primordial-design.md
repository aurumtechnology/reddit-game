# Primordial – projekt gry (wersja 2, po przeglądzie)

Konkurs: Reddit's Game of the Day Hackathon. Termin zgłoszeń: wtorek 8.12.2026, 18:00 PT (9.12, 3:00 czasu polskiego). **Własny termin oddania: 8.12, 20:00 czasu polskiego** (zapas ok. 7 godzin).
Zespół: 2 osoby (dane/AI/IT + prawo/AI). Czas: ponad 35 godzin łącznie.
Język gry, README i opisu zgłoszenia: **angielski**.

## 1. Pomysł w jednym zdaniu
„Design a creature. Reddit's ecosystem decides if it lives.” Codziennie projektujesz gatunek, o północy UTC wszystkie gatunki subreddita zmagają się we wspólnym ekosystemie, a rano czytasz historię swojej linii.

## 2. Co się zmieniło względem wersji 1 (i dlaczego)
| Zmiana | Powód |
|---|---|
| 4 cechy zamiast 6, 3 diety zamiast 4, bez wyboru rozmnażania | Czytelność w 30 sekund; odchudzanie wygrywało w poprzednim hackathonie (Hearthvale). |
| Stworzenia w pikselowym stylu, rysowane proceduralnie z DNA | Główny nośnik „wow” i tożsamości wizualnej; chroni przed wrażeniem „arkusza kalkulacyjnego”. |
| Raport jako opowieść + wykres populacji, bez filmu | Film to największy koszt; opowieść jest bardziej czytelna i „redditowa”. |
| Symulacja na poziomie populacji, nie pojedynczych osobników | Szybka, deterministyczna, łatwa do zbalansowania i do opisania słowami; nie zależy od limitów czasu serwera. |
| Rozstrzygnięcie dnia „leniwie” (przy pierwszym wejściu po północy UTC), a scheduler tylko jako dodatek | Nie uzależnia gry od funkcji, których nie zweryfikowaliśmy. |
| „Szybki start” (gotowy losowy gatunek) | Sędzia gra w 10 sekund bez myślenia. |
| Automatyczny test balansu jako kryterium ukończenia | Balans to największe ryzyko; sprawdza się go kodem, nie ręcznie. |
| Filtr nazw gatunków | Nazwy to treść od graczy; trzeba ją moderować. |

## 3. Pętla gracza
1. **Wejście (feed):** karta z hasłem, datą, „Day N”, liczbą gatunków i dzisiejszym środowiskiem. Bez ścian tekstu.
2. **Kreator (ok. 45 s):** 10 punktów DNA na 4 cechy, wybór diety, nazwa (z przyciskiem „losowa nazwa”). Stworzenie zmienia wygląd na żywo. Przycisk „Quick start” losuje gatunek.
3. **Próbna noc:** natychmiast pokazuje symulację próbną przeciw dzisiejszej populacji (wykres + 3–4 zdania opowieści). Można poprawiać DNA i próbować ponownie. Do rozstrzygnięcia dnia liczy się jedna ostateczna wersja.
4. **Zatwierdzenie:** „Release into the wild”. Gatunek wchodzi do dzisiejszego rozstrzygnięcia.
5. **Rano – raport:** opowieść o twoim gatunku, wykres populacji, rywal dnia („u/xyz ate 18 of yours”), karta wyniku do wklejenia w komentarz.
6. **Dalej:** przeżył → można mutować (przesunąć 2 punkty DNA) albo zostawić; wymarł → od razu nowy gatunek, rekord długości życia zostaje na profilu.
7. **Wyjaśnienie porażki:** gdy gatunek wymiera, raport mówi wprost dlaczego („Zjadły cię szczękacze, bo miałeś za mały pancerz”) i daje przycisk „Spróbuj z +2 pancerza”, który wczytuje poprawiony projekt do kreatora. Pierwszy gatunek każdego gracza dostaje lekką ochronę, żeby nie wymierał w pierwszą noc.

## 4. Cechy i balans
Cztery cechy: **Size, Speed, Armor, Senses**. Dieta: **Plants, Meat, Scavenger**.
Zasada: cykliczna przewaga (żadna cecha ani build nie wygrywa zawsze), a środowisko dnia przesuwa opłacalność (susza karze roślinożerców, zlodowacenie nagradza rozmiar itd.).
Dokładne wzory powstaną w planie implementacji. **Kryterium akceptacji:** automatyczny turniej tysięcy losowych buildów w kilku środowiskach; żaden build nie przeżywa częściej niż ustalony próg, żadna cecha nie jest zawsze optymalna.

## 5. Środowisko dnia
Talia ok. 10–12 zdarzeń (susza, zlodowacenie, zakwit glonów, wulkan, powódź, bogate żniwa itd.), wybieranych deterministycznie z daty. Rano widać prognozę z niepewnością („70% chance of drought”), co daje decyzję z ryzykiem.

## 6. Symulacja
- Wejście: lista gatunków (gracze + dzikie gatunki NPC), środowisko, ziarno dnia.
- ok. 100 kroków, model populacyjny (rozmnażanie, żerowanie, drapieżnictwo, głód, zdarzenia środowiska).
- Deterministyczna, ta sama wersja kodu i dane dają ten sam wynik. Ta sama funkcja obsługuje „próbną noc” i prawdziwe rozstrzygnięcie.
- Wyjście: populacja każdego gatunku w czasie, zdarzenia (kto kogo zjadł, kto wymarł, kiedy) dla generatora opowieści.
- Dzikie gatunki NPC (jawnie oznaczone) działają, gdy graczy jest niewielu, i stanowią tło dla sędziego.

## 7. Rozstrzygnięcie dnia i część „Reddit”
- **Główna ścieżka (nie zależy od schedulera):** po północy UTC pierwsze wejście do gry liczy wczorajsze rozstrzygnięcie, zapisuje wynik w Redis i używa go dla wszystkich.
- **Dodatki (jeśli się potwierdzą po pierwszym teście):** scheduler tworzy dzienny post „Chronicle” z podsumowaniem; nadawanie flair; w razie braku moderator uruchamia akcję z menu ręcznie.
- Wszystko subreddit-scoped: każdy subreddit ma własny ekosystem.
- **Walidacja po stronie serwera:** serwer sprawdza, że suma DNA wynosi 10, wartości są w zakresie, a gracz ma jeden gatunek na dobę; klient nie decyduje o wyniku.
- Karta wyniku z emoji do komentarza, nazwy gatunków i rywale jako materiał do dyskusji.
- **Karta wyniku:** w MVP przycisk „Copy result card” kopiuje kartę do schowka, żeby gracz wkleił ją w komentarz. Wstawianie komentarza z poziomu aplikacji („Share to comments”) wymaga uprawnień Devvit, które nie są zweryfikowane, więc jest warunkowe i wchodzi dopiero po potwierdzeniu w teście platformy.

## 8. Wygląd i UX
- Mobile-first, wszystko mieści się w widoku, bez przewijania w kreatorze.
- **Pixel art w całej grze.** Stworzenia to siatki 32×24 pikseli generowane z DNA (rozmiar = większe ciało, prędkość = płaskie ciało, dłuższe nogi i smugi, pancerz = płytki na grzbiecie, zmysły = oko i czułki, dieta = pysk), kolor z jednego z 3 wariantów palety diety. Skalowanie tylko w całkowitych wielokrotnościach, żadnych rozmytych pikseli. Interfejs: ostre krawędzie, grube ramki, schodkowe cienie, wykres schodkowy, paski cech jako klocki. Pikselowa czcionka tylko w nagłówkach i na przyciskach, tekst opowieści w czytelnym monospace. To ma wyglądać jak świadoma identyfikacja, a nie jak wygenerowany szablon (poprzedni zwycięzcy, np. Myndrot, wygrywali właśnie stylem pixel art).
- **Pierwszy ekran:** w 5 sekund widać stworzenie (obrazek) i przycisk „Quick start”; suwaki dopiero potem.
- **Narrator:** raport pisany wyrazistym, zabawnym tonem filmu przyrodniczego (styl, bez naśladowania konkretnej osoby). Zbiór kilkudziesięciu szablonów zdań z wariantami na zdarzenia (przetrwanie, wymarcie, zjedzenie przez rywala, prawie-wygrana, rekord). To główne źródło humoru i tożsamości; za teksty odpowiada druga osoba z zespołu.
- **Animowany wykres populacji** (ok. 10 s): wyścig linii gatunków z wyskakującymi zdarzeniami; zastępuje film z nocy.
- **Dostępność:** kontrast i czytelny tekst; cechy odróżniane ikonami i etykietami, nie samym kolorem.
- Onboarding: podpowiedzi przy suwakach w czasie gry, brak osobnych ekranów instrukcji.
- Jeden wyraźny ekran końca z następnym krokiem.

## 9. Zakres
**W zakresie (MVP):** kreator + rysowanie z DNA, próbna noc, symulacja, NPC, raport z opowieścią (narrator) i wykresem, karta wyniku, przycisk „Share to comments”, rozstrzygnięcie dnia, ekran ekosystemu (lista gatunków z nazwami i autorami), filtr nazw, onboarding, README.
**Warunkowo (po MVP, jeśli zostanie czas):** post „Chronicle”, flair, rankingi dynastii, mutacje.
**Poza zakresem:** film z nocy, drzewo życia, muzeum skamieniałości, PvP na żywo.

## 10. Plan 6 dni
| Dzień | Cel |
|---|---|
| 2–3.12 | Szkielet Devvit wgrany na testowy subreddit; test Redis, schedulera i flair (dowiemy się, co działa); silnik symulacji + test balansu. |
| 3–4.12 | Kreator, rysowanie stworzeń, próbna noc. |
| 4–5.12 | Raport, wykres, generator opowieści, karta wyniku. **Kamień milowy 4.12: cała pętla działa od początku do końca (kreator → próbna noc → raport), nawet brzydko.** |
| 5–6.12 | Rozstrzygnięcie dnia, NPC, ekran ekosystemu, filtr nazw. **Koniec prac nad funkcjami wieczorem 6.12.** |
| 6–7.12 | Zaproszenie 5–10 znajomych na testowy subreddit, żeby wypuścili prawdziwe gatunki do ekosystemu (sędzia zobaczy żywy świat, nie same boty). |
| 7.12 | Szlif, onboarding, dopasowanie do telefonu, README, film poniżej 1 minuty (kilka ujęć gotowego ekranu), publiczny testowy subreddit (poniżej 200 członków), post z grą. |
| 8.12 | Rezerwa i zgłoszenie na Devpost najpóźniej do 20:00 czasu polskiego. |

## 11. Ryzyka i środki zaradcze
| Ryzyko | Środek |
|---|---|
| Balans | Test automatyczny, mało cech, preset „Quick start”. |
| Jedna osoba od kodu | Najpierw działająca pętla bez wyglądu, potem wygląd; AI do kodu; druga osoba: zdarzenia, opowieści, teksty, testy, README, zgłoszenie. |
| Limity Devvit niezweryfikowane (scheduler, flair, czas żądania, Redis) | Test na koniec pierwszego dnia; ścieżka główna od nich niezależna; symulacja zaprojektowana jako szybka. |
| Wspólna praca nad jedną aplikacją Devvit | Nieznane. Awaryjnie: jedno konto wgrywa, obie osoby pracują na wspólnym repozytorium. |
| Pusty ekosystem w demie | Dzikie gatunki NPC, wstępnie przygotowane „wczorajsze” wyniki. |
| Obraźliwe nazwy | Filtr słów, możliwość zgłoszenia, usunięcie przez moderatora. |
| „AI slop” | Własna paleta i ręcznie zaprojektowane części stworzeń; ekran bez generycznych komponentów. |

## 12. Zgłoszenie (lista kontrolna)
- [ ] Link do aplikacji na developers.reddit.com (nie publikować do App Review)
- [ ] Publiczny subreddit (poniżej 200 członków) + post z działającą grą
- [ ] README.md w głównym katalogu (opis gry i zasad)
- [ ] Opis po angielsku, film poniżej 1 minuty (opcjonalnie), repozytorium (opcjonalnie)
- [ ] Opis zgłoszenia ułożony według czterech kryteriów: Delightful UX, Polish, Reddit-y, Daily Content
- [ ] Nagrody dodatkowe: ankieta o platformie (Feedback Award 200 $) oraz pomoc innym na Discordzie i r/Devvit podczas konkursu (Devvit Helper 500 $); za to odpowiada osoba z mniejszą ilością kodowania
- [ ] Co najmniej kilka prawdziwych gatunków od znajomych w ekosystemie demo
- [ ] Wygenerowany i sprawdzony raport narratora (bez literówek, bez powtórzeń szablonów)
- [ ] Formularz opinii o platformie (szansa na nagrodę 200 $)
- [ ] Przedstawiciel zespołu zgłasza projekt na Devpost
