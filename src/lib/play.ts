import { Chess, validateFen } from 'chess.js'
import type { Color, Line, Score } from './analysis'
import { t, type Text } from './i18n'

/**
 * Verder spelen tegen Stockfish. Zijn eigen laagste stand is nog te sterk voor een beginner, dus op lagere sterkte kiest hij
 * uit meerdere zetten: hoe groter `spread` (in honderdsten van een pion), hoe vaker een mindere.
 */
export type Strength = 1 | 2 | 3 | 4 | 5
export const STRENGTHS: { name: Text; lines: number; nodes: number; spread: number }[] = [
  { name: ['Very easy', 'Heel makkelijk'], lines: 24, nodes: 80_000, spread: 400 },
  { name: ['Easy', 'Makkelijk'], lines: 16, nodes: 80_000, spread: 220 },
  { name: ['Medium', 'Gemiddeld'], lines: 8, nodes: 80_000, spread: 90 },
  { name: ['Hard', 'Moeilijk'], lines: 4, nodes: 150_000, spread: 30 },
  { name: ['Full strength', 'Volle sterkte'], lines: 1, nodes: 350_000, spread: 0 },
]
/** Nog niets gekozen, of iets onbekends uit een back-up: makkelijk. */
export const strengthOf = (x: unknown): Strength => ([1, 2, 3, 4, 5].includes(x as number) ? x as Strength : 2)

const worth = (s: Score, c: Color) => (c === 'w' ? 1 : -1) * (s.kind === 'mate' ? Math.sign(s.value) * (2000 - 10 * Math.min(50, Math.abs(s.value))) : Math.max(-1500, Math.min(1500, s.value)))

/** De zet van Stockfish op deze sterkte. `rnd` ligt tussen 0 en 1. */
export function pickReply(lines: Line[], turn: Color, strength: Strength, rnd = Math.random()): string {
  const list = lines.filter(Boolean).map((l) => ({ uci: l.uci, value: worth(l.score, turn) })).sort((a, b) => b.value - a.value)
  const { spread } = STRENGTHS[strength - 1]
  if (!spread) return list[0].uci
  const weights = list.map((l) => Math.exp((l.value - list[0].value) / spread))
  let left = rnd * weights.reduce((a, b) => a + b, 0)
  return (list.find((_, i) => (left -= weights[i]) < 0) ?? list[0]).uci
}

/** De partij vanaf de stelling, met alle zetten, zodat ook herhaling van zetten wordt herkend. */
export function replay(fen: string, ucis: string[]): Chess {
  const chess = new Chess(fen)
  for (const u of ucis) chess.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })
  return chess
}

export function outcome(chess: Chess, me: Color, rival = 'Stockfish'): { kind: 'win' | 'loss' | 'draw'; text: string } | null {
  if (chess.isCheckmate()) return chess.turn() === me ? { kind: 'loss', text: t(`Checkmate. ${rival} wins this time.`, `Schaakmat. ${rival} wint deze keer.`) } : { kind: 'win', text: t(`Checkmate! You beat ${rival}.`, `Schaakmat! Je wint van ${rival}.`) }
  if (chess.isStalemate()) return { kind: 'draw', text: t('Stalemate, so it is a draw.', 'Pat, dus het is remise.') }
  if (chess.isInsufficientMaterial()) return { kind: 'draw', text: t('A draw: neither side has enough pieces left to give mate.', 'Remise: niemand heeft nog genoeg stukken om mat te zetten.') }
  if (chess.isThreefoldRepetition()) return { kind: 'draw', text: t('A draw: the same position for the third time.', 'Remise: drie keer dezelfde stelling.') }
  if (chess.isDraw()) return { kind: 'draw', text: t('A draw: 50 moves without a capture or a pawn move.', 'Remise: 50 zetten zonder slagzet of pionzet.') }
  return null
}

/** Haalt je laatste zet terug, met het antwoord erop. Zonder eigen zet verandert er niets. */
export function takeBack(fen: string, ucis: string[], me: Color): string[] {
  const first = new Chess(fen).turn() === me ? 0 : 1
  let n = ucis.length - 1
  while (n >= 0 && n % 2 !== first) n--
  return n < 0 ? ucis : ucis.slice(0, n)
}

export const validFen = (fen?: string): fen is string => !!fen && validateFen(fen).ok
