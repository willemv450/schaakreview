import type { Color, Label } from './analysis'
import { colorOf, resultOf, sides, type Game } from './chesscom'
import { clockStats, type ClockStats } from './clock'
import { averageAfter, positions, skills, type Average, type GameFacts, type Positions, type Skill } from './facts'
import type { Text } from './i18n'
import { OPENINGS } from './openings'
import { familyName, familyOf, variantsOf, type Variant } from './openings/names'
import type { Summary } from './store'

/** Inzichten uit je bewaarde partijen. Alles wordt hier berekend; de pagina zet het alleen in woorden. */

/** Een sterk of zwak punt noemen we pas vanaf zoveel partijen. */
export const MIN_GAMES = 10
/** Binnen zoveel ratingpunten is een tegenstander even sterk. */
export const EQUAL_BAND = 25
/** Een opening telt mee als sterk of zwak vanaf zoveel partijen; onder de 10 staat erbij dat het er weinig zijn. */
export const MIN_LINE = 3

export interface Tally { games: number; win: number; draw: number; loss: number; /** 0-100: winst telt 1, remise een half. */ score: number }
export type Verdict = 'strong' | 'weak' | null

export function tally(games: Game[], username: string): Tally {
  const t = { games: games.length, win: 0, draw: 0, loss: 0, score: 0 }
  for (const g of games) t[resultOf(sides(g, username).me)]++
  t.score = t.games ? Math.round(((t.win + t.draw / 2) / t.games) * 100) : 0
  return t
}

/** Sterk of zwak ten opzichte van je gemiddelde; alleen met genoeg partijen en minstens 10 punten verschil. */
export function verdict(part: Tally, overall: Tally): Verdict {
  if (part.games < MIN_GAMES || overall.games < MIN_GAMES) return null
  return part.score - overall.score >= 10 ? 'strong' : overall.score - part.score >= 10 ? 'weak' : null
}

export type Strength = 'lower' | 'equal' | 'higher'
export interface Ratings { me: number; them: number }
export const strengthOf = ({ me, them }: Ratings): Strength => (them - me < -EQUAL_BAND ? 'lower' : them - me > EQUAL_BAND ? 'higher' : 'equal')

/** Meer dan dit verandert de rating van een tegenstander zelden in één partij. */
const MAX_CHANGE = 20
/**
 * De ratings van vóór elke partij. Chess.com geeft die van erna, en dan lijkt wie je versloeg zwakker dan hij was.
 * Die van jou is bekend uit je vorige partij in hetzelfde tempo. Die van je tegenstander is een schatting: ongeveer evenveel de andere kant op.
 * De eerste partij per tempo ontbreekt, want daarvan is je rating ervoor niet bekend.
 */
export function ratingsBefore(games: Game[], username: string): Map<string, Ratings> {
  const last = new Map<string, number>(), before = new Map<string, Ratings>()
  // De lijst staat op nieuwste eerst. Omdraaien houdt partijen met dezelfde eindtijd in de goede volgorde.
  for (const g of [...games].reverse().sort((a, b) => a.endTime - b.endTime)) {
    const { me, them } = sides(g, username), mine = last.get(g.timeClass)
    if (!g.rated) before.set(g.id, { me: me.rating, them: them.rating })
    else if (mine !== undefined) before.set(g.id, { me: mine, them: them.rating + Math.max(-MAX_CHANGE, Math.min(MAX_CHANGE, me.rating - mine)) })
    last.set(g.timeClass, me.rating)
  }
  return before
}

/** Eén opening met al zijn varianten samen, net als bij de lessen. */
export interface OpeningRow {
  id: string; name: Text; color: Color; tally: Tally; training?: string; variants: Variant[]
  /** Alleen uit gereviewde partijen: je accuraatheid, en hoe je er na zet 10 voor staat (honderdsten van een pion, vanuit jou). */
  accuracy: Average | null; exit: Average | null
}
export type LossReason = 'checkmated' | 'resigned' | 'timeout' | 'abandoned' | 'other'
export interface Reviewed { games: number; accuracy: number | null; perGame: Record<'inaccuracy' | 'mistake' | 'blunder' | 'miss', number> }

export type Pattern =
  | { kind: 'time'; losses: number; count: number }
  | { kind: 'mated'; losses: number; count: number }
  | { kind: 'opening'; name: Text; color: Color; tally: Tally; training?: string }
  | { kind: 'color'; color: Color; tally: Tally; other: Tally }
  | { kind: 'lower'; tally: Tally }
  | { kind: 'blunders'; games: number; perGame: number }

export interface Insights {
  overall: Tally
  byColor: Record<Color, Tally>
  byStrength: Record<Strength, Tally & { opponent: number | null }>
  openings: Record<Color, OpeningRow[]>
  lines: Record<Color, { strong: OpeningRow[]; weak: OpeningRow[] }>
  losses: { total: number; reasons: Record<LossReason, number> }
  reviewed: Reviewed
  clock: ClockStats | null
  positions: Positions
  skills: Skill[]
  patterns: Pattern[]
}

/** De training die bij een opening hoort, voor jouw kleur. */
export function trainingFor(family: string, color: Color) {
  const fits = OPENINGS.filter((o) => o.side === color && !o.first && o.families.includes(family))
  // Een training voor alleen deze opening is preciezer dan een brede.
  return fits.sort((a, b) => a.families.length - b.families.length)[0]?.id
}

/** `facts` hoort bij de reviews; zie facts.ts. */
export function insights(games: Game[], summaries: Record<string, Summary>, username: string, facts: Record<string, GameFacts> = {}): Insights {
  const overall = tally(games, username)
  const mine = (c: Color) => games.filter((g) => colorOf(g, username) === c)
  const byColor = { w: tally(mine('w'), username), b: tally(mine('b'), username) }

  const before = ratingsBefore(games, username)
  const byStrength = {} as Insights['byStrength']
  for (const s of ['lower', 'equal', 'higher'] as Strength[]) {
    const list = games.filter((g) => before.has(g.id) && strengthOf(before.get(g.id)!) === s)
    const opponent = list.length ? Math.round(list.reduce((n, g) => n + before.get(g.id)!.them, 0) / list.length) : null
    byStrength[s] = { ...tally(list, username), opponent }
  }

  const accuracyOf = (list: Game[]): number[] => list.flatMap((g) => summaries[g.id]?.accuracy[colorOf(g, username)] ?? [])
  const openings = { w: [], b: [] } as Record<Color, OpeningRow[]>
  const lines = {} as Insights['lines']
  for (const c of ['w', 'b'] as Color[]) {
    const groups = new Map<string, Game[]>()
    for (const g of mine(c)) { const id = familyOf(g); if (id) groups.set(id, [...(groups.get(id) ?? []), g]) }
    const rows = [...groups].map(([id, list]): OpeningRow => {
      const acc = accuracyOf(list)
      return {
        id, name: familyName(id), color: c, tally: tally(list, username), training: trainingFor(id, c), variants: variantsOf(list), exit: averageAfter(list, facts, username, 10),
        accuracy: acc.length ? { value: acc.reduce((a, b) => a + b, 0) / acc.length, games: acc.length } : null,
      }
    }).sort((a, b) => b.tally.games - a.tally.games || a.id.localeCompare(b.id))
    openings[c] = rows.slice(0, 6)
    // Sterk en zwak is ten opzichte van je gemiddelde. Bij gelijke score weegt de opening met meer partijen zwaarder.
    const enough = rows.filter((r) => r.tally.games >= MIN_LINE)
    lines[c] = {
      strong: enough.filter((r) => r.tally.score > overall.score).sort((a, b) => b.tally.score - a.tally.score).slice(0, 5),
      weak: enough.filter((r) => r.tally.score < overall.score).sort((a, b) => a.tally.score - b.tally.score).slice(0, 5),
    }
  }

  const reasons: Record<LossReason, number> = { checkmated: 0, resigned: 0, timeout: 0, abandoned: 0, other: 0 }
  const lost = games.filter((g) => resultOf(sides(g, username).me) === 'loss')
  for (const g of lost) {
    const r = sides(g, username).me.result
    reasons[r in reasons && r !== 'other' ? (r as LossReason) : 'other']++
  }

  const done = games.filter((g) => summaries[g.id])
  const acc = accuracyOf(done)
  const per = (l: Label) => (done.length ? done.reduce((n, g) => n + summaries[g.id].counts[colorOf(g, username)][l], 0) / done.length : 0)
  const reviewed: Reviewed = {
    games: done.length,
    accuracy: acc.length ? acc.reduce((a, b) => a + b, 0) / acc.length : null,
    perGame: { inaccuracy: per('inaccuracy'), mistake: per('mistake'), blunder: per('blunder'), miss: per('miss') },
  }

  const clock = clockStats(games, username)
  const result: Insights = {
    overall, byColor, byStrength, openings, lines, losses: { total: lost.length, reasons }, reviewed, clock,
    positions: positions(games, facts, username), skills: skills(games, facts, clock, username), patterns: [],
  }
  result.patterns = patterns(result)
  return result
}

/**
 * Hooguit drie concrete patronen, belangrijkste eerst. Elk berust op minstens 10 partijen.
 * Gewicht: ongeveer hoeveel partijpunten het patroon je kost, zodat patronen onderling te vergelijken zijn.
 */
export function patterns(i: Omit<Insights, 'patterns'>): Pattern[] {
  const found: { weight: number; p: Pattern }[] = []
  const { total, reasons } = i.losses
  if (total >= MIN_GAMES) {
    if (reasons.timeout / total >= 0.3) found.push({ weight: reasons.timeout / 2, p: { kind: 'time', losses: total, count: reasons.timeout } })
    if (reasons.checkmated / total >= 0.3) found.push({ weight: reasons.checkmated / 2, p: { kind: 'mated', losses: total, count: reasons.checkmated } })
  }
  const weakest = [...i.openings.w, ...i.openings.b].filter((o) => verdict(o.tally, i.overall) === 'weak').sort((a, b) => a.tally.score - b.tally.score)[0]
  if (weakest) found.push({ weight: (weakest.tally.games * (i.overall.score - weakest.tally.score)) / 100, p: { kind: 'opening', name: weakest.name, color: weakest.color, tally: weakest.tally, training: weakest.training } })
  for (const c of ['w', 'b'] as Color[]) {
    const other = i.byColor[c === 'w' ? 'b' : 'w']
    if (i.byColor[c].games >= MIN_GAMES && other.games >= MIN_GAMES && other.score - i.byColor[c].score >= 10)
      found.push({ weight: (i.byColor[c].games * (other.score - i.byColor[c].score)) / 200, p: { kind: 'color', color: c, tally: i.byColor[c], other } })
  }
  const lower = i.byStrength.lower
  if (lower.games >= MIN_GAMES && lower.score < 50) found.push({ weight: (lower.games * (50 - lower.score)) / 100, p: { kind: 'lower', tally: lower } })
  if (i.reviewed.games >= MIN_GAMES && i.reviewed.perGame.blunder >= 1) found.push({ weight: (i.reviewed.games * Math.min(i.reviewed.perGame.blunder, 3)) / 6, p: { kind: 'blunders', games: i.reviewed.games, perGame: i.reviewed.perGame.blunder } })
  return found.sort((a, b) => b.weight - a.weight).slice(0, 3).map((f) => f.p)
}

export type Period = '30d' | '90d' | '1y' | 'all'
const DAY = 86_400_000
export const PERIOD_DAYS: Record<Period, number> = { '30d': 30, '90d': 90, '1y': 365, all: Infinity }
export const periodStart = (p: Period, now = Date.now()) => (p === 'all' ? 0 : now - PERIOD_DAYS[p] * DAY)

/** Speeltempo's met minstens twee rated partijen, meest gespeeld eerst. */
export function ratedTimeClasses(games: Game[]): string[] {
  const n = new Map<string, number>()
  for (const g of games) if (g.rated) n.set(g.timeClass, (n.get(g.timeClass) ?? 0) + 1)
  return [...n].filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]).map(([tc]) => tc)
}
