import { Chess } from 'chess.js'
import type { Color } from './analysis'

export interface Opening {
  id: string
  name: string
  side: Color
  idea: string
  /** Herkent deze opening in de namen die chess.com gebruikt. */
  match: RegExp
  /** Naam van de puzzelreeks op Lichess. */
  puzzles: string
  /** Zetten met uitleg tussen accolades, achter de zet waar die bij hoort. */
  lines: { name: string; moves: string }[]
}

export const OPENINGS: Opening[] = [
  {
    id: 'italiaans', name: 'Italiaanse opening', side: 'w', match: /Italian|Giuoco|Two Knights Defense/, puzzles: 'Italian_Game',
    idea: 'Snel ontwikkelen en de loper op f7 richten, het zwakste punt van zwart.',
    lines: [
      { name: 'Rustige hoofdvariant', moves: 'e4 {Pak het centrum en geef je loper en dame ruimte.} e5 Nf3 {Ontwikkelt een stuk en valt pion e5 aan.} Nc6 Bc4 {De loper kijkt naar f7.} Bc5 c3 {Bereidt d4 voor.} Nf6 d3 {Dekt e4 en houdt de stelling stevig.} d6 O-O {Eerst je koning veilig.} O-O Re1 {De toren steunt e4.} a6 Bb3 {De loper gaat alvast uit de weg van b5 en Pa5.}' },
      { name: 'Tegen het tweepaardenspel', moves: 'e4 {Pak het centrum.} e5 Nf3 {Valt e5 aan.} Nc6 Bc4 {Richt op f7.} Nf6 d3 {Dekt e4 zonder risico.} Be7 O-O {Koning in veiligheid.} O-O Re1 {Nog een steun voor e4.} d6 a4 {Pakt ruimte en remt b5.}' },
      { name: 'Aanval op f7', moves: 'e4 {Pak het centrum.} e5 Nf3 {Valt e5 aan.} Nc6 Bc4 {Richt op f7.} Nf6 Ng5 {Nu vallen twee stukken f7 aan.} d5 exd5 {Opent de stelling.} Nxd5 Nxf7 {Een offer dat de koning het bord op trekt.} Kxf7 Qf3+ {Schaak, en een tweede aanvaller op d5.} Ke6 Nc3 {Een derde aanvaller op d5. Zwart staat onder grote druk.}' },
    ],
  },
  {
    id: 'weens', name: 'Weense partij', side: 'w', match: /Vienna/, puzzles: 'Vienna_Game',
    idea: 'Eerst het paard naar c3, daarna vaak f4 om de koningsvleugel te openen.',
    lines: [
      { name: 'Gambiet aangenomen', moves: 'e4 {Pak het centrum.} e5 Nc3 {Dekt e4, zodat de f-pion vrij is.} Nf6 f4 {Het Weense gambiet: je daagt e5 uit.} exf4 e5 {Jaagt het paard weg.} Ng8 Nf3 {Ontwikkelt en voorkomt Dh4+.} d6 d4 {Een breed centrum in ruil voor de pion.} dxe5 Qe2 {Je wint de pion terug met druk over de e-lijn.}' },
      { name: 'Zwart slaat terug met d5', moves: 'e4 {Pak het centrum.} e5 Nc3 {Dekt e4.} Nf6 f4 {Daagt e5 uit.} d5 fxe5 {Sla de pion.} Nxe4 Nf3 {Voorkomt Dh4+ en ontwikkelt.} Be7 d4 {Steunt e5 en opent de loper.} O-O Bd3 {Ontwikkelt en valt het paard op e4 aan.}' },
      { name: 'Tegen Pc6', moves: 'e4 {Pak het centrum.} e5 Nc3 {Dekt e4.} Nc6 Bc4 {Richt op f7.} Nf6 d3 {Dekt e4 en opent de andere loper.} Bc5 f4 {Nu pas de f-pion.} d6 Nf3 {Je stukken staan klaar voor een aanval op de koning.}' },
    ],
  },
  {
    id: 'londen', name: 'Londensysteem', side: 'w', match: /London/, puzzles: 'London_System',
    idea: 'Bijna altijd dezelfde opstelling: loper op f4, pionnen op d4, e3 en c3. Fijn als je weinig theorie wilt leren.',
    lines: [
      { name: 'Hoofdopstelling', moves: 'd4 {Pak het centrum.} d5 Bf4 {De loper naar buiten voordat e3 hem opsluit.} Nf6 e3 {Steunt d4.} c5 c3 {Maakt een stevige pionnendriehoek.} Nc6 Nd2 {Houdt f3 vrij voor het andere paard.} e6 Ngf3 {Klaar om naar e5 te springen.} Bd6 Bg3 {Laat zwart maar ruilen, dan krijg je de h-lijn.} O-O Bd3 {Kijkt naar h7.}' },
      { name: 'Als zwart b2 aanvalt', moves: 'd4 {Pak het centrum.} d5 Bf4 {Loper naar buiten.} c5 e3 {Steunt d4.} Nc6 c3 {Versterkt d4.} Qb6 Qb3 {Dekt b2 en biedt dameruil aan.} c4 Qc2 {De dame gaat terug. Het centrum ligt vast en jij kunt straks e4 spelen.}' },
      { name: 'Tegen Konings-Indisch', moves: 'd4 {Pak het centrum.} Nf6 Bf4 {Loper naar buiten.} g6 e3 {Dezelfde opstelling als altijd.} Bg7 Nf3 {Ontwikkelt.} O-O Be2 {Bereidt de rokade voor.} d6 h3 {Geeft de loper een vluchtveld op h2.}' },
    ],
  },
  {
    id: 'damegambiet', name: 'Damegambiet', side: 'w', match: /Queens Gambit|Slav/, puzzles: 'Queens_Gambit_Declined',
    idea: 'Met c4 daag je pion d5 uit. Slaat zwart, dan krijg jij het centrum.',
    lines: [
      { name: 'Geweigerd', moves: 'd4 {Pak het centrum.} d5 c4 {Daagt d5 uit.} e6 Nc3 {Extra druk op d5.} Nf6 cxd5 {Ruilt, zodat je loper op g5 goed komt te staan.} exd5 Bg5 {Penning tegen de dame.} Be7 e3 {Opent de andere loper.} O-O Bd3 {Kijkt naar h7.} c6 Qc2 {Dame en loper mikken samen op h7.}' },
      { name: 'Aangenomen', moves: 'd4 {Pak het centrum.} d5 c4 {Daagt d5 uit.} dxc4 e3 {De loper wint de pion zo terug.} Nf6 Bxc4 {Pion terug, en een actieve loper.} e6 Nf3 {Ontwikkelt.} c5 O-O {Koning veilig. Je stukken staan vrij.}' },
      { name: 'Slavisch', moves: 'd4 {Pak het centrum.} d5 c4 {Daagt d5 uit.} c6 Nf3 {Ontwikkelt rustig.} Nf6 Nc3 {Extra druk op d5.} dxc4 a4 {Voorkomt dat zwart de pion met b5 vasthoudt.} Bf5 e3 {Opent de weg naar c4.} e6 Bxc4 {Pion terug, met een goede stelling.}' },
    ],
  },
  {
    id: 'schots', name: 'Schotse partij', side: 'w', match: /Scotch/, puzzles: 'Scotch_Game',
    idea: 'Meteen het centrum openen met d4. Direct en actief.',
    lines: [
      { name: 'Tegen Pf6', moves: 'e4 {Pak het centrum.} e5 Nf3 {Valt e5 aan.} Nc6 d4 {Opent het centrum.} exd4 Nxd4 {Je paard staat sterk in het midden.} Nf6 Nxc6 {Ruilt voordat zwart druk zet.} bxc6 e5 {Jaagt het paard weg.} Qe7 Qe2 {Dekt e5.} Nd5 c4 {Jaagt het paard opnieuw weg.}' },
      { name: 'Tegen Lc5', moves: 'e4 {Pak het centrum.} e5 Nf3 {Valt e5 aan.} Nc6 d4 {Opent het centrum.} exd4 Nxd4 {Paard in het midden.} Bc5 Be3 {Dekt het paard.} Qf6 c3 {Nog een dekking van d4.} Nge7 Bc4 {Ontwikkelt met het oog op f7.}' },
    ],
  },
  {
    id: 'carokann', name: 'Caro-Kann', side: 'b', match: /Caro Kann/, puzzles: 'Caro-Kann_Defense',
    idea: 'Stevig tegen e4: met c6 steun je d5, en je witveldige loper komt vaak gewoon naar buiten.',
    lines: [
      { name: 'Doorschuifvariant met Lf5', moves: 'e4 c6 {Bereidt d5 voor.} d4 d5 {Daagt e4 uit.} e5 Bf5 {De loper naar buiten voordat je e6 speelt.} Nf3 e6 {Nu staat je centrum stevig.} Be2 c5 {Val de witte pionnen aan bij d4.} O-O Nc6 {Nog meer druk op d4.}' },
      { name: 'Doorschuifvariant met c5', moves: 'e4 c6 {Bereidt d5 voor.} d4 d5 {Daagt e4 uit.} e5 c5 {Val het centrum meteen aan.} dxc5 e6 {Rustig de pion terugwinnen. Met d4 raak je juist pionnen kwijt.} Be3 Nd7 {Valt c5 aan.} Bb5 Qc7 {Nog een aanvaller op c5 en e5.} Nf3 Bxc5 {Pion terug.}' },
      { name: 'Ruilvariant', moves: 'e4 c6 {Bereidt d5 voor.} d4 d5 {Daagt e4 uit.} exd5 cxd5 {Sla terug met de c-pion.} Bd3 Nc6 {Valt d4 aan.} c3 Nf6 {Ontwikkelt.} Bf4 Bg4 {De loper komt actief naar buiten.} Qb3 Qd7 {Dekt b7.}' },
      { name: 'Hoofdvariant', moves: 'e4 c6 {Bereidt d5 voor.} d4 d5 {Daagt e4 uit.} Nc3 dxe4 {Ruilt in het centrum.} Nxe4 Bf5 {Ontwikkelt en valt het paard aan.} Ng3 Bg6 {De loper gaat veilig terug.} h4 h6 {Geeft de loper een vluchtveld.} Nf3 Nd7 {Voorkomt Pe5.}' },
      { name: 'Tweepaardenvariant', moves: 'e4 c6 {Bereidt d5 voor.} Nf3 d5 {Daagt e4 uit.} Nc3 Bg4 {Penning van het paard.} h3 Bxf3 {Ruil: je stelling blijft stevig.} Qxf3 e6 {Steunt d5 en opent de andere loper.}' },
    ],
  },
  {
    id: 'e5', name: 'Klassiek met e5', side: 'b', match: /Italian|Giuoco|Two Knights Defense|Ruy Lopez|Kings Pawn|Scotch|Four Knights|Wayward|Scholar/, puzzles: 'Italian_Game',
    idea: 'Het eerlijkste antwoord op e4: een gelijk deel van het centrum en vlot ontwikkelen.',
    lines: [
      { name: 'Tegen herdersmat', moves: 'e4 e5 {Pak je deel van het centrum.} Qh5 Nc6 {Dekt e5. Speel hier nooit g6, want dan valt e5 met schaak.} Bc4 g6 {Stopt mat op f7 en jaagt de dame weg.} Qf3 Nf6 {Blokkeert de f-lijn. Jij bent verder ontwikkeld.}' },
      { name: 'Tegen Italiaans', moves: 'e4 e5 {Pak je deel van het centrum.} Nf3 Nc6 {Dekt e5.} Bc4 Bc5 {Zelfde plan, andere kant.} c3 Nf6 {Valt e4 aan.} d3 d6 {Dekt e5 en opent de loper.} O-O O-O {Koning veilig.}' },
      { name: 'Tegen Pg5', moves: 'e4 e5 {Pak je deel van het centrum.} Nf3 Nc6 {Dekt e5.} Bc4 Nf6 {Valt e4 aan.} Ng5 d5 {Onderbreekt de loper naar f7.} exd5 Na5 {Niet terugslaan met het paard, maar de loper aanvallen.} Bb5+ c6 {Blokkeert het schaak.} dxc6 bxc6 {Je hebt een pion minder, maar vlotte ontwikkeling.}' },
      { name: 'Tegen Spaans', moves: 'e4 e5 {Pak je deel van het centrum.} Nf3 Nc6 {Dekt e5.} Bb5 a6 {Vraagt de loper wat hij wil.} Ba4 Nf6 {Valt e4 aan.} O-O Be7 {Bereidt de rokade voor.} Re1 b5 {Nu moest je e5 beschermen: jaag de loper weg.} Bb3 d6 {Dekt e5 stevig.}' },
    ],
  },
  {
    id: 'frans', name: 'Franse verdediging', side: 'b', match: /French/, puzzles: 'French_Defense',
    idea: 'Een taaie pionnenketen op e6 en d5. Daarna val je het witte centrum aan met c5.',
    lines: [
      { name: 'Doorschuifvariant', moves: 'e4 e6 {Bereidt d5 voor.} d4 d5 {Daagt e4 uit.} e5 c5 {Val de keten bij d4 aan.} c3 Nc6 {Meer druk op d4.} Nf3 Qb6 {Valt d4 en b2 aan.} a3 Nh6 {Het paard gaat via h6 naar f5, weer richting d4.}' },
      { name: 'Ruilvariant', moves: 'e4 e6 {Bereidt d5 voor.} d4 d5 {Daagt e4 uit.} exd5 exd5 {Je loper op c8 is nu vrij.} Nf3 Nf6 {Ontwikkelt.} Bd3 Bd6 {Zelfde opstelling als wit.} O-O O-O {Koning veilig, gelijke stelling.}' },
      { name: 'Klassiek', moves: 'e4 e6 {Bereidt d5 voor.} d4 d5 {Daagt e4 uit.} Nc3 Nf6 {Nog een aanvaller op e4.} Bg5 Be7 {Haalt de penning weg.} e5 Nfd7 {Het paard gaat terug om c5 te steunen.} Bxe7 Qxe7 {Sla terug met de dame.} f4 O-O {Koning veilig.} Nf3 c5 {Nu val je het centrum aan.}' },
    ],
  },
  {
    id: 'siciliaans', name: 'Siciliaans', side: 'b', match: /Sicilian/, puzzles: 'Sicilian_Defense',
    idea: 'Met c5 vecht je om d4 zonder de stelling gelijk te maken. Scherp en vol kansen.',
    lines: [
      { name: 'Draak', moves: 'e4 c5 {Vecht om d4.} Nf3 d6 {Voorkomt e5.} d4 cxd4 {Ruil een zijpion voor een centrumpion.} Nxd4 Nf6 {Valt e4 aan.} Nc3 g6 {De loper komt op de lange diagonaal.} Be3 Bg7 {Een sterke loper, gericht op d4 en b2.} f3 O-O {Koning veilig.} Qd2 Nc6 {Druk op d4.}' },
      { name: 'Tegen c3', moves: 'e4 c5 {Vecht om d4.} c3 d5 {Sla direct toe: wit kan Pc3 niet meer spelen.} exd5 Qxd5 {De dame staat hier goed.} d4 Nf6 {Ontwikkelt.} Nf3 e6 {Stevig, en de loper op f8 is vrij.}' },
      { name: 'Gesloten', moves: 'e4 c5 {Vecht om d4.} Nc3 Nc6 {Houdt d4 onder controle.} g3 g6 {Ook jouw loper gaat naar de lange diagonaal.} Bg2 Bg7 {Richt op d4.} d3 d6 {Een stevige opstelling.}' },
    ],
  },
  {
    id: 'geweigerd', name: 'Damegambiet geweigerd', side: 'b', match: /Queens Gambit|Queens Pawn|London/, puzzles: 'Queens_Gambit_Declined',
    idea: 'Stevig tegen d4: je houdt pion d5 vast en ontwikkelt rustig.',
    lines: [
      { name: 'Hoofdvariant', moves: 'd4 d5 {Pak je deel van het centrum.} c4 e6 {Steunt d5.} Nc3 Nf6 {Nog een dekking van d5.} Bg5 Be7 {Haalt de penning weg.} e3 O-O {Koning veilig.} Nf3 h6 {Vraagt de loper wat hij wil.} Bh4 b6 {Je andere loper krijgt een plek op b7.}' },
      { name: 'Tegen Londen', moves: 'd4 d5 {Pak je deel van het centrum.} Bf4 Nf6 {Ontwikkelt.} e3 c5 {Val d4 aan.} c3 Nc6 {Meer druk op d4.} Nd2 e6 {Opent de loper.} Ngf3 Bd6 {Biedt ruil aan tegen de sterke loper op f4.}' },
    ],
  },
  {
    id: 'koningsindisch', name: 'Konings-Indisch', side: 'b', match: /Kings Indian|Indian Game/, puzzles: 'Kings_Indian_Defense',
    idea: 'Laat wit het centrum bouwen en val het daarna aan met e5. Een dynamische keuze tegen d4.',
    lines: [
      { name: 'Klassiek', moves: 'd4 Nf6 {Houdt e4 onder controle.} c4 g6 {De loper gaat naar g7.} Nc3 Bg7 {Richt op het centrum.} e4 d6 {Voorkomt e5.} Nf3 O-O {Koning veilig.} Be2 e5 {Nu val je het centrum aan.} O-O Nc6 {Druk op d4.} d5 Ne7 {Het paard helpt straks bij een aanval op de koning.}' },
      { name: 'Tegen Londen', moves: 'd4 Nf6 {Houdt e4 onder controle.} Bf4 g6 {De loper gaat naar g7.} e3 Bg7 {Lange diagonaal.} Nf3 O-O {Koning veilig.} Be2 d6 {Voorkomt Pe5.} h3 c5 {Val d4 aan.}' },
    ],
  },
]

export interface LineMove { san: string; uci: string; before: string; after: string; note?: string }

export function parseLine(text: string): LineMove[] {
  const chess = new Chess()
  const out: LineMove[] = []
  for (const [token, note] of text.matchAll(/\{([^}]*)\}|\S+/g)) {
    if (note !== undefined) { out[out.length - 1].note = note; continue }
    const m = chess.move(token)
    out.push({ san: m.san, uci: m.from + m.to + (m.promotion ?? ''), before: m.before, after: m.after })
  }
  return out
}
