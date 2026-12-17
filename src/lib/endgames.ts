import { Chess } from 'chess.js'
import type { Color } from './analysis'
import { t, type Text } from './i18n'

export type Level = 'easy' | 'medium' | 'hard'
export const LEVEL: Record<Level, Text> = { easy: ['Easy', 'Makkelijk'], medium: ['Medium', 'Gemiddeld'], hard: ['Hard', 'Lastig'] }

export interface Endgame {
  id: string
  name: Text
  level: Level
  goal: 'mate' | 'promotion' | 'draw'
  /** Jij hebt wit en bent aan zet; voor zwart wordt de stelling gespiegeld. */
  fen: string
  tips: Text[]
}

/** Bij een remise-opdracht moet je zoveel zetten standhouden. */
export const HOLD = 12

export const ENDGAMES: Endgame[] = [
  { id: 'twee-torens', name: ['Mate with two rooks', 'Mat met twee torens'], level: 'easy', goal: 'mate', fen: '8/8/8/4k3/8/8/8/RR4K1 w - - 0 1',
    tips: [
      ['Cut off a rank with one rook.', 'Snij met één toren een rij af.'],
      ['Give check with the other rook on the next rank. That drives the king to the edge.', 'Geef met de andere toren schaak op de volgende rij. Zo loopt de koning naar de rand.'],
      ['If the king comes too close, move your rook far away to the other side.', 'Komt de koning te dichtbij, schuif je toren dan ver naar de andere kant.'],
    ] },
  { id: 'dame', name: ['Mate with the queen', 'Mat met de dame'], level: 'easy', goal: 'mate', fen: '8/8/8/4k3/8/8/8/KQ6 w - - 0 1',
    tips: [
      ['Put your queen a knight’s jump away from the king and follow it: that drives it to the edge.', 'Zet je dame een paardsprong van de koning en volg hem: zo drijf je hem naar de rand.'],
      ['Then bring your own king closer.', 'Haal daarna je eigen koning erbij.'],
      ['Watch out for stalemate when the king is in the corner.', 'Pas op voor pat als de koning in de hoek staat.'],
    ] },
  { id: 'toren', name: ['Mate with the rook', 'Mat met de toren'], level: 'medium', goal: 'mate', fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1',
    tips: [
      ['Use your rook to build an imaginary box around the king and keep making it smaller.', 'Maak met je toren een denkbeeldige doos om de koning en maak die steeds kleiner.'],
      ['Your king has to help: the rook cannot do it alone.', 'Je koning moet meelopen, alleen lukt het de toren niet.'],
      ['When the kings stand directly opposite each other, give check with the rook.', 'Staan de koningen recht tegenover elkaar, geef dan schaak met de toren.'],
    ] },
  { id: 'koning-voorop', name: ['King in front of the pawn', 'Koning voor de pion'], level: 'easy', goal: 'promotion', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
    tips: [
      ['Your king clears the way, not the pawn.', 'Je koning moet de weg vrijmaken, niet de pion.'],
      ['Step aside and forward, so you control the promotion square.', 'Stap opzij en naar voren, zodat je het promotieveld bewaakt.'],
    ] },
  { id: 'wedloop', name: ['The race', 'De wedloop'], level: 'easy', goal: 'promotion', fen: '8/8/8/1k6/6P1/8/8/6K1 w - - 0 1',
    tips: [
      ['Draw a square from your pawn to the other side. If the enemy king can’t get into it, your pawn promotes on its own.', 'Trek een vierkant van je pion naar de overkant. Komt de vijandelijke koning er niet in, dan haalt je pion het alleen.'],
      ['Every move counts.', 'Elke zet telt.'],
    ] },
  { id: 'oppositie', name: ['The opposition', 'De oppositie'], level: 'medium', goal: 'promotion', fen: '8/8/4k3/8/4K3/8/4P3/8 w - - 0 1',
    tips: [
      ['When the kings face each other with one square between them, the side not to move is better off.', 'Staan de koningen recht tegenover elkaar met één veld ertussen, dan staat degene die niet aan zet is beter.'],
      ['Keep your pawn back: a pawn move can give you exactly the tempo you need.', 'Houd je pion achter: een pionzet kan je net het tempo geven dat je nodig hebt.'],
    ] },
  { id: 'lucena', name: ['Building a bridge (Lucena)', 'De brug bouwen (Lucena)'], level: 'hard', goal: 'promotion', fen: '6K1/4k1P1/8/8/8/8/7r/5R2 w - - 0 1',
    tips: [
      ['First drive the king further away with a rook check.', 'Jaag met een torenschaak eerst de koning verder weg.'],
      ['Then put your rook on the fourth rank.', 'Zet je toren daarna op de vierde rij.'],
      ['When your king walks out and gets checked, put the rook in between: that is the bridge.', 'Loopt je koning naar buiten en krijg je schaak, dan zet je de toren ertussen: dat is de brug.'],
    ] },
  { id: 'dame-pion', name: ['Queen against a far pawn', 'Dame tegen een verre pion'], level: 'hard', goal: 'mate', fen: '3Q4/8/8/8/8/8/3pk3/K7 w - - 0 1',
    tips: [
      ['Give checks until the king has to stand in front of its own pawn.', 'Geef schaak tot de koning vóór zijn eigen pion moet gaan staan.'],
      ['Each time that gives you one move to bring your king closer.', 'Dan heb je steeds één zet om je koning dichterbij te brengen.'],
    ] },
  { id: 'remise-pion', name: ['Holding a draw against a pawn', 'Remise houden tegen een pion'], level: 'medium', goal: 'draw', fen: '8/8/8/4k3/4p3/8/4K3/8 w - - 0 1',
    tips: [
      ['Stay directly in front of the pawn for as long as you can.', 'Blijf zo lang mogelijk recht voor de pion.'],
      ['If you have to retreat, go straight back.', 'Moet je achteruit, ga dan recht naar achteren.'],
      ['When the enemy king steps forward, stand directly opposite it.', 'Stapt de vijandelijke koning naar voren, ga er dan recht tegenover staan.'],
    ] },
  { id: 'philidor', name: ['Drawing with the rook (Philidor)', 'Remise met de toren (Philidor)'], level: 'hard', goal: 'draw', fen: '8/8/8/8/3pk3/R7/7r/4K3 w - - 0 1',
    tips: [
      ['Keep your rook on the third rank so the king can’t get past.', 'Houd je toren op de derde rij, zodat de koning er niet langs kan.'],
      ['As soon as the pawn moves to that rank, send your rook all the way to the other side.', 'Zodra de pion naar die rij schuift, gaat je toren helemaal naar de andere kant.'],
      ['Then check from behind: the king has nowhere to hide.', 'Geef daarna schaak van achteren: de koning kan zich niet meer verstoppen.'],
    ] },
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
    throw new Error(t('The endgame database cannot be reached. Check your internet connection.', 'De eindspeldatabase is niet bereikbaar. Controleer je internetverbinding.'))
  }
  if (r.status === 429) throw new Error(t('The endgame database asks you to wait a moment. Try again shortly.', 'De eindspeldatabase vraagt om even te wachten. Probeer het zo opnieuw.'))
  if (!r.ok) throw new Error(t(`The endgame database returned an error (${r.status}).`, `De eindspeldatabase gaf een foutmelding (${r.status}).`))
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
