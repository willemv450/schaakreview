import type { Game } from './chesscom'
import { analyseGame, loadMoves } from './engine'
import type { GameReview } from './review'
import { saveBatch, saveReview, type Batch, type Summary } from './store'

export const BATCH_SIZES = [10, 25, 50]

/** Een partij zonder zetten valt niet te reviewen. */
export const hasMoves = (g: Game) => /(^|\s)1\.\s*\S/.test(g.pgn.replace(/^\[.*\]$/gm, ''))

/** De nieuwste partijen zonder review. */
export const unreviewed = (games: Game[], summaries: Record<string, Summary>) =>
  games.filter((g) => !summaries[g.id] && hasMoves(g)).sort((a, b) => b.endTime - a.endTime)

/** Wat er van een onderbroken reeks nog over is. Partijen die je intussen zelf reviewde, vallen af. */
export function remaining(batch: Batch | undefined, games: Game[], summaries: Record<string, Summary>): Game[] {
  if (!batch) return []
  const byId = new Map(games.map((g) => [g.id, g]))
  return batch.ids.flatMap((id) => { const g = byId.get(id); return g && !summaries[id] ? [g] : [] })
}

export interface BatchProgress { done: number; total: number; /** Deel van de huidige partij, 0-1. */ part: number; /** Geschatte seconden die nog nodig zijn. */ seconds: number | null }
interface Deps {
  analyse: (g: Game, signal: AbortSignal, onProgress: (part: number) => void) => Promise<GameReview>
  save: (r: GameReview) => Promise<void>
  store: (b: Batch | undefined) => Promise<void>
  now: () => number
  /** Een partij die niet te lezen is, slaan we over; anders blijft de reeks erop hangen. */
  readable: (g: Game) => boolean
}
const canLoad = (g: Game) => { try { return loadMoves(g.pgn).moves.length > 0 } catch { return false } }
const REAL: Deps = { analyse: (g, signal, on) => analyseGame(g, 'snel', signal, on), save: saveReview, store: saveBatch, now: () => Date.now(), readable: canLoad }

/**
 * Reviewt de partijen één voor één. Na elke partij staat op dit apparaat wat er nog over is,
 * dus stoppen, wegklikken of herladen kost hooguit de partij waar hij mee bezig was.
 * Geeft terug hoeveel partijen niet te lezen waren.
 */
export async function runBatch(games: Game[], total: number, signal: AbortSignal, onProgress: (p: BatchProgress) => void, onSaved: () => void, deps: Deps = REAL) {
  const todo = [...games], began = deps.now(), before = total - games.length
  let skipped = 0
  const next = async () => {
    todo.shift()
    await deps.store(todo.length ? { ids: todo.map((g) => g.id), total } : undefined)
  }
  await deps.store({ ids: todo.map((g) => g.id), total })
  while (todo.length) {
    signal.throwIfAborted()
    if (!deps.readable(todo[0])) { skipped++; await next(); continue }
    const ready = games.length - todo.length
    const report = (part: number) => onProgress({
      done: before + ready, total, part,
      seconds: ready ? ((deps.now() - began) / 1000 / (ready + part)) * (todo.length - part) : null,
    })
    report(0)
    const review = await deps.analyse(todo[0], signal, report)
    await deps.save(review)
    await next()
    onSaved()
  }
  return skipped
}


