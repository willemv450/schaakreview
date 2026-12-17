import { Chess, type Move, type PieceSymbol, type Square } from 'chess.js'

export const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 }

const gainOf = (m: Move) => (m.captured ? VALUE[m.captured] : 0) + (m.promotion ? VALUE[m.promotion] - 1 : 0)

/** Wat een slagzet netto oplevert als beide kanten daarna verstandig terugslaan. */
export function captureGain(m: Move): number {
  return gainOf(m) - exchange(m.after, m.to)
}

function exchange(fen: string, square: Square): number {
  const captures = new Chess(fen).moves({ verbose: true }).filter((m) => m.to === square && m.captured)
  if (!captures.length) return 0
  const cheapest = captures.reduce((a, b) => (VALUE[b.piece] < VALUE[a.piece] ? b : a))
  return Math.max(0, captureGain(cheapest))
}

/** De slagzet waarmee de speler aan zet het meeste materiaal wint (geen pionnen). */
export function biggestWin(fen: string): { move: Move; gain: number } | null {
  let best: { move: Move; gain: number } | null = null
  for (const move of new Chess(fen).moves({ verbose: true })) {
    if (!move.captured || move.captured === 'p') continue
    const gain = captureGain(move)
    if (gain >= 2 && (!best || gain > best.gain)) best = { move, gain }
  }
  return best
}

/** Dezelfde stelling met de andere kant aan zet; null als dat niet kan. */
function passTurn(fen: string): string | null {
  if (new Chess(fen).inCheck()) return null
  const f = fen.split(' ')
  f[1] = f[1] === 'w' ? 'b' : 'w'
  f[3] = '-'
  return f.join(' ')
}

/** Geeft deze zet bewust materiaal weg dat eerst nog niet verloren ging? */
export function isSacrifice(m: Move): boolean {
  const offer = biggestWin(m.after)
  if (!offer || offer.gain - gainOf(m) < 2) return false
  const passed = passTurn(m.before)
  const already = passed ? biggestWin(passed)?.gain ?? 0 : 0
  return offer.gain > already
}

/** Terugslaan of gratis materiaal pakken. */
export function isObvious(m: Move, previous?: Move): boolean {
  if (!m.captured) return false
  return (!!previous?.captured && previous.to === m.to) || captureGain(m) >= 2
}
