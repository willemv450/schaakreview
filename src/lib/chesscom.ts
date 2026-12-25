import { get, set } from 'idb-keyval'
import type { Color } from './analysis'
import { locale, t, tr, type Text } from './i18n'
import { isUnknown, prettyOpening } from './openings/names'

export interface Player { name: string; rating: number; result: string }
export interface Game {
  id: string; url: string; pgn: string; endTime: number; timeClass: string; timeControl: string; rated: boolean
  white: Player; black: Player; opening: string
  /** Accuraatheid van chess.com zelf, als daar al een review is gedaan. */
  chesscom?: { white: number; black: number }
}
export type Result = 'win' | 'loss' | 'draw'

export const SPEED: Record<string, Text> = { bullet: ['Bullet', 'Bullet'], blitz: ['Blitz', 'Blitz'], rapid: ['Rapid', 'Rapid'], daily: ['Daily', 'Dagelijks'] }
export const RESULT: Record<Result, Text> = { win: ['Win', 'Winst'], loss: ['Loss', 'Verlies'], draw: ['Draw', 'Remise'] }
export const speedName = (s: string) => (SPEED[s] ? tr(SPEED[s]) : s)
export const dayFormat = () => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric' })

const DRAWS: Record<string, Text> = {
  agreed: ['agreed', 'remise afgesproken'], repetition: ['repetition', 'zetherhaling'], stalemate: ['stalemate', 'pat'], insufficient: ['insufficient material', 'te weinig materiaal'],
  '50move': ['50-move rule', '50-zettenregel'], timevsinsufficient: ['timeout, insufficient material', 'tijd op, te weinig materiaal'],
}
const LOSSES: Record<string, Text> = { checkmated: ['checkmate', 'schaakmat'], resigned: ['resigned', 'opgegeven'], timeout: ['timeout', 'tijd op'], abandoned: ['abandoned', 'verlaten'], lose: ['', ''] }

export const colorOf = (g: Game, username: string): Color => (g.black.name.toLowerCase() === username.toLowerCase() ? 'b' : 'w')
export const sides = (g: Game, username: string) => (colorOf(g, username) === 'w' ? { me: g.white, them: g.black } : { me: g.black, them: g.white })
export const resultOf = (p: Player): Result => (p.result === 'win' ? 'win' : p.result in DRAWS ? 'draw' : 'loss')
/** Hoe de partij eindigde, in de code van chess.com. */
export const endCode = (g: Game) => (g.white.result === 'win' ? g.black.result : g.white.result)
export function endText(code: string): string {
  const text = DRAWS[code] ?? LOSSES[code]
  return text ? tr(text) : ''
}
export const endReason = (g: Game) => endText(endCode(g))

/** Oude partijen zijn bewaard met deze Nederlandse naam; die wordt bij het tonen vertaald. */
const UNKNOWN = 'Onbekende opening'
export const openingOf = (g: Game) => (isUnknown(g.opening) ? t('Unknown opening', UNKNOWN) : prettyOpening(g.opening))

export function openingName(url?: string): string {
  const slug = decodeURIComponent(url?.split('/openings/')[1] ?? '')
  return slug.replace(/-?\d+\..*$/, '').replace(/-/g, ' ').replace(/\.\.\.$/, '').trim() || UNKNOWN
}

/** Bedenktijd na elke halve zet, zoals "9:38". */
export const clocks = (pgn: string) =>
  [...pgn.matchAll(/\[%clk (\d+):(\d+):(\d+)/g)].map(([, h, m, s]) => (+h ? `${+h}:${m}:${s}` : `${+m}:${s}`))

export function parseGame(raw: any): Game | null {
  if (raw?.rules !== 'chess' || !raw.pgn || !raw.url) return null
  const side = (p: any): Player => ({ name: p.username, rating: p.rating, result: p.result })
  return {
    id: raw.url.split('/').pop(), url: raw.url, pgn: raw.pgn, endTime: raw.end_time * 1000, timeClass: raw.time_class,
    timeControl: raw.time_control, rated: !!raw.rated, white: side(raw.white), black: side(raw.black),
    opening: openingName(raw.eco), chesscom: raw.accuracies,
  }
}

interface Month { fetchedAt: number; games: Game[] }
interface Cache { months: string[] }
const API = 'https://api.chess.com/pub/player/'

async function getJson(url: string) {
  const r = await fetch(url)
  if (r.status === 404) throw new Error(t('This player does not exist on chess.com. Check the name in Settings.', 'Deze speler bestaat niet op chess.com. Controleer de naam bij Instellingen.'))
  if (!r.ok) throw new Error(t(`chess.com returned an error (${r.status}). Try again later.`, `chess.com gaf een foutmelding (${r.status}). Probeer het straks opnieuw.`))
  return r.json()
}

/** Een afgesloten maand verandert niet meer en hoeft maar een keer te worden opgehaald. */
export function isFinal(month: string, fetchedAt: number): boolean {
  const [y, m] = month.split('/').map(Number)
  return fetchedAt > Date.UTC(y, m, 2)
}

const keys = (username: string) => {
  const u = username.toLowerCase()
  return { index: `archive:${u}`, month: (m: string) => `games:${u}:${m}` }
}

export async function cachedGames(username: string): Promise<Game[]> {
  const k = keys(username)
  const index = await get<Cache>(k.index)
  const months = await Promise.all((index?.months ?? []).map((m) => get<Month>(k.month(m))))
  return months.flatMap((m) => m?.games ?? []).sort((a, b) => b.endTime - a.endTime)
}

/** Haalt nieuwe partijen op, de nieuwste maand eerst, en meldt elke tussenstand. */
export async function syncGames(username: string, onUpdate: (games: Game[]) => void, signal: AbortSignal) {
  const k = keys(username)
  const name = encodeURIComponent(username.toLowerCase())
  const { archives } = (await getJson(`${API}${name}/games/archives`)) as { archives: string[] }
  const months = archives.map((a) => a.split('/').slice(-2).join('/')).reverse()
  await set(k.index, { months })
  for (const m of months) {
    if (signal.aborted) return
    const old = await get<Month>(k.month(m))
    if (old && isFinal(m, old.fetchedAt)) continue
    const raw = await getJson(`${API}${name}/games/${m}`)
    await set(k.month(m), { fetchedAt: Date.now(), games: raw.games.map(parseGame).filter(Boolean) })
    const all = await cachedGames(username)
    if (!signal.aborted) onUpdate(all)
  }
}
