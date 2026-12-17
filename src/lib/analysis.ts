export type Color = 'w' | 'b'

/** Altijd vanuit wit gezien: positief is goed voor wit. */
export interface Score {
  kind: 'cp' | 'mate'
  value: number
  /** Alleen bij schaakmat op het bord (mat in 0). */
  winner?: Color
}
export interface Line { uci: string; pv: string[]; score: Score }
export interface PositionEval { score: Score; lines: Line[] }

export type Label = 'brilliant' | 'great' | 'best' | 'good' | 'inaccuracy' | 'mistake' | 'miss' | 'blunder'
export const LABELS: Label[] = ['brilliant', 'great', 'best', 'good', 'inaccuracy', 'mistake', 'miss', 'blunder']

export function whiteWin(s: Score): number {
  if (s.kind === 'mate') return s.winner ? (s.winner === 'w' ? 100 : 0) : s.value > 0 ? 100 : 0
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * s.value)) - 1)
}
export const winFor = (s: Score, c: Color) => (c === 'w' ? whiteWin(s) : 100 - whiteWin(s))

export function scoreText(s: Score): string {
  if (s.kind === 'mate') return s.winner ? (s.winner === 'w' ? '1-0' : '0-1') : `${s.value < 0 ? '-' : ''}M${Math.abs(s.value)}`
  const p = s.value / 100
  return `${p > 0 ? '+' : ''}${p.toFixed(1)}`
}

export interface ClassifyInput {
  isBest: boolean
  /** Winstkansen (0-100) vanuit de speler die zet. */
  bestWin: number
  playedWin: number
  /** Winstkans na de op een na beste zet; ontbreekt bij een gedwongen zet. */
  secondWin?: number
  /** Hoeveel winstkans de tegenstander met de vorige zet weggaf. */
  opponentLoss: number
  isSacrifice: boolean
  /** Terugslaan of een gratis stuk pakken: goed, maar niet knap. */
  isObvious: boolean
}

export function classify(m: ClassifyInput): Label {
  const loss = m.isBest ? 0 : Math.max(0, m.bestWin - m.playedWin)
  const hasChoice = m.secondWin !== undefined
  if (hasChoice && m.isSacrifice && loss < 2 && m.playedWin >= 50 && m.secondWin! < 97) return 'brilliant'
  if (m.isBest) {
    const critical = hasChoice && m.bestWin - m.secondWin! >= 15 && m.bestWin >= 35
    return critical && !m.isObvious ? 'great' : 'best'
  }
  if (loss >= 10 && m.opponentLoss >= 10 && m.playedWin >= 40) return 'miss'
  if (loss >= 20) return 'blunder'
  if (loss >= 10) return 'mistake'
  if (loss >= 5) return 'inaccuracy'
  return 'good'
}

/**
 * Accuraatheid per speler. `wins` = winstkans van wit per stelling.
 * De constanten zijn geijkt op 31 eigen partijen waarvan chess.com een cijfer gaf (gemiddelde afwijking 3 tot 4 punten).
 */
export function gameAccuracy(wins: number[], first: Color = 'w'): Record<Color, number | null> {
  const quality: Record<Color, number[]> = { w: [], b: [] }
  for (let i = 0; i < wins.length - 1; i++) {
    const c: Color = (i % 2 === 0) === (first === 'w') ? 'w' : 'b'
    const loss = Math.max(0, c === 'w' ? wins[i] - wins[i + 1] : wins[i + 1] - wins[i])
    quality[c].push(Math.exp(-0.04 * loss))
  }
  const total = (q: number[]) => (q.length ? Math.max(0, 100 - 230 * (1 - q.reduce((a, b) => a + b) / q.length)) : null)
  return { w: total(quality.w), b: total(quality.b) }
}
