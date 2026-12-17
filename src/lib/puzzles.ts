import { Chess } from 'chess.js'
import { winFor, type Color, type Label } from './analysis'
import { colorOf, sides, type Game } from './chesscom'
import { evaluateOnce } from './engine'
import { applyUci } from './review'
import type { MistakeProgress, PuzzleStats, Settings, Summary } from './store'

export interface Puzzle {
  id: string
  fen: string
  lastMove?: string
  /** Om en om: jouw zet, antwoord, jouw zet... */
  solution: string[]
  rating?: number
  themes: string[]
  source: { text: string; href: string; external: boolean }
  mistake?: { played: string; label: Label }
}

export const THEMES: [string, string][] = [
  ['mix', 'Alles door elkaar'], ['mateIn1', 'Mat in 1'], ['mateIn2', 'Mat in 2'], ['mateIn3', 'Mat in 3'], ['fork', 'Vork'], ['pin', 'Penning'],
  ['skewer', 'Spies'], ['discoveredAttack', 'Aftrekaanval'], ['hangingPiece', 'Ongedekt stuk'], ['backRankMate', 'Mat op de onderste rij'],
  ['trappedPiece', 'Ingesloten stuk'], ['deflection', 'Weglokken'], ['sacrifice', 'Offer'], ['promotion', 'Promotie'], ['opening', 'Opening'], ['endgame', 'Eindspel'],
]

/** Puzzelreeksen per spelfase. */
export const SETS: Record<'middenspel' | 'eindspel', [theme: string, name: string, text: string][]> = {
  middenspel: [
    ['middlegame', 'Alles door elkaar', 'Vind de beste zet in een vol bord.'],
    ['kingsideAttack', 'Aanval op de koning', 'Breek door na de korte rokade.'],
    ['attackingF2F7', 'Aanval op f2 en f7', 'Het zwakste punt in de opening en daarna.'],
    ['exposedKing', 'Open koning', 'Straf een koning zonder beschutting af.'],
    ['attraction', 'Lokken', 'Trek een stuk naar een slecht veld.'],
    ['capturingDefender', 'Verdediger uitschakelen', 'Haal weg wat de boel bij elkaar houdt.'],
    ['intermezzo', 'Tussenzet', 'Eerst iets sterkers, dan pas terugslaan.'],
    ['doubleCheck', 'Dubbelschaak', 'Twee stukken geven tegelijk schaak.'],
    ['quietMove', 'Stille zet', 'Geen schaak of slag, wel beslissend.'],
    ['defensiveMove', 'Verdedigen', 'Vind de zet die je overeind houdt.'],
  ],
  eindspel: [
    ['endgame', 'Alles door elkaar', 'Alle soorten eindspelen.'],
    ['pawnEndgame', 'Pionneneindspel', 'Alleen koningen en pionnen.'],
    ['rookEndgame', 'Toreneindspel', 'Komt in je partijen het vaakst voor.'],
    ['queenEndgame', 'Dame-eindspel', 'Schaaks, dekking en promotie.'],
    ['bishopEndgame', 'Lopereindspel', 'Met lopers en pionnen.'],
    ['knightEndgame', 'Paardeindspel', 'Met paarden en pionnen.'],
    ['advancedPawn', 'Verre pion', 'Breng een pion naar de overkant.'],
  ],
}

export interface LibraryPuzzle { id: string; side: Color; rating: number; themes: string[]; row: string }

/** Regels uit public/puzzles.csv: id, stelling, zetten, rating, thema's. Zie scripts/kies-puzzels.mjs. */
export function parseLibrary(csv: string): LibraryPuzzle[] {
  return csv.trim().split('\n').map((row) => {
    const [id, fen, , rating, themes] = row.split(',')
    // De eerste zet is van de tegenstander, dus de oplosser is de andere kleur.
    return { id, side: fen.split(' ')[1] === 'w' ? 'b' : 'w', rating: +rating, themes: themes.split(' '), row }
  })
}

export function toPuzzle(p: LibraryPuzzle): Puzzle {
  const [, fen, moves] = p.row.split(',')
  const [lastMove, ...solution] = moves.split(' ')
  return {
    id: p.id, fen: applyUci(fen, lastMove).after, lastMove, solution, rating: p.rating, themes: p.themes,
    source: { text: 'Bekijk op Lichess', href: `https://lichess.org/training/${p.id}`, external: true },
  }
}

/** Een willekeurige nieuwe puzzel uit de vijftien die het dichtst bij je rating liggen. */
export function pickPuzzle(library: LibraryPuzzle[], theme: string, side: Settings['side'], stats: PuzzleStats): Puzzle {
  const fits = library.filter((p) => (side === 'both' || p.side === side) && (theme === 'mix' || p.themes.includes(theme)))
  if (!fits.length) throw new Error('Voor dit thema zijn geen puzzels gevonden.')
  const seen = new Set(stats.seen)
  const fresh = fits.filter((p) => !seen.has(p.id))
  const distance = (p: LibraryPuzzle) => Math.abs(p.rating - stats.rating)
  const near = (fresh.length ? fresh : fits).sort((x, y) => distance(x) - distance(y)).slice(0, 15)
  return toPuzzle(near[Math.floor(Math.random() * near.length)])
}

let library: Promise<LibraryPuzzle[]> | null = null

export async function takePuzzle(theme: string, side: Settings['side'], stats: PuzzleStats): Promise<Puzzle> {
  library ??= fetch(`${import.meta.env.BASE_URL}puzzles.csv`).then(async (r) => {
    if (!r.ok) throw new Error('De puzzels konden niet worden geladen.')
    return parseLibrary(await r.text())
  })
  try { return pickPuzzle(await library, theme, side, stats) } catch (e) { library = null; throw e }
}

export function applyResult(s: PuzzleStats, p: { id: string; rating?: number }, solved: boolean): PuzzleStats {
  const expected = 1 / (1 + 10 ** (((p.rating ?? s.rating) - s.rating) / 400))
  const streak = solved ? s.streak + 1 : 0
  return {
    rating: Math.max(400, Math.round(s.rating + 28 * ((solved ? 1 : 0) - expected))), streak, bestStreak: Math.max(s.bestStreak, streak),
    solved: s.solved + (solved ? 1 : 0), played: s.played + 1, seen: [...s.seen, p.id].slice(-20_000),
  }
}

/** Je eigen fouten: eerst wat je nog niet oploste (nieuwste partij voorop), daarna wat het langst geleden is. */
export function mistakePuzzles(games: Game[], summaries: Record<string, Summary>, progress: MistakeProgress, username: string, onlyGame?: string): Puzzle[] {
  const found = games.filter((g) => summaries[g.id] && (!onlyGame || g.id === onlyGame)).flatMap((g) => {
    const me: Color = colorOf(g, username)
    return summaries[g.id].mistakes.filter((m) => m.color === me).map((m): Puzzle => ({
      id: `${g.id}:${m.ply}`, fen: m.fen, solution: [m.best], themes: [], mistake: { played: m.played, label: m.label },
      source: { text: `Partij tegen ${sides(g, username).them.name}, zet ${Math.floor(m.ply / 2) + 1}`, href: `#/partij/${g.id}/${m.ply + 1}`, external: false },
    }))
  })
  const solvedAt = (p: Puzzle) => progress[p.id]?.solvedAt ?? 0
  return found.sort((a, b) => solvedAt(a) - solvedAt(b))
}

export type Verdict = 'correct' | 'also-good' | 'wrong'

export async function judge(p: Puzzle, fen: string, expected: string, uci: string): Promise<Verdict> {
  const move = applyUci(fen, uci)
  if (uci === expected || new Chess(move.after).isCheckmate()) return 'correct'
  if (!p.mistake || uci === p.mistake.played) return 'wrong'
  const [best, mine] = await Promise.all([evaluateOnce(fen), evaluateOnce(move.after)])
  return winFor(best.score, move.color) - winFor(mine.score, move.color) < 4 ? 'also-good' : 'wrong'
}
