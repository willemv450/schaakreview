import { winFor, type Color, type PositionEval, type Score } from './analysis'
import { colorOf, endCode, resultOf, sides, type Game, type Result } from './chesscom'
import { t } from './i18n'
import { FINISH, REPEAT_DAYS } from './plan'
import { outcome, replay } from './play'
import { addDays, afterLine, daysUntil, type Repeat } from './repeat'
import { terminalScore, type GameReview } from './review'

/** Maak het af: speel een stelling uit die je in een eigen partij gewonnen had staan, maar niet won. */

/** Een stelling met zijn herhalingen, per partij bewaard. Een nieuwe review van die partij verandert hem niet. */
export interface Won extends Repeat { ply: number; fen: string; me: Color; score: Score }
export type WonPositions = Record<string, Won>

/** Wat Stockfish op volle sterkte van één eigen zet vond: ervoor, de beste zet, en erna. */
export interface Judged { before: Score; best: string; after: Score }
/** `helped`: je nam een zet terug of begon opnieuw. */
export interface Attempt { ucis: string[]; judged: Judged[]; helped: boolean }

export interface FinishPart extends Attempt {
  kind: 'finish'; game: string; ply: number; fen: string; me: Color; score: Score
  opponent: string; date: number; /** Hoe de partij echt afliep. */ result: Result; how: string
  /** `again`: deze stelling komt na zoveel dagen terug. */
  why: { again?: number }
  /** Hoe het vandaag ging. */
  ended?: 'clean' | 'helped' | 'stopped'; doneAt?: number
}

/** Je voordeel in honderdsten van een pion; mat telt als oneindig. */
export const valueFor = (s: Score, me: Color) => {
  const sign = me === 'w' ? 1 : -1
  return s.kind === 'mate' ? (s.winner ? (s.winner === me ? 1 : -1) : Math.sign(s.value) * sign) * Infinity : s.value * sign
}
const canStart = (s: Score, me: Color) => valueFor(s, me) >= FINISH.start && !(s.kind === 'mate' && Math.abs(s.value) <= FINISH.skipMate)

/** Je beurten met genoeg voordeel om mee te beginnen, de laatste eerst. */
export const winningTurns = (r: GameReview, me: Color) =>
  r.moves.flatMap((m, ply) => (m.color === me && canStart(m.scoreBefore, me) ? [{ ply, fen: m.fenBefore, score: m.scoreBefore }] : [])).reverse()

interface Choice { games: Game[]; /** Partijen waarin je +3 of beter stond en niet won. */ notWon: Game[]; username: string; won: WonPositions; today: string }

/** De stelling van vandaag: eerst wat terugkomt, dan een nieuwe. Een nieuwe controleren we eerst op volle sterkte. */
export async function chooseWon({ games, notWon, username, won, today }: Choice, read: (id: string) => Promise<GameReview | undefined>, evaluate: (fen: string) => Promise<PositionEval>): Promise<FinishPart | undefined> {
  const make = (g: Game, { ply, fen, me, score }: Pick<Won, 'ply' | 'fen' | 'me' | 'score'>, why: FinishPart['why']): FinishPart => {
    const { me: mine, them } = sides(g, username)
    return { kind: 'finish', game: g.id, ply, fen, me, score, opponent: them.name, date: g.endTime, result: resultOf(mine), how: endCode(g), why, ucis: [], judged: [], helped: false }
  }
  const [due] = games.flatMap((g) => { const w = won[g.id]; return w?.due && w.due <= today ? [{ g, w }] : [] }).sort((a, b) => a.w.due.localeCompare(b.w.due) || a.w.at - b.w.at)
  if (due) return make(due.g, due.w, { again: REPEAT_DAYS[due.w.step] })

  const rank = (g: Game) => { const i = FINISH.tempos.indexOf(g.timeClass); return i < 0 ? FINISH.tempos.length : i }
  for (const g of notWon.filter((x) => !won[x.id]).sort((a, b) => rank(a) - rank(b) || b.endTime - a.endTime)) {
    const review = await read(g.id), me = colorOf(g, username)
    if (!review) continue
    for (const turn of winningTurns(review, me).slice(0, FINISH.tries)) {
      // Start de schaakengine niet, dan geldt het oordeel uit de review.
      const score = await evaluate(turn.fen).then((e) => e.score, () => turn.score)
      if (canStart(score, me)) return make(g, { ...turn, me, score }, {})
    }
  }
}

/** Je begint zelf, dus je eigen zetten zijn de eerste, derde, vijfde enzovoort. */
export const ownMoves = (a: Attempt) => Math.ceil(a.ucis.length / 2)

/** Beoordeelt je eigen zetten die nog geen oordeel hebben. `ask` rekent altijd op volle sterkte. */
export async function judgeMoves(fen: string, a: Attempt, ask: (fen: string) => Promise<PositionEval>): Promise<Attempt> {
  let out = a
  while (out.judged.length < ownMoves(a)) {
    const i = out.judged.length * 2, before = await ask(replay(fen, a.ucis.slice(0, i)).fen()), next = replay(fen, a.ucis.slice(0, i + 1))
    const after = terminalScore(next) ?? (await ask(next.fen())).score
    out = { ...out, judged: [...out.judged, { before: before.score, best: before.lines[0].uci, after }] }
  }
  return out
}

export function statusOf(fen: string, me: Color, a: Attempt): 'playing' | 'achieved' | 'lost' {
  const over = outcome(replay(fen, a.ucis), me)
  if (over?.kind === 'win') return 'achieved'
  if (!a.judged.length || a.judged.length < ownMoves(a)) return 'playing'
  const value = valueFor(a.judged.at(-1)!.after, me)
  if (over || value < FINISH.lost) return 'lost'
  return a.judged.length >= FINISH.moves && value >= FINISH.hold ? 'achieved' : 'playing'
}

/** De eigen zet waarmee de meeste winstkans verdween. */
export function culprit(fen: string, me: Color, a: Attempt): Judged & { index: number; played: string } {
  const over = outcome(replay(fen, a.ucis), me)
  // Aan de stelling zelf ziet Stockfish geen herhaling van zetten. Is de partij voorbij, dan telt de uitslag.
  const list = over && over.kind !== 'win' ? [...a.judged.slice(0, -1), { ...a.judged.at(-1)!, after: over.kind === 'draw' ? { kind: 'cp', value: 0 } : { kind: 'mate', value: 0, winner: me === 'w' ? 'b' : 'w' } } as Judged] : a.judged
  const drop = (j: Judged) => winFor(j.before, me) - winFor(j.after, me)
  const index = list.reduce((top, j, i) => (drop(j) >= drop(list[top]) ? i : top), 0)
  return { ...list[index], index, played: a.ucis[index * 2] }
}

/** Terug naar vlak voor je eigen zet met dit nummer (vanaf 0). Dat is hulp. */
export const undoTo = (a: Attempt, index: number): Attempt => ({ ucis: a.ucis.slice(0, index * 2), judged: a.judged.slice(0, index), helped: true })

/** Zijn volgende beurt. Anders dan een openingslijn komt hij ook na een mislukte eerste keer terug. */
export const afterTry = (old: Repeat | undefined, clean: boolean, today: string, at: number): Repeat =>
  afterLine(old, clean, today, at) ?? { step: 0, due: addDays(today, REPEAT_DAYS[0]), at }

/** Wanneer de stelling terugkomt, in één zin. */
export function backText(due: string, today: string): string {
  if (!due) return t('You won it again after 1, 3, 7 and 14 days, so this position is finished.', 'Je won hem opnieuw na 1, 3, 7 en 14 dagen, dus deze stelling is klaar.')
  const n = daysUntil(due, today)
  return n <= 1 ? t('This position comes back tomorrow.', 'Deze stelling komt morgen terug.') : t(`This position comes back in ${n} days.`, `Deze stelling komt over ${n} dagen terug.`)
}
