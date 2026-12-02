# Primordial: tryb widza, noc pilotażowa i pakiet zgłoszeniowy (projekt)

Zatwierdzone przez użytkownika. Dotyczy `primordial/` i `docs/submission/`. Wcześniejsze: `2026-12-03-gazette-flow-reddit-design.md`.

## 1. Cel
Sędzia konkursu nie poczeka do północy UTC, a w demie może nie być znajomych. Chcemy, żeby w dwie minuty zobaczył całą pętlę (odsłonięcie nocy, karta wyniku, Gazeta), oraz żeby zespół miał gotowe materiały do zgłoszenia.

## 2. Tryb widza „Watch last night”
- Przycisk w pasku u góry, zawsze widoczny; otwiera widok `watch` z pełnym raportem **ostatniej rozstrzygniętej nocy** (odsłonięcie, karta wyniku, Gazeta). Bohaterem jest „gatunek nocy”: największa populacja końcowa (remis rozstrzyga `id`), gracz lub dziki. Etykieta: „Last night's star: {name} ({owner})”.
- Bez skutków ubocznych: nie zmienia profilu, brak „Post as comment”, brak sugestii naprawy.
- **Noc pilotażowa „Sample night”** gdy nie ma jeszcze prawdziwej nocy: stała, deterministyczna symulacja dzikich gatunków i czterech przykładowych gatunków (właściciel `sample`, w tekście „a sample player”) w zdarzeniu „Flood” (8 z 10 gatunków przeżywa, więc jest historia bez wyniszczenia). Liczona na bieżąco, **bez zapisu w Redis**. Prawdziwa noc przejmuje rolę, gdy tylko istnieje. Ta sama noc zasila Gazetę w Hall of Fame, dopóki nie ma prawdziwej.
- Podpowiedź pierwszego kroku dostaje przycisk „Watch last night”.
- Technicznie: `src/shared/pilot.ts` (`pilotNight()`), `GameService.spectate()`, handler `spectate`, trasa `GET /api/spectate` (lokalnie i w szkicu Devvit), widok `watch` w `App.tsx`, `ReportView` z opcjami `eyebrow` i `spectator`.

## 3. Pakiet zgłoszeniowy (`docs/submission/`)
- `description.md` (angielski): opis do Devpost według czterech kryteriów i krótka instrukcja „jak ocenić w 2 minuty”.
- `video-script.md` (angielski): storyboard poniżej 60 s, napisy, lektor, lista kontrolna nagrywania.
- `checklist.md` (polski): kroki zgłoszenia z terminami (8.12 do 20:00 czasu polskiego), podział na osoby, przedstawiciel, podatki (W-8BEN), ankieta, Devvit Helper, Devvit Rules, subreddit i post, ryzyka.
- `demo-seeding.md` (polski): plan dla 5–10 znajomych.
- README: sekcja „For judges: a 2-minute tour”.

## 4. Testy
Noc pilotażowa gdy brak nocy (deterministyczna, ma gatunek nocy i Gazetę w Hall); po prawdziwej nocy `spectate` zwraca jej raport; `spectate` nie zmienia profilu.

## 5. Ryzyka i poza zakresem
Samo zgłoszenie, film, subreddit, posty i ankieta wymagają człowieka. Szkic trasy Devvit pozostaje niezweryfikowany.
