import { Chess } from 'chess.js'
import type { Color } from './analysis'

export interface Endgame {
  id: string
  name: string
  level: 'Makkelijk' | 'Gemiddeld' | 'Lastig'
  goal: 'mate' | 'promotion' | 'draw'
  /** Jij hebt wit en bent aan zet; voor zwart wordt de stelling gespiegeld. */
  fen: string
  tips: string[]
}

/** Bij een remise-opdracht moet je zoveel zetten standhouden. */
export const HOLD = 12

export const ENDGAMES: Endgame[] = [
  { id: 'twee-torens', name: 'Mat met twee torens', level: 'Makkelijk', goal: 'mate', fen: '8/8/8/4k3/8/8/8/RR4K1 w - - 0 1',
    tips: ['Snij met één toren een rij af.', 'Geef met de andere toren schaak op de volgende rij. Zo loopt de koning naar de rand.', 'Komt de koning te dichtbij, schuif je toren dan ver naar de andere kant.'] },
  { id: 'dame', name: 'Mat met de dame', level: 'Makkelijk', goal: 'mate', fen: '8/8/8/4k3/8/8/8/KQ6 w - - 0 1',
    tips: ['Zet je dame een paardsprong van de koning en volg hem: zo drijf je hem naar de rand.', 'Haal daarna je eigen koning erbij.', 'Pas op voor pat als de koning in de hoek staat.'] },
  { id: 'toren', name: 'Mat met de toren', level: 'Gemiddeld', goal: 'mate', fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1',
    tips: ['Maak met je toren een denkbeeldige doos om de koning en maak die steeds kleiner.', 'Je koning moet meelopen, alleen lukt het de toren niet.', 'Staan de koningen recht tegenover elkaar, geef dan schaak met de toren.'] },
  { id: 'koning-voorop', name: 'Koning voor de pion', level: 'Makkelijk', goal: 'promotion', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
    tips: ['Je koning moet de weg vrijmaken, niet de pion.', 'Stap opzij en naar voren, zodat je het promotieveld bewaakt.'] },
  { id: 'wedloop', name: 'De wedloop', level: 'Makkelijk', goal: 'promotion', fen: '8/8/8/1k6/6P1/8/8/6K1 w - - 0 1',
    tips: ['Trek een vierkant van je pion naar de overkant. Komt de vijandelijke koning er niet in, dan haalt je pion het alleen.', 'Elke zet telt.'] },
  { id: 'oppositie', name: 'De oppositie', level: 'Gemiddeld', goal: 'promotion', fen: '8/8/4k3/8/4K3/8/4P3/8 w - - 0 1',
    tips: ['Staan de koningen recht tegenover elkaar met één veld ertussen, dan staat degene die niet aan zet is beter.', 'Houd je pion achter: een pionzet kan je net het tempo geven dat je nodig hebt.'] },
  { id: 'lucena', name: 'De brug bouwen (Lucena)', level: 'Lastig', goal: 'promotion', fen: '6K1/4k1P1/8/8/8/8/7r/5R2 w - - 0 1',
    tips: ['Jaag met een torenschaak eerst de koning verder weg.', 'Zet je toren daarna op de vierde rij.', 'Loopt je koning naar buiten en krijg je schaak, dan zet je de toren ertussen: dat is de brug.'] },
  { id: 'dame-pion', name: 'Dame tegen een verre pion', level: 'Lastig', goal: 'mate', fen: '3Q4/8/8/8/8/8/3pk3/K7 w - - 0 1',
    tips: ['Geef schaak tot de koning vóór zijn eigen pion moet gaan staan.', 'Dan heb je steeds één zet om je koning dichterbij te brengen.'] },
  { id: 'remise-pion', name: 'Remise houden tegen een pion', level: 'Gemiddeld', goal: 'draw', fen: '8/8/8/4k3/4p3/8/4K3/8 w - - 0 1',
    tips: ['Blijf zo lang mogelijk recht voor de pion.', 'Moet je achteruit, ga dan recht naar achteren.', 'Stapt de vijandelijke koning naar voren, ga er dan recht tegenover staan.'] },
  { id: 'philidor', name: 'Remise met de toren (Philidor)', level: 'Lastig', goal: 'draw', fen: '8/8/8/8/3pk3/R7/7r/4K3 w - - 0 1',
    tips: ['Houd je toren op de derde rij, zodat de koning er niet langs kan.', 'Zodra de pion naar die rij schuift, gaat je toren helemaal naar de andere kant.', 'Geef daarna schaak van achteren: de koning kan zich niet meer verstoppen.'] },
]

/** Spiegelt een stelling, zodat je hem met de andere kleur kunt spelen. */
export function flipFen(fen: string): string {
  const [board, turn, , , half, full] = fen.split(' ')
  const swap = (s: string) => [...s].map((c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase())).join('')
  return [board.split('/').reverse().map(swap).join('/'), turn === 'w' ? 'b' : 'w', '-', '-', half, full].join(' ')
}
export const startFen = (e: Endgame, side: Color) => (side === 'w' ? e.fen : flipFen(e.fen))

export type Outcome = 'win' | 'draw' | 'loss'
export interface Probe { outcome: Outcome; best?: string }

/** Vertaalt het tablebase-oordeel naar de kant die aan zet is. */
export const outcomeOf = (category: string): Outcome =>
  /^(win|maybe-win|syzygy-win)$/.test(category) ? 'win' : /^(loss|maybe-loss|syzygy-loss)$/.test(category) ? 'loss' : 'draw'

/** De tablebase van Lichess kent van elke stelling met weinig stukken de exacte uitkomst. */
export async function probe(fen: string): Promise<Probe> {
  let r: Response
  try { r = await fetch(`https://tablebase.lichess.ovh/standard?fen=${encodeURIComponent(fen)}`) } catch {
    throw new Error('De eindspeldatabase is niet bereikbaar. Controleer je internetverbinding.')
  }
  if (r.status === 429) throw new Error('De eindspeldatabase vraagt om even te wachten. Probeer het zo opnieuw.')
  if (!r.ok) throw new Error(`De eindspeldatabase gaf een foutmelding (${r.status}).`)
  const j = await r.json()
  return { outcome: outcomeOf(j.category), best: j.moves?.[0]?.uci }
}

export type Status = 'playing' | 'done' | 'failed'

/** Stand van de opdracht na jouw zet. `myMoves` telt die zet mee. */
export function checkGoal(goal: Endgame['goal'], after: string, promoted: boolean, forOpponent: Outcome, myMoves: number): Status {
  const chess = new Chess(after)
  if (chess.isCheckmate()) return 'done'
  if (goal === 'draw') return forOpponent === 'win' ? 'failed' : chess.isDraw() || myMoves >= HOLD ? 'done' : 'playing'
  if (chess.isDraw() || forOpponent !== 'loss') return 'failed'
  return goal === 'promotion' && promoted ? 'done' : 'playing'
}
