# Schaaksite: bouwplan

**Spec:** ../specs/2026-12-16-schaaksite-design.md

## Regels voor de review
- Winstkans: `50 + 50 * (2 / (1 + exp(-0.00368208 * cp)) - 1)`; mat = 100 of 0.
- Verlies = winstkans van de beste zet min die van de gespeelde zet, gezien vanuit de speler.
- Blunder >= 20, fout >= 10, onnauwkeurig >= 5, anders goed; de engine-zet zelf = beste.
- Gemiste kans: tegenstander gaf net >= 10 weg, jij geeft het terug maar staat niet verloren.
- Great: beste zet, tweede keus >= 15 slechter, geen terugslag of gratis stuk.
- Brilliant: (bijna) beste zet die een stuk offert, terwijl je daarna minstens gelijk staat en niet al gewonnen stond.
- Accuraatheid: geijkt op de cijfers van chess.com (de Lichess-formule lag gemiddeld 11 punten af).

## Taken
- [x] 1. `src/lib/analysis.ts`, `tactics.ts`, `explain.ts` met tests
- [x] 2. `src/lib/chesscom.ts`, `store.ts` met tests
- [x] 3. `src/lib/engine.ts`, `review.ts`
- [x] 4. Schermen: partijen en review
- [x] 5. `src/lib/puzzles.ts` met tests, puzzelschermen
- [x] 6. Back-up, startbestand, README
- [x] 7. Controle met echte partijen, op pc- en telefoonformaat

## Extra op letten
- Partij van 0 zetten (afgebroken): geen review, wel een melding.
- Pat of mat in de slotstelling: niet naar de engine sturen.
- Geen internet of chess.com onbereikbaar: bewaarde partijen blijven zichtbaar.
- Weglopen tijdens een review: berekening stopt.
- Kapot back-upbestand: melding, bestaande gegevens blijven staan.
