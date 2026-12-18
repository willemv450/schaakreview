import type { Opening } from './types'

export const BLACK: Opening[] = [
  {
    id: 'carokann', name: ['Caro-Kann', 'Caro-Kann'], side: 'b', match: /Caro Kann/, puzzles: 'Caro-Kann_Defense',
    idea: ['Solid against e4: c6 supports d5, and your light-squared bishop usually gets out.', 'Stevig tegen e4: met c6 steun je d5, en je witveldige loper komt vaak gewoon naar buiten.'],
    plans: [
      ['Bishop out first, then e6. The other way round it stays locked in.', 'Eerst de loper naar buiten, dan e6. Andersom blijft hij opgesloten.'],
      ['If White pushes e5, attack the centre with c5.', 'Duwt wit door naar e5, val het centrum dan aan met c5.'],
      ['Trading your bishop for a knight is fine: your pawns on c6, d5 and e6 stand firm.', 'Je loper ruilen voor een paard is prima: je pionnen op c6, d5 en e6 staan stevig.'],
    ],
    lines: [
      { name: ['Advance Variation with Bf5', 'Doorschuifvariant met Lf5'], moves: 'e4 c6 {Prepares d5. | Bereidt d5 voor.} d4 d5 {Challenges e4. | Daagt e4 uit.} e5 Bf5 {Get the bishop out before you play e6. | De loper naar buiten voordat je e6 speelt.} Nf3 e6 {Now your centre is solid. | Nu staat je centrum stevig.} Be2 c5 {Attack White’s pawns at d4. | Val de witte pionnen aan bij d4.} O-O Nc6 {Even more pressure on d4. | Nog meer druk op d4.}' },
      { name: ['Advance Variation with c5', 'Doorschuifvariant met c5'], moves: 'e4 c6 {Prepares d5. | Bereidt d5 voor.} d4 d5 {Challenges e4. | Daagt e4 uit.} e5 c5 {Attack the centre right away. | Val het centrum meteen aan.} dxc5 e6 {Win the pawn back calmly. With d4 you would only lose pawns. | Rustig de pion terugwinnen. Met d4 raak je juist pionnen kwijt.} Be3 Nd7 {Attacks c5. | Valt c5 aan.} Bb5 Qc7 {Another attacker on c5 and e5. | Nog een aanvaller op c5 en e5.} Nf3 Bxc5 {Pawn back. | Pion terug.}' },
      { name: ['Exchange Variation', 'Ruilvariant'], moves: 'e4 c6 {Prepares d5. | Bereidt d5 voor.} d4 d5 {Challenges e4. | Daagt e4 uit.} exd5 cxd5 {Recapture with the c-pawn. | Sla terug met de c-pion.} Bd3 Nc6 {Attacks d4. | Valt d4 aan.} c3 Nf6 {Develops. | Ontwikkelt.} Bf4 Bg4 {The bishop comes out actively. | De loper komt actief naar buiten.} Qb3 Qd7 {Defends b7. | Dekt b7.}' },
      { name: ['Main line', 'Hoofdvariant'], moves: 'e4 c6 {Prepares d5. | Bereidt d5 voor.} d4 d5 {Challenges e4. | Daagt e4 uit.} Nc3 dxe4 {Trades in the centre. | Ruilt in het centrum.} Nxe4 Bf5 {Develops and attacks the knight. | Ontwikkelt en valt het paard aan.} Ng3 Bg6 {The bishop retreats to safety. | De loper gaat veilig terug.} h4 h6 {Gives the bishop a retreat square. | Geeft de loper een vluchtveld.} Nf3 Nd7 {Prevents Ne5. | Voorkomt Pe5.}' },
      { name: ['Two Knights Variation', 'Tweepaardenvariant'], moves: 'e4 c6 {Prepares d5. | Bereidt d5 voor.} Nf3 d5 {Challenges e4. | Daagt e4 uit.} Nc3 Bg4 {Pins the knight. | Penning van het paard.} h3 Bxf3 {Trade: your position stays solid. | Ruil: je stelling blijft stevig.} Qxf3 e6 {Supports d5 and opens the other bishop. | Steunt d5 en opent de andere loper.}' },
    ],
    traps: [
      { name: ['Smothered mate on d6', 'Stikmat op d6'], wrong: 'Ngf6', moves: 'e4 c6 {Prepares d5. | Bereidt d5 voor.} d4 d5 {Challenges e4. | Daagt e4 uit.} Nc3 dxe4 {Trades in the centre. | Ruilt in het centrum.} Nxe4 Nd7 {Prepares Ngf6. | Bereidt Pgf6 voor.} Qe2 Ndf6 {This knight, not the other one. After Ngf6 it is mate with Nd6, because your e-pawn is pinned. | Dit paard, niet het andere. Na Pgf6 is het mat met Pd6, want je e-pion is gepend.}' },
    ],
    quiz: ['0:Bf5', '1:e6', 'v0:Ndf6'],
  },
  {
    id: 'carokann-zij', name: ['Caro-Kann: sidelines', 'Caro-Kann: zijvarianten'], side: 'b', match: /Caro Kann Defense (Breyer|Hillbilly)/, first: /^e4 c6 (?!d4|Nf3|Nc3)/, puzzles: 'Caro-Kann_Defense',
    idea: ['White skips d4 and plays Bc4, d3 or the queen. Your answer stays the same: d5.', 'Wit slaat d4 over en speelt Lc4, d3 of de dame. Jouw antwoord blijft hetzelfde: d5.'],
    plans: [
      ['Always answer with d5. If the bishop is on c4, it has to move again.', 'Antwoord altijd met d5. Staat de loper op c4, dan moet hij nog een keer zetten.'],
      ['After exd5 you recapture with the c-pawn. That frees c6 for your knight.', 'Na exd5 sla je terug met de c-pion. Dan komt c6 vrij voor je paard.'],
      ['White has not taken any space, so your bishop can come out to g4 or f5 right away.', 'Wit heeft geen ruimte gepakt, dus je loper kan meteen naar g4 of f5.'],
    ],
    lines: [
      { name: ['Bc4, then back to b3', 'Lc4 en dan terug naar b3'], moves: 'e4 c6 {Prepares d5. | Bereidt d5 voor.} Bc4 d5 {Attacks the bishop at once. | Valt meteen de loper aan.} exd5 cxd5 {Attacks the bishop again. | Valt de loper nog een keer aan.} Bb3 Nf6 {Develops and protects d5. | Ontwikkelt en dekt d5.} d4 Nc6 {Attacks d4. | Valt d4 aan.} Nf3 Bg4 {Pins the knight that protects d4. | Pent het paard dat d4 dekt.} c3 e6 {Solid. All your pieces can come out. | Stevig. Al je stukken kunnen naar buiten.}' },
      { name: ['Bc4, then check on b5', 'Lc4 en dan schaak op b5'], moves: 'e4 c6 {Prepares d5. | Bereidt d5 voor.} Bc4 d5 {Attacks the bishop. | Valt de loper aan.} exd5 cxd5 {Recapture with a tempo. | Terugslaan met tempowinst.} Bb5+ Nc6 {Blocks the check and develops. | Blokkeert het schaak en ontwikkelt.} d4 Nf6 {Develops. | Ontwikkelt.} Nf3 Bg4 {The bishop comes out before you play e6. | De loper gaat naar buiten voordat je e6 speelt.} O-O e6 {Your king can castle next. | Hierna kan je koning rokeren.}' },
      { name: ['White plays d3', 'Wit speelt d3'], moves: 'e4 c6 {Prepares d5. | Bereidt d5 voor.} d3 d5 {Take your share of the centre. | Pak je deel van het centrum.} Nd2 e5 {White plays quietly, so you take the whole centre. | Wit speelt rustig, dus jij pakt het hele centrum.} Ngf3 Bd6 {Protects e5. | Dekt e5.} g3 Nf6 {Develops and attacks e4. | Ontwikkelt en valt e4 aan.} Bg2 O-O {King safe. | Koning veilig.} O-O Re8 {The rook supports e5. | De toren steunt e5.}' },
      { name: ['Early queen to f3', 'Vroege dame naar f3'], moves: 'e4 c6 {Prepares d5. | Bereidt d5 voor.} Qf3 d5 {Don’t be scared of the queen, just take the centre. | Laat je niet bang maken door de dame, pak het centrum.} exd5 cxd5 {Recapture with the pawn. | Sla terug met de pion.} Nc3 Nf6 {Protects d5. | Dekt d5.} d4 Nc6 {Attacks d4, because the queen no longer protects it. | Valt d4 aan, want de dame dekt die niet meer.}' },
    ],
    traps: [
      { name: ['Scholar’s Mate runs into d5', 'Herdersmat loopt vast op d5'], moves: 'e4 c6 {Prepares d5. | Bereidt d5 voor.} Qf3 d5 {Closes the road to f7 for a bishop on c4. | Sluit de weg naar f7 voor een loper op c4.} Bc4 dxc4 {The bishop was not protected. Take it: f7 is safe, because your king guards it. | De loper stond niet gedekt. Sla hem: f7 is veilig, want je koning dekt die.}' },
    ],
    quiz: ['0:Bg4', '2:e5', 'v0:dxc4'],
  },
  {
    id: 'e5', name: ['Classical with e5', 'Klassiek met e5'], side: 'b', match: /Italian|Giuoco|Two Knights Defense|Ruy Lopez|Kings Pawn|Scotch|Four Knights|Wayward|Scholar/, puzzles: 'Italian_Game',
    idea: ['The most honest answer to e4: an equal share of the centre and quick development.', 'Het eerlijkste antwoord op e4: een gelijk deel van het centrum en vlot ontwikkelen.'],
    plans: [
      ['Every move has a job: protect e5, develop a piece, or get your king safe.', 'Elke zet heeft een taak: e5 dekken, een stuk ontwikkelen, of je koning veilig zetten.'],
      ['When a bishop on c4 and a knight on g5 both look at f7, answer with d5.', 'Kijken een loper op c4 en een paard op g5 allebei naar f7, antwoord dan met d5.'],
      ['Before every move, ask what White threatens on f7.', 'Vraag je voor elke zet af wat wit op f7 dreigt.'],
    ],
    lines: [
      { name: ['Against Scholar’s Mate', 'Tegen herdersmat'], moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Qh5 Nc6 {Defends e5. Never play g6 here, because then e5 falls with check. | Dekt e5. Speel hier nooit g6, want dan valt e5 met schaak.} Bc4 g6 {Stops mate on f7 and chases the queen away. | Stopt mat op f7 en jaagt de dame weg.} Qf3 Nf6 {Blocks the f-file. You are further developed. | Blokkeert de f-lijn. Jij bent verder ontwikkeld.}' },
      { name: ['Against the Italian', 'Tegen Italiaans'], moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Nf3 Nc6 {Defends e5. | Dekt e5.} Bc4 Bc5 {Same plan, other side. | Zelfde plan, andere kant.} c3 Nf6 {Attacks e4. | Valt e4 aan.} d3 d6 {Defends e5 and opens the bishop. | Dekt e5 en opent de loper.} O-O O-O {King safe. | Koning veilig.}' },
      { name: ['Against Ng5', 'Tegen Pg5'], moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Nf3 Nc6 {Defends e5. | Dekt e5.} Bc4 Nf6 {Attacks e4. | Valt e4 aan.} Ng5 d5 {Cuts off the bishop’s path to f7. | Onderbreekt de loper naar f7.} exd5 Na5 {Don’t recapture with the knight: attack the bishop instead. | Niet terugslaan met het paard, maar de loper aanvallen.} Bb5+ c6 {Blocks the check. | Blokkeert het schaak.} dxc6 bxc6 {You are a pawn down, but you develop quickly. | Je hebt een pion minder, maar vlotte ontwikkeling.}' },
      { name: ['Against the Ruy Lopez', 'Tegen Spaans'], moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Nf3 Nc6 {Defends e5. | Dekt e5.} Bb5 a6 {Asks the bishop what it wants. | Vraagt de loper wat hij wil.} Ba4 Nf6 {Attacks e4. | Valt e4 aan.} O-O Be7 {Prepares castling. | Bereidt de rokade voor.} Re1 b5 {Now you had to protect e5: chase the bishop away. | Nu moest je e5 beschermen: jaag de loper weg.} Bb3 d6 {Defends e5 solidly. | Dekt e5 stevig.}' },
    ],
    traps: [
      { name: ['Catch the bishop', 'Vang de loper'], moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Nf3 Nc6 {Defends e5. | Dekt e5.} Bb5 a6 {Asks the bishop what it wants. | Vraagt de loper wat hij wil.} Ba4 d6 {Defends e5. | Dekt e5.} d4 b5 {Chases the bishop. | Jaagt de loper op.} Bb3 Nxd4 {Trade first. | Eerst ruilen.} Nxd4 exd4 {Now the queen is invited to d4. | Nu wordt de dame uitgenodigd op d4.} Qxd4 c5 {Attacks the queen and closes in on the bishop. | Valt de dame aan en sluit de loper in.} Qd5 Be6 {Saves the rook and attacks the queen. | Redt de toren en valt de dame aan.} Qc6+ Bd7 {Blocks the check and attacks again. | Blokkeert het schaak en valt weer aan.} Qd5 c4 {The bishop on b3 has no way out. | De loper op b3 kan nergens meer heen.}' },
    ],
    quiz: ['0:g6', '2:d5', 'v0:c5'],
  },
  {
    id: 'vroege-dame', name: ['e5 against an early queen', 'e5 tegen een vroege dame'], side: 'b', match: /Wayward|Speers|^Kings Pawn Opening$/, first: /^e4 e5 Q/, puzzles: 'opening',
    idea: ['White comes out with the queen on move two. Protect what is under attack, then win time by attacking it.', 'Wit komt op zet twee al met de dame. Dek wat aangevallen staat en win daarna tijd door haar aan te vallen.'],
    plans: [
      ['Ask first: what does the queen attack? Usually e5 and f7.', 'Vraag eerst: wat valt de dame aan? Meestal e5 en f7.'],
      ['Then develop with an attack on the queen. Each time it has to move, you win a move.', 'Ontwikkel daarna met een aanval op de dame. Elke keer dat ze weg moet, win jij een zet.'],
      ['Castle quickly. Once your king is safe, a queen without helpers can do little.', 'Rokeer snel. Staat je koning veilig, dan kan een dame zonder hulp weinig doen.'],
    ],
    lines: [
      { name: ['Qh5, all the way to castling', 'Dh5, helemaal tot de rokade'], moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Qh5 Nc6 {Protects e5. | Dekt e5.} Bc4 g6 {Stops the mate on f7. | Stopt het mat op f7.} Qf3 Nf6 {Blocks the f-file again. | Sluit de f-lijn weer.} Ne2 Bg7 {The bishop fits nicely behind the pawn on g6. | De loper past mooi achter de pion op g6.} d3 d6 {Protects e5 and opens your other bishop. | Dekt e5 en opent je andere loper.} h3 O-O {King safe, and White still has to castle. | Koning veilig, en wit moet nog rokeren.}' },
      { name: ['Qf3 with Bc4', 'Df3 met Lc4'], moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Qf3 Nf6 {Closes the f-file before anything happens. | Sluit de f-lijn voordat er iets gebeurt.} Bc4 Nc6 {Protects e5 and looks at d4. | Dekt e5 en kijkt naar d4.} Ne2 d6 {Opens the way for your bishop to g4. | Opent de weg voor je loper naar g4.} d3 Bg4 {Attacks the queen and wins a move. | Valt de dame aan en wint een zet.}' },
      { name: ['Your gambit: Qh5 Nf6', 'Jouw gambiet: Dh5 Pf6'], gambit: true, moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Qh5 Nf6 {Gives up e5 for quick development. Stockfish prefers Nc6, but this is playable too. | Geeft e5 op voor vlotte ontwikkeling. Stockfish speelt liever Pc6, maar dit kan ook.} Qxe5+ Be7 {Develops and blocks the check. | Ontwikkelt en blokkeert het schaak.} Nc3 Nc6 {Attacks the queen. | Valt de dame aan.} Qf4 d5 {Open the centre while White has only the queen and a knight out. | Open het centrum terwijl wit alleen de dame en een paard in het spel heeft.}' },
    ],
    traps: [
      { name: ['Mate on f7', 'Mat op f7'], wrong: 'Nf6', moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Qh5 Nc6 {Protects e5. | Dekt e5.} Bc4 g6 {Look at f7 first. If you attack the queen with Nf6, it is mate on f7. | Kijk eerst naar f7. Val je de dame aan met Pf6, dan is het mat op f7.}' },
      { name: ['The fork on e5', 'De vork op e5'], wrong: 'g6', moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Qh5 Nc6 {First protect e5. After g6 White takes on e5 with check and your rook on h8 falls. | Dek eerst e5. Na g6 slaat wit op e5 met schaak en valt je toren op h8.}' },
    ],
    quiz: ['0:O-O', '1:Bg4', 'v0:g6'],
  },
  {
    id: 'petroff', name: ['Petroff', 'Petroff'], side: 'b', match: /Petrov/, first: /^e4 e5 Nf3 Nf6/, puzzles: 'opening',
    idea: ['Instead of protecting e5 you attack e4. Solid, as long as you take in the right order.', 'In plaats van e5 te dekken val je e4 aan. Stevig, zolang je in de goede volgorde slaat.'],
    plans: [
      ['After Nxe5 you first play d6. Only when the knight is gone do you take on e4.', 'Na Pxe5 speel je eerst d6. Pas als het paard weg is, sla je op e4.'],
      ['The e-file often opens, so castle early.', 'De e-lijn gaat vaak open, dus rokeer vroeg.'],
      ['Put a pawn on d5. It supports your knight on e4 and gives your bishops room.', 'Zet een pion op d5. Die steunt je paard op e4 en geeft je lopers ruimte.'],
    ],
    lines: [
      { name: ['Main line', 'Hoofdvariant'], moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Nf3 Nf6 {Attacks e4 instead of protecting e5. | Valt e4 aan in plaats van e5 te dekken.} Nxe5 d6 {First chase the knight away. | Jaag eerst het paard weg.} Nf3 Nxe4 {Now you can safely take back. | Nu kun je veilig terugslaan.} d4 d5 {Supports the knight. | Steunt het paard.} Bd3 Nc6 {Attacks d4. | Valt d4 aan.} O-O Be7 {Prepares castling. | Bereidt de rokade voor.} c4 Nb4 {Attacks the bishop that bothers your knight. | Valt de loper aan die je paard lastigvalt.}' },
      { name: ['White protects with Nc3', 'Wit dekt met Pc3'], moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Nf3 Nf6 {Attacks e4. | Valt e4 aan.} Nc3 Nc6 {Now protect e5 after all. | Nu toch e5 dekken.} Bb5 Bb4 {The same move for you. | Dezelfde zet voor jou.} O-O O-O {King safe. | Koning veilig.} d3 d6 {Protects e5 and opens your bishop. The position is equal. | Dekt e5 en opent je loper. De stelling is gelijk.}' },
      { name: ['White plays d4', 'Wit speelt d4'], moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Nf3 Nf6 {Attacks e4. | Valt e4 aan.} d4 Nxe4 {Take it, e4 was unprotected. | Sla hem, e4 stond ongedekt.} Bd3 d5 {Supports the knight. | Steunt het paard.} Nxe5 Nd7 {Offers a trade of White’s best piece. | Biedt ruil aan van het beste stuk van wit.} Nxd7 Bxd7 {Recapture and develop in one go. | Terugslaan en ontwikkelen in één keer.} O-O Bd6 {Your bishop looks at h2. Castling is next. | Je loper kijkt naar h2. Hierna rokeer je.}' },
      { name: ['White plays Bc4', 'Wit speelt Lc4'], moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Nf3 Nf6 {Attacks e4. | Valt e4 aan.} Bc4 Nxe4 {White forgot e4. | Wit vergat e4.} d3 Nf6 {Back to safety. | Terug naar veiligheid.} Nxe5 d5 {Attacks the bishop and protects f7. | Valt de loper aan en dekt f7 af.} Bb3 Bd6 {Develops and attacks the knight. | Ontwikkelt en valt het paard aan.} d4 O-O {King safe. You have no problems at all. | Koning veilig. Je hebt geen enkel probleem.}' },
    ],
    traps: [
      { name: ['Don’t lose your queen', 'Verlies je dame niet'], wrong: 'Nf6', moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Nf3 Nf6 {Attacks e4. | Valt e4 aan.} Nxe5 Nxe4 {Playable, but d6 first is easier. | Speelbaar, maar eerst d6 is makkelijker.} Qe2 Qe7 {Never move the knight back: then Nc6+ wins your queen. Cover the e-file instead. | Zet het paard nooit terug: dan wint Pc6+ je dame. Sluit liever de e-lijn af.}' },
    ],
    quiz: ['0:d6', '3:d5', 'v0:Qe7'],
  },
  {
    id: 'frans', name: ['French Defence', 'Franse verdediging'], side: 'b', match: /French/, puzzles: 'French_Defense',
    idea: ['A tough pawn chain on e6 and d5. Then you attack White’s centre with c5.', 'Een taaie pionnenketen op e6 en d5. Daarna val je het witte centrum aan met c5.'],
    plans: [
      ['The pawn on d4 holds White’s chain together. Attack it with c5, Nc6 and Qb6.', 'Pion d4 houdt de witte keten bij elkaar. Val hem aan met c5, Pc6 en Db6.'],
      ['Your bishop on c8 is stuck for now. Often it gets out through d7.', 'Je loper op c8 zit voorlopig vast. Vaak komt hij er via d7 uit.'],
      ['When you have castled, f6 attacks the chain from the other side.', 'Als je gerokeerd hebt, val je met f6 de keten van de andere kant aan.'],
    ],
    lines: [
      { name: ['Advance Variation', 'Doorschuifvariant'], moves: 'e4 e6 {Prepares d5. | Bereidt d5 voor.} d4 d5 {Challenges e4. | Daagt e4 uit.} e5 c5 {Attack the chain at d4. | Val de keten bij d4 aan.} c3 Nc6 {More pressure on d4. | Meer druk op d4.} Nf3 Qb6 {Attacks d4 and b2. | Valt d4 en b2 aan.} a3 Nh6 {The knight heads for f5 via h6, aiming at d4 again. | Het paard gaat via h6 naar f5, weer richting d4.}' },
      { name: ['Exchange Variation', 'Ruilvariant'], moves: 'e4 e6 {Prepares d5. | Bereidt d5 voor.} d4 d5 {Challenges e4. | Daagt e4 uit.} exd5 exd5 {Your bishop on c8 is free now. | Je loper op c8 is nu vrij.} Nf3 Nf6 {Develops. | Ontwikkelt.} Bd3 Bd6 {The same setup as White. | Zelfde opstelling als wit.} O-O O-O {King safe, equal position. | Koning veilig, gelijke stelling.}' },
      { name: ['Classical', 'Klassiek'], moves: 'e4 e6 {Prepares d5. | Bereidt d5 voor.} d4 d5 {Challenges e4. | Daagt e4 uit.} Nc3 Nf6 {Another attacker on e4. | Nog een aanvaller op e4.} Bg5 Be7 {Breaks the pin. | Haalt de penning weg.} e5 Nfd7 {The knight goes back to support c5. | Het paard gaat terug om c5 te steunen.} Bxe7 Qxe7 {Recapture with the queen. | Sla terug met de dame.} f4 O-O {King safe. | Koning veilig.} Nf3 c5 {Now you attack the centre. | Nu val je het centrum aan.}' },
    ],
    traps: [
      { name: ['Don’t take on d4 too early', 'Sla niet te vroeg op d4'], wrong: 'Nxd4', moves: 'e4 e6 {Prepares d5. | Bereidt d5 voor.} d4 d5 {Challenges e4. | Daagt e4 uit.} e5 c5 {Attack the chain at d4. | Val de keten bij d4 aan.} c3 Nc6 {More pressure on d4. | Meer druk op d4.} Nf3 Qb6 {Attacks d4 and b2. | Valt d4 en b2 aan.} Bd3 cxd4 {Opens the c-file. | Opent de c-lijn.} cxd4 Bd7 {First cover b5. If you take on d4 right away, a check on b5 costs you your queen. | Dek eerst b5. Sla je meteen op d4, dan kost een schaak op b5 je dame.}' },
    ],
    quiz: ['0:Qb6', '2:c5', 'v0:Bd7'],
  },
  {
    id: 'siciliaans', name: ['Sicilian Defence', 'Siciliaans'], side: 'b', match: /Sicilian/, puzzles: 'Sicilian_Defense',
    idea: ['With c5 you fight for d4 without making the position symmetrical. Sharp and full of chances.', 'Met c5 vecht je om d4 zonder de stelling gelijk te maken. Scherp en vol kansen.'],
    plans: [
      ['After the trade on d4 you have an open c-file. Put a rook on c8.', 'Na de ruil op d4 heb je een open c-lijn. Zet een toren op c8.'],
      ['In the Dragon the bishop on g7 is your best piece. Don’t trade it without a reason.', 'In de Draak is de loper op g7 je beste stuk. Ruil hem niet zonder reden.'],
      ['Always check whether you can push d5. That breaks White’s centre open.', 'Kijk steeds of je d5 kunt spelen. Dat breekt het witte centrum open.'],
    ],
    lines: [
      { name: ['Dragon', 'Draak'], moves: 'e4 c5 {Fights for d4. | Vecht om d4.} Nf3 d6 {Prevents e5. | Voorkomt e5.} d4 cxd4 {Trade a wing pawn for a centre pawn. | Ruil een zijpion voor een centrumpion.} Nxd4 Nf6 {Attacks e4. | Valt e4 aan.} Nc3 g6 {The bishop gets onto the long diagonal. | De loper komt op de lange diagonaal.} Be3 Bg7 {A strong bishop, aimed at d4 and b2. | Een sterke loper, gericht op d4 en b2.} f3 O-O {King safe. | Koning veilig.} Qd2 Nc6 {Pressure on d4. | Druk op d4.}' },
      { name: ['Against c3', 'Tegen c3'], moves: 'e4 c5 {Fights for d4. | Vecht om d4.} c3 d5 {Strike right away: White can no longer play Nc3. | Sla direct toe: wit kan Pc3 niet meer spelen.} exd5 Qxd5 {The queen stands well here. | De dame staat hier goed.} d4 Nf6 {Develops. | Ontwikkelt.} Nf3 e6 {Solid, and the bishop on f8 is free. | Stevig, en de loper op f8 is vrij.}' },
      { name: ['Closed', 'Gesloten'], moves: 'e4 c5 {Fights for d4. | Vecht om d4.} Nc3 Nc6 {Keeps d4 under control. | Houdt d4 onder controle.} g3 g6 {Your bishop goes to the long diagonal too. | Ook jouw loper gaat naar de lange diagonaal.} Bg2 Bg7 {Aims at d4. | Richt op d4.} d3 d6 {A solid setup. | Een stevige opstelling.}' },
    ],
    traps: [
      { name: ['The free pawn on e4', 'De gratis pion op e4'], wrong: 'Nxe4', moves: 'e4 c5 {Fights for d4. | Vecht om d4.} Nf3 d6 {Prevents e5. | Voorkomt e5.} c3 Nf6 {Attacks e4. | Valt e4 aan.} Be2 g6 {Leave e4 alone: after Nxe4 comes Qa4+ and your knight is lost. Just develop. | Laat e4 staan: na Pxe4 komt Da4+ en ben je je paard kwijt. Ontwikkel gewoon.}' },
    ],
    quiz: ['0:Nf6', '1:d5', 'v0:g6'],
  },
  {
    id: 'geweigerd', name: ['Queen’s Gambit Declined', 'Damegambiet geweigerd'], side: 'b', match: /Queens Gambit|Queens Pawn|London/, puzzles: 'Queens_Gambit_Declined',
    idea: ['Solid against d4: you hold on to the d5 pawn and develop calmly.', 'Stevig tegen d4: je houdt pion d5 vast en ontwikkelt rustig.'],
    plans: [
      ['Hold on to d5 and finish your development. Then look for c5.', 'Houd d5 vast en maak je ontwikkeling af. Kijk daarna naar c5.'],
      ['The bishop on c8 is your problem piece. With b6 it gets a spot on b7.', 'De loper op c8 is je probleemstuk. Met b6 krijgt hij een plek op b7.'],
      ['If White trades on d5, that bishop is free and your rook gets the e-file.', 'Ruilt wit op d5, dan is die loper vrij en krijgt je toren de e-lijn.'],
    ],
    lines: [
      { name: ['Main line', 'Hoofdvariant'], moves: 'd4 d5 {Take your share of the centre. | Pak je deel van het centrum.} c4 e6 {Supports d5. | Steunt d5.} Nc3 Nf6 {Another defender of d5. | Nog een dekking van d5.} Bg5 Be7 {Breaks the pin. | Haalt de penning weg.} e3 O-O {King safe. | Koning veilig.} Nf3 h6 {Asks the bishop what it wants. | Vraagt de loper wat hij wil.} Bh4 b6 {Your other bishop gets a spot on b7. | Je andere loper krijgt een plek op b7.}' },
      { name: ['Against the London', 'Tegen Londen'], moves: 'd4 d5 {Take your share of the centre. | Pak je deel van het centrum.} Bf4 Nf6 {Develops. | Ontwikkelt.} e3 c5 {Attack d4. | Val d4 aan.} c3 Nc6 {More pressure on d4. | Meer druk op d4.} Nd2 e6 {Opens the bishop. | Opent de loper.} Ngf3 Bd6 {Offers a trade for the strong bishop on f4. | Biedt ruil aan tegen de sterke loper op f4.}' },
      { name: ['Exchange Variation', 'Ruilvariant'], moves: 'd4 d5 {Take your share of the centre. | Pak je deel van het centrum.} c4 e6 {Supports d5. | Steunt d5.} Nc3 Nf6 {Another defender of d5. | Nog een dekking van d5.} cxd5 exd5 {Recapture with the pawn: your bishop on c8 is free now. | Sla terug met de pion: je loper op c8 is nu vrij.} Bg5 Be7 {Breaks the pin. | Haalt de penning weg.} e3 c6 {Makes d5 rock solid. | Maakt d5 muurvast.} Bd3 O-O {King safe. | Koning veilig.} Qc2 Nbd7 {Protects f6 and h7 does not fall: the knight on f6 guards it. | Dekt f6 en h7 valt niet: het paard op f6 bewaakt het.}' },
    ],
    traps: [
      { name: ['The pin that isn’t', 'De penning die er geen is'], moves: 'd4 d5 {Take your share of the centre. | Pak je deel van het centrum.} c4 e6 {Supports d5. | Steunt d5.} Nc3 Nf6 {Another defender of d5. | Nog een dekking van d5.} Bg5 Nbd7 {Leaves d5 as bait. | Laat d5 als lokaas staan.} cxd5 exd5 {Recapture. | Sla terug.} Nxd5 Nxd5 {Take, even though your queen falls. | Slaan, ook al valt je dame.} Bxd8 Bb4+ {Check. White has to give the queen back and you keep an extra piece. | Schaak. Wit moet de dame teruggeven en jij houdt een stuk over.}' },
    ],
    quiz: ['0:Be7', '1:c5', 'v0:Nxd5'],
  },
  {
    id: 'slavisch', name: ['Slav Defence', 'Slavisch'], side: 'b', match: /Slav/, first: /^d4 d5 c4 c6/, puzzles: 'opening',
    idea: ['Feels like the Caro-Kann: c6 supports d5 and your bishop on c8 stays free.', 'Voelt als de Caro-Kann: c6 steunt d5 en je loper op c8 blijft vrij.'],
    plans: [
      ['First Nf6, then the bishop to f5, and only then e6.', 'Eerst Pf6, dan de loper naar f5, en pas daarna e6.'],
      ['You may take on c4 once White has played Nc3. White then spends a move on a4 to win the pawn back.', 'Je mag op c4 slaan zodra wit Pc3 heeft gespeeld. Wit is dan een zet kwijt aan a4 om de pion terug te winnen.'],
      ['Keep an eye on b7: as soon as your bishop leaves c8, the queen can come to b3.', 'Let op b7: zodra je loper c8 verlaat, kan de dame naar b3 komen.'],
    ],
    lines: [
      { name: ['Main line', 'Hoofdvariant'], moves: 'd4 d5 {Take your share of the centre. | Pak je deel van het centrum.} c4 c6 {Supports d5 and leaves the bishop free. | Steunt d5 en laat de loper vrij.} Nf3 Nf6 {Develops and protects d5. | Ontwikkelt en dekt d5.} Nc3 dxc4 {Now you can take. | Nu kun je slaan.} a4 Bf5 {White stops b5, you bring out your bishop. | Wit voorkomt b5, jij brengt je loper naar buiten.} e3 e6 {Opens the way for the other bishop. | Opent de weg voor de andere loper.} Bxc4 Bb4 {Pins the knight. | Penning van het paard.} O-O O-O {King safe and all pieces active. | Koning veilig en alle stukken actief.}' },
      { name: ['Exchange Variation', 'Ruilvariant'], moves: 'd4 d5 {Take your share of the centre. | Pak je deel van het centrum.} c4 c6 {Supports d5. | Steunt d5.} cxd5 cxd5 {Recapture with the pawn. | Sla terug met de pion.} Nc3 Nf6 {Develops. | Ontwikkelt.} Bf4 Nc6 {Develops and watches e5. | Ontwikkelt en let op e5.} e3 Bf5 {Your bishop gets out as well. | Ook jouw loper komt naar buiten.} Nf3 e6 {An equal position, with the same setup for both sides. | Een gelijke stelling, met dezelfde opstelling voor allebei.}' },
      { name: ['White plays e3', 'Wit speelt e3'], moves: 'd4 d5 {Take your share of the centre. | Pak je deel van het centrum.} c4 c6 {Supports d5. | Steunt d5.} Nf3 Nf6 {Develops. | Ontwikkelt.} e3 Bf5 {White locked in a bishop, yours is out. | Wit sloot een loper op, die van jou is buiten.} Nc3 e6 {Solid. | Stevig.} Nh4 Bg6 {Let White trade. | Laat wit maar ruilen.} Nxg6 hxg6 {Your rook on h8 gets an open file. | Je toren op h8 krijgt een open lijn.}' },
    ],
    traps: [
      { name: ['Bishop out too early', 'Te vroeg met de loper'], wrong: 'Bf5', moves: 'd4 d5 {Take your share of the centre. | Pak je deel van het centrum.} c4 c6 {Supports d5. | Steunt d5.} Nf3 Nf6 {Not Bf5 yet, like in the Caro-Kann: White trades on d5 and Qb3 attacks b7. | Nog geen Lf5, zoals in de Caro-Kann: wit ruilt op d5 en Db3 valt b7 aan.}' },
    ],
    quiz: ['0:Bf5', '2:hxg6', 'v0:Nf6'],
  },
  {
    id: 'koningsindisch', name: ['King’s Indian', 'Konings-Indisch'], side: 'b', match: /Kings Indian|Indian Game/, puzzles: 'Kings_Indian_Defense',
    idea: ['Let White build the centre, then attack it with e5. A dynamic choice against d4.', 'Laat wit het centrum bouwen en val het daarna aan met e5. Een dynamische keuze tegen d4.'],
    plans: [
      ['Let White have the centre, castle, and then strike with e5 or c5.', 'Laat wit het centrum pakken, rokeer, en sla dan toe met e5 of c5.'],
      ['If White closes the centre with d5, you play on the kingside with f5.', 'Sluit wit het centrum met d5, dan speel jij op de koningsvleugel met f5.'],
      ['First move the knight from f6, otherwise it blocks your own f-pawn.', 'Haal eerst het paard van f6, anders staat het je eigen f-pion in de weg.'],
    ],
    lines: [
      { name: ['Classical', 'Klassiek'], moves: 'd4 Nf6 {Keeps e4 under control. | Houdt e4 onder controle.} c4 g6 {The bishop goes to g7. | De loper gaat naar g7.} Nc3 Bg7 {Aims at the centre. | Richt op het centrum.} e4 d6 {Prevents e5. | Voorkomt e5.} Nf3 O-O {King safe. | Koning veilig.} Be2 e5 {Now you attack the centre. | Nu val je het centrum aan.} O-O Nc6 {Pressure on d4. | Druk op d4.} d5 Ne7 {The knight will help in an attack on the king later. | Het paard helpt straks bij een aanval op de koning.}' },
      { name: ['Against the London', 'Tegen Londen'], moves: 'd4 Nf6 {Keeps e4 under control. | Houdt e4 onder controle.} Bf4 g6 {The bishop goes to g7. | De loper gaat naar g7.} e3 Bg7 {Long diagonal. | Lange diagonaal.} Nf3 O-O {King safe. | Koning veilig.} Be2 d6 {Prevents Ne5. | Voorkomt Pe5.} h3 c5 {Attack d4. | Val d4 aan.}' },
      { name: ['White plays f3', 'Wit speelt f3'], moves: 'd4 Nf6 {Keeps e4 under control. | Houdt e4 onder controle.} c4 g6 {The bishop goes to g7. | De loper gaat naar g7.} Nc3 Bg7 {Aims at the centre. | Richt op het centrum.} e4 d6 {Prevents e5. | Voorkomt e5.} f3 O-O {King safe. | Koning veilig.} Be3 e5 {Strike in the centre. | Sla toe in het centrum.} d5 Nh5 {Clears the way for the f-pawn. | Maakt de weg vrij voor de f-pion.} Qd2 f5 {Attacks e4, the base of the white centre. | Valt e4 aan, het fundament van het witte centrum.}' },
    ],
    traps: [
      { name: ['The loose bishop on g5', 'De losse loper op g5'], moves: 'd4 Nf6 {Keeps e4 under control. | Houdt e4 onder controle.} c4 g6 {The bishop goes to g7. | De loper gaat naar g7.} Nc3 Bg7 {Aims at the centre. | Richt op het centrum.} e4 d6 {Prevents e5. | Voorkomt e5.} Be2 O-O {King safe. | Koning veilig.} Bg5 c5 {Attack d4. | Val d4 aan.} dxc5 Qa5 {Don’t hurry to take back. Your queen looks along the whole rank. | Niet haasten met terugslaan. Je dame kijkt langs de hele rij.} cxd6 Qxg5 {White took one pawn too many: the rank is open and the bishop falls. | Wit sloeg een pion te veel: de rij is open en de loper valt.}' },
    ],
    quiz: ['0:e5', '2:f5', 'v0:Qxg5'],
  },
]
