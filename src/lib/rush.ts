import { toPuzzle, type LibraryPuzzle, type Puzzle } from './puzzles'

/** Puzzle Rush: zoveel mogelijk puzzels in drie minuten. Survival: zonder klok, tot je derde fout. */
export type RushMode = 'rush' | 'survival'
export const RUSH_MS = 180_000
export const STRIKES = 3

export interface RushResult { id: string; rating?: number; themes: string[]; ok: boolean }
export interface Run { mode: RushMode; endsAt: number; solved: number; wrong: number; results: RushResult[] }

export const startRun = (mode: RushMode, now: number): Run => ({ mode, endsAt: mode === 'rush' ? now + RUSH_MS : Infinity, solved: 0, wrong: 0, results: [] })
export const answer = (run: Run, p: Pick<Puzzle, 'id' | 'rating' | 'themes'>, ok: boolean): Run =>
  ({ ...run, solved: run.solved + (ok ? 1 : 0), wrong: run.wrong + (ok ? 0 : 1), results: [...run.results, { id: p.id, rating: p.rating, themes: p.themes, ok }] })
export const isOver = (run: Run, now: number) => (run.mode === 'rush' ? now >= run.endsAt : run.wrong >= STRIKES)

/** De tijd die nog over is, zoals "2:07". */
export function rushClock(run: Run, now: number): string {
  const s = Math.ceil(Math.max(0, run.endsAt - now) / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Hoe moeilijk de volgende puzzel is: makkelijk beginnen, en een stap erbij per goede puzzel. */
export const rushRating = (solved: number) => Math.min(2300, 500 + 45 * solved)

/** Een willekeurige puzzel van de juiste moeilijkheid die je in deze ronde nog niet had. */
export function nextRush(library: LibraryPuzzle[], solved: number, used: Set<string>): Puzzle {
  const target = rushRating(solved), fresh = library.filter((p) => !used.has(p.id))
  const near = fresh.filter((p) => Math.abs(p.rating - target) <= 40)
  // Zoveel puzzels op één niveau raken in een ronde nooit op, maar met een kleine verzameling moet het ook goed gaan.
  const from = near.length ? near : fresh.length ? fresh : library
  return toPuzzle(from[Math.floor(Math.random() * from.length)])
}

/** Je beste score per soort, met wanneer. */
export type RushRecords = Partial<Record<RushMode, { best: number; at: number }>>
/** De hoogste van twee records, zodat een oudere back-up je record nooit verlaagt. Bij gelijke stand blijft het eerste staan. */
export function mergeRush(a: RushRecords = {}, b: RushRecords = {}): RushRecords {
  const out: RushRecords = { ...a }
  for (const mode of ['rush', 'survival'] as const) if (b[mode] && b[mode].best > (a[mode]?.best ?? 0)) out[mode] = b[mode]
  return out
}
