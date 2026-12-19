import { gameAccuracy, whiteWin, type Color, type Score } from './analysis'
import { colorOf, resultOf, sides, type Game } from './chesscom'
import type { ClockStats } from './clock'
import type { GameReview } from './review'

/**
 * Een paar cijfers per review, zodat Insights niet elke keer alle reviews hoeft te lezen.
 * Afgeleid van de review zelf; de review verandert er niet door.
 */
export interface GameFacts {
  v: 1
  /** `createdAt` van de review. Is die opnieuw gemaakt, dan kloppen deze cijfers niet meer. */
  at: number
  /** Oordeel na zet 10, 15 en 30 in honderdsten van een pion, vanuit wit, hooguit 10 pionnen. */
  after: Record<10 | 15 | 30, number | null>
  /** Wie stond ergens in de partij +3 of beter? */
  won: Record<Color, boolean>
  /** Fouten van de tegenstander waar je op mocht antwoorden, en hoe vaak dat goed ging. */
  chances: Record<Color, { count: number; hit: number }>
  /** Je zetten in het eindspel en je accuraatheid daarin. */
  endgame: Record<Color, { moves: number; accuracy: number }> | null
}

export const CAP = 1000
const WON = 300
/** Zo veel winstkans moet de tegenstander weggeven voordat het een kans voor jou is, en zo weinig mag jij dan verliezen. */
const CHANCE = 10, GOOD = 5

export const capped = (s: Score) => (s.kind === 'mate' ? ((s.winner ? s.winner === 'w' : s.value > 0) ? CAP : -CAP) : Math.max(-CAP, Math.min(CAP, s.value)))

/** Eindspel: nog hooguit zes stukken op het bord, los van koningen en pionnen. */
export const isEndgame = (fen: string) => fen.split(' ')[0].replace(/[^qrbnQRBN]/g, '').length <= 6

export function factsOf(r: GameReview): GameFacts {
  const at = (move: number) => (r.moves[move * 2 - 1] ? capped(r.moves[move * 2 - 1].scoreAfter) : null)
  const scores = [r.start, ...r.moves.map((m) => m.scoreAfter)]
  const chances = { w: { count: 0, hit: 0 }, b: { count: 0, hit: 0 } }
  r.moves.forEach((m, i) => {
    if (!i || r.moves[i - 1].loss < CHANCE) return
    chances[m.color].count++
    if (m.loss < GOOD) chances[m.color].hit++
  })
  const from = r.moves.findIndex((m) => isEndgame(m.fenBefore))
  let endgame: GameFacts['endgame'] = null
  if (from >= 0) {
    const acc = gameAccuracy(scores.slice(from).map(whiteWin), r.moves[from].color)
    const of = (c: Color) => ({ moves: r.moves.slice(from).filter((m) => m.color === c).length, accuracy: acc[c] ?? 0 })
    endgame = { w: of('w'), b: of('b') }
  }
  return {
    v: 1, at: r.createdAt, after: { 10: at(10), 15: at(15), 30: at(30) }, chances, endgame,
    won: { w: scores.some((s) => capped(s) >= WON), b: scores.some((s) => capped(s) <= -WON) },
  }
}

export type SkillKey = 'opening' | 'tactics' | 'endgame' | 'conversion' | 'clock'
/** Een score noemen we pas vanaf zoveel partijen. */
export const SKILL_GAMES = 10
export interface Skill { key: SkillKey; /** 0-100, of null bij te weinig partijen. */ score: number | null; games: number; /** Waar de score op berust: kansen, zetten of partijen. */ count: number }

export interface Average { value: number; games: number }
export interface Positions {
  games: number
  after: Record<Color, Record<10 | 15 | 30, Average | null>>
  /** Partijen waarin je +3 of beter stond, en welke je daarvan niet won (nieuwste eerst). */
  won: { games: number; notWon: Game[] }
}

const average = (list: number[]): Average | null => (list.length ? { value: list.reduce((a, b) => a + b, 0) / list.length, games: list.length } : null)

/** Gemiddeld oordeel na een zet, vanuit jou gezien. */
export function averageAfter(games: Game[], facts: Record<string, GameFacts>, username: string, move: 10 | 15 | 30) {
  return average(games.flatMap((g) => {
    const v = facts[g.id]?.after[move]
    return v == null ? [] : [colorOf(g, username) === 'w' ? v : -v]
  }))
}

export function positions(games: Game[], facts: Record<string, GameFacts>, username: string): Positions {
  const known = games.filter((g) => facts[g.id])
  const of = (c: Color) => {
    const list = known.filter((g) => colorOf(g, username) === c)
    return { 10: averageAfter(list, facts, username, 10), 15: averageAfter(list, facts, username, 15), 30: averageAfter(list, facts, username, 30) }
  }
  const won = known.filter((g) => facts[g.id].won[colorOf(g, username)])
  return {
    games: known.length, after: { w: of('w'), b: of('b') },
    won: { games: won.length, notWon: won.filter((g) => resultOf(sides(g, username).me) !== 'win').sort((a, b) => b.endTime - a.endTime) },
  }
}

export function skills(games: Game[], facts: Record<string, GameFacts>, clock: ClockStats | null, username: string): Skill[] {
  const known = games.flatMap((g) => (facts[g.id] ? [{ f: facts[g.id], c: colorOf(g, username) }] : []))
  const make = (key: SkillKey, n: number, count: number, score: () => number): Skill =>
    ({ key, games: n, count, score: n >= SKILL_GAMES ? Math.round(Math.max(0, Math.min(100, score()))) : null })
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)

  const opening = known.flatMap(({ f, c }) => (f.after[10] == null ? [] : [c === 'w' ? whiteWin({ kind: 'cp', value: f.after[10] }) : 100 - whiteWin({ kind: 'cp', value: f.after[10] })]))
  const tactics = known.map(({ f, c }) => f.chances[c]).filter((x) => x.count)
  const chances = sum(tactics.map((x) => x.count))
  const endgame = known.flatMap(({ f, c }) => (f.endgame?.[c].moves ? [f.endgame[c]] : []))
  const moves = sum(endgame.map((x) => x.moves))
  const { won } = positions(games, facts, username)
  return [
    make('opening', opening.length, opening.length, () => sum(opening) / opening.length),
    make('tactics', tactics.length, chances, () => (sum(tactics.map((x) => x.hit)) / chances) * 100),
    make('endgame', endgame.length, moves, () => sum(endgame.map((x) => x.accuracy * x.moves)) / moves),
    make('conversion', won.games, won.games, () => ((won.games - won.notWon.length) / won.games) * 100),
    make('clock', clock?.games ?? 0, clock?.games ?? 0, () => (1 - clock!.trouble.games / clock!.games) * 100),
  ]
}
