import { Chess, type Move } from 'chess.js'
import { classify, gameAccuracy, LABELS, whiteWin, winFor, type Color, type Label, type PositionEval, type Score } from './analysis'
import { isObvious, isSacrifice } from './tactics'

export const REVIEW_VERSION = 2

export interface ReviewMove {
  san: string
  uci: string
  color: Color
  fenBefore: string
  fenAfter: string
  label: Label
  loss: number
  bestUci: string
  bestSan: string
  scoreBefore: Score
  scoreAfter: Score
}
export interface GameReview {
  version: number
  gameId: string
  createdAt: number
  start: Score
  moves: ReviewMove[]
  accuracy: Record<Color, number | null>
  counts: Record<Color, Record<Label, number>>
}

export const uciOf = (m: Move) => m.from + m.to + (m.promotion ?? '')

export const applyUci = (fen: string, uci: string) => new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })

export function sanOf(fen: string, uci: string): string {
  try {
    return applyUci(fen, uci).san
  } catch {
    return uci
  }
}

/** Oordeel voor een stelling waarin het spel voorbij is; anders null. */
export function terminalScore(chess: Chess): Score | null {
  if (chess.isCheckmate()) return { kind: 'mate', value: 0, winner: chess.turn() === 'w' ? 'b' : 'w' }
  if (chess.isDraw()) return { kind: 'cp', value: 0 }
  return null
}

const emptyCounts = () => Object.fromEntries(LABELS.map((l) => [l, 0])) as Record<Label, number>

/** `evals[i]` hoort bij de stelling voor zet i; het laatste element bij de slotstelling. */
export function buildReview(gameId: string, moves: Move[], evals: PositionEval[]): GameReview {
  const counts = { w: emptyCounts(), b: emptyCounts() }
  let opponentLoss = 0
  const reviewed = moves.map((m, i): ReviewMove => {
    const before = evals[i]
    const after = evals[i + 1]
    const uci = uciOf(m)
    const best = before.lines[0]?.uci ?? uci
    // Mat op het bord is nooit te verbeteren, ook niet als de engine een ander mat vond.
    const isBest = best === uci || after.score.winner === m.color
    const bestWin = winFor(before.score, m.color)
    const playedWin = isBest ? bestWin : winFor(after.score, m.color)
    const second = before.lines[1]
    const loss = Math.max(0, bestWin - playedWin)
    const label = classify({
      isBest, bestWin, playedWin, opponentLoss,
      secondWin: second && winFor(second.score, m.color),
      isSacrifice: loss < 2 && isSacrifice(m),
      isObvious: isObvious(m, moves[i - 1]),
    })
    counts[m.color][label]++
    opponentLoss = loss
    return {
      san: m.san, uci, color: m.color, fenBefore: m.before, fenAfter: m.after, label, loss,
      bestUci: isBest ? uci : best, bestSan: isBest ? m.san : sanOf(m.before, best),
      scoreBefore: before.score, scoreAfter: after.score,
    }
  })
  return {
    version: REVIEW_VERSION, gameId, createdAt: Date.now(), start: evals[0].score, moves: reviewed, counts,
    accuracy: gameAccuracy(evals.map((e) => whiteWin(e.score)), moves[0]?.color),
  }
}
