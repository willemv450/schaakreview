import type { Move } from 'chess.js'
import type { Color } from './analysis'
import type { Game, Result } from './chesscom'
import { outcome, replay, strengthOf, type Strength } from './play'
import type { Moment } from './tyrone'

/** Een hele partij tegen de bot: Coach Tyrone, met de zetten van Stockfish op het niveau dat je kiest. */

export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
export const BOT = 'Coach Tyrone'
/** Zoveel gespeelde partijen blijven staan. */
export const KEEP = 20

/** `helped`: je nam een zet terug of begon opnieuw. */
export interface BotGame { id: string; at: number; me: Color; strength: Strength; ucis: string[]; helped?: boolean; resigned?: boolean; endedAt?: number }
/** `at`: wanneer je voor het laatst een zet deed. `done`: de nieuwste eerst. */
export interface BotGames { at: number; now?: BotGame; done: BotGame[] }

const PREFIX = 'bot-'
export const isBot = (id: string) => id.startsWith(PREFIX)
export const newBotGame = (me: Color, strength: Strength, now: number): BotGame => ({ id: PREFIX + now, at: now, me, strength, ucis: [] })
export const pickColor = (choice: Color | 'random', rnd = Math.random()): Color => (choice !== 'random' ? choice : rnd < 0.5 ? 'w' : 'b')

/** Hoe het afliep, met dezelfde code als chess.com. Null als de partij nog loopt. */
export function botResult(g: BotGame): { result: Result; code: string } | null {
  if (g.resigned) return { result: 'loss', code: 'resigned' }
  const chess = replay(START, g.ucis), over = outcome(chess, g.me)
  if (!over) return null
  return { result: over.kind, code: chess.isCheckmate() ? 'checkmated' : chess.isStalemate() ? 'stalemate' : chess.isInsufficientMaterial() ? 'insufficient' : chess.isThreefoldRepetition() ? 'repetition' : '50move' }
}

/** Dezelfde vorm als een partij van chess.com, zodat de review hem kan lezen. Hij komt niet tussen je echte partijen. */
export function asGame(g: BotGame, name: string): Game {
  const end = botResult(g), mine = end?.result === 'win' ? 'win' : end?.code ?? '', theirs = end?.result === 'loss' ? 'win' : end?.code ?? ''
  const me = { name, rating: 0, result: mine }, bot = { name: BOT, rating: 0, result: theirs }
  return {
    id: g.id, url: '', pgn: replay(START, g.ucis).pgn(), endTime: g.endedAt ?? g.at, timeClass: 'bot', timeControl: '', rated: false, opening: '',
    white: g.me === 'w' ? me : bot, black: g.me === 'w' ? bot : me,
  }
}

const sorted = (list: BotGame[]) => [...new Map(list.map((g) => [g.id, g])).values()].sort((a, b) => (b.endedAt ?? 0) - (a.endedAt ?? 0)).slice(0, KEEP)

export const endGame = (all: BotGames, g: BotGame, at: number): BotGames =>
  ({ at, done: all.done.some((x) => x.id === g.id) ? all.done : sorted([{ ...g, endedAt: at }, ...all.done]) })

/** Voegt twee apparaten of een back-up samen: de lopende partij waar je het laatst aan speelde, en alle gespeelde partijen. */
export function mergeBots(a: BotGames | undefined, b: BotGames): BotGames {
  if (!a) return b
  const last = b.at > a.at ? b : a, done = sorted([...(a.done ?? []), ...(b.done ?? [])])
  return { at: last.at, ...(last.now && !done.some((g) => g.id === last.now!.id) && { now: last.now }), done }
}

function readable(g: unknown): g is BotGame {
  const x = g as BotGame | null
  if (!x || typeof x.id !== 'string' || !isBot(x.id) || !['w', 'b'].includes(x.me) || strengthOf(x.strength) !== x.strength || !Array.isArray(x.ucis)) return false
  try { return !!replay(START, x.ucis) } catch { return false }
}
/** Een beschadigde partij, bijvoorbeeld uit een back-up, slaan we over. */
export function cleanBots(x?: Partial<BotGames>): BotGames {
  return { at: x?.at ?? 0, ...(readable(x?.now) && { now: x.now }), done: Array.isArray(x?.done) ? x.done.filter(readable) : [] }
}

const WORTH = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
/** Vanaf een heel stuk zegt hij er iets van. */
const PIECE = 3
/** Waar Tyrone iets over zegt zodra jij aan zet bent. Alleen wat al op het bord gebeurd is: hij verklapt niets. */
export function botMoment(moves: Move[], me: Color): Moment | null {
  const chess = moves.length ? replay(START, moves.map((m) => m.from + m.to + (m.promotion ?? ''))) : null
  const over = chess && outcome(chess, me)
  if (over) return over.kind === 'win' ? 'mate' : 'bye'
  if (!moves.some((m) => m.color === me)) return 'greeting'
  if (!chess || chess.turn() !== me) return null
  const reply = moves.at(-1)!, mine = moves.at(-2)
  const value = (m?: Move) => (m?.captured ? WORTH[m.captured] : 0), won = value(mine) - value(reply)
  if (won >= PIECE) return 'good'
  // Kun je terugslaan, dan was het misschien een ruil.
  const back = chess.moves({ verbose: true }).some((m) => m.to === reply.to) ? WORTH[reply.piece] : 0
  if (-won - back < PIECE) return null
  return reply.captured === 'q' ? 'queenLost' : 'mistake'
}
