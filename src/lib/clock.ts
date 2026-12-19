import { colorOf, resultOf, sides, type Game } from './chesscom'
import { tally, type Tally } from './insights'

/** Onder dit deel van je begintijd noemen we het tijdnood. */
export const TROUBLE = 0.1

/** Begintijd in seconden. Een partij met dagen per zet heeft geen klok die afloopt. */
export function startSeconds(timeControl: string): number | null {
  const m = /^(\d+)(?:\+\d+)?$/.exec(timeControl)
  return m && +m[1] > 0 ? +m[1] : null
}

/** Resterende seconden na elke halve zet, mét tienden. */
export const clockSeconds = (pgn: string) =>
  [...pgn.matchAll(/\[%clk (\d+):(\d+):(\d+(?:\.\d+)?)/g)].map(([, h, m, s]) => +h * 3600 + +m * 60 + +s)

export interface GameClock {
  start: number
  /** Seconden over aan het eind; 0 als je door je tijd ging. */
  left: number
  /** Je eerste zet met minder dan 10% van je begintijd, of null. */
  troubleAt: number | null
}

export function clockOf(g: Game, username: string): GameClock | null {
  const start = startSeconds(g.timeControl)
  const mine = clockSeconds(g.pgn).filter((_, i) => (i % 2 === 0) === (colorOf(g, username) === 'w'))
  if (!start || !mine.length) return null
  const flagged = sides(g, username).me.result === 'timeout'
  const low = mine.findIndex((s) => s < start * TROUBLE)
  // Wie door zijn tijd gaat zonder eerst een zet in tijdnood te doen, kwam er tijdens de zet daarna in.
  return { start, left: flagged ? 0 : mine.at(-1)!, troubleAt: low >= 0 ? low + 1 : flagged ? mine.length + 1 : null }
}

export interface ClockStats {
  /** Partijen met een klok en minstens één eigen zet. */
  games: number
  /** Verloren partijen, en hoeveel daarvan op tijd. */
  losses: number
  onTime: number
  /** Gemiddeld over: deel van de begintijd (0-100) en seconden. */
  leftPercent: number
  leftSeconds: number
  trouble: { games: number; /** Gemiddelde zet waarop het begint. */ move: number | null; tally: Tally }
  calm: Tally
}

export function clockStats(games: Game[], username: string): ClockStats | null {
  const list = games.flatMap((g) => { const c = clockOf(g, username); return c ? [{ g, c }] : [] })
  if (!list.length) return null
  const mean = (f: (x: (typeof list)[number]) => number) => list.reduce((n, x) => n + f(x), 0) / list.length
  const low = list.filter((x) => x.c.troubleAt != null)
  const lost = list.filter((x) => resultOf(sides(x.g, username).me) === 'loss')
  return {
    games: list.length, losses: lost.length, onTime: lost.filter((x) => sides(x.g, username).me.result === 'timeout').length,
    // Met een increment kun je meer overhouden dan je begintijd; meer dan alles telt niet.
    leftPercent: mean((x) => Math.min(1, x.c.left / x.c.start)) * 100, leftSeconds: mean((x) => x.c.left),
    trouble: { games: low.length, move: low.length ? low.reduce((n, x) => n + x.c.troubleAt!, 0) / low.length : null, tally: tally(low.map((x) => x.g), username) },
    calm: tally(list.filter((x) => x.c.troubleAt == null).map((x) => x.g), username),
  }
}
