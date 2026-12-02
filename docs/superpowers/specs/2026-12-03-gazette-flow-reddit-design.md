# Primordial: Gazeta dnia, skupiony przepływ i warstwa Reddit (projekt)

Zatwierdzone przez użytkownika po rozmowie o tym, co jeszcze zwiększy szanse w konkursie Reddit's Game of the Day Hackathon. Dotyczy projektu w `primordial/`. Wcześniejsze specyfikacje: `2026-12-02-primordial-design.md`.

## 1. Cel
Podnieść ocenę w czterech kryteriach konkursu (UX, dopracowanie, „Reddit-y”, codzienna treść) oraz w punktach, które organizatorzy wskazują wprost: intuicyjny onboarding, skupiona rozgrywka, jeden jasny ekran końcowy z kartą wyniku i „co dalej”, brak „AI slopu”, funkcje natywne Reddita (flair, komentarze, snoovatar, serie).

## 2. Zakres i poza zakresem
**W zakresie:** (A) Gazeta dnia i rozbudowany narrator; (B) skupiony przepływ z krokami, ekran końcowy, animacja odsłonięcia nocy, opcjonalny dźwięk, onboarding; (C) warstwa Reddit przygotowana lokalnie za interfejsem, karta w feedzie (splash), generator posta Chronicle.
**Poza zakresem:** cel społeczności (tygodniowy), prawdziwe biomy, prawdziwe wywołania API Reddita (wymagają kont i dokumentacji Devvit, które zostają człowiekowi).

## 3. Część A: Gazeta dnia i narrator

### 3.1 Gazeta dnia
Czysta funkcja `buildGazette(sim, species, dayKey): Gazette` w `src/shared/gazette.ts`, deterministyczna, bez losowości poza ziarnem z daty.

```
Gazette { headline: string; deck: string; stats: Array<{ label: string; value: string }> }
```

**Nagłówek** wybierany z listy reguł w kolejności priorytetów (pierwsza pasująca wygrywa, 3–4 warianty tekstu na regułę, wybór z ziarna dnia):
1. Rzadkie zdarzenie i wymarła co najmniej połowa gatunków: „THE GREAT DYING CLAIMS N SPECIES” (warianty dla zimy i innych rzadkich).
2. Wymarło co najmniej 50% gatunków: „MASS EXTINCTION: N OF M SPECIES GONE”.
3. Jedna cecha dominuje wśród ocalałych (co najmniej 40% ocalałych ma ją jako najwyższą): „ARMOR RULES THE FLOOD”.
4. Gatunek, który przeżył najwięcej zjedzonych osobników (co najmniej 30): „{NAME} SURVIVES N BITES”.
5. Największy drapieżnik nocy zjadł co najmniej 80 osobników: „{NAME} FEASTS ON N”.
6. Największy wzrost co najmniej 2,2 razy: „{NAME} BOOMS TO N”.
7. Awaryjnie: „A QUIET NIGHT IN THE {ENVIRONMENT}”.

**Zdanie pod nagłówkiem (`deck`):** jedno zdanie z nazwą zdarzenia i liczbami nocy.

**Statystyki (zawsze te same etykiety):** odsetek gatunków, które przeżyły; najpopularniejsza dieta; najlepsza cecha wśród ocalałych; największy wzrost nocy; największy upadek nocy; gatunek nocy (największa populacja końcowa, gracz lub dziki); postrach nocy (kto zjadł najwięcej).

Gazeta pojawia się pod kartą wyniku w raporcie i jako pierwszy blok w Hall of Fame (z ostatniej rozstrzygniętej nocy).

### 3.2 Narrator
Rozbudowa `src/shared/narrator.ts` (lub podział na `narrator.ts` + `lines.ts`):
- co najmniej **150 zdań** w sumie, po angielsku, ton filmu przyrodniczego, bez naśladowania konkretnej osoby;
- 8–10 wariantów na rodzaj zdarzenia (przeżycie, wymarcie, zjedzenie przez rywala, prawie-wygrana, wzrost, upadek, cudowne ocalenie, brak łupów, odwołanie do rywala, ewolucja, mutacja);
- **po 3 zdania na każde z 20 środowisk** (60), z odwołaniem do nocy zdarzenia wielonocnego („second night of the ice age”);
- wybór z ziarna `data:gatunek`, bez powtórzeń zdań w jednym raporcie.

## 4. Część B: skupiony przepływ i animacje

### 4.1 Kroki
Komponent `Stepper` z trzema krokami: **1 Design → 2 Test → 3 Release**, jeden panel na raz. Panel Evolution przestaje być stałym blokiem nad kreatorem: jeśli gracz ma punkty, pojawia się opcjonalny krok „Evolve” z odznaką z liczbą punktów, w przeciwnym razie krok jest ukryty. Kroki można przeskakiwać wstecz i naprzód. Cały ekran mieści się w widoku telefonu bez poziomego przewijania.

### 4.2 Ekran końcowy
Jeden komponent `ResultCard` w stylu pixel art: stworzenie, werdykt, trend populacji, seria (dynastia), rywal nocy, snoovatar (jeśli dostępny). Chipy zamiast osobnych paneli: „+1 evolution point”, „Mutation: +1 Armor”, „Lineage ended”. Jedna główna akcja „Design tonight's species”, drugorzędne „Post as comment” i „Copy result card”, jedna linia „co dalej” (np. „Come back after 00:00 UTC”) oraz prośba o subskrypcję subreddita (tylko tekst i przycisk; działa, gdy platforma to wspiera). Gazeta dnia jest zwijana pod kartą.

### 4.3 Odsłonięcie nocy
Komponent `NightReveal` odtwarza w ok. 8 s sekwencję: wyścig wykresu → nagłówek → pieczątka werdyktu → zdania narratora po kolei. Przycisk „Skip” kończy ją od razu. Stworzenia mają prostą animację oddychania (przesunięcie o 1 piksel co sekundę, `steps`). Przy `prefers-reduced-motion` wszystko pokazuje się od razu i nic się nie porusza.

### 4.4 Dźwięk
`src/client/sound.ts`: krótkie dźwięki 8-bit z Web Audio (bez plików): klik, wypuszczenie, przeżycie, wymarcie. **Domyślnie wyłączony**, przełącznik „Sound” w nagłówku, ustawienie zapamiętane (z awaryjnym zapisem w pamięci, gdy `localStorage` jest niedostępny).

### 4.5 Onboarding
Trzy podpowiedzi przy pierwszej grze (Design, Test, Release), zamykane raz na zawsze (zapis jak wyżej). Bez osobnych ekranów instrukcji.

## 5. Część C: warstwa Reddit

### 5.1 Interfejs `RedditActions`
`src/server/redditActions.ts`:

```
interface RedditActions {
  postComment(user: string, text: string): Promise<{ ok: boolean; error?: string }>;
  setFlair(user: string, text: string): Promise<void>;
  getSnoovatarUrl(user: string): Promise<string | null>;
  createChroniclePost(title: string, body: string): Promise<{ ok: boolean; error?: string }>;
}
```
- `NoopRedditActions` (lokalnie): zapisuje wywołania w pamięci (do testów i podglądu), zwraca `ok`.
- `DevvitRedditActions` (`src/server/devvitActions.ts`): kod napisany z pamięci pod `@devvit/web/server`, **oznaczony jako niezweryfikowany**; nie jest importowany przez lokalny serwer.

### 5.2 Użycie
- **Flair:** po rozstrzygnięciu nocy (gdy raport gracza jest stosowany po raz pierwszy) serwis woła `setFlair(user, "🧬 Dynasty N")`.
- **Komentarz:** trasa `POST /api/share` wysyła kartę wyniku jako komentarz; klient pokazuje „Post as comment”, a przy błędzie oferuje kopiowanie do schowka.
- **Snoovatar:** `GameState.snoovatarUrl: string | null` z `getSnoovatarUrl`; karta wyniku pokazuje go w ramce, gdy jest.
- **Chronicle:** czysta funkcja `buildChronicle(gazette, dayKey): { title: string; body: string }` w `src/shared/chronicle.ts` (Markdown: nagłówek, statystyki, najlepsze gatunki, śmierci nocy, zapowiedź kolejnej). Trasa `POST /internal/chronicle` rozstrzyga wczorajszą noc i woła `createChroniclePost`. Lokalnie `GET /api/dev/chronicle` pokazuje wygenerowany tekst.

### 5.3 Karta w feedzie (splash)
Osobne lekkie wejście `splash.html` + `src/client/splash.tsx`: scena zdarzenia z prognozy, liczba gatunków w ekosystemie, odliczanie do 00:00 UTC, przycisk „Enter”. Dane z `GET /api/summary` (bez danych konkretnego gracza). Lokalnie dostępne pod `/splash.html`.

## 6. Dane i serwer
- `GameState` rozszerzony o `gazette` (z ostatniej rozstrzygniętej nocy gracza), `snoovatarUrl`, `nextNightAt`.
- Nowe trasy (lokalny serwer i handlery): `GET /api/summary`, `POST /api/share`, `GET /api/dev/chronicle`; wszystkie z walidacją i błędami po angielsku.
- Gazeta liczona z zapisanego wyniku nocy (`ResolvedDay`), więc nie wymaga nowych danych w Redis.

## 7. Testy (tylko najważniejsze)
- `buildGazette`: deterministyczna, każdy wynik ma nagłówek i 7 statystyk, reguły wybierają zgodnie z priorytetem na przygotowanych przypadkach.
- Narrator: żaden szablon nie zostawia pustych miejsc `{...}`, w jednym raporcie nie ma powtórzeń zdań, każde z 20 środowisk ma zdania.
- `buildChronicle`: zwraca tytuł i treść zawierające nagłówek Gazety.
- Przepływ w serwisie: flair ustawiany raz na noc, `share` zwraca błąd bez karty.
- Interfejs sprawdzany ręcznie w przeglądarce (kroki, odsłonięcie nocy, skip, reduce motion, splash).

## 8. Ryzyka i niezweryfikowane
- **Kod Devvit nieuruchomiony:** `devvitActions.ts`, trasa `/internal/chronicle` i uprawnienia do komentarzy i flair mogą wymagać poprawek względem dokumentacji. Gra działa bez nich (przycisk komentarza ma awaryjne kopiowanie).
- **Dźwięk:** przeglądarka Devvit może blokować audio; stąd domyślne wyłączenie.
- **Snoovatar:** nie wiadomo, czy platforma udostępnia jego adres; pole jest opcjonalne.
- **Zakres:** największe ryzyko to czas. Kolejność budowy: A (Gazeta i narrator), B (przepływ i animacje), C (warstwa Reddit).

## 9. Kolejność budowy
1. Gazeta dnia i narrator (czyste funkcje, testy, panel w raporcie i Hall).
2. Skupiony przepływ: `Stepper`, `ResultCard`, `NightReveal`, onboarding, dźwięk.
3. Warstwa Reddit: interfejs, flair, komentarz, Chronicle, splash, szkic `DevvitRedditActions`.
4. Aktualizacja README i `DEVVIT-TODO.md`.
