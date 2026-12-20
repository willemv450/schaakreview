import { Chess } from 'chess.js'
import { winFor, type Color, type Label } from './analysis'
import { colorOf, sides, type Game } from './chesscom'
import { evaluateOnce } from './engine'
import { t, type Text } from './i18n'
import { applyUci } from './review'
import type { MistakeProgress, PuzzleStats, Settings, Summary } from './store'

export interface Puzzle {
  id: string
  fen: string
  /** De stelling vóór de laatste zet van de tegenstander, om terug te kunnen bladeren. */
  before?: string
  lastMove?: string
  /** Om en om: jouw zet, antwoord, jouw zet... */
  solution: string[]
  rating?: number
  themes: string[]
  source: { text: Text; href: string; external: boolean }
  mistake?: { played: string; label: Label }
}

export const THEMES: [string, Text][] = [
  ['mix', ['Everything mixed', 'Alles door elkaar']], ['mateIn1', ['Mate in 1', 'Mat in 1']], ['mateIn2', ['Mate in 2', 'Mat in 2']], ['mateIn3', ['Mate in 3', 'Mat in 3']],
  ['fork', ['Fork', 'Vork']], ['pin', ['Pin', 'Penning']], ['skewer', ['Skewer', 'Spies']], ['discoveredAttack', ['Discovered attack', 'Aftrekaanval']],
  ['hangingPiece', ['Hanging piece', 'Ongedekt stuk']], ['backRankMate', ['Back-rank mate', 'Mat op de onderste rij']], ['trappedPiece', ['Trapped piece', 'Ingesloten stuk']],
  ['deflection', ['Deflection', 'Weglokken']], ['sacrifice', ['Sacrifice', 'Offer']], ['promotion', ['Promotion', 'Promotie']], ['opening', ['Opening', 'Opening']], ['endgame', ['Endgame', 'Eindspel']],
]

/** Puzzelreeksen per spelfase. */
export const SETS: Record<'middlegame' | 'endgame', [theme: string, name: Text, text: Text][]> = {
  middlegame: [
    ['middlegame', ['Everything mixed', 'Alles door elkaar'], ['Find the best move on a full board.', 'Vind de beste zet in een vol bord.']],
    ['kingsideAttack', ['Attacking the king', 'Aanval op de koning'], ['Break through after short castling.', 'Breek door na de korte rokade.']],
    ['attackingF2F7', ['Attacking f2 and f7', 'Aanval op f2 en f7'], ['The weakest point in the opening and beyond.', 'Het zwakste punt in de opening en daarna.']],
    ['exposedKing', ['Exposed king', 'Open koning'], ['Punish a king without cover.', 'Straf een koning zonder beschutting af.']],
    ['attraction', ['Attraction', 'Lokken'], ['Lure a piece to a bad square.', 'Trek een stuk naar een slecht veld.']],
    ['capturingDefender', ['Removing the defender', 'Verdediger uitschakelen'], ['Take away what holds everything together.', 'Haal weg wat de boel bij elkaar houdt.']],
    ['intermezzo', ['Intermezzo', 'Tussenzet'], ['Something stronger first, then recapture.', 'Eerst iets sterkers, dan pas terugslaan.']],
    ['doubleCheck', ['Double check', 'Dubbelschaak'], ['Two pieces give check at once.', 'Twee stukken geven tegelijk schaak.']],
    ['quietMove', ['Quiet move', 'Stille zet'], ['No check or capture, yet decisive.', 'Geen schaak of slag, wel beslissend.']],
    ['defensiveMove', ['Defending', 'Verdedigen'], ['Find the move that keeps you standing.', 'Vind de zet die je overeind houdt.']],
  ],
  endgame: [
    ['endgame', ['Everything mixed', 'Alles door elkaar'], ['All kinds of endgames.', 'Alle soorten eindspelen.']],
    ['pawnEndgame', ['Pawn endgame', 'Pionneneindspel'], ['Only kings and pawns.', 'Alleen koningen en pionnen.']],
    ['rookEndgame', ['Rook endgame', 'Toreneindspel'], ['The most common endgame in your games.', 'Komt in je partijen het vaakst voor.']],
    ['queenEndgame', ['Queen endgame', 'Dame-eindspel'], ['Checks, defence and promotion.', 'Schaaks, dekking en promotie.']],
    ['bishopEndgame', ['Bishop endgame', 'Lopereindspel'], ['With bishops and pawns.', 'Met lopers en pionnen.']],
    ['knightEndgame', ['Knight endgame', 'Paardeindspel'], ['With knights and pawns.', 'Met paarden en pionnen.']],
    ['advancedPawn', ['Advanced pawn', 'Verre pion'], ['Bring a pawn to the other side.', 'Breng een pion naar de overkant.']],
  ],
}

export const themeName = (theme: string): Text => [...THEMES, ...SETS.middlegame, ...SETS.endgame].find(([id]) => id === theme)?.[1] ?? ['Puzzles', 'Puzzels']
/** Thema's waarin je beter of slechter kunt zijn. Een spelfase of "alles door elkaar" hoort daar niet bij. */
export const TRAINABLE: string[] = [...THEMES, ...SETS.middlegame].map(([id]) => id).filter((id) => !['mix', 'opening', 'endgame', 'middlegame'].includes(id))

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
    id: p.id, fen: applyUci(fen, lastMove).after, before: fen, lastMove, solution, rating: p.rating, themes: p.themes,
    source: { text: ['View on Lichess', 'Bekijk op Lichess'], href: `https://lichess.org/training/${p.id}`, external: true },
  }
}

/** Een willekeurige nieuwe puzzel uit de vijftien die het dichtst bij je rating liggen. */
export function pickPuzzle(library: LibraryPuzzle[], theme: string, side: Settings['side'], stats: PuzzleStats): Puzzle {
  const fits = library.filter((p) => (side === 'both' || p.side === side) && (theme === 'mix' || p.themes.includes(theme)))
  if (!fits.length) throw new Error(t('No puzzles were found for this theme.', 'Voor dit thema zijn geen puzzels gevonden.'))
  const seen = new Set(stats.seen)
  const fresh = fits.filter((p) => !seen.has(p.id))
  const distance = (p: LibraryPuzzle) => Math.abs(p.rating - stats.rating)
  const near = (fresh.length ? fresh : fits).sort((x, y) => distance(x) - distance(y)).slice(0, 15)
  return toPuzzle(near[Math.floor(Math.random() * near.length)])
}

let library: Promise<LibraryPuzzle[]> | null = null

/** Alle puzzels. Mislukt het laden, dan mag je het opnieuw proberen. */
export function loadLibrary(): Promise<LibraryPuzzle[]> {
  return library ??= fetch(`${import.meta.env.BASE_URL}puzzles.csv`).then(async (r) => {
    if (!r.ok) throw new Error(t('The puzzles could not be loaded.', 'De puzzels konden niet worden geladen.'))
    return parseLibrary(await r.text())
  }).catch((e) => { library = null; throw e })
}

/** Met `id` krijg je die ene puzzel, bijvoorbeeld de puzzel die op de startpagina stond. */
export async function takePuzzle(theme: string, side: Settings['side'], stats: PuzzleStats, id?: string): Promise<Puzzle> {
  const all = await loadLibrary()
  const wanted = id ? all.find((p) => p.id === id) : undefined
  return wanted ? toPuzzle(wanted) : pickPuzzle(all, theme, side, stats)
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
      source: { text: [`Game against ${sides(g, username).them.name}, move ${Math.floor(m.ply / 2) + 1}`, `Partij tegen ${sides(g, username).them.name}, zet ${Math.floor(m.ply / 2) + 1}`], href: `#/game/${g.id}/${m.ply + 1}`, external: false },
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
