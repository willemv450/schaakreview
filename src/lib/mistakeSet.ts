import { colorOf, type Game } from './chesscom'
import { clockSeconds, startSeconds } from './clock'
import { missedTheme } from './daily'
import { SET } from './plan'
import { mistakePuzzles, type Puzzle } from './puzzles'
import type { Mistake, MistakeProgress, Summary } from './store'

/** Mijn set: een vaste groep eigen fouten die je vier rondes herhaalt, elke ronde in een andere volgorde. */

export interface Answer { ok: boolean; ms: number }
export interface Round { order: string[]; answers: Record<string, Answer> }
/** De stellingen staan er helemaal in, zodat een nieuwe review een lopende set niet verandert. `at`: wanneer je er voor het laatst aan werkte. */
export interface MistakeSet { v: 1; createdAt: number; at: number; items: Puzzle[]; rounds: Round[] }

interface Known { games: Game[]; username: string; summaries: Record<string, Summary>; mistakes: MistakeProgress }

/** Had je bij deze zet nog genoeg tijd? Zonder klok weten we het niet, dus dan telt de fout mee. */
function enoughTime(g: Game, ply: number): boolean {
  const start = startSeconds(g.timeControl), left = clockSeconds(g.pgn)[ply - 2]
  return !start || left === undefined || left >= start * SET.clock
}

interface Found { puzzle: Puzzle; game: string; ply: number; loss: number }
function candidates({ games, username, summaries, mistakes }: Known): Found[] {
  return games.filter((g) => summaries[g.id]).flatMap((g) => {
    const byPly = new Map<number, Mistake>(summaries[g.id].mistakes.filter((m) => m.color === colorOf(g, username)).map((m) => [m.ply, m]))
    return mistakePuzzles([g], summaries, {}, username).flatMap((puzzle) => {
      const ply = +puzzle.id.slice(g.id.length + 1)
      return mistakes[puzzle.id]?.solvedAt || !enoughTime(g, ply) ? [] : [{ puzzle, game: g.id, ply, loss: byPly.get(ply)!.loss }]
    })
  })
}

/** Per partij de fouten waarvan we de winstkans vooraf nog moeten opzoeken. Ging er al genoeg verloren, dan was die vanzelf hoog genoeg. */
export function unsure(k: Known): Record<string, number[]> {
  const out: Record<string, number[]> = {}
  for (const c of candidates(k)) if (c.loss < SET.minWin) (out[c.game] ??= []).push(c.ply)
  return out
}

/** Dezelfde stelling, ook als de zettellers verschillen. */
const same = (fen: string) => fen.split(' ').slice(0, 4).join(' ')

/** `winBefore`: winstkans vóór de fout, per fout uit `unsure`. `extra`: wat in de vorige set in de laatste ronde nog fout ging. */
export function chooseSet(k: Known, winBefore: Record<string, number>, extra: Puzzle[]): Puzzle[] {
  const list = candidates(k).filter((c) => (winBefore[c.puzzle.id] ?? SET.minWin) >= SET.minWin).map((c) => ({ ...c, theme: missedTheme(c.puzzle) }))
  const often = (theme?: string) => !!theme && list.filter((c) => c.theme === theme).length >= SET.themeFrom
  const scored = list.map((c) => ({ ...c, score: c.loss + (often(c.theme) ? SET.themeBonus : 0) })).sort((a, b) => b.score - a.score)
  const out = extra.slice(0, SET.size), fens = new Set(out.map((p) => same(p.fen))), perGame = new Map<string, number>()
  for (const { puzzle, game } of scored) {
    const n = perGame.get(game) ?? 0
    if (out.length >= SET.size) break
    if (n >= SET.perGame || fens.has(same(puzzle.fen))) continue
    out.push(puzzle)
    fens.add(same(puzzle.fen))
    perGame.set(game, n + 1)
  }
  return out
}

/** Een andere volgorde dan de vorige ronde. */
function shuffled(last: string[], rnd: () => number): string[] {
  const out = [...last]
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]] }
  return out.every((id, i) => id === last[i]) ? [...out.slice(1), out[0]] : out
}

export function createSet(items: Puzzle[], now: number, rnd: () => number = Math.random): MistakeSet {
  return { v: 1, createdAt: now, at: now, items, rounds: [{ order: shuffled(items.map((p) => p.id), rnd), answers: {} }] }
}

const full = (r: Round) => r.order.every((id) => r.answers[id])
export const finished = (s: MistakeSet) => s.rounds.length >= SET.rounds && full(s.rounds.at(-1)!)

/** De volgende stellingen van deze ronde. */
export function setToday(s: MistakeSet): Puzzle[] {
  const { order, answers } = s.rounds.at(-1)!
  return order.filter((id) => !answers[id]).slice(0, SET.perDay).map((id) => s.items.find((p) => p.id === id)!)
}

/** Een antwoord. Is de ronde hiermee vol, dan staat de volgende klaar. */
export function answerSet(s: MistakeSet, round: number, id: string, ok: boolean, ms: number, now: number, rnd: () => number = Math.random): MistakeSet {
  const last = s.rounds.at(-1)!
  if (round !== s.rounds.length - 1 || !last.order.includes(id) || last.answers[id]) return s
  return fillRound({ ...s, at: now, rounds: [...s.rounds.slice(0, -1), { ...last, answers: { ...last.answers, [id]: { ok, ms } } }] }, rnd)
}
/** Is de laatste ronde vol, dan komt de volgende erbij. */
export function fillRound(s: MistakeSet, rnd: () => number = Math.random): MistakeSet {
  const last = s.rounds.at(-1)!
  return full(last) && s.rounds.length < SET.rounds ? { ...s, rounds: [...s.rounds, { order: shuffled(last.order, rnd), answers: {} }] } : s
}

/** Uitslag van een volle ronde; null als die nog niet klaar is. */
export function roundOf(s: MistakeSet, round: number): { right: number; size: number; ms: number } | null {
  const r = s.rounds[round]
  if (!r || !full(r)) return null
  const list = Object.values(r.answers)
  return { right: list.filter((a) => a.ok).length, size: list.length, ms: list.reduce((n, a) => n + a.ms, 0) }
}

/** Wat in de laatste ronde fout ging, gaat mee naar de volgende set. */
export const carried = (s?: MistakeSet): Puzzle[] => (s && finished(s) ? s.items.filter((p) => !s.rounds.at(-1)!.answers[p.id].ok) : [])

export const mergeSet = (a: MistakeSet | undefined, b: MistakeSet) => (a && a.at > b.at ? a : b)

/** Meet hoe lang je nadenkt. Staat de app niet in beeld, dan loopt de tijd niet door. */
export function stopwatch(now: () => number = () => performance.now()) {
  let total = 0, since: number | null = now()
  return {
    read: () => total + (since === null ? 0 : now() - since),
    pause: () => { if (since !== null) { total += now() - since; since = null } },
    resume: () => { since ??= now() },
  }
}
