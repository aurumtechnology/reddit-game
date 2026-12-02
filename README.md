# Primordial: projekt na hackathon Reddit's Game of the Day

Gra codzienna w stylu pixel art: projektujesz gatunek, w nocy wszystkie gatunki walczą o przetrwanie we wspólnym ekosystemie, a rano czytasz historię swojej linii. Gotowy kod działa lokalnie; do konkursu brakuje części wymagających kont (Devvit, Devpost).

## Gdzie co jest
| Ścieżka | Co zawiera |
|---|---|
| `primordial/` | Gra (kod, testy, README po angielsku do aplikacji, `TODO.md` z tym, co zostało, `DEVVIT-TODO.md` z podłączeniem do Devvit). |
| `docs/submission/` | Materiały do zgłoszenia: opis po angielsku, scenariusz filmu, lista kontrolna, plan danych demo. |
| `docs/dla-zespolu.md` | Opis projektu dla drugiej osoby w zespole (starszy niż gra). |
| `docs/superpowers/` | Specyfikacje i plany z kolejnych etapów. |
| `docs/preview/` | Zrzuty ekranu z wcześniejszego etapu. |

## Jak zacząć
1. Przeczytaj `primordial/TODO.md`.
2. Uruchom grę lokalnie:
   ```powershell
   cd primordial
   npm install
   npm run dev
   ```
   i otwórz `http://localhost:5173`. Pasek „Local dev tools” pozwala przeskoczyć do następnej nocy i dodać innych graczy.
3. Zgłoszenie: `docs/submission/checklist.md`.

## Ważne terminy konkursu
Zgłoszenia do **8.12.2026, 18:00 czasu Pacific, czyli 9.12 o 3:00 czasu polskiego**. Własny termin oddania: 8.12 do 20:00 czasu polskiego.

## Stan
Kod gry gotowy i przetestowany lokalnie (35 testów). Nie ma go jeszcze w Devvit, nie był sprawdzany na prawdziwym telefonie, a kod pod Devvit (`primordial/devvit-draft/`) jest niezweryfikowanym szkicem. Ten katalog nie jest repozytorium git.
