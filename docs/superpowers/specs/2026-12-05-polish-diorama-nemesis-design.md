# Primordial: diorama nocy, nemesis i różnorodność stworzeń (projekt)

Zatwierdzone przez użytkownika. Cel: podnieść szansę na główną nagrodę przez to, co sędzia widzi najszybciej (widowisko nocy, wygląd stworzeń) i przez haczyk społeczny.

## 1. Diorama nocy
- Zamiast wykresu populacji raport pokazuje 10–12 s scenę: tło zdarzenia (`makeScene`), na nim grupki stworzeń wszystkich gatunków chodzące po ziemi. Liczba stworzeń w grupie = `1 + floor(populacja/20)`, maksymalnie 6, 0 po wymarciu. Polowanie: drapieżnik skacze do ofiary i pojawia się „chrup”. Wymarcie: czaszka w miejscu ostatniego stworzenia. Gatunek gracza ma złotą strzałkę. „Skip” kończy animację, „Show chart” pokazuje stary wykres. Przy `prefers-reduced-motion` tylko końcowa klatka.
- **Dane:** `SimResult.chomps: Array<[bucket, predIndex, preyIndex, count]>`, kroki grupowane po 4, liczby zaokrąglone, bez zmian w wyniku symulacji. Starsze zapisy bez pola działają (brak „chrupnięć”).
- **Technika:** czysta funkcja `buildTimeline` w `src/shared/diorama.ts` (liczby stworzeń na krok, zdarzenia, pozycje z ziarna); `src/client/Diorama.tsx` rysuje na `canvas` w całkowitych skalach. Używana w raporcie nocy, próbnej nocy i trybie widza.

## 2. Nemesis i zemsta
- Przy stosowaniu raportu gry liczy, ile osobników **graczy** (nie dzikich) zjadły nasze gatunki i ile my zjedliśmy im; zapisuje w `profile.rivals` (do 20 wpisów, po właścicielu).
- **Nemezis** = gracz z największym `ateMe` (co najmniej 20). Stan gry zawiera `nemesis: { user, ateMe, iAte, species }` z jego ostatnim gatunkiem; krok Design pokazuje kartę „Your nemesis”.
- **Zemsta:** jeśli tej nocy zjedliśmy co najmniej 20 osobników nemezis, chip „Revenge on u/…!” i +1 punkt ewolucji (w limicie 10), raz na noc (`profile.lastRevenge`).
- Hall of Fame: „Top feuds” (pary o największej sumie zjedzonych). `PlayerStats` zawiera ostatni gatunek.

## 3. Różnorodność stworzeń
`makeSprite(dna, diet, evo?, seed?)`: wzór skóry (paski, plamy, pas) z `seed` (z nazwy), ogon (długość z prędkości), płetwa dla szybkich i bezpancernych, róg dla dużych, listek dla roślinożerców; wszystko tylko na wolnych pikselach lub w granicach siatki, każdy z 858 buildów daje poprawny sprite.

## 4. Audyt
Ekran błędu z „Try again”, komunikaty dla czytników ekranu (raport i diorama), kolejność fokusu i kontrast, test czasu symulacji i rozmiaru zapisu przy 300 gatunkach.

## 5. Testy
Oś czasu dioramy (deterministyczna, w granicach), zdarzenia polowań (sumy zgodne z `eatenBy`, brak zmiany wyniku), nemezis i zemsta (raz na noc, limit 10), sprite'y wszystkich buildów, czas dużego ekosystemu. Wygląd dioramy sprawdzany ręcznie w przeglądarce.

## 6. Ryzyka
Diorama może być zatłoczona (ograniczę liczbę stworzeń i „chrupnięć”). Płótno i animacja nie były testowane w Devvit ani na telefonie.
