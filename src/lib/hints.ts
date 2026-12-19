import type { Square } from 'chess.js'
import { goodReason, type IdeaKind, type Shape } from './coach'
import { t, tr, type Text } from './i18n'
import { THEMES } from './puzzles'

/**
 * Hints in drie stappen op dezelfde knop: eerst een tip in woorden, dan het juiste stuk, dan de zet.
 * 0 is: nog geen hint gebruikt.
 */
export type HintStep = 0 | 1 | 2 | 3

export const nextHint = (step: HintStep): HintStep => Math.min(3, step + 1) as HintStep

/** De volgende hint in een puzzel. Stap 1 en 2 hebben geen gevolgen; stap 3 verklapt de zet, dus dan telt de puzzel als niet opgelost. */
export function takeHint(step: HintStep, clean: boolean): { hint: HintStep; clean: boolean } {
  const hint = nextHint(step)
  return { hint, clean: clean && hint !== 3 }
}

/** Wat de knop zegt: wat de volgende klik laat zien. Met `counts` staat er vooraf bij dat de puzzel daarna als mislukt telt. */
export function hintButton(step: HintStep, counts = false): string {
  if (counts && step === 2) return t('Show move (counts as failed)', 'Toon zet (telt als mislukt)')
  if (step === 0) return t('Hint', 'Hint')
  if (step === 1) return t('Show piece', 'Toon stuk')
  return t('Show move', 'Toon zet')
}

/** Wat er op het bord staat bij deze stap: het stuk in geel, of de zet als pijl. */
export function hintMarks(step: HintStep, uci: string | undefined): Shape[] {
  if (!uci || step < 2) return []
  const from = uci.slice(0, 2) as Square
  return step === 2 ? [{ from, color: 'yellow' }] : [{ from, to: uci.slice(2, 4) as Square, color: 'blue' }]
}

const BY_KIND: Partial<Record<IdeaKind, Text>> = {
  checkFork: ['Look for a check that also attacks something.', 'Zoek een schaak die ook iets aanvalt.'],
  fork: ['One of your pieces can attack two things at once.', 'Eén van je stukken kan twee dingen tegelijk aanvallen.'],
  win: ['Something of your opponent’s isn’t protected well enough.', 'Iets van je tegenstander is niet goed genoeg gedekt.'],
  discovered: ['Move one piece out of the way so another can strike.', 'Zet één stuk opzij, zodat een ander kan toeslaan.'],
  discoveredCheck: ['Move one piece out of the way so another gives check.', 'Zet één stuk opzij, zodat een ander schaak geeft.'],
  doubleCheck: ['Two pieces can give check at the same time.', 'Twee stukken kunnen tegelijk schaak geven.'],
  promotion: ['Something can reach the other side of the board.', 'Iets kan de overkant van het bord halen.'],
  sacrifice: ['Sometimes you have to give something to get more.', 'Soms moet je iets geven om meer te krijgen.'],
  check: ['Start with a check.', 'Begin met een schaak.'],
  threat: ['Attack something your opponent can’t easily save.', 'Val iets aan dat je tegenstander niet makkelijk redt.'],
}

/** Tips bij een Lichess-thema, als de zet zelf geen duidelijk soort heeft. */
const BY_THEME: [string, Text][] = [
  ['pin', ['Look for something that can’t move without exposing what stands behind it.', 'Zoek iets dat niet kan bewegen zonder bloot te geven wat erachter staat.']],
  ['skewer', ['Attack something valuable that has something else behind it.', 'Val iets waardevols aan waar nog iets achter staat.']],
  ['trappedPiece', ['Something of your opponent’s has nowhere to go.', 'Iets van je tegenstander kan nergens meer heen.']],
  ['deflection', ['Lure a defender away from its job.', 'Lok een verdediger weg van zijn taak.']],
  ['attraction', ['Lure something to a bad square.', 'Lok iets naar een slecht veld.']],
  ['capturingDefender', ['Take away whatever holds everything together.', 'Haal weg wat de boel bij elkaar houdt.']],
  ['intermezzo', ['Before recapturing, look for something stronger.', 'Kijk vóór het terugslaan of er iets sterkers is.']],
  ['quietMove', ['No check and no capture: a quiet move does it here.', 'Geen schaak en geen slag: hier werkt een stille zet.']],
  ['defensiveMove', ['First take care of the danger.', 'Zorg eerst voor de dreiging.']],
  ['hangingPiece', ['Something of your opponent’s isn’t protected.', 'Iets van je tegenstander staat ongedekt.']],
]

/**
 * De eerste stap: het idee in woorden, zonder stuk of veld te noemen.
 * `line` is de rest van de oplossing vanaf de zet die je nu moet vinden.
 */
export function hintWords(fen: string, line: string[], themes: string[] = []): string {
  const r = goodReason(fen, line)
  if (r.kind === 'mate') return r.mateIn === 1 ? t('There’s a checkmate in one move.', 'Er staat mat in één zet.')
    : t(`There’s a forced mate in ${r.mateIn}. Start with the most forcing move.`, `Er zit een gedwongen mat in ${r.mateIn}. Begin met de meest dwingende zet.`)
  const byKind = r.kind && BY_KIND[r.kind]
  if (byKind) return tr(byKind)
  const byTheme = BY_THEME.find(([id]) => themes.includes(id))
  if (byTheme) return tr(byTheme[1])
  if (r.kind === 'escape') return t('You’re in check: find the best way out.', 'Je staat schaak: zoek de beste uitweg.')
  return t('Check every check, capture and threat first.', 'Bekijk eerst alle schaakjes, slagzetten en dreigingen.')
}

/** Het idee van de hele puzzel in gewone woorden, uit het Lichess-thema. Null als er geen bekend thema is. */
const IDEA_ORDER = ['mateIn1', 'mateIn2', 'mateIn3', 'backRankMate', 'fork', 'pin', 'skewer', 'discoveredAttack', 'doubleCheck', 'deflection', 'attraction', 'capturingDefender', 'trappedPiece', 'hangingPiece', 'intermezzo', 'sacrifice', 'promotion', 'quietMove', 'defensiveMove']
export function puzzleIdea(themes: string[]): string | null {
  const id = IDEA_ORDER.find((x) => themes.includes(x))
  if (!id) return null
  const name = THEMES.find(([x]) => x === id)?.[1] ?? EXTRA[id]
  return name ? tr(name) : null
}
const EXTRA: Record<string, Text> = {
  doubleCheck: ['Double check', 'Dubbelschaak'], attraction: ['Attraction', 'Lokken'], capturingDefender: ['Removing the defender', 'Verdediger uitschakelen'],
  intermezzo: ['Intermezzo', 'Tussenzet'], quietMove: ['Quiet move', 'Stille zet'], defensiveMove: ['Defending', 'Verdedigen'],
}

/** De naam van het idee achter één zet, voor de kop van het wolkje. */
export function ideaName(kind: IdeaKind | 'mate' | undefined, mateIn?: number): string | null {
  if (kind === 'mate') return mateIn === 1 ? t('Checkmate', 'Schaakmat') : t(`Mate in ${mateIn}`, `Mat in ${mateIn}`)
  const names: Record<IdeaKind, Text> = {
    promotion: ['Promotion', 'Promotie'], doubleCheck: ['Double check', 'Dubbelschaak'], discoveredCheck: ['Discovered check', 'Aftrekschaak'],
    checkFork: ['Fork with check', 'Vork met schaak'], fork: ['Fork', 'Vork'], win: ['Winning material', 'Materiaal winnen'], discovered: ['Discovered attack', 'Aftrekaanval'],
    sacrifice: ['Sacrifice', 'Offer'], check: ['Check', 'Schaak'], threat: ['Threat', 'Dreiging'], capture: ['Capture', 'Slagzet'], escape: ['Out of check', 'Uit het schaak'],
  }
  return kind ? tr(names[kind]) : null
}
