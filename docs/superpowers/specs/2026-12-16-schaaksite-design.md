# Schaaksite: ontwerp (goedgekeurd 16-12-2026)

**Waarom:** De gebruiker wil beter worden door van zijn eigen chess.com-partijen te leren, zonder limieten of abonnement.

**Doelen**
- Mijn partijen: alle partijen van het ingestelde chess.com-account, met filters en (na review) accuraatheid.
- Review: bord, evaluatiebalk, spelverloop, accuraatheid van beide spelers, label per zet
  (brilliant, great, beste, goed, onnauwkeurig, fout, gemiste kans, blunder), pijl met betere zet, korte uitleg.
- Puzzels: eigen blunders opnieuw spelen, en Lichess-puzzels op niveau en per thema, met rating en reeks.
- Back-up: exporteren en importeren.

**Niet:** accounts, AI-coach, online spelen, hosting (komt later).

**Randvoorwaarden:** Nederlandstalig, donker, eerst pc maar schermen schalen mee naar telefoon. Geen eigen server:
alles draait in de browser. Reviews starten bij het openen van een partij en worden bewaard.

**Aanpakken**
1. *Gekozen:* statische webapp, Stockfish in de browser. Kan later ongewijzigd online.
2. Lokale server met een snellere Stockfish. Sneller, maar werkt niet op een telefoon zonder betaalde server.
3. Desktop-app. Zou voor de telefoon opnieuw gemaakt moeten worden.

**Keuzes van de bouwer:** React, TypeScript, Vite, chess.js, chessground, Stockfish 18 lite, IndexedDB. Schaakvarianten worden overgeslagen.
