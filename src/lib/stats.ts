import type { Color } from './analysis'
import { sides, type Game } from './chesscom'
import { ENDGAMES } from './endgames'
import type { ThemeStats } from './daily'
import { OPENINGS } from './openings'
import { TRAINABLE } from './puzzles'
import type { Progress, Settings } from './store'

const DAY = 86_400_000

export interface RatingPoint { time: number; rating: number }

/** Jouw rating na elke rated partij in dit speeltempo, oudste eerst. */
export function ratingSeries(games: Game[], username: string, timeClass: string, since = 0): RatingPoint[] {
  return games
    .filter((g) => g.rated && g.timeClass === timeClass && g.endTime >= since)
    .map((g) => ({ time: g.endTime, rating: sides(g, username).me.rating }))
    .sort((a, b) => a.time - b.time)
}

/** Het rated speeltempo dat je de laatste 90 dagen het meest speelde; anders over alle partijen. */
export function mainTimeClass(games: Game[], now = Date.now()): string | null {
  const count = (list: Game[]) => {
    const n = new Map<string, number>()
    for (const g of list) if (g.rated) n.set(g.timeClass, (n.get(g.timeClass) ?? 0) + 1)
    return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
  }
  return count(games.filter((g) => g.endTime >= now - 90 * DAY)) ?? count(games)
}

export interface ThemeRow { theme: string; played: number; solved: number; percent: number }
/** Onder dit aantal puzzels zegt een percentage nog weinig. */
export const FEW_PUZZLES = 5
/** Je score per puzzelthema over de laatste 20 puzzels, zwakste eerst. Thema's met weinig puzzels staan achteraan. */
export const themeRows = (stats: ThemeStats): ThemeRow[] => Object.entries(stats).filter(([theme, r]) => TRAINABLE.includes(theme) && r)
  .map(([theme, r]) => { const solved = [...r].filter((x) => x === '1').length; return { theme, played: r.length, solved, percent: Math.round((solved / r.length) * 100) } })
  .sort((a, b) => +(a.played < FEW_PUZZLES) - +(b.played < FEW_PUZZLES) || a.percent - b.percent || b.played - a.played)

/** Hoeveel varianten en eindspelen je al eens foutloos deed. */
export function lessonProgress(openings: Progress, endgames: Progress) {
  const lines = OPENINGS.flatMap((o) => o.lines.map((_, i) => `${o.id}:${i}`))
  return {
    lines: { done: lines.filter((k) => openings[k]).length, total: lines.length },
    endgames: { done: ENDGAMES.filter((e) => endgames[e.id]).length, total: ENDGAMES.length },
  }
}

/** De eerste opening met varianten die je nog niet kent, voor de kleur waarmee je oefent. */
export function nextOpening(openings: Progress, side: Settings['side']): string | null {
  const fits = (c: Color) => side === 'both' || side === c
  const open = OPENINGS.find((o) => fits(o.side) && o.lines.some((_, i) => !openings[`${o.id}:${i}`]))
  return open?.id ?? null
}
