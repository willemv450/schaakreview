# Chess Review

Je chess.com-partijen met review, puzzels om van je fouten te leren, en training voor opening, middenspel en eindspel.
De site is standaard Engels; bij Settings kies je English of Nederlands.

## Starten
Dubbelklik op `Start Schaakreview.bat`. De site opent op http://localhost:4173. Laat het zwarte venster open zolang je speelt.

## Waar staan mijn gegevens?
Reviews en puzzelvoortgang staan in de browser waarin je de site gebruikt. Wis je de browsergegevens, dan ben je ze daar kwijt.
Met een account (Instellingen, Account) worden ze ook online bewaard en zijn ze op al je apparaten hetzelfde. Zonder account werkt alles alleen in je browser.
Download daarom af en toe een back-up bij Instellingen. Start herinnert je eraan als de laatste meer dan 14 dagen oud is.

## Ontwikkelen
- `npm run dev`: site met automatisch verversen
- `npm test`: tests
- `npm run build`: nieuwe versie in `dist` zetten (nodig na elke wijziging, het startbestand gebruikt `dist`)

## Teksten en talen
Elke tekst staat in beide talen naast elkaar: `t('Engels', 'Nederlands')` in de schermen, of `['Engels', 'Nederlands']` in de gegevens (`src/lib/i18n.ts`). `npm test` controleert dat er niets onvertaald blijft.

## Een opening toevoegen
Openingen staan in `src/lib/openings/`: zetten achter elkaar, met uitleg tussen accolades na je eigen zetten, in de vorm `{English | Nederlands}`. `npm test` controleert of alles speelbaar is.

## Waar zit wat
- Het bord: `src/components/Board.tsx` (en `MiniBoard.tsx`), met de stukkenset Cburnett uit chessground. De bordkleuren die je bij Settings kiest, staan bovenaan `src/styles.css` bij `data-board`.
- Home (`#/`): je laatste partijen, de volgende puzzel, je trainingsvoortgang en een kleine ratinggrafiek. De partijenlijst staat op `#/games`.
- Puzzeluitleg: `src/lib/coach.ts` legt goede en foute zetten uit vanuit de stelling en `tactics.ts`; zonder duidelijke reden toont hij het oordeel van Stockfish.
- Openingslijnen herhalen: `src/lib/repeat.ts` laat een geleerde lijn terugkomen na 1, 3, 7 en 14 dagen. Opgeslagen onder `openingReviews`, ook in de back-up.
- Verder spelen tegen Stockfish: `src/lib/play.ts` bevat de vijf sterktes, `src/components/PlayOut.tsx` het scherm.
- Puzzle Rush (`#/puzzles/rush`): `src/lib/rush.ts` bevat de regels, het record staat onder `puzzleRush` en gaat mee in de back-up.
- Coach Tyrone: zijn gezichten en het wolkje staan in `src/components/Tyrone.tsx`, zijn vaste uitspraken in `src/lib/tyrone.ts` (alleen grapjes, nooit schaakinhoud; uit te zetten bij Settings). Die staan in het groene wolkje, los van de schaakuitleg, en beginnen met een Jamaicaanse uitdrukking. De hintstappen staan in `src/lib/hints.ts`.
- De stem van Tyrone: opnames staan in `public/voice`. Een zin toevoegen: zet het mp3-bestand daar neer en zet de Engelse tekst met de bestandsnaam bij `VOICES` in `src/lib/tyrone.ts`. `npm test` controleert of tekst en bestand bij elkaar horen.
- Tegen de bot (`#/games/bot`): een hele partij tegen Coach Tyrone. Regels in `src/lib/bot.ts`, bewaard onder `botGames` (de laatste 20). Telt niet mee in Inzichten of de training.
- Training van vandaag (`#/training/today`): de keuzeregels, de reeks en de uitleg staan in `src/lib/daily.ts`. Puzzels en les wisselen elkaar af per training die af is; alle getallen staan in `src/lib/plan.ts`. Vaste regels, geen AI; zonder genoeg gegevens zijn het algemene oefeningen.
- Insights (`#/insights`): berekend in `src/lib/insights.ts`, alleen uit de partijen en reviews in je browser. Een sterk of zwak punt pas vanaf 10 partijen. De klok komt uit `src/lib/clock.ts`, de cijfers per review en de vaardigheden uit `src/lib/facts.ts`, en meer partijen tegelijk reviewen uit `src/lib/batch.ts`.

- Account en gelijke voortgang: `src/lib/cloud.ts` praat met een eigen Firebase-project (Firestore, zonder extra pakket) en `src/lib/sync.ts` voegt samen. De sleutel en projectnaam bij `PROJECT` zijn openbaar; wie erbij mag, bepalen de regels in Firebase. Leeg betekent: geen account. `src/lib/cloud.fake.ts` is een nagebootste Firebase voor de tests.

## Puzzels
`public/puzzles.csv` bevat bijna 17.000 puzzels uit de open database van Lichess (CC0, database.lichess.org). Een andere selectie maak je met `node scripts/kies-puzzels.mjs <bestand.csv>`.

## Online
De site draait op GitHub Pages. Elke wijziging op de branch `main` wordt automatisch getest, gebouwd en online gezet (`.github/workflows/pages.yml`).
De naam van je chess.com-account vul je in bij Instellingen. Een standaardnaam voor alleen deze computer kan in `.env.local` met `VITE_USERNAME=`.

## Licentie
GPL-3.0-or-later, zie `LICENSE`. De schaakstukken zijn van Colin M.L. Burnett (Cburnett, GPLv2 of later). Stockfish 18 lite (GPLv3) staat in `public/engine`, met de broncode op https://github.com/nmrugg/stockfish.js. De stem van Coach Tyrone in `public/voice` is gemaakt met [elevenlabs.io](https://elevenlabs.io) (gratis abonnement, niet commercieel) en valt niet onder de GPL. De licenties van de andere onderdelen staan in `public/licenties.txt`.

## Gebruikt
Partijen: openbare API van chess.com. Puzzels en eindspeldatabase: Lichess. Engine: Stockfish 18 lite. Bord: chessground.
