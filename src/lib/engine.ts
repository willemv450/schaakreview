import { Chess } from 'chess.js'
import type { Color, Line, PositionEval, Score } from './analysis'
import type { Game } from './chesscom'
import { buildReview, terminalScore, type GameReview } from './review'
import type { Settings } from './store'
import { t } from './i18n'
import { isTouch } from './touch'

const NODES: Record<Settings['depth'], number> = { snel: 120_000, normaal: 350_000, diep: 1_200_000 }

/** Leest een regel van Stockfish en draait de score naar het perspectief van wit. */
export function parseInfo(text: string, turn: Color): { index: number; line: Line } | null {
  const m = text.match(/^info .*?\bmultipv (\d+) score (cp|mate) (-?\d+)\b(?! (?:lower|upper)bound).*? pv (.+)$/)
  if (!m) return null
  const pv = m[4].trim().split(' ')
  const value = +m[3] * (turn === 'w' ? 1 : -1)
  return { index: +m[1] - 1, line: { uci: pv[0], pv, score: { kind: m[2] as Score['kind'], value: value || 0 } } }
}

export class Engine {
  private worker = new Worker(`${import.meta.env.BASE_URL}engine/stockfish-18-lite-single.js`)
  private fail: (e: Error) => void = () => {}
  private ready: Promise<unknown>
  private width = 2

  constructor() {
    this.worker.onerror = () => this.fail(new Error(t('The chess engine could not start. Reload the page.', 'De schaakengine kon niet starten. Herlaad de pagina.')))
    this.ready = this.ask(['uci', 'setoption name MultiPV value 2', 'isready'], (t) => t === 'readyok')
    // Een engine die stopt voordat hij nodig was: daar wacht niemand op, dus dat is geen fout.
    this.ready.catch(() => {})
  }
  private ask(commands: string[], done: (text: string) => boolean): Promise<void> {
    return new Promise((resolve, reject) => {
      this.fail = reject
      this.worker.onmessage = (e) => { if (done(String(e.data))) resolve() }
      commands.forEach((c) => this.worker.postMessage(c))
    })
  }
  /** `width`: hoeveel zetten hij naast elkaar beoordeelt. */
  async evaluate(fen: string, nodes: number, width = 2): Promise<PositionEval> {
    const chess = new Chess(fen)
    const over = terminalScore(chess)
    if (over) return { score: over, lines: [] }
    await this.ready
    const lines: Line[] = []
    const resize = width === this.width ? [] : [`setoption name MultiPV value ${width}`]
    this.width = width
    await this.ask([...resize, `position fen ${fen}`, `go nodes ${nodes}`], (t) => {
      const info = parseInfo(t, chess.turn())
      if (info) lines[info.index] = info.line
      return t.startsWith('bestmove')
    })
    if (!lines[0]) throw new Error(t('The chess engine did not respond.', 'De schaakengine gaf geen antwoord.'))
    return { score: lines[0].score, lines }
  }
  stop() {
    this.worker.terminate()
    this.fail(new DOMException('Stopped', 'AbortError'))
  }
}

export function loadMoves(pgn: string) {
  const chess = new Chess()
  chess.loadPgn(pgn)
  return { chess, moves: chess.history({ verbose: true }) }
}

/** Telefoons en tablets krijgen er hooguit twee: elke engine kost geheugen, en iOS sluit een pagina die te veel gebruikt. */
export const engineCount = (cores: number, touch: boolean) => Math.min(touch ? 2 : 6, Math.max(1, (cores || 2) - 2))

/** Berekent een review met meerdere engines naast elkaar. */
export async function analyseGame(game: Game, depth: Settings['depth'], signal: AbortSignal, onProgress: (part: number) => void): Promise<GameReview> {
  const { chess, moves } = loadMoves(game.pgn)
  if (!moves.length) throw new Error(t('No moves were played in this game, so there is nothing to review.', 'In deze partij is geen zet gespeeld, dus er valt niets te reviewen.'))
  const fens = [moves[0].before, ...moves.map((m) => m.after)]
  const evals: PositionEval[] = new Array(fens.length)
  // Remise door herhaling is alleen aan de hele partij te zien, niet aan de slotstelling.
  const final = terminalScore(chess)
  if (final) evals[fens.length - 1] = { score: final, lines: [] }
  const queue = fens.map((_, i) => i).filter((i) => !evals[i])
  const total = queue.length
  let done = 0

  signal.throwIfAborted()
  const engines = Array.from({ length: Math.min(engineCount(navigator.hardwareConcurrency, isTouch()), total) }, () => new Engine())
  const stop = () => engines.forEach((e) => e.stop())
  signal.addEventListener('abort', stop)
  try {
    await Promise.all(engines.map(async (engine) => {
      for (let i = queue.shift(); i !== undefined; i = queue.shift()) {
        evals[i] = await engine.evaluate(fens[i], NODES[depth])
        signal.throwIfAborted()
        onProgress(++done / total)
      }
    }))
  } finally {
    signal.removeEventListener('abort', stop)
    stop()
  }
  return buildReview(game.id, moves, evals)
}

/** Een losse stelling, voor het beoordelen van een puzzelantwoord. */
export async function evaluateOnce(fen: string): Promise<PositionEval> {
  const engine = new Engine()
  try { return await engine.evaluate(fen, NODES.normaal) } finally { engine.stop() }
}

const remembered = new Map<string, PositionEval>()

/** Meerdere stellingen na elkaar met één engine; eerder berekende stellingen komen uit het geheugen. */
export async function evaluateMany(fens: string[], signal?: AbortSignal): Promise<PositionEval[]> {
  const todo = [...new Set(fens.filter((f) => !remembered.has(f)))]
  if (todo.length) {
    signal?.throwIfAborted()
    const engine = new Engine()
    const stop = () => engine.stop()
    signal?.addEventListener('abort', stop)
    try {
      for (const f of todo) {
        const e = await engine.evaluate(f, NODES.normaal)
        if (remembered.size > 300) remembered.delete(remembered.keys().next().value!)
        remembered.set(f, e)
      }
    } finally {
      signal?.removeEventListener('abort', stop)
      engine.stop()
    }
  }
  return fens.map((f) => remembered.get(f)!)
}
