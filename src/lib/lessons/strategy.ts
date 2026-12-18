import type { Lesson } from './types'

const FRENCH = 'e4 e6 d4 d5 e5'
const KID = 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7'
const CARLSBAD = 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Bd3 Nbd7 Nf3 Re8 Qc2 c6 O-O Nf8'
const LONDON = 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Be7 Bd3 O-O O-O b6'
const ITALIAN = 'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6 c3 O-O'
const DRAGON = 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 O-O-O'
const CHAIN = `${FRENCH} c5 c3 Qb6 Nf3 Bd7 Be2 cxd4 cxd4`
const ISOLATED = '3r1rk1/pp2nppp/4p3/3n4/3P4/2N2N2/PP3PPP/3R1RK1 w - - 0 1'
const HOLE = 'r2q1rk1/pp2bppp/3p1n2/4p1B1/4P3/2N5/PPP2PPP/R2QR1K1 w - - 0 1'
const OUTPOST = 'r1bq1rk1/pp3pbp/2np2p1/2p1p3/2P1P3/2NP2P1/PP3PBP/R1BQ1RK1 w - - 0 1'
const ROOKS = 'r4rk1/pp3ppp/4p3/3p4/3P4/4P3/PP3PPP/R4RK1 w - - 0 1'
const KNIGHT_WINS = '6k1/pb3ppp/1p2p3/3pP3/3N4/8/PPP2PPP/6K1 w - - 0 1'
const OPEN_BOARD = '6k1/p4ppp/1p6/2n5/8/2B5/PP3PPP/6K1 w - - 0 1'
const PIECE_UP = 'r4rk1/pp3ppp/2n5/8/8/2N2N2/PP3PPP/R4RK1 w - - 0 1'
const OPPOSITE = '8/8/4k3/4P3/3K4/2B5/8/5b2 w - - 0 1'
const BEHIND = 'r7/5pk1/6p1/P7/8/8/5PPK/R7 w - - 0 1'
const IN_THE_CORNER = 'r2r2k1/pp3ppp/2n1pn2/3p4/3P4/2N1P3/PP3PPP/N1RR2K1 w - - 0 1'
const MINORITY = 'r3r1k1/1p3ppp/2p2n2/3p4/1P1P4/2N1P3/5PPP/1R3RK1 w - - 0 1'
const TWO_KNIGHTS = '6k1/5ppp/8/3N4/8/8/5PPP/N5K1 w - - 0 1'

export const STRATEGY: Lesson[] = [
  {
    id: 'pawn-structure', category: 'strategy', side: 'w', name: ['Reading the pawns', 'Pionstructuren lezen'],
    idea: ['The pawns tell you on which side to play.', 'De pionnen vertellen je aan welke kant je moet spelen.'],
    steps: [
      { fen: 'start', moves: `${FRENCH} c5 c3`, marks: 'Y:c3 Y:d4 Y:e5', text: ['Pawns never go backwards, so their shape tells you what to do for a long time. White has a chain here: c3, d4 and e5.', 'Pionnen gaan nooit achteruit, dus hun vorm vertelt je lang wat je moet doen. Wit heeft hier een keten: c3, d4 en e5.'] },
      { marks: 'G:d4f6', text: ['A chain points to the side where you have more space. White’s chain points to the kingside, so that is where White wants to play.', 'Een keten wijst naar de kant waar je meer ruimte hebt. De witte keten wijst naar de koningsvleugel, dus daar wil wit spelen.'] },
      { moves: 'Nc6 Nf3 Qb6', side: 'b', marks: 'R:b6d4 R:c6d4 R:c5d4', text: ['Black attacks the chain from below: queen, knight and pawn all aim at d4. If d4 falls, the pawn on e5 loses its support.', 'Zwart valt de keten van onderen aan: dame, paard en pion richten zich op d4. Valt d4, dan raakt pion e5 zijn steun kwijt.'] },
      { fen: 'start', moves: 'e4 e6 d4 d5 exd5 exd5', marks: 'G:e1e8', claim: '=', text: ['Same opening, but now the e-pawns are gone. The pawns mirror each other, the e-file is open and the position is about equal.', 'Zelfde opening, maar nu zijn de e-pionnen weg. De pionnen spiegelen elkaar, de e-lijn is open en het staat ongeveer gelijk.'] },
      { fen: 'start', moves: `${KID} Ne1 Nd7 Be3`, side: 'b', marks: 'Y:d6 Y:e5', text: ['Now you play Black. Your pawns on d6 and e5 point to the kingside: which pawn move starts the attack there?', 'Nu speel je met zwart. Je pionnen op d6 en e5 wijzen naar de koningsvleugel: welke pionzet begint daar de aanval?'],
        ask: { move: 'f5', good: ['[f5] attacks White’s chain at e4 and takes space near the king.', '[f5] valt de witte keten aan bij e4 en pakt ruimte bij de koning.'] } },
    ],
    quiz: [
      { fen: 'start', moves: FRENCH, text: ['Which pawn holds up White’s pawn on e5?', 'Welke pion houdt de witte pion op e5 overeind?'], options: [['c2', 'c2'], ['d4', 'd4'], ['f2', 'f2']], right: 1, why: ['The pawn on d4 supports e5. That is why Black usually attacks d4.', 'Pion d4 steunt e5. Daarom valt zwart meestal d4 aan.'] },
      { fen: 'start', moves: FRENCH, text: ['You are Black. Which pawn move attacks White’s chain from below?', 'Jij hebt zwart. Welke pionzet valt de witte keten van onderen aan?'], move: 'c5', why: ['[c5] hits d4, the pawn that holds everything together.', '[c5] raakt d4, de pion die alles bij elkaar houdt.'] },
      { fen: 'start', moves: KID, text: ['White’s pawns stand on c4, d5 and e4. Where does White have more space to play?', 'De witte pionnen staan op c4, d5 en e4. Waar heeft wit meer ruimte om te spelen?'], options: [['On the queenside', 'Op de damevleugel'], ['On the kingside', 'Op de koningsvleugel'], ['Nowhere', 'Nergens']], right: 0, why: ['The chain from e4 to d5 points to c6, so White plays on the queenside. Black goes for the kingside.', 'De keten van e4 naar d5 wijst naar c6, dus wit speelt op de damevleugel. Zwart kiest de koningsvleugel.'] },
    ],
  },
  {
    id: 'weak-pawns', category: 'strategy', side: 'w', name: ['Weak pawns', 'Zwakke pionnen'],
    idea: ['Isolated, doubled or backward: how to spot them and attack them.', 'Geïsoleerd, dubbel of achtergebleven: zo herken je ze en val je ze aan.'],
    steps: [
      { fen: ISOLATED, marks: 'R:d4', text: ['An isolated pawn has no friendly pawn on the files next to it. Only pieces can defend d4, and that keeps them busy.', 'Een geïsoleerde pion heeft geen eigen pion op de lijnen ernaast. Alleen stukken kunnen d4 dekken, en daar hebben ze hun handen vol aan.'] },
      { marks: 'G:d5 R:d4', claim: 'b', text: ['The best square against it is right in front: a knight on d5 stops the pawn, and no pawn can chase it away. Black is a little better.', 'Het beste veld ertegen ligt er recht voor: een paard op d5 houdt de pion tegen en geen pion kan het wegjagen. Zwart staat iets beter.'] },
      { fen: '3r2k1/pp3pp1/4p2p/3r4/3P4/1P6/P2R1PP1/3R2K1 b - - 0 1', side: 'b', marks: 'R:d4', text: ['You are Black, with two rooks on the weak pawn. It cannot move, because then you take on d2: how do you attack it once more?', 'Jij hebt zwart, met twee torens op de zwakke pion. Die kan niet weg, want dan sla jij op d2: hoe val je hem nog een keer aan?'],
        ask: { move: 'e5', good: ['A pawn is the best attacker. If White takes on e5, the rook on d2 falls.', 'Een pion is de beste aanvaller. Slaat wit op e5, dan valt de toren op d2.'] } },
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6', side: 'w', marks: 'R:c6 R:c7 G:d8d4', claim: '=', text: ['Doubled pawns cannot protect each other. But Black gets an open file and two bishops for them, so it is about equal.', 'Dubbelpionnen kunnen elkaar niet dekken. Maar zwart krijgt er een open lijn en twee lopers voor, dus het staat ongeveer gelijk.'] },
      { fen: 'start', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O', marks: 'R:d6 Y:d5', text: ['The pawn on d6 is backward: no black pawn can support it any more. White aims pieces at d6 and at the square in front of it, d5.', 'Pion d6 is achtergebleven: geen zwarte pion kan hem nog steunen. Wit richt stukken op d6 en op het veld ervoor, d5.'] },
    ],
    quiz: [
      { fen: 'r4rk1/pp3ppp/2p5/8/3P4/8/PP3PPP/R4RK1 w - - 0 1', text: ['Which pawn is isolated?', 'Welke pion is geïsoleerd?'], options: [['c6', 'c6'], ['f2', 'f2'], ['d4', 'd4']], right: 2, why: ['There is no white pawn on the c-file or the e-file, so only pieces can defend d4.', 'Er staat geen witte pion op de c-lijn of de e-lijn, dus alleen stukken kunnen d4 dekken.'] },
      { fen: '3r2k1/pp2bpp1/3p3p/4p3/2P1P3/8/PP1R1PP1/3R2K1 w - - 0 1', text: ['The pawn on d6 is weak. How do you attack it once more?', 'Pion d6 is zwak. Hoe val je hem nog een keer aan?'], move: 'c5', why: ['[c5] adds a pawn to the attack. If Black takes it, you trade on d8 and win a piece.', '[c5] laat een pion meedoen. Slaat zwart die, dan ruil jij op d8 en win je een stuk.'] },
      { fen: ISOLATED, text: ['What is the best plan against an isolated pawn?', 'Wat is het beste plan tegen een geïsoleerde pion?'], options: [['Trade it off quickly', 'Hem snel afruilen'], ['Block it, then attack it', 'Hem tegenhouden en dan aanvallen'], ['Ignore it', 'Er niet op letten']], right: 1, why: ['First make sure it cannot move, then bring your pieces at it. Trading it solves your opponent’s problem.', 'Zorg eerst dat hij niet weg kan en richt dan je stukken erop. Afruilen lost juist het probleem van je tegenstander op.'] },
    ],
  },
  {
    id: 'passed-pawns', category: 'strategy', side: 'w', name: ['Passed pawns', 'Vrijpionnen'], theme: 'promotion',
    idea: ['Make one, push it, and put your rook behind it.', 'Maak er een, duw hem op en zet je toren erachter.'],
    steps: [
      { fen: '6k1/5ppp/8/8/1P6/8/5PPP/6K1 w - - 0 1', marks: 'G:b4b8', claim: 'w+', text: ['A passed pawn has no enemy pawn in front of it or on the files next to it. The b-pawn is free to run, so White is winning.', 'Een vrijpion heeft geen vijandelijke pion voor zich of op de lijnen ernaast. De b-pion kan doorlopen, dus wit staat gewonnen.'] },
      { fen: '8/5pp1/5k2/1P6/8/8/5PPP/6K1 w - - 0 1', marks: 'R:f6', text: ['The black king wants to catch your pawn. Do you wait or do you go?', 'De zwarte koning wil je pion inhalen. Wacht je, of ga je?'],
        ask: { move: 'b6', good: ['Go! After [b6] the king is one step too late.', 'Gaan! Na [b6] is de koning één stap te laat.'] } },
      { fen: BEHIND, marks: 'G:a1a5 R:a8', claim: 'w+', text: ['Rooks belong behind passed pawns. With every step forward White’s rook gets more room, while Black’s rook is stuck in front of the pawn.', 'Torens horen achter vrijpionnen. Bij elke stap krijgt de witte toren meer ruimte, terwijl de zwarte toren vastzit vóór de pion.'] },
      { fen: '6k1/5ppp/1n6/1P6/8/3B4/5PPP/6K1 w - - 0 1', side: 'b', marks: 'Y:b6', text: ['Facing a passed pawn? Put a piece right in front of it: a knight does that best, because from there it still covers other squares.', 'Heb je een vrijpion tegen je? Zet er een stuk recht voor: een paard kan dat het best, want het bewaakt van daaruit ook andere velden.'] },
      { fen: '7k/ppp5/8/PPP5/8/8/8/7K w - - 0 1', marks: 'Y:a5 Y:b5 Y:c5', text: ['Three against three, and nobody has a passed pawn yet. How do you force one?', 'Drie tegen drie, en nog niemand heeft een vrijpion. Hoe dwing je er een af?'],
        ask: { move: 'b6', good: ['[b6] breaks through. Whichever way Black takes, one of your other pawns gets past.', '[b6] breekt door. Hoe zwart ook slaat, een van je andere pionnen komt erlangs.'] } },
    ],
    quiz: [
      { fen: '6k1/pp3ppp/8/3P4/8/8/PP3PPP/6K1 w - - 0 1', text: ['Which white pawn is a passed pawn?', 'Welke witte pion is een vrijpion?'], options: [['d5', 'd5'], ['b2', 'b2'], ['f2', 'f2']], right: 0, why: ['No black pawn stands on the c-, d- or e-file, so nothing can stop it except a piece.', 'Er staat geen zwarte pion op de c-, d- of e-lijn, dus alleen een stuk kan hem nog tegenhouden.'] },
      { fen: '8/8/3k1pp1/7p/P2K3P/5PP1/8/8 w - - 0 1', text: ['Your passed pawn is far from the other pawns. Use it to lure the black king away.', 'Je vrijpion staat ver van de andere pionnen. Gebruik hem om de zwarte koning weg te lokken.'], move: 'a5', why: ['The king has to stop the a-pawn. Meanwhile yours walks to the pawns on the other side.', 'De koning moet de a-pion tegenhouden. Intussen loopt die van jou naar de pionnen aan de andere kant.'] },
      { fen: BEHIND, text: ['Where does your rook belong when you have a passed pawn?', 'Waar hoort je toren als je een vrijpion hebt?'], options: [['Next to the pawn', 'Naast de pion'], ['In front of the pawn', 'Voor de pion'], ['Behind the pawn', 'Achter de pion']], right: 2, why: ['Behind it, the rook supports the pawn all the way and never stands in its way.', 'Erachter steunt de toren de pion de hele weg en staat hij nooit in de weg.'] },
    ],
  },
  {
    id: 'bishops', category: 'strategy', side: 'w', name: ['Good and bad bishops', 'Goede en slechte lopers'],
    idea: ['A bishop is as good as the pawns around it allow.', 'Een loper is zo goed als de pionnen eromheen toelaten.'],
    steps: [
      { fen: '6k1/pp1b1ppp/4p3/3pP3/3P4/3B4/PP3PPP/6K1 w - - 0 1', marks: 'R:d7 R:d5 R:e6 G:d3h7', claim: 'w', text: ['Black’s bishop is locked in by its own pawns on light squares. White’s bishop has open diagonals, so White is a bit better.', 'De zwarte loper zit opgesloten achter zijn eigen pionnen op witte velden. De witte loper heeft open diagonalen, dus wit staat iets beter.'] },
      { marks: 'G:d4 G:e5', text: ['Rule of thumb: put your pawns on the other colour than your bishop. White’s centre pawns stand on dark squares, so the light-squared bishop stays free.', 'Vuistregel: zet je pionnen op de andere kleur dan je loper. De witte centrumpionnen staan op zwarte velden, dus de witveldige loper blijft vrij.'] },
      { fen: 'start', moves: 'e4 c6 d4 d5 e5 Bf5', side: 'b', marks: 'G:c8f5', text: ['In the Caro-Kann you prevent the problem. The bishop goes to f5 first, and only then you play [e6].', 'In de Caro-Kann voorkom je het probleem. De loper gaat eerst naar f5, en dan pas speel je [e6].'] },
      { fen: 'start', moves: CHAIN, side: 'b', marks: 'R:d7', text: ['Here the bishop on d7 is behind its own pawns. If you cannot free it, trade it: how do you offer that?', 'Hier staat de loper op d7 achter zijn eigen pionnen. Kun je hem niet bevrijden, ruil hem dan: hoe bied je dat aan?'],
        ask: { move: 'Bb5', good: ['[Bb5] swaps your bad bishop for White’s good one.', '[Bb5] ruilt jouw slechte loper tegen de goede van wit.'] } },
      { fen: '8/3bk3/p3p1p1/1p1pP2p/1P1K1P1P/P2B2P1/8/8 w - - 0 1', marks: 'R:a6 R:b5 R:d5 R:e6 R:g6 R:h5 G:d4c5', claim: 'w+', text: ['In the endgame a bad bishop hurts even more. All black pawns are targets, White’s king walks in over the dark squares and White is winning.', 'In het eindspel doet een slechte loper nog meer pijn. Alle zwarte pionnen zijn doelwit, de witte koning loopt binnen over de zwarte velden en wit staat gewonnen.'] },
    ],
    quiz: [
      { fen: 'r2q1rk1/pb3ppp/1p2pn2/3p4/3P1B2/2P1PN2/PP3PPP/R2Q1RK1 w - - 0 1', text: ['Which bishop is the bad one here?', 'Welke loper is hier de slechte?'], options: [['The white one on f4', 'De witte op f4'], ['The black one on b7', 'De zwarte op b7'], ['Both are fine', 'Ze zijn allebei goed']], right: 1, why: ['The black bishop stares at its own pawn on d5. The white one looks along an open diagonal.', 'De zwarte loper kijkt tegen zijn eigen pion op d5 aan. De witte kijkt langs een open diagonaal.'] },
      { fen: 'start', moves: 'e4 c6 d4 d5 e5', text: ['You are Black and want to play [e6] soon. Which piece goes out first?', 'Jij hebt zwart en wilt straks [e6] spelen. Welk stuk gaat eerst naar buiten?'], move: 'Bf5', why: ['After [Bf5] the bishop stands outside the pawn chain. Play [e6] first and it is locked in.', 'Na [Bf5] staat de loper buiten de pionnenketen. Speel je eerst [e6], dan zit hij vast.'] },
      { fen: '6k1/p4ppp/1p3n2/8/2P1P3/1P2B3/P5PP/6K1 w - - 0 1', text: ['Your only bishop moves on dark squares. Where do you like your own pawns best?', 'Je enige loper loopt over zwarte velden. Waar staan je eigen pionnen het liefst?'], options: [['On light squares', 'Op witte velden'], ['On dark squares', 'Op zwarte velden'], ['On the edge of the board', 'Aan de rand van het bord']], right: 0, why: ['Then they never block the bishop, and together they control both colours.', 'Dan staan ze de loper nooit in de weg, en samen bewaken ze beide kleuren.'] },
    ],
  },
  {
    id: 'bishop-or-knight', category: 'strategy', side: 'w', name: ['Bishop or knight?', 'Loper of paard?'],
    idea: ['Open board or closed board: that decides which one you want.', 'Open of gesloten bord: dat bepaalt welke je wilt hebben.'],
    steps: [
      { fen: OPEN_BOARD, marks: 'G:c3g7 G:c3a5', claim: '=', text: ['An open board with pawns on both sides suits a bishop: from c3 it sees both wings at once. Don’t expect miracles though, this is still about equal.', 'Een open bord met pionnen aan beide kanten past bij een loper: vanaf c3 ziet hij beide vleugels tegelijk. Verwacht geen wonderen, dit staat nog ongeveer gelijk.'] },
      { fen: KNIGHT_WINS, marks: 'G:d4 R:b7d5', claim: 'w', text: ['Now the centre is closed. The bishop looks at its own pawn, while no pawn can chase the knight from d4: White is better.', 'Nu zit het centrum dicht. De loper kijkt tegen zijn eigen pion aan, terwijl geen pion het paard van d4 kan verjagen: wit staat beter.'] },
      { fen: '8/p4pkp/6p1/n7/8/P4BP1/1P3PKP/8 w - - 0 1', marks: 'R:a5', text: ['A knight on the edge has few squares. Which bishop move takes all of them away?', 'Een paard aan de rand heeft weinig velden. Welke loperzet pakt ze allemaal af?'],
        ask: { move: 'Bd5', good: ['From d5 the bishop covers b3, c4, c6 and b7. That is every square the knight has.', 'Vanaf d5 bewaakt de loper b3, c4, c6 en b7. Dat zijn alle velden die het paard heeft.'] } },
      { moves: 'Kf6 b4', marks: 'R:a5 G:b4a5', claim: 'w+', text: ['Next, a pawn attacks the trapped knight. Black has to give up material and White is winning.', 'Daarna valt een pion het gevangen paard aan. Zwart moet materiaal inleveren en wit staat gewonnen.'] },
      { fen: 'start', moves: 'e4 c6 Nf3 d5 Nc3 Bg4 h3 Bxf3 Qxf3 e6', side: 'b', marks: 'Y:c6 Y:d5 Y:e6', text: ['In the Caro-Kann you sometimes give a bishop for a knight. That fits, because your pawns on c6, d5 and e6 keep the board fairly closed.', 'In de Caro-Kann geef je soms een loper voor een paard. Dat past, want je pionnen op c6, d5 en e6 houden het bord vrij gesloten.'] },
    ],
    quiz: [
      { fen: KNIGHT_WINS, text: ['Which piece does more here?', 'Welk stuk doet hier meer?'], options: [['The bishop', 'De loper'], ['The knight', 'Het paard'], ['They are equally strong', 'Ze zijn even sterk']], right: 1, why: ['The knight has a safe square in the middle. The bishop is blocked by its own pawn on d5.', 'Het paard heeft een veilig veld in het midden. De loper wordt geblokkeerd door zijn eigen pion op d5.'] },
      { fen: '8/pkp4p/1p6/7n/8/1PB4P/PKP3P1/8 w - - 0 1', text: ['The same trick on the other side: lock up the knight on h5.', 'Dezelfde truc aan de andere kant: sluit het paard op h5 op.'], move: 'Be5', why: ['From e5 the bishop covers f4, g3, f6 and g7. Next the g-pawn attacks the knight.', 'Vanaf e5 bewaakt de loper f4, g3, f6 en g7. Daarna valt de g-pion het paard aan.'] },
      { fen: OPEN_BOARD, text: ['When does a bishop usually beat a knight?', 'Wanneer wint een loper het meestal van een paard?'], options: [['When the centre is closed', 'Als het centrum dichtzit'], ['When all pawns are on one side', 'Als alle pionnen aan één kant staan'], ['On an open board with pawns on both sides', 'Op een open bord met pionnen aan beide kanten']], right: 2, why: ['A bishop crosses the board in one go. A knight needs several jumps for that.', 'Een loper steekt het bord in één keer over. Een paard heeft daar meerdere sprongen voor nodig.'] },
    ],
  },
  {
    id: 'open-files', category: 'strategy', side: 'w', name: ['Open files and the seventh rank', 'Open lijnen en de zevende rij'], theme: 'rookEndgame',
    idea: ['Give your rooks a road into the enemy camp.', 'Geef je torens een weg naar het vijandelijke kamp.'],
    steps: [
      { fen: ROOKS, marks: 'G:c1c8', text: ['There are no pawns left on the c-file: that is an open file. It is the road your rooks use to get in.', 'Op de c-lijn staan geen pionnen meer: dat is een open lijn. Het is de weg waarover je torens binnenkomen.'] },
      { marks: 'Y:a1 Y:f1', text: ['Both your rooks are still asleep. Put one of them to work.', 'Je torens slapen allebei nog. Zet er een aan het werk.'],
        ask: { move: 'Rac1|Rfc1', good: ['Right, a rook belongs on the open file. Whoever gets there first decides what happens on it.', 'Precies, een toren hoort op de open lijn. Wie er het eerst staat, bepaalt wat er gebeurt.'] } },
      { fen: 'r1r3k1/pp3pp1/4p2p/3p4/3P4/4P3/PPR2PPP/2R3K1 b - - 0 1', marks: 'G:c1c2 G:c2c8', text: ['If your opponent wants the file too, double your rooks. The second rook takes back when the first one is traded, so you keep the file.', 'Wil je tegenstander de lijn ook, verdubbel dan je torens. De tweede slaat terug als de eerste geruild wordt, dus jij houdt de lijn.'] },
      { fen: 'r5k1/ppR2ppp/4p3/3p4/3P4/4P3/PP3PPP/6K1 b - - 0 1', marks: 'G:c7b7 G:c7f7', claim: 'w', text: ['The goal is the seventh rank. From c7 the rook hits the pawns on b7 and f7 and keeps the king on the back rank: White is better.', 'Het doel is de zevende rij. Vanaf c7 raakt de toren de pionnen op b7 en f7 en houdt hij de koning op de onderste rij: wit staat beter.'] },
      { fen: 'r4rk1/1R1R2pp/4p3/8/8/4P3/5PPP/6K1 w - - 0 1', marks: 'Y:b7 Y:d7', text: ['Two rooks on the seventh rank are a nightmare for the king. Finish it: it is mate in three.', 'Twee torens op de zevende rij zijn een nachtmerrie voor de koning. Maak het af: het is mat in drie.'],
        ask: { move: 'Rxg7+', good: ['[Rxg7+] and after [Kh8] comes [Rxh7+], then the other rook mates on g7.', '[Rxg7+] en na [Kh8] volgt [Rxh7+], waarna de andere toren mat geeft op g7.'] } },
    ],
    quiz: [
      { fen: 'r3r1k1/pp3ppp/2p5/3p4/3P4/2P5/PP3PPP/R3R1K1 w - - 0 1', text: ['Which file is open?', 'Welke lijn is open?'], options: [['The c-file', 'De c-lijn'], ['The d-file', 'De d-lijn'], ['The e-file', 'De e-lijn']], right: 2, why: ['There is no pawn on the e-file. On the c-file and the d-file there still are.', 'Op de e-lijn staat geen pion. Op de c-lijn en de d-lijn nog wel.'] },
      { fen: '5rk1/pp3ppp/4p3/3p4/3P4/4P3/PP3PPP/2R3K1 w - - 0 1', text: ['You own the open file. Where does your rook want to go?', 'De open lijn is van jou. Waar wil je toren naartoe?'], move: 'Rc7', why: ['On the seventh rank it attacks the pawn on b7 right away.', 'Op de zevende rij valt hij meteen pion b7 aan.'] },
      { fen: '2r2rk1/pp3ppp/4p3/3p4/3P4/4P3/PP3PPP/R1R3K1 w - - 0 1', text: ['Your opponent also has a rook on the open file. How do you make yours stronger?', 'Je tegenstander heeft ook een toren op de open lijn. Hoe maak je de jouwe sterker?'], options: [['Put the second rook on it too', 'De tweede toren er ook op zetten'], ['Move the rook away', 'De toren weghalen'], ['Push the a-pawn', 'De a-pion opspelen']], right: 0, why: ['Two rooks on one file protect each other, so a trade does not cost you the file.', 'Twee torens op één lijn dekken elkaar, dus een ruil kost je de lijn niet.'] },
    ],
  },
  {
    id: 'weak-squares', category: 'strategy', side: 'w', name: ['Weak squares and outposts', 'Zwakke velden en voorposten'],
    idea: ['Find the square no pawn can guard, and put a knight there.', 'Zoek het veld dat geen pion meer kan bewaken en zet er een paard op.'],
    steps: [
      { fen: HOLE, marks: 'Y:d5', claim: 'w', text: ['Black’s c-pawn is gone and the e-pawn has already passed, so no black pawn can ever guard d5. That is a weak square, and White is better because of it.', 'De zwarte c-pion is weg en de e-pion is al voorbij, dus geen zwarte pion kan d5 ooit nog bewaken. Dat is een zwak veld, en daardoor staat wit beter.'] },
      { marks: 'R:f6d5 Y:d5', text: ['One black piece still guards d5: the knight on f6. How do you get rid of it?', 'Eén zwart stuk bewaakt d5 nog: het paard op f6. Hoe raak je dat kwijt?'],
        ask: { move: 'Bxf6', good: ['[Bxf6] removes the guard. Next stop for your knight: d5.', '[Bxf6] haalt de bewaker weg. Volgende halte voor je paard: d5.'] } },
      { moves: 'Bxf6 Nd5', marks: 'G:d5 G:e4d5', claim: 'w', text: ['A knight on a weak square, supported by a pawn: that is an outpost. Nothing can chase it away cheaply, and White is better.', 'Een paard op een zwak veld, gesteund door een pion: dat heet een voorpost. Niets jaagt het goedkoop weg, en wit staat beter.'] },
      { fen: 'start', moves: 'd4 f5 g3 Nf6 Bg2 e6 Nf3 d5 O-O Bd6 c4 c6', marks: 'Y:e5 R:d5 R:f5', text: ['You create weak squares with your own pawn moves. Black put pawns on d5 and f5, and now no black pawn can cover e5 any more.', 'Zwakke velden maak je met je eigen pionzetten. Zwart zette pionnen op d5 en f5, en nu kan geen zwarte pion e5 nog bewaken.'] },
      { marks: 'Y:e5', text: ['You are White. Use that square right away.', 'Jij hebt wit. Gebruik dat veld meteen.'],
        ask: { move: 'Ne5', good: ['The knight stands proudly in the middle. If Black takes it, your pawn gets there instead.', 'Het paard staat trots in het midden. Slaat zwart het, dan komt jouw pion daar te staan.'] } },
    ],
    quiz: [
      { fen: OUTPOST, text: ['Which square can no black pawn guard any more?', 'Welk veld kan geen zwarte pion meer bewaken?'], options: [['c6', 'c6'], ['d5', 'd5'], ['f5', 'f5']], right: 1, why: ['The pawns on c5 and e5 have passed d5. The squares c6 and f5 are still covered by pawns on b7 and g6.', 'De pionnen op c5 en e5 zijn d5 al voorbij. De velden c6 en f5 worden nog gedekt door pionnen op b7 en g6.'] },
      { fen: OUTPOST, text: ['Put your knight on its outpost.', 'Zet je paard op zijn voorpost.'], move: 'Nd5', why: ['On d5 it is supported by two pawns, and no black pawn can chase it away.', 'Op d5 wordt het gesteund door twee pionnen, en geen zwarte pion kan het wegjagen.'] },
      { fen: HOLE, text: ['What makes a square weak?', 'Waardoor is een veld zwak?'], options: [['There is no piece on it', 'Er staat geen stuk op'], ['It is close to the king', 'Het ligt dicht bij de koning'], ['No pawn can guard it any more', 'Geen pion kan het nog bewaken']], right: 2, why: ['Pieces can guard it, but they have better things to do. Pawns are the cheapest guards.', 'Stukken kunnen het wel bewaken, maar die hebben beter werk te doen. Pionnen zijn de goedkoopste bewakers.'] },
    ],
  },
  {
    id: 'king-safety', category: 'strategy', side: 'w', name: ['King safety', 'Koningsveiligheid'], theme: 'kingsideAttack',
    idea: ['Keep your own king covered, and strike when the other one is not.', 'Houd je eigen koning beschut en sla toe als de andere dat niet is.'],
    steps: [
      { fen: 'start', moves: ITALIAN, marks: 'G:f2 G:g2 G:h2', text: ['After castling, three pawns stand in front of your king like a wall. As long as they stay put, you are hard to attack.', 'Na de rokade staan drie pionnen als een muur voor je koning. Zolang die blijven staan, ben je moeilijk aan te vallen.'] },
      { moves: 'h3 a6 g4', marks: 'R:g4 R:f4 R:h4', claim: 'b', text: ['This is what not to do. [g4] leaves f4 and h4 without pawn cover for good, and Black is already better.', 'Zo moet het dus niet. Na [g4] zijn f4 en h4 voorgoed zonder pionnendekking, en zwart staat al beter.'] },
      { fen: 'start', moves: 'e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6', marks: 'R:e8 B:e2e8', text: ['Black’s king is still in the middle, on the same file as your queen. Which knight move uses that?', 'De zwarte koning staat nog in het midden, op dezelfde lijn als jouw dame. Welke paardzet maakt daar gebruik van?'],
        ask: { move: 'Nc6+', good: ['Check from the queen, and the knight hits the queen on d8. That is the price of a king on an open file.', 'Schaak van de dame, en het paard raakt de dame op d8. Dat is de prijs van een koning op een open lijn.'] } },
      { fen: 'start', moves: DRAGON, marks: 'G:h2h5 G:g2g4', text: ['The kings castled to opposite sides. Now White can throw the g- and h-pawns forward, because they no longer protect White’s own king.', 'De koningen rokeerden naar verschillende kanten. Nu kan wit de g- en h-pion naar voren gooien, want die beschermen de eigen koning niet meer.'] },
      { fen: 'rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 8', marks: 'Y:h7 R:g8', text: ['No black knight on f6 to protect the king, and your pieces are ready. Which sacrifice opens the door?', 'Geen zwart paard op f6 om de koning te beschermen, en jouw stukken staan klaar. Welk offer opent de deur?'],
        ask: { move: 'Bxh7+', good: ['[Bxh7+] and after [Kxh7] comes [Ng5+], with the queen joining on h5. Without a knight on f6 Black cannot hold it.', '[Bxh7+] en na [Kxh7] volgt [Ng5+], waarna de dame op h5 meedoet. Zonder paard op f6 houdt zwart dat niet.'] } },
    ],
    quiz: [
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 c3 d6', text: ['Your king is still in the middle. Bring it to safety.', 'Je koning staat nog in het midden. Breng hem in veiligheid.'], move: 'O-O', why: ['The king goes behind its pawns and the rook joins the game: two jobs in one move.', 'De koning gaat achter zijn pionnen en de toren doet mee: twee klussen in één zet.'] },
      { fen: 'start', moves: ITALIAN, text: ['Which pawn move weakens your king the most?', 'Welke pionzet verzwakt je koning het meest?'], options: [['[g4]', '[g4]'], ['[b4]', '[b4]'], ['[a4]', '[a4]']], right: 0, why: ['The g-pawn is part of the wall in front of your king. Once it has moved, it never comes back.', 'De g-pion hoort bij de muur voor je koning. Is hij eenmaal weg, dan komt hij nooit meer terug.'] },
      { fen: 'start', moves: DRAGON, text: ['The kings are on opposite sides. What is the usual plan?', 'De koningen staan aan verschillende kanten. Wat is het gewone plan?'], options: [['Trade all pieces', 'Alle stukken ruilen'], ['Push the pawns in front of your own king', 'De pionnen voor je eigen koning opspelen'], ['Push pawns towards the enemy king', 'Pionnen naar de vijandelijke koning opspelen']], right: 2, why: ['It is a race: whoever opens lines near the other king first gets the attack.', 'Het is een race: wie het eerst lijnen opent bij de andere koning, krijgt de aanval.'] },
    ],
  },
  {
    id: 'space', category: 'strategy', side: 'w', name: ['Space and the centre', 'Ruimte en het centrum'],
    idea: ['From the middle your pieces reach everything.', 'Vanuit het midden kunnen je stukken overal bij.'],
    steps: [
      { fen: TWO_KNIGHTS, marks: 'G:d5 R:a1 Y:b3 Y:c2', text: ['Count the squares: the knight on d5 reaches eight, the one in the corner only two. That is why everybody fights for the centre.', 'Tel de velden: het paard op d5 heeft er acht, dat in de hoek maar twee. Daarom vecht iedereen om het centrum.'] },
      { fen: 'start', moves: 'e4 d6 d4 Nf6 Nc3 g6', marks: 'G:d4 G:e4', claim: 'w', text: ['Two pawns next to each other in the centre give your pieces room behind them. White is a bit better here.', 'Twee pionnen naast elkaar in het centrum geven je stukken daarachter ruimte. Wit staat hier iets beter.'] },
      { fen: 'start', moves: 'e4 Nf6', marks: 'R:f6e4', text: ['The knight attacks your pawn. Can you take space and win time at once?', 'Het paard valt je pion aan. Kun je ruimte pakken en tegelijk tijd winnen?'],
        ask: { move: 'e5', good: ['[e5] gains space and the knight has to move again. That is called winning a tempo.', '[e5] pakt ruimte en het paard moet opnieuw weg. Dat heet een tempo winnen.'] } },
      { fen: 'start', moves: 'e4 d5 exd5 Qxd5 Nc3', marks: 'G:c3d5', text: ['The same idea with a piece: [Nc3] develops and chases the queen. You made a useful move, Black has to make another queen move.', 'Hetzelfde idee met een stuk: [Nc3] ontwikkelt en jaagt de dame weg. Jij deed een nuttige zet, zwart moet nog een keer met de dame spelen.'] },
      { fen: 'start', moves: `${CHAIN} Bb5 Bxb5+ Qxb5`, side: 'b', marks: 'Y:e5 Y:d4', text: ['Are you the one with less space? Then trade a few pieces, as Black did here: the fewer pieces you have, the less you get in your own way.', 'Heb jij juist minder ruimte? Ruil dan een paar stukken, zoals zwart hier deed: hoe minder stukken, hoe minder je jezelf in de weg loopt.'] },
    ],
    quiz: [
      { fen: TWO_KNIGHTS, text: ['Where does a knight usually control the most squares?', 'Waar bewaakt een paard meestal de meeste velden?'], options: [['On the edge', 'Aan de rand'], ['In the centre', 'In het centrum'], ['Next to its own king', 'Naast de eigen koning']], right: 1, why: ['In the centre it reaches up to eight squares, on the edge at most four.', 'In het centrum heeft het tot acht velden, aan de rand hooguit vier.'] },
      { fen: 'start', moves: 'e4 e5 Nf3 d6', text: ['Black plays it quietly. Take the centre.', 'Zwart doet het rustig aan. Pak het centrum.'], move: 'd4', why: ['[d4] attacks e5 and opens the way for your bishop.', '[d4] valt e5 aan en opent de weg voor je loper.'] },
      { fen: 'start', moves: CHAIN, side: 'b', text: ['You have less space than your opponent. What helps?', 'Je hebt minder ruimte dan je tegenstander. Wat helpt?'], options: [['Trading a few pieces', 'Een paar stukken ruilen'], ['Keeping every piece', 'Alle stukken houden'], ['Moving the king to the centre', 'De koning naar het midden brengen']], right: 0, why: ['With fewer pieces you need less room. The side with more space likes to keep them on.', 'Met minder stukken heb je minder plek nodig. Wie meer ruimte heeft, houdt ze juist graag op het bord.'] },
    ],
  },
  {
    id: 'worst-piece', category: 'strategy', side: 'w', name: ['Improve your worst piece', 'Je slechtste stuk verbeteren'],
    idea: ['No tactics and no idea? Then this question always works.', 'Geen tactiek en geen idee? Dan werkt deze vraag altijd.'],
    steps: [
      { fen: 'start', moves: LONDON, marks: 'Y:a1 Y:f3', text: ['Nothing is hanging and nobody is attacking. Then ask yourself: which of my pieces could do more than it does now?', 'Er hangt niets en niemand valt aan. Vraag jezelf dan af: welk stuk van mij kan meer doen dan het nu doet?'] },
      { marks: 'Y:f3', text: ['The knight on f3 is fine, but there is a better square right in the middle. Where?', 'Het paard op f3 staat prima, maar er is een beter veld midden op het bord. Waar?'],
        ask: { move: 'Ne5', good: ['On e5 it is supported by a pawn and a bishop, and it looks at f7 and c6.', 'Op e5 wordt het gesteund door een pion en een loper, en het kijkt naar f7 en c6.'] } },
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7 Nbd2 h6 Nf1 Re8 Ng3', marks: 'G:b1d2 G:d2f1 G:f1g3', text: ['Sometimes a piece needs a few moves. White’s knight went from b1 via d2 and f1 to g3, where it helps near the black king.', 'Soms heeft een stuk een paar zetten nodig. Het witte paard ging van b1 via d2 en f1 naar g3, waar het helpt bij de zwarte koning.'] },
      { fen: '6k1/pp3ppp/8/3p4/8/4P3/PP3PPP/6K1 w - - 0 1', marks: 'Y:g1', text: ['Queens and rooks are gone. Which piece is doing nothing now?', 'De dames en torens zijn weg. Welk stuk doet nu niets?'],
        ask: { move: 'Kf1', good: ['Your king. In the endgame it is a strong piece, so bring it to the centre.', 'Je koning. In het eindspel is dat een sterk stuk, dus breng hem naar het centrum.'] } },
      { fen: '6k1/pp1b1ppp/4p3/3pP3/3P4/3B4/PP3PPP/6K1 b - - 0 1', side: 'b', marks: 'G:d7a4 R:d7', text: ['The bad bishop on d7 does nothing, but via a4 it gets outside its own pawns. Look for the way out instead of complaining.', 'De slechte loper op d7 doet niets, maar via a4 komt hij buiten zijn eigen pionnen. Zoek de uitweg in plaats van te klagen.'] },
    ],
    quiz: [
      { fen: IN_THE_CORNER, text: ['Which white piece needs help first?', 'Welk wit stuk heeft het eerst hulp nodig?'], options: [['The rook on c1', 'De toren op c1'], ['The knight on c3', 'Het paard op c3'], ['The knight on a1', 'Het paard op a1']], right: 2, why: ['The rook has an open file and the knight on c3 looks at the centre. The one in the corner does nothing.', 'De toren heeft een open lijn en het paard op c3 kijkt naar het centrum. Dat in de hoek doet niets.'] },
      { fen: IN_THE_CORNER, text: ['Then bring that piece back into the game.', 'Breng dat stuk dan terug in het spel.'], move: 'Nb3|Nc2', why: ['From there it can jump on. One move out of the corner already makes a difference.', 'Vandaar kan het verder springen. Eén zet uit de hoek scheelt al veel.'] },
      { fen: 'start', moves: LONDON, text: ['You see no checks, captures or threats. What do you do?', 'Je ziet geen schaak, geen slagzet en geen dreiging. Wat doe je?'], options: [['Improve your worst piece', 'Je slechtste stuk verbeteren'], ['Push a pawn near your king', 'Een pion bij je koning opspelen'], ['Wait for your opponent to slip', 'Wachten tot je tegenstander een fout maakt']], right: 0, why: ['That almost never hurts, and your position gets better every move.', 'Dat kan bijna nooit kwaad, en je stelling wordt elke zet beter.'] },
    ],
  },
  {
    id: 'trading', category: 'strategy', side: 'w', name: ['Trading when you are ahead', 'Ruilen als je voor staat'],
    idea: ['Ahead: trade pieces. Behind: trade pawns.', 'Voor: ruil stukken. Achter: ruil pionnen.'],
    steps: [
      { fen: PIECE_UP, claim: 'w+', marks: 'G:f3', text: ['White is a whole knight up and winning. Now trade pieces, not pawns: the fewer pieces remain, the more the extra one counts.', 'Wit heeft een heel paard meer en staat gewonnen. Ruil nu stukken, geen pionnen: hoe minder stukken er over zijn, hoe zwaarder het extra stuk telt.'] },
      { fen: '3q1rk1/ppp2ppp/8/8/8/3Q1N2/PPP2PPP/5RK1 w - - 0 1', text: ['You are a knight ahead. What is the simplest way to make your life easy?', 'Je staat een paard voor. Wat is de simpelste manier om het jezelf makkelijk te maken?'],
        ask: { move: 'Qxd8', good: ['Queens off, and Black has no attack left. Your extra knight does the rest.', 'Dames eraf, en zwart heeft geen aanval meer. Je extra paard doet de rest.'] } },
      { fen: '3r2k1/5pp1/7p/8/1P6/8/5PPP/3R2K1 w - - 0 1', marks: 'G:b4b8', text: ['You have one extra pawn, and it is a passed pawn. Keep the rooks on or trade them?', 'Je hebt één pion meer, en het is een vrijpion. Torens houden of ruilen?'],
        ask: { move: 'Rxd8+', good: ['Trade! Without rooks nothing can catch your b-pawn in time.', 'Ruilen! Zonder torens haalt niets je b-pion nog op tijd in.'] } },
      { fen: '8/8/8/4k1p1/7P/4NK2/8/8 b - - 0 1', side: 'b', marks: 'R:h4', text: ['Now you are behind: a whole knight. But a knight alone cannot give mate, so what do you get rid of?', 'Nu sta jij achter: een heel paard. Maar een paard alleen kan geen mat geven, dus wat ruim je op?'],
        ask: { move: 'gxh4', good: ['The last white pawn is gone, so it is a draw. When you are behind, trade pawns.', 'De laatste witte pion is weg, dus het is remise. Sta je achter, ruil dan pionnen.'] } },
      { fen: OPPOSITE, marks: 'Y:e6 R:e5', claim: '=', text: ['One exception: bishops on opposite colours. Black’s king sits on a light square where White’s bishop never comes, so despite the extra pawn this is a draw.', 'Eén uitzondering: lopers van ongelijke kleur. De zwarte koning staat op een wit veld waar de witte loper nooit komt, dus ondanks de pion meer is dit remise.'] },
    ],
    quiz: [
      { fen: PIECE_UP, text: ['You are a piece ahead. What do you like to trade?', 'Je staat een stuk voor. Wat ruil je graag?'], options: [['Pawns', 'Pionnen'], ['Pieces', 'Stukken'], ['Nothing at all', 'Helemaal niets']], right: 1, why: ['Pieces, because then your extra one decides. Keep pawns, because you want to promote one later.', 'Stukken, want dan beslist jouw extra stuk. Houd pionnen, want daar wil je er later een van laten promoveren.'] },
      { fen: '6k1/pppq1pp1/7p/8/8/5N2/PPPQ1PPP/6K1 w - - 0 1', text: ['You are a knight ahead. Make it simple.', 'Je staat een paard voor. Maak het simpel.'], move: 'Qxd7', why: ['Here the queen is even free: nobody protects it. Always look twice before you trade.', 'Hier is de dame zelfs gratis: niemand dekt haar. Kijk altijd twee keer voordat je ruilt.'] },
      { fen: OPPOSITE, text: ['White is a pawn up, with bishops on opposite colours. What is the result with good play?', 'Wit heeft een pion meer, met lopers van ongelijke kleur. Wat wordt het bij goed spel?'], options: [['White wins', 'Wit wint'], ['Black wins', 'Zwart wint'], ['A draw', 'Remise']], right: 2, claim: '=', why: ['The king on e6 can never be driven away, because White’s bishop cannot reach light squares.', 'De koning op e6 is nooit te verjagen, want de witte loper kan niet op witte velden komen.'] },
    ],
  },
  {
    id: 'making-a-plan', category: 'strategy', side: 'w', name: ['Making a plan', 'Een plan maken'],
    idea: ['Three questions that always give you a plan.', 'Drie vragen die je altijd een plan opleveren.'],
    steps: [
      { fen: 'start', moves: CARLSBAD, text: ['The opening is over, and now you need a plan. Ask three questions: are the kings safe, where are the weak spots, and which piece can do more?', 'De opening is voorbij, en nu heb je een plan nodig. Stel drie vragen: staan de koningen veilig, waar zitten zwakke plekken, en welk stuk kan meer?'] },
      { marks: 'G:g1 G:g8', text: ['Question one: both kings are safe behind their pawns. So there is no quick attack, and you have time for a slow plan.', 'Vraag één: beide koningen staan veilig achter hun pionnen. Er is dus geen snelle aanval, en je hebt tijd voor een rustig plan.'] },
      { marks: 'G:b2b5 R:c6 R:b7', text: ['Question two: on the queenside you can push the b-pawn to b5. If it is traded on c6, Black keeps a weak pawn there.', 'Vraag twee: op de damevleugel kun je de b-pion naar b5 spelen. Wordt er op c6 geruild, dan houdt zwart daar een zwakke pion over.'] },
      { marks: 'G:b2b5', text: ['Question three: which rook move supports that plan?', 'Vraag drie: welke torenzet steunt dat plan?'],
        ask: { move: 'Rab1', good: ['The rook backs up the b-pawn. Now your moves belong together, and that is a plan.', 'De toren steunt de b-pion. Nu horen je zetten bij elkaar, en dat is een plan.'] } },
      { moves: 'a5 a3 g6 b4 axb4 axb4', marks: 'G:b4b5 R:c6', text: ['Black tries to stop it, White carries on: [b5] is next. Do check every few moves whether your plan still fits.', 'Zwart probeert het te stoppen, wit gaat door: straks komt [b5]. Kijk wel om de paar zetten of je plan nog klopt.'] },
    ],
    quiz: [
      { fen: 'start', moves: CARLSBAD, text: ['What do you check before you work on your plan?', 'Waar kijk je naar voordat je aan je plan werkt?'], options: [['Checks, captures and threats', 'Schaaks, slagzetten en dreigingen'], ['Only your own king', 'Alleen je eigen koning'], ['How much time is left', 'Hoeveel tijd je nog hebt']], right: 0, why: ['A plan is only worth something if you don’t lose a piece along the way. So every move starts with that check.', 'Een plan is pas iets waard als je onderweg geen stuk verliest. Dus elke zet begint met die controle.'] },
      { fen: MINORITY, text: ['Carry out the plan with the b-pawn.', 'Voer het plan met de b-pion uit.'], move: 'b5', why: ['[b5] attacks c6. After a trade there, c6 or b7 stays behind as a target.', '[b5] valt c6 aan. Na een ruil daar blijft c6 of b7 als doelwit over.'] },
      { fen: MINORITY, text: ['What does White hope to get from pushing the b-pawn?', 'Wat hoopt wit te bereiken door de b-pion op te spelen?'], options: [['A quick mate', 'Snel mat'], ['A weak black pawn to attack', 'Een zwakke zwarte pion om aan te vallen'], ['A draw', 'Remise']], right: 1, why: ['One white pawn makes trouble for two black ones. The weakness that remains is your target for the rest of the game.', 'Eén witte pion maakt het twee zwarte lastig. De zwakte die overblijft is je doelwit voor de rest van de partij.'] },
    ],
  },
]
