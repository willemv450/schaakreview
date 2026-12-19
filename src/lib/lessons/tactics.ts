import type { Lesson } from './types'

// De meeste stellingen komen uit de openbare puzzelbibliotheek van Lichess (CC0), net als de puzzels op de site.
const TWO_JOBS = '2r3k1/2r2p1p/p1Nbpp2/1p6/nP6/P3PN2/2R2PPP/2R3K1 w - - 4 23'
const BISHOP_READY = '4k3/pp3ppp/8/4q3/4B3/8/PPP2PPP/4R1K1 w - - 0 1'
const NO_HOLE = '6k1/5ppp/8/8/8/8/r4PPP/3R2K1 w - - 0 1'

export const TACTICS: Lesson[] = [
  {
    id: 'fork', category: 'tactics', side: 'w', name: ['The fork', 'De vork'], theme: 'fork',
    idea: ['One piece attacks two targets at once.', 'Eén stuk valt twee doelen tegelijk aan.'],
    steps: [
      { fen: 'r3k2r/ppp2ppp/8/3N4/8/8/PPP2PPP/R3K2R w KQkq - 0 1', marks: 'Y:e8 Y:a8', text: ['With a fork, one piece attacks two targets, and your opponent can only save one. From which square does your knight hit both king and rook?', 'Bij een vork valt één stuk twee doelen aan, en je tegenstander kan er maar één redden. Vanaf welk veld raakt je paard koning én toren?'],
        ask: { move: 'Nxc7+', good: ['The king has to move, and then you take the rook on a8.', 'De koning moet weg, en daarna pak je de toren op a8.'] } },
      { fen: '8/pk3b2/1p4p1/1N3p2/8/P7/1P4P1/6K1 w - - 2 39', marks: 'Y:b7 Y:f7', text: ['A knight always hits squares of one colour. King and bishop both stand on light squares, so look for a dark square that reaches both.', 'Een paard raakt altijd velden van één kleur. Koning en loper staan allebei op een wit veld, dus zoek een zwart veld dat bij allebei komt.'],
        ask: { move: 'Nd6+', good: ['Check, and the bishop on f7 falls next.', 'Schaak, en daarna valt de loper op f7.'] } },
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bc4 Nxe4 Nxe4', side: 'b', marks: 'Y:c4 Y:e4', text: ['Pawns fork too. You just gave a knight for a pawn on purpose: how do you win a piece back?', 'Pionnen geven ook vorken. Je gaf net met opzet een paard voor een pion: hoe win je een stuk terug?'],
        ask: { move: 'd5', good: ['The pawn attacks bishop and knight. White can only save one of them, and you have taken the centre.', 'De pion valt loper en paard aan. Wit kan er maar één redden, en jij hebt het centrum.'] } },
      { fen: 'r4r2/ppp2pbk/2q3pp/3Qp3/2P2PnB/2N2N1P/PPK3P1/3R3R b - - 0 18', side: 'b', marks: 'Y:c2 Y:d5', text: ['Most forks start with check, because then your opponent has no time for anything else. White’s king and queen are both in reach of your knight.', 'De meeste vorken beginnen met schaak, want dan heeft je tegenstander nergens anders tijd voor. De witte koning en dame zijn allebei binnen bereik van je paard.'],
        ask: { move: 'Ne3+', good: ['King and queen at once. The queen is gone next move.', 'Koning en dame tegelijk. De volgende zet ben je de dame rijker.'] } },
    ],
    quiz: [
      { fen: '8/p4ppp/1ppk4/5P1P/1PR3P1/3K1n2/P7/8 b - - 0 38', text: ['Find the fork.', 'Vind de vork.'], move: 'Ne5+', why: ['From e5 the knight gives check and attacks the rook on c4.', 'Vanaf e5 geeft het paard schaak en valt het de toren op c4 aan.'] },
      { fen: '8/5p2/p3p2p/1p1k1qp1/1PpP4/P3PPPP/4K3/3Q4 w - - 1 37', text: ['Which small piece forks king and queen here?', 'Welk klein stuk geeft hier een vork op koning en dame?'], move: 'e4+', why: ['A pawn wins the queen. Even after [Qxe4+] you simply take back.', 'Een pion wint de dame. Ook na [Qxe4+] sla je gewoon terug.'] },
      { fen: '8/pk3b2/1p4p1/1N3p2/8/P7/1P4P1/6K1 w - - 2 39', text: ['Why does a fork work so well?', 'Waarom werkt een vork zo goed?'], options: [['The piece that forks cannot be taken', 'Het stuk dat de vork geeft is niet te slaan'], ['Your opponent gets only one move for two problems', 'Je tegenstander heeft maar één zet voor twee problemen'], ['It is always mate', 'Het is altijd mat']], right: 1, why: ['Two threats, one move. Do check first that the forking piece itself is safe.', 'Twee dreigingen, één zet. Kijk wel eerst of het stuk dat de vork geeft zelf veilig staat.'] },
    ],
  },
  {
    id: 'pin', category: 'tactics', side: 'w', name: ['The pin', 'De penning'], theme: 'pin',
    idea: ['A piece that cannot move because something bigger stands behind it.', 'Een stuk dat niet weg kan omdat er iets groters achter staat.'],
    steps: [
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6 Bb5 d6', marks: 'G:b5e8 R:c6', text: ['The knight on c6 may not move, because then your bishop would attack the king. The knight is pinned. That is useful: you can calmly attack it once more.', 'Het paard op c6 mag niet weg, want dan valt je loper de koning aan. Het paard is gepend. Daar heb je wat aan: je kunt het rustig nog een keer aanvallen.'] },
      { fen: 'start', moves: 'e4 e5 Nf3 d6 d4 Bg4', marks: 'R:g4d1 Y:f3', text: ['Here the queen stands behind the knight instead of the king. The knight may move, but it usually costs you the queen.', 'Hier staat niet de koning maar de dame achter het paard. Het paard mag wel weg, maar dat kost je meestal de dame.'] },
      { fen: '4k3/ppp2ppp/8/4n3/8/8/PPP2PPP/3R2K1 w - - 0 1', marks: 'Y:e5 Y:e8', text: ['Black’s knight and king stand on the same file. How do you pin the knight?', 'Het zwarte paard en de koning staan op dezelfde lijn. Hoe pen je het paard?'],
        ask: { move: 'Re1', good: ['The knight is stuck, and the f-pawn comes next to collect it.', 'Het paard zit vast, en de f-pion komt het zo ophalen.'] } },
      { fen: '4k3/pp3ppp/2n5/1B6/3P4/8/PPP2PPP/4K3 w - - 0 1', marks: 'G:b5e8 R:c6', text: ['Don’t take a pinned piece too soon: attack it once more with something cheap. Which move does that?', 'Sla een gepend stuk niet te snel: val het nog een keer aan met iets goedkoops. Welke zet doet dat?'],
        ask: { move: 'd5', good: ['The knight cannot run away, so the pawn simply takes it next.', 'Het paard kan niet vluchten, dus de pion slaat het straks gewoon.'] } },
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6 Bb5 d6 O-O Bd7', side: 'b', marks: 'G:d7', text: ['Are you the one who is pinned? Put a piece in between, as here on d7, and the knight can move again.', 'Ben jij zelf gepend? Zet er een stuk tussen, zoals hier op d7, en het paard kan weer weg.'] },
    ],
    quiz: [
      { fen: 'r1b1kb1r/p2p1ppp/1pp1q3/4P3/5P2/2N1Q3/PPP1B1PP/R4RK1 b kq - 1 13', text: ['White’s queen and king stand on one diagonal. Use it.', 'De witte dame en koning staan op één diagonaal. Maak er gebruik van.'], move: 'Bc5', why: ['The queen is pinned to the king. She can take the bishop, but then your pawn takes her.', 'De dame is gepend aan de koning. Ze kan de loper slaan, maar dan slaat jouw pion haar.'] },
      { fen: 'rn1qk1nr/1p2bpp1/p1ppp2p/8/2PPPP2/2N3QP/PP4P1/R1B1KB1R b KQkq - 3 9', text: ['Pin the white queen.', 'Pen de witte dame.'], move: 'Bh4', why: ['The queen cannot leave the diagonal to her king, so she is lost for a bishop.', 'De dame kan niet van de diagonaal naar haar koning af, dus ze gaat verloren voor een loper.'] },
      { fen: '4k3/pp3ppp/2n5/1B6/3P4/8/PPP2PPP/4K3 w - - 0 1', text: ['What do you usually do first with a pinned piece?', 'Wat doe je meestal eerst met een gepend stuk?'], options: [['Attack it once more', 'Het nog een keer aanvallen'], ['Take it at once', 'Het meteen slaan'], ['Give up the pin', 'De penning opgeven']], right: 0, why: ['It cannot run away. So take your time and bring a pawn or another piece.', 'Het kan niet vluchten. Neem dus de tijd en breng een pion of een ander stuk erbij.'] },
    ],
  },
  {
    id: 'skewer', category: 'tactics', side: 'w', name: ['The skewer', 'De spies'], theme: 'skewer',
    idea: ['The big one has to step aside, and you take what was behind it.', 'De grote moet opzij, en jij pakt wat erachter stond.'],
    steps: [
      { fen: '4q3/8/4k3/8/8/8/5PPP/R5K1 w - - 0 1', moves: 'Re1+', marks: 'G:e1e8 Y:e6', claim: 'w+', text: ['A skewer is a pin the other way round: the most valuable piece stands in front. The king has to step aside, and then your rook takes the queen. Black gets your rook for it, but that is a great deal.', 'Een spies is een omgekeerde penning: het waardevolste stuk staat vooraan. De koning moet opzij, en dan slaat je toren de dame. Zwart krijgt jouw toren ervoor terug, maar dat is een prima ruil.'] },
      { fen: '8/8/2r2k2/7R/4p2p/5p1P/5P2/5K2 w - - 0 48', marks: 'Y:f6 Y:c6', text: ['King and rook stand on the same rank. Which check wins the rook?', 'Koning en toren staan op dezelfde rij. Welk schaak wint de toren?'],
        ask: { move: 'Rh6+', good: ['The king steps aside and you take on c6.', 'De koning gaat opzij en jij slaat op c6.'] } },
      { fen: '8/3b1ppp/8/2p1p1k1/2P1P3/3P1K2/6PP/3B4 b - - 8 34', side: 'b', marks: 'Y:f3 Y:d1', text: ['It works on diagonals too. White’s king and bishop stand on one line: where does your bishop go?', 'Op diagonalen werkt het ook. De witte koning en loper staan op één lijn: waar gaat jouw loper heen?'],
        ask: { move: 'Bg4+', good: ['After the king moves, the bishop on d1 is free to take.', 'Als de koning weg is, kun je de loper op d1 zo pakken.'] } },
      { fen: 'R7/P4k2/8/8/8/6K1/8/r7 w - - 0 1', marks: 'Y:a7 Y:f7 Y:a1', text: ['A trick from the rook endgame. Your rook is in front of its own pawn, but there is a surprising rook move that wins.', 'Een trucje uit het toreneindspel. Je toren staat vóór zijn eigen pion, maar er is een verrassende torenzet die wint.'],
        ask: { move: 'Rh8', good: ['If Black takes on a7, [Rh7+] skewers king and rook. If not, you simply promote.', 'Slaat zwart op a7, dan rijgt [Rh7+] koning en toren aan de spies. Slaat hij niet, dan haal je gewoon een dame.'] } },
    ],
    quiz: [
      { fen: '5k2/p3pp1p/b5p1/3R4/4P3/8/r4PPP/2K4R b - - 0 20', text: ['King and rook on the back rank. Find the skewer.', 'Koning en toren op de onderste rij. Vind de spies.'], move: 'Ra1+', why: ['The king has to leave the back rank, and then the rook on h1 is yours.', 'De koning moet van de onderste rij af, en dan is de toren op h1 voor jou.'] },
      { fen: '8/8/p5R1/k1N1p3/P4b2/3P4/2K2P2/1r6 b - - 4 43', text: ['This time there is a knight behind the king.', 'Nu staat er een paard achter de koning.'], move: 'Rc1+', why: ['After the king moves, you take the knight on c5.', 'Als de koning weg is, sla je het paard op c5.'] },
      { fen: '4q3/8/4k3/8/8/8/5PPP/R5K1 w - - 0 1', text: ['What is the difference between a pin and a skewer?', 'Wat is het verschil tussen een penning en een spies?'], options: [['With a skewer the bigger piece is behind', 'Bij een spies staat het grotere stuk achteraan'], ['There is no difference', 'Er is geen verschil'], ['With a skewer the bigger piece is in front', 'Bij een spies staat het grotere stuk vooraan']], right: 2, why: ['In front, so it has to move and exposes what is behind it. With a pin the bigger piece is behind, so the front piece had better stay where it is.', 'Vooraan, dus het moet weg en geeft bloot wat erachter staat. Bij een penning staat het grotere stuk juist achteraan, dus het voorste stuk kan beter blijven staan.'] },
    ],
  },
  {
    id: 'discovered-attack', category: 'tactics', side: 'w', name: ['The discovered attack', 'De aftrekaanval'], theme: 'discoveredAttack',
    idea: ['One piece steps aside and the one behind it strikes.', 'Het ene stuk stapt opzij en dat erachter slaat toe.'],
    steps: [
      { fen: BISHOP_READY, marks: 'B:e1e5 Y:e4', text: ['Your bishop on e4 stands between your rook and the black queen. If it moves away, the rook suddenly attacks the queen. That is called a discovered attack.', 'Je loper op e4 staat tussen je toren en de zwarte dame. Gaat hij weg, dan valt de toren ineens de dame aan. Dat heet een aftrekaanval.'] },
      { marks: 'R:e5e1 Y:e8', text: ['Be careful: the queen on e5 then attacks your rook on e1 too. If Black gets a free move, she takes it. Which bishop move gives Black no time for that?', 'Pas op: de dame op e5 valt dan ook jouw toren op e1 aan. Krijgt zwart een vrije zet, dan slaat ze hem. Welke loperzet geeft zwart daar geen tijd voor?'],
        ask: { move: 'Bc6+', good: ['Check! Black has to deal with that first, so he cannot save the queen. Then your rook takes her.', 'Schaak! Daar moet zwart eerst iets aan doen, dus hij kan de dame niet redden. Daarna slaat je toren haar.'] } },
      { fen: 'start', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Nxd4 Nxd4 Qxd4', marks: 'B:d1d4 Y:d3', text: ['This is a well-known trap in the French Defence. Black has just taken on d4 with the queen. Your own queen looks at d4 too, with only your bishop in between: how do you punish this?', 'Dit is een bekende val in het Frans. Zwart heeft net met de dame op d4 geslagen. Jouw dame kijkt ook naar d4, met alleen je loper ertussen: hoe straf je dat af?'],
        ask: { move: 'Bb5+', good: ['The bishop gives check and opens the line from your queen to d4. Black loses the queen.', 'De loper geeft schaak en opent de lijn van jouw dame naar d4. Zwart verliest de dame.'] } },
      { fen: 'r2q1r1k/pp4pp/3b1p2/3Q4/1P6/P3B3/5PPP/R4RK1 b - - 2 19', side: 'b', marks: 'B:d8d5 Y:d6', text: ['Sometimes the piece in front sacrifices itself. Your queen is behind your bishop on d6: which move wins White’s queen?', 'Soms offert het voorste stuk zichzelf. Je dame staat achter je loper op d6: welke zet wint de witte dame?'],
        ask: { move: 'Bxh2+', good: ['The bishop gives check, so White has no time to save the queen. If the king takes on h2, you take the queen on d5.', 'De loper geeft schaak, dus wit heeft geen tijd om de dame te redden. Slaat de koning op h2, dan sla jij de dame op d5.'] } },
      { fen: 'start', moves: 'e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6 Nc6+', marks: 'G:e2e8 G:c6d8', claim: 'w+', text: ['Strongest of all is discovered check: the piece behind gives check, so the one in front may take whatever it likes. Here that is the queen on d8.', 'Het sterkst is het aftrekschaak: het achterste stuk geeft schaak, dus het voorste mag pakken wat het wil. Hier is dat de dame op d8.'] },
    ],
    quiz: [
      { fen: 'r4r2/ppp2ppk/5q2/8/8/P2R1P2/1PQ2P1P/2K4R w - - 1 18', text: ['Your queen is behind your rook and looks at the king. Use it.', 'Je dame staat achter je toren en kijkt naar de koning. Maak er gebruik van.'], move: 'Rd6+', why: ['Check from the queen, and the rook attacks the queen on f6.', 'Schaak van de dame, en de toren valt de dame op f6 aan.'] },
      { fen: 'r4rk1/pp4pp/2nq4/5p2/2Ppp3/1Q3NPb/PP3P1P/R1B1R1K1 w - - 0 19', text: ['Even a pawn can open the line. Which move?', 'Ook een pion kan de lijn openen. Welke zet?'], move: 'c5+', why: ['The pawn attacks the queen and gives your own queen a check on g8.', 'De pion valt de dame aan en geeft jouw eigen dame schaak op g8.'] },
      { fen: BISHOP_READY, text: ['What do you look for to find a discovered attack?', 'Waar let je op om een aftrekaanval te vinden?'], options: [['One of your own pieces standing between your piece and a target', 'Een eigen stuk dat tussen jouw stuk en een doel staat'], ['Two knights next to each other', 'Twee paarden naast elkaar'], ['A pawn on the seventh rank', 'Een pion op de zevende rij']], right: 0, why: ['That piece can step aside. If it does so with a check or a capture, you win time.', 'Dat stuk kan opzij. Doet het dat met schaak of met een slagzet, dan win je tijd.'] },
    ],
  },
  {
    id: 'deflection', category: 'tactics', side: 'w', name: ['Deflection', 'Weglokken'], theme: 'deflection',
    idea: ['Force the defender to leave its post.', 'Dwing de verdediger zijn post te verlaten.'],
    steps: [
      { fen: TWO_JOBS, marks: 'R:c7c8', text: ['Always look at what a piece is guarding. Black’s rook on c7 protects the rook on c8, and it cannot do a second job.', 'Kijk altijd wat een stuk bewaakt. De zwarte toren op c7 dekt de toren op c8, en een tweede klus kan hij er niet bij hebben.'] },
      { marks: 'Y:c7 Y:c8', text: ['So give the rook on c7 something it has to deal with. Which knight move does that?', 'Geef de toren op c7 dus iets waar hij op moet reageren. Welke paardzet doet dat?'],
        ask: { move: 'Ne7+', good: ['Check, and the knight also attacks c8. If the rook takes it, nobody guards c8 any more.', 'Schaak, en het paard valt ook c8 aan. Slaat de toren, dan bewaakt niemand c8 nog.'] } },
      { moves: 'Rxe7 Rxc8+', marks: 'G:c8', claim: 'w+', text: ['You gave a knight and got a rook, with check. White is winning.', 'Je gaf een paard en kreeg een toren, met schaak. Wit staat gewonnen.'] },
      { fen: '5rk1/6p1/3PP2p/1B4p1/2P5/P1n5/6PP/5RK1 b - - 2 33', side: 'b', marks: 'R:g1f1', text: ['A king can be a defender too. Only the king protects the rook on f1: lure it away.', 'Ook een koning kan verdediger zijn. Alleen de koning dekt de toren op f1: lok hem weg.'],
        ask: { move: 'Ne2+', good: ['The king has to go to h1, and then you take on f1 with mate.', 'De koning moet naar h1, en dan sla je op f1 met mat.'] } },
      { fen: '4r1k1/3b1pp1/3q1n1p/2rp4/PQ3N2/4P2P/4BPP1/RR4K1 b - - 1 25', side: 'b', marks: 'R:b1b4', text: ['White’s queen on b4 is protected by the rook on b1. Do you see how to force that rook off the file?', 'De witte dame op b4 wordt gedekt door de toren op b1. Zie je hoe je die toren van de lijn dwingt?'],
        ask: { move: 'Rc1+', good: ['If the rook takes on c1, nobody protects the queen on b4 any more. White’s other moves lose material too.', 'Slaat de toren op c1, dan dekt niemand de dame op b4 nog. De andere witte zetten verliezen ook materiaal.'] } },
    ],
    quiz: [
      { fen: 'rn1qr1k1/p4p1p/1pp3p1/3p4/4N1b1/1Q2R1P1/PP3PBP/R5K1 w - - 0 17', text: ['Black’s queen guards the rook on e8. Lure her away.', 'De zwarte dame bewaakt de toren op e8. Lok haar weg.'], move: 'Nf6+', why: ['If the queen takes the knight, the rook on e8 falls. If the king steps aside, the knight takes on e8 itself.', 'Slaat de dame het paard, dan valt de toren op e8. Gaat de koning opzij, dan slaat het paard zelf op e8.'] },
      { fen: '4q1rk/6rp/p2P1Q1R/2pP1p2/P1p2P2/2Nb3P/1P3RP1/6K1 b - - 2 31', text: ['The white king protects the rook on f2. Chase it off.', 'De witte koning dekt de toren op f2. Jaag hem weg.'], move: 'Qe1+', why: ['If the king steps aside, you take the rook on f2. If White puts that rook in between on f1, you take it with check, and mate follows.', 'Gaat de koning opzij, dan pak je de toren op f2. Zet wit die toren ertussen op f1, dan sla je hem met schaak en volgt er mat.'] },
      { fen: TWO_JOBS, text: ['Which question helps you find a deflection?', 'Welke vraag helpt je om weglokken te vinden?'], options: [['Which piece is the most valuable?', 'Welk stuk is het meest waard?'], ['What is this piece guarding?', 'Wat bewaakt dit stuk?'], ['How many pawns are left?', 'Hoeveel pionnen zijn er nog?']], right: 1, why: ['If a piece has an important job, look for a check or capture that pulls it away.', 'Heeft een stuk een belangrijke taak, zoek dan een schaak of slagzet die het daar weghaalt.'] },
    ],
  },
  {
    id: 'back-rank', category: 'tactics', side: 'w', name: ['Back-rank mate', 'Mat op de onderste rij'], theme: 'backRankMate',
    idea: ['The king is trapped behind its own pawns.', 'De koning zit opgesloten achter zijn eigen pionnen.'],
    steps: [
      { fen: NO_HOLE, marks: 'R:f7 R:g7 R:h7 Y:g8', text: ['Black’s own pawns take away every escape square. No black piece watches the back rank: finish it.', 'De eigen pionnen van zwart nemen elk vluchtveld weg. Geen zwart stuk let op de onderste rij: maak het af.'],
        ask: { move: 'Rd8#', good: ['Mate. One rook is enough when the king cannot get out.', 'Mat. Eén toren is genoeg als de koning er niet uit kan.'] } },
      { fen: '3R4/ppk5/2r5/5Q2/4p3/P7/5PPP/6K1 b - - 0 35', side: 'b', marks: 'Y:g1', text: ['White has just taken a rook and is far ahead. But the king on g1 is locked in behind his own pawns. Which check uses that?', 'Wit heeft net een toren geslagen en staat ver voor. Maar de koning op g1 zit opgesloten achter zijn eigen pionnen. Welk schaak maakt daar gebruik van?'],
        ask: { move: 'Rc1+', good: ['White can only put something in between. You take that, and it is mate.', 'Wit kan er alleen iets tussen zetten. Dat sla je, en het is mat.'] } },
      { fen: '5r1k/6pp/p3p3/1p1pQ3/4R3/2P5/PP3qPP/3R3K b - - 0 24', side: 'b', marks: 'R:d1 Y:h1', text: ['One white rook still guards the back rank. Here deflection helps: what may that cost?', 'Eén witte toren bewaakt de onderste rij nog. Hier helpt weglokken: wat mag dat kosten?'],
        ask: { move: 'Qf1+', good: ['The whole queen! The rook has to take, and your own rook takes back with mate.', 'De hele dame! De toren moet slaan, en jouw toren slaat terug met mat.'] } },
      { fen: '2r3k1/5pp1/7p/8/8/7P/5PP1/3R2K1 w - - 0 1', marks: 'G:h3 G:h6 Y:h2 Y:h7', claim: '=', text: ['Preventing it costs one move: push a pawn and the king has a way out. Both players did that here, and it is about equal.', 'Voorkomen kost één zet: speel een pion op en de koning heeft een uitweg. Beide spelers deden dat hier, en het staat ongeveer gelijk.'] },
    ],
    quiz: [
      { fen: '1rb2knr/p3ppbp/2B3p1/8/8/8/PP3PPP/RNBR2K1 w - - 3 13', text: ['Mate in one.', 'Mat in één.'], move: 'Rd8#', why: ['The king is locked in by its own pieces, and nothing can come between.', 'De koning zit opgesloten achter zijn eigen stukken, en er kan niets tussen.'] },
      { fen: '3rr1k1/ppp2ppp/2n5/6Q1/8/2N5/PP3PPP/3R2K1 b - - 0 17', text: ['Mate in two. Which capture comes first?', 'Mat in twee. Welke slagzet komt eerst?'], move: 'Rxd1+', why: ['The knight has to take back, and then your other rook mates on e1.', 'Het paard moet terugslaan, en dan geeft je andere toren mat op e1.'] },
      { fen: NO_HOLE, text: ['How do you avoid being mated like this yourself?', 'Hoe voorkom je dat je zelf zo mat gaat?'], options: [['Never castle', 'Nooit rokeren'], ['Trade all your pawns', 'Al je pionnen ruilen'], ['Give your king an escape square in time', 'Je koning op tijd een vluchtveld geven']], right: 2, why: ['One quiet move such as [h3] is enough. Or keep a rook on the back rank.', 'Eén rustige zet zoals [h3] is genoeg. Of houd een toren op de onderste rij.'] },
    ],
  },
]
