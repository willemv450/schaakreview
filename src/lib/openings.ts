import { Chess } from 'chess.js'
import type { Color } from './analysis'
import type { Text } from './i18n'

export interface Opening {
  id: string
  name: Text
  side: Color
  idea: Text
  /** Herkent deze opening in de namen die chess.com gebruikt. */
  match: RegExp
  /** Naam van de puzzelreeks op Lichess. */
  puzzles: string
  /** Zetten met uitleg tussen accolades, achter de zet waar die bij hoort: {English | Nederlands}. */
  lines: { name: Text; moves: string }[]
}

export const OPENINGS: Opening[] = [
  {
    id: 'italiaans', name: ['Italian Game', 'Italiaanse opening'], side: 'w', match: /Italian|Giuoco|Two Knights Defense/, puzzles: 'Italian_Game',
    idea: ['Develop quickly and aim your bishop at f7, Black’s weakest point.', 'Snel ontwikkelen en de loper op f7 richten, het zwakste punt van zwart.'],
    lines: [
      { name: ['Quiet main line', 'Rustige hoofdvariant'], moves: 'e4 {Take the centre and give your bishop and queen room. | Pak het centrum en geef je loper en dame ruimte.} e5 Nf3 {Develops a piece and attacks the e5 pawn. | Ontwikkelt een stuk en valt pion e5 aan.} Nc6 Bc4 {The bishop eyes f7. | De loper kijkt naar f7.} Bc5 c3 {Prepares d4. | Bereidt d4 voor.} Nf6 d3 {Defends e4 and keeps the position solid. | Dekt e4 en houdt de stelling stevig.} d6 O-O {King safety first. | Eerst je koning veilig.} O-O Re1 {The rook supports e4. | De toren steunt e4.} a6 Bb3 {The bishop steps out of the way of b5 and Na5 in advance. | De loper gaat alvast uit de weg van b5 en Pa5.}' },
      { name: ['Against the Two Knights', 'Tegen het tweepaardenspel'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nc6 Bc4 {Aims at f7. | Richt op f7.} Nf6 d3 {Defends e4 without risk. | Dekt e4 zonder risico.} Be7 O-O {King to safety. | Koning in veiligheid.} O-O Re1 {More support for e4. | Nog een steun voor e4.} d6 a4 {Gains space and stops b5. | Pakt ruimte en remt b5.}' },
      { name: ['Attack on f7', 'Aanval op f7'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nc6 Bc4 {Aims at f7. | Richt op f7.} Nf6 Ng5 {Now two pieces attack f7. | Nu vallen twee stukken f7 aan.} d5 exd5 {Opens the position. | Opent de stelling.} Nxd5 Nxf7 {A sacrifice that drags the king into the open. | Een offer dat de koning het bord op trekt.} Kxf7 Qf3+ {Check, and a second attacker on d5. | Schaak, en een tweede aanvaller op d5.} Ke6 Nc3 {A third attacker on d5. Black is under heavy pressure. | Een derde aanvaller op d5. Zwart staat onder grote druk.}' },
    ],
  },
  {
    id: 'weens', name: ['Vienna Game', 'Weense partij'], side: 'w', match: /Vienna/, puzzles: 'Vienna_Game',
    idea: ['First the knight to c3, then often f4 to open the kingside.', 'Eerst het paard naar c3, daarna vaak f4 om de koningsvleugel te openen.'],
    lines: [
      { name: ['Gambit accepted', 'Gambiet aangenomen'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nc3 {Defends e4, so the f-pawn is free. | Dekt e4, zodat de f-pion vrij is.} Nf6 f4 {The Vienna Gambit: you challenge e5. | Het Weense gambiet: je daagt e5 uit.} exf4 e5 {Chases the knight away. | Jaagt het paard weg.} Ng8 Nf3 {Develops and prevents Qh4+. | Ontwikkelt en voorkomt Dh4+.} d6 d4 {A broad centre in return for the pawn. | Een breed centrum in ruil voor de pion.} dxe5 Qe2 {You win the pawn back with pressure along the e-file. | Je wint de pion terug met druk over de e-lijn.}' },
      { name: ['Black hits back with d5', 'Zwart slaat terug met d5'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nc3 {Defends e4. | Dekt e4.} Nf6 f4 {Challenges e5. | Daagt e5 uit.} d5 fxe5 {Take the pawn. | Sla de pion.} Nxe4 Nf3 {Prevents Qh4+ and develops. | Voorkomt Dh4+ en ontwikkelt.} Be7 d4 {Supports e5 and opens the bishop. | Steunt e5 en opent de loper.} O-O Bd3 {Develops and attacks the knight on e4. | Ontwikkelt en valt het paard op e4 aan.}' },
      { name: ['Against Nc6', 'Tegen Pc6'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nc3 {Defends e4. | Dekt e4.} Nc6 Bc4 {Aims at f7. | Richt op f7.} Nf6 d3 {Defends e4 and opens the other bishop. | Dekt e4 en opent de andere loper.} Bc5 f4 {Only now the f-pawn. | Nu pas de f-pion.} d6 Nf3 {Your pieces are ready to attack the king. | Je stukken staan klaar voor een aanval op de koning.}' },
    ],
  },
  {
    id: 'londen', name: ['London System', 'Londensysteem'], side: 'w', match: /London/, puzzles: 'London_System',
    idea: ['Almost always the same setup: bishop on f4, pawns on d4, e3 and c3. Great if you want to learn little theory.', 'Bijna altijd dezelfde opstelling: loper op f4, pionnen op d4, e3 en c3. Fijn als je weinig theorie wilt leren.'],
    lines: [
      { name: ['Main setup', 'Hoofdopstelling'], moves: 'd4 {Take the centre. | Pak het centrum.} d5 Bf4 {Get the bishop out before e3 locks it in. | De loper naar buiten voordat e3 hem opsluit.} Nf6 e3 {Supports d4. | Steunt d4.} c5 c3 {Makes a solid pawn triangle. | Maakt een stevige pionnendriehoek.} Nc6 Nd2 {Keeps f3 free for the other knight. | Houdt f3 vrij voor het andere paard.} e6 Ngf3 {Ready to jump to e5. | Klaar om naar e5 te springen.} Bd6 Bg3 {Let Black trade: then you get the h-file. | Laat zwart maar ruilen, dan krijg je de h-lijn.} O-O Bd3 {Eyes h7. | Kijkt naar h7.}' },
      { name: ['When Black attacks b2', 'Als zwart b2 aanvalt'], moves: 'd4 {Take the centre. | Pak het centrum.} d5 Bf4 {Bishop out. | Loper naar buiten.} c5 e3 {Supports d4. | Steunt d4.} Nc6 c3 {Reinforces d4. | Versterkt d4.} Qb6 Qb3 {Defends b2 and offers a queen trade. | Dekt b2 en biedt dameruil aan.} c4 Qc2 {The queen goes back. The centre is locked and you can play e4 later. | De dame gaat terug. Het centrum ligt vast en jij kunt straks e4 spelen.}' },
      { name: ['Against the King’s Indian', 'Tegen Konings-Indisch'], moves: 'd4 {Take the centre. | Pak het centrum.} Nf6 Bf4 {Bishop out. | Loper naar buiten.} g6 e3 {The same setup as always. | Dezelfde opstelling als altijd.} Bg7 Nf3 {Develops. | Ontwikkelt.} O-O Be2 {Prepares castling. | Bereidt de rokade voor.} d6 h3 {Gives the bishop a retreat square on h2. | Geeft de loper een vluchtveld op h2.}' },
    ],
  },
  {
    id: 'damegambiet', name: ['Queen’s Gambit', 'Damegambiet'], side: 'w', match: /Queens Gambit|Slav/, puzzles: 'Queens_Gambit_Declined',
    idea: ['With c4 you challenge the d5 pawn. If Black takes, you get the centre.', 'Met c4 daag je pion d5 uit. Slaat zwart, dan krijg jij het centrum.'],
    lines: [
      { name: ['Declined', 'Geweigerd'], moves: 'd4 {Take the centre. | Pak het centrum.} d5 c4 {Challenges d5. | Daagt d5 uit.} e6 Nc3 {Extra pressure on d5. | Extra druk op d5.} Nf6 cxd5 {Trades, so your bishop will stand well on g5. | Ruilt, zodat je loper op g5 goed komt te staan.} exd5 Bg5 {Pins against the queen. | Penning tegen de dame.} Be7 e3 {Opens the other bishop. | Opent de andere loper.} O-O Bd3 {Eyes h7. | Kijkt naar h7.} c6 Qc2 {Queen and bishop aim at h7 together. | Dame en loper mikken samen op h7.}' },
      { name: ['Accepted', 'Aangenomen'], moves: 'd4 {Take the centre. | Pak het centrum.} d5 c4 {Challenges d5. | Daagt d5 uit.} dxc4 e3 {The bishop will win the pawn back soon. | De loper wint de pion zo terug.} Nf6 Bxc4 {Pawn back, and an active bishop. | Pion terug, en een actieve loper.} e6 Nf3 {Develops. | Ontwikkelt.} c5 O-O {King safe. Your pieces move freely. | Koning veilig. Je stukken staan vrij.}' },
      { name: ['Slav', 'Slavisch'], moves: 'd4 {Take the centre. | Pak het centrum.} d5 c4 {Challenges d5. | Daagt d5 uit.} c6 Nf3 {Develops calmly. | Ontwikkelt rustig.} Nf6 Nc3 {Extra pressure on d5. | Extra druk op d5.} dxc4 a4 {Stops Black from holding the pawn with b5. | Voorkomt dat zwart de pion met b5 vasthoudt.} Bf5 e3 {Opens the way to c4. | Opent de weg naar c4.} e6 Bxc4 {Pawn back, with a good position. | Pion terug, met een goede stelling.}' },
    ],
  },
  {
    id: 'schots', name: ['Scotch Game', 'Schotse partij'], side: 'w', match: /Scotch/, puzzles: 'Scotch_Game',
    idea: ['Open the centre right away with d4. Direct and active.', 'Meteen het centrum openen met d4. Direct en actief.'],
    lines: [
      { name: ['Against Nf6', 'Tegen Pf6'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nc6 d4 {Opens the centre. | Opent het centrum.} exd4 Nxd4 {Your knight is strong in the centre. | Je paard staat sterk in het midden.} Nf6 Nxc6 {Trades before Black builds up pressure. | Ruilt voordat zwart druk zet.} bxc6 e5 {Chases the knight away. | Jaagt het paard weg.} Qe7 Qe2 {Defends e5. | Dekt e5.} Nd5 c4 {Chases the knight away again. | Jaagt het paard opnieuw weg.}' },
      { name: ['Against Bc5', 'Tegen Lc5'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nc6 d4 {Opens the centre. | Opent het centrum.} exd4 Nxd4 {Knight in the centre. | Paard in het midden.} Bc5 Be3 {Defends the knight. | Dekt het paard.} Qf6 c3 {Another defender of d4. | Nog een dekking van d4.} Nge7 Bc4 {Develops with an eye on f7. | Ontwikkelt met het oog op f7.}' },
    ],
  },
  {
    id: 'carokann', name: ['Caro-Kann', 'Caro-Kann'], side: 'b', match: /Caro Kann/, puzzles: 'Caro-Kann_Defense',
    idea: ['Solid against e4: c6 supports d5, and your light-squared bishop usually gets out.', 'Stevig tegen e4: met c6 steun je d5, en je witveldige loper komt vaak gewoon naar buiten.'],
    lines: [
      { name: ['Advance Variation with Bf5', 'Doorschuifvariant met Lf5'], moves: 'e4 c6 {Prepares d5. | Bereidt d5 voor.} d4 d5 {Challenges e4. | Daagt e4 uit.} e5 Bf5 {Get the bishop out before you play e6. | De loper naar buiten voordat je e6 speelt.} Nf3 e6 {Now your centre is solid. | Nu staat je centrum stevig.} Be2 c5 {Attack White’s pawns at d4. | Val de witte pionnen aan bij d4.} O-O Nc6 {Even more pressure on d4. | Nog meer druk op d4.}' },
      { name: ['Advance Variation with c5', 'Doorschuifvariant met c5'], moves: 'e4 c6 {Prepares d5. | Bereidt d5 voor.} d4 d5 {Challenges e4. | Daagt e4 uit.} e5 c5 {Attack the centre right away. | Val het centrum meteen aan.} dxc5 e6 {Win the pawn back calmly. With d4 you would only lose pawns. | Rustig de pion terugwinnen. Met d4 raak je juist pionnen kwijt.} Be3 Nd7 {Attacks c5. | Valt c5 aan.} Bb5 Qc7 {Another attacker on c5 and e5. | Nog een aanvaller op c5 en e5.} Nf3 Bxc5 {Pawn back. | Pion terug.}' },
      { name: ['Exchange Variation', 'Ruilvariant'], moves: 'e4 c6 {Prepares d5. | Bereidt d5 voor.} d4 d5 {Challenges e4. | Daagt e4 uit.} exd5 cxd5 {Recapture with the c-pawn. | Sla terug met de c-pion.} Bd3 Nc6 {Attacks d4. | Valt d4 aan.} c3 Nf6 {Develops. | Ontwikkelt.} Bf4 Bg4 {The bishop comes out actively. | De loper komt actief naar buiten.} Qb3 Qd7 {Defends b7. | Dekt b7.}' },
      { name: ['Main line', 'Hoofdvariant'], moves: 'e4 c6 {Prepares d5. | Bereidt d5 voor.} d4 d5 {Challenges e4. | Daagt e4 uit.} Nc3 dxe4 {Trades in the centre. | Ruilt in het centrum.} Nxe4 Bf5 {Develops and attacks the knight. | Ontwikkelt en valt het paard aan.} Ng3 Bg6 {The bishop retreats to safety. | De loper gaat veilig terug.} h4 h6 {Gives the bishop a retreat square. | Geeft de loper een vluchtveld.} Nf3 Nd7 {Prevents Ne5. | Voorkomt Pe5.}' },
      { name: ['Two Knights Variation', 'Tweepaardenvariant'], moves: 'e4 c6 {Prepares d5. | Bereidt d5 voor.} Nf3 d5 {Challenges e4. | Daagt e4 uit.} Nc3 Bg4 {Pins the knight. | Penning van het paard.} h3 Bxf3 {Trade: your position stays solid. | Ruil: je stelling blijft stevig.} Qxf3 e6 {Supports d5 and opens the other bishop. | Steunt d5 en opent de andere loper.}' },
    ],
  },
  {
    id: 'e5', name: ['Classical with e5', 'Klassiek met e5'], side: 'b', match: /Italian|Giuoco|Two Knights Defense|Ruy Lopez|Kings Pawn|Scotch|Four Knights|Wayward|Scholar/, puzzles: 'Italian_Game',
    idea: ['The most honest answer to e4: an equal share of the centre and quick development.', 'Het eerlijkste antwoord op e4: een gelijk deel van het centrum en vlot ontwikkelen.'],
    lines: [
      { name: ['Against Scholar’s Mate', 'Tegen herdersmat'], moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Qh5 Nc6 {Defends e5. Never play g6 here, because then e5 falls with check. | Dekt e5. Speel hier nooit g6, want dan valt e5 met schaak.} Bc4 g6 {Stops mate on f7 and chases the queen away. | Stopt mat op f7 en jaagt de dame weg.} Qf3 Nf6 {Blocks the f-file. You are further developed. | Blokkeert de f-lijn. Jij bent verder ontwikkeld.}' },
      { name: ['Against the Italian', 'Tegen Italiaans'], moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Nf3 Nc6 {Defends e5. | Dekt e5.} Bc4 Bc5 {Same plan, other side. | Zelfde plan, andere kant.} c3 Nf6 {Attacks e4. | Valt e4 aan.} d3 d6 {Defends e5 and opens the bishop. | Dekt e5 en opent de loper.} O-O O-O {King safe. | Koning veilig.}' },
      { name: ['Against Ng5', 'Tegen Pg5'], moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Nf3 Nc6 {Defends e5. | Dekt e5.} Bc4 Nf6 {Attacks e4. | Valt e4 aan.} Ng5 d5 {Cuts off the bishop’s path to f7. | Onderbreekt de loper naar f7.} exd5 Na5 {Don’t recapture with the knight: attack the bishop instead. | Niet terugslaan met het paard, maar de loper aanvallen.} Bb5+ c6 {Blocks the check. | Blokkeert het schaak.} dxc6 bxc6 {You are a pawn down, but you develop quickly. | Je hebt een pion minder, maar vlotte ontwikkeling.}' },
      { name: ['Against the Ruy Lopez', 'Tegen Spaans'], moves: 'e4 e5 {Take your share of the centre. | Pak je deel van het centrum.} Nf3 Nc6 {Defends e5. | Dekt e5.} Bb5 a6 {Asks the bishop what it wants. | Vraagt de loper wat hij wil.} Ba4 Nf6 {Attacks e4. | Valt e4 aan.} O-O Be7 {Prepares castling. | Bereidt de rokade voor.} Re1 b5 {Now you had to protect e5: chase the bishop away. | Nu moest je e5 beschermen: jaag de loper weg.} Bb3 d6 {Defends e5 solidly. | Dekt e5 stevig.}' },
    ],
  },
  {
    id: 'frans', name: ['French Defence', 'Franse verdediging'], side: 'b', match: /French/, puzzles: 'French_Defense',
    idea: ['A tough pawn chain on e6 and d5. Then you attack White’s centre with c5.', 'Een taaie pionnenketen op e6 en d5. Daarna val je het witte centrum aan met c5.'],
    lines: [
      { name: ['Advance Variation', 'Doorschuifvariant'], moves: 'e4 e6 {Prepares d5. | Bereidt d5 voor.} d4 d5 {Challenges e4. | Daagt e4 uit.} e5 c5 {Attack the chain at d4. | Val de keten bij d4 aan.} c3 Nc6 {More pressure on d4. | Meer druk op d4.} Nf3 Qb6 {Attacks d4 and b2. | Valt d4 en b2 aan.} a3 Nh6 {The knight heads for f5 via h6, aiming at d4 again. | Het paard gaat via h6 naar f5, weer richting d4.}' },
      { name: ['Exchange Variation', 'Ruilvariant'], moves: 'e4 e6 {Prepares d5. | Bereidt d5 voor.} d4 d5 {Challenges e4. | Daagt e4 uit.} exd5 exd5 {Your bishop on c8 is free now. | Je loper op c8 is nu vrij.} Nf3 Nf6 {Develops. | Ontwikkelt.} Bd3 Bd6 {The same setup as White. | Zelfde opstelling als wit.} O-O O-O {King safe, equal position. | Koning veilig, gelijke stelling.}' },
      { name: ['Classical', 'Klassiek'], moves: 'e4 e6 {Prepares d5. | Bereidt d5 voor.} d4 d5 {Challenges e4. | Daagt e4 uit.} Nc3 Nf6 {Another attacker on e4. | Nog een aanvaller op e4.} Bg5 Be7 {Breaks the pin. | Haalt de penning weg.} e5 Nfd7 {The knight goes back to support c5. | Het paard gaat terug om c5 te steunen.} Bxe7 Qxe7 {Recapture with the queen. | Sla terug met de dame.} f4 O-O {King safe. | Koning veilig.} Nf3 c5 {Now you attack the centre. | Nu val je het centrum aan.}' },
    ],
  },
  {
    id: 'siciliaans', name: ['Sicilian Defence', 'Siciliaans'], side: 'b', match: /Sicilian/, puzzles: 'Sicilian_Defense',
    idea: ['With c5 you fight for d4 without making the position symmetrical. Sharp and full of chances.', 'Met c5 vecht je om d4 zonder de stelling gelijk te maken. Scherp en vol kansen.'],
    lines: [
      { name: ['Dragon', 'Draak'], moves: 'e4 c5 {Fights for d4. | Vecht om d4.} Nf3 d6 {Prevents e5. | Voorkomt e5.} d4 cxd4 {Trade a wing pawn for a centre pawn. | Ruil een zijpion voor een centrumpion.} Nxd4 Nf6 {Attacks e4. | Valt e4 aan.} Nc3 g6 {The bishop gets onto the long diagonal. | De loper komt op de lange diagonaal.} Be3 Bg7 {A strong bishop, aimed at d4 and b2. | Een sterke loper, gericht op d4 en b2.} f3 O-O {King safe. | Koning veilig.} Qd2 Nc6 {Pressure on d4. | Druk op d4.}' },
      { name: ['Against c3', 'Tegen c3'], moves: 'e4 c5 {Fights for d4. | Vecht om d4.} c3 d5 {Strike right away: White can no longer play Nc3. | Sla direct toe: wit kan Pc3 niet meer spelen.} exd5 Qxd5 {The queen stands well here. | De dame staat hier goed.} d4 Nf6 {Develops. | Ontwikkelt.} Nf3 e6 {Solid, and the bishop on f8 is free. | Stevig, en de loper op f8 is vrij.}' },
      { name: ['Closed', 'Gesloten'], moves: 'e4 c5 {Fights for d4. | Vecht om d4.} Nc3 Nc6 {Keeps d4 under control. | Houdt d4 onder controle.} g3 g6 {Your bishop goes to the long diagonal too. | Ook jouw loper gaat naar de lange diagonaal.} Bg2 Bg7 {Aims at d4. | Richt op d4.} d3 d6 {A solid setup. | Een stevige opstelling.}' },
    ],
  },
  {
    id: 'geweigerd', name: ['Queen’s Gambit Declined', 'Damegambiet geweigerd'], side: 'b', match: /Queens Gambit|Queens Pawn|London/, puzzles: 'Queens_Gambit_Declined',
    idea: ['Solid against d4: you hold on to the d5 pawn and develop calmly.', 'Stevig tegen d4: je houdt pion d5 vast en ontwikkelt rustig.'],
    lines: [
      { name: ['Main line', 'Hoofdvariant'], moves: 'd4 d5 {Take your share of the centre. | Pak je deel van het centrum.} c4 e6 {Supports d5. | Steunt d5.} Nc3 Nf6 {Another defender of d5. | Nog een dekking van d5.} Bg5 Be7 {Breaks the pin. | Haalt de penning weg.} e3 O-O {King safe. | Koning veilig.} Nf3 h6 {Asks the bishop what it wants. | Vraagt de loper wat hij wil.} Bh4 b6 {Your other bishop gets a spot on b7. | Je andere loper krijgt een plek op b7.}' },
      { name: ['Against the London', 'Tegen Londen'], moves: 'd4 d5 {Take your share of the centre. | Pak je deel van het centrum.} Bf4 Nf6 {Develops. | Ontwikkelt.} e3 c5 {Attack d4. | Val d4 aan.} c3 Nc6 {More pressure on d4. | Meer druk op d4.} Nd2 e6 {Opens the bishop. | Opent de loper.} Ngf3 Bd6 {Offers a trade for the strong bishop on f4. | Biedt ruil aan tegen de sterke loper op f4.}' },
    ],
  },
  {
    id: 'koningsindisch', name: ['King’s Indian', 'Konings-Indisch'], side: 'b', match: /Kings Indian|Indian Game/, puzzles: 'Kings_Indian_Defense',
    idea: ['Let White build the centre, then attack it with e5. A dynamic choice against d4.', 'Laat wit het centrum bouwen en val het daarna aan met e5. Een dynamische keuze tegen d4.'],
    lines: [
      { name: ['Classical', 'Klassiek'], moves: 'd4 Nf6 {Keeps e4 under control. | Houdt e4 onder controle.} c4 g6 {The bishop goes to g7. | De loper gaat naar g7.} Nc3 Bg7 {Aims at the centre. | Richt op het centrum.} e4 d6 {Prevents e5. | Voorkomt e5.} Nf3 O-O {King safe. | Koning veilig.} Be2 e5 {Now you attack the centre. | Nu val je het centrum aan.} O-O Nc6 {Pressure on d4. | Druk op d4.} d5 Ne7 {The knight will help in an attack on the king later. | Het paard helpt straks bij een aanval op de koning.}' },
      { name: ['Against the London', 'Tegen Londen'], moves: 'd4 Nf6 {Keeps e4 under control. | Houdt e4 onder controle.} Bf4 g6 {The bishop goes to g7. | De loper gaat naar g7.} e3 Bg7 {Long diagonal. | Lange diagonaal.} Nf3 O-O {King safe. | Koning veilig.} Be2 d6 {Prevents Ne5. | Voorkomt Pe5.} h3 c5 {Attack d4. | Val d4 aan.}' },
    ],
  },
]

export interface LineMove { san: string; uci: string; before: string; after: string; note?: Text }

export function parseLine(text: string): LineMove[] {
  const chess = new Chess()
  const out: LineMove[] = []
  for (const [token, note] of text.matchAll(/\{([^}]*)\}|\S+/g)) {
    if (note !== undefined) {
      const [en, nl, extra] = note.split(' | ')
      if (!nl || extra !== undefined) throw new Error(`Uitleg zonder twee talen: {${note}}`)
      out[out.length - 1].note = [en, nl]
      continue
    }
    const m = chess.move(token)
    out.push({ san: m.san, uci: m.from + m.to + (m.promotion ?? ''), before: m.before, after: m.after })
  }
  return out
}
