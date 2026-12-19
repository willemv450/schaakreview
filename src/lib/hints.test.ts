import { afterEach, describe, expect, it, vi } from 'vitest'
import { goodReason } from './coach'
import { hintButton, hintMarks, hintWords, ideaName, nextHint, puzzleIdea, takeHint, type HintStep } from './hints'
import { setLang } from './i18n'
import { addPuzzle, type Session } from './daily'
import { applyResult, type Puzzle } from './puzzles'
import { DEFAULT_STATS, getProgress, recordMistake } from './store'

const db = new Map<string, unknown>()
vi.mock('idb-keyval', () => ({
  get: async (k: string) => db.get(k), set: async (k: string, v: unknown) => { db.set(k, v) },
  update: async (k: string, f: (old: unknown) => unknown) => { db.set(k, f(db.get(k))) },
  entries: async () => [...db], setMany: async (all: [string, unknown][]) => { for (const [k, v] of all) db.set(k, v) },
}))

afterEach(() => setLang('en'))

const CASES: [string, string, string[], string[], string][] = [
  ['vork met schaak', 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', ['b5c7', 'e8d7', 'c7a8'], [], 'Look for a check that also attacks something.'],
  ['mat in 1', '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', ['a1a8'], [], 'There’s a checkmate in one move.'],
  ['mat in 2', 'k7/8/2K5/8/8/8/8/7R w - - 0 1', ['c6b6', 'a8b8', 'h1h8'], [], 'There’s a forced mate in 2. Start with the most forcing move.'],
  ['ongedekt stuk', '4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1', ['d1d5'], [], 'Something of your opponent’s isn’t protected well enough.'],
  ['aftrekaanval', '4k3/8/8/q7/8/2N5/3Q4/4K3 w - - 0 1', ['c3d5'], [], 'Move one piece out of the way so another can strike.'],
  ['aftrekschaak', '4k3/8/8/8/8/8/4N3/4R1K1 w - - 0 1', ['e2c3'], [], 'Move one piece out of the way so another gives check.'],
  ['dubbelschaak', '4k3/8/8/8/4N3/8/8/4R1K1 w - - 0 1', ['e4f6'], [], 'Two pieces can give check at the same time.'],
  ['thema penning', '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', ['e2e4'], ['pin', 'middlegame'], 'Look for something that can’t move without exposing what stands behind it.'],
  ['zonder idee', '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', ['e2e4'], [], 'Check every check, capture and threat first.'],
]

describe('hint in woorden', () => {
  it.each(CASES)('%s', (_name, fen, line, themes, expected) => {
    expect(hintWords(fen, line, themes)).toBe(expected)
  })
  it('noemt nooit een stuk of een veld, in beide talen', () => {
    for (const lang of ['en', 'nl'] as const) {
      setLang(lang)
      for (const [, fen, line, themes] of CASES) {
        const words = hintWords(fen, line, themes)
        expect(words).not.toMatch(/\b[a-h][1-8]\b/)
        expect(words).not.toMatch(/knight|bishop|rook|queen|king|pawn|paard|loper|toren|dame|koning|pion/i)
      }
    }
  })
  it('is er ook in het Nederlands', () => {
    setLang('nl')
    expect(hintWords(CASES[0][1], CASES[0][2])).toBe('Zoek een schaak die ook iets aanvalt.')
    expect(hintWords(CASES[2][1], CASES[2][2])).toBe('Er zit een gedwongen mat in 2. Begin met de meest dwingende zet.')
  })
})

describe('hintstappen', () => {
  it('gaan van woorden naar stuk naar zet, en blijven bij de zet', () => {
    const steps: HintStep[] = [0]
    for (let i = 0; i < 4; i++) steps.push(nextHint(steps.at(-1)!))
    expect(steps).toEqual([0, 1, 2, 3, 3])
  })
  it('geven de knop de naam van wat hij hierna laat zien', () => {
    expect([0, 1, 2, 3].map((s) => hintButton(s as HintStep))).toEqual(['Hint', 'Show piece', 'Show move', 'Show move'])
    setLang('nl')
    expect([0, 1, 2].map((s) => hintButton(s as HintStep))).toEqual(['Hint', 'Toon stuk', 'Toon zet'])
  })
  it('tonen pas bij stap 2 iets op het bord: eerst het stuk, dan de zet als pijl', () => {
    expect(hintMarks(0, 'b5c7')).toEqual([])
    expect(hintMarks(1, 'b5c7')).toEqual([])
    expect(hintMarks(2, 'b5c7')).toEqual([{ from: 'b5', color: 'yellow' }])
    expect(hintMarks(3, 'b5c7')).toEqual([{ from: 'b5', to: 'c7', color: 'blue' }])
    expect(hintMarks(3, undefined)).toEqual([])
  })
})

describe('gevolgen van een hint', () => {
  const puzzle: Puzzle = { id: 'p', fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', solution: ['e2e4'], themes: ['fork'], rating: 1000, source: { text: ['', ''], href: '', external: false } }
  /** Zo vaak op de hintknop drukken en daarna de goede zet spelen. */
  const after = (presses: number, clean = true) => {
    let state: { hint: HintStep; clean: boolean } = { hint: 0, clean }
    for (let i = 0; i < presses; i++) state = takeHint(state.hint, state.clean)
    return state
  }
  it.each([[1, true], [2, true], [3, false]])('stap %i: telt als opgelost = %s', async (presses, solved) => {
    const { hint, clean } = after(presses)
    expect([hint, clean]).toEqual([presses, solved])

    // Puzzels op jouw niveau: dezelfde rating als zonder hint, of als na "Toon oplossing".
    const stats = applyResult({ ...DEFAULT_STATS, rating: 1000, streak: 4 }, puzzle, clean)
    expect([stats.rating, stats.streak, stats.solved, stats.played]).toEqual(solved ? [1014, 5, 1, 1] : [986, 0, 0, 1])

    // Mijn fouten: alleen dan staat de fout als opgelost genoteerd.
    db.clear()
    await recordMistake('g:12', clean)
    expect(Boolean((await getProgress())['g:12'].solvedAt)).toBe(solved)

    // Training van vandaag, bij allebei de puzzelonderdelen.
    for (const kind of ['mistakes', 'theme'] as const) {
      const session = { parts: [{ kind, puzzles: [puzzle, puzzle], results: [] }] } as unknown as Session
      expect(addPuzzle(kind, clean)(session).parts[0]).toMatchObject({ results: [solved] })
    }
  })
  it('maken een puzzel die al mislukt is niet weer goed', () => {
    for (const presses of [1, 2, 3]) expect(after(presses, false).clean).toBe(false)
  })
  it('staan vooraf op de knop, alleen vlak voor stap 3 en in beide talen', () => {
    const labels = () => ([0, 1, 2, 3] as HintStep[]).map((s) => hintButton(s, true))
    expect(labels()).toEqual(['Hint', 'Show piece', 'Show move (counts as failed)', 'Show move'])
    setLang('nl')
    expect(labels()).toEqual(['Hint', 'Toon stuk', 'Toon zet (telt als mislukt)', 'Toon zet'])
  })
})

describe('het idee in gewone woorden', () => {
  it('gebruikt het Lichess-thema van de puzzel', () => {
    expect(puzzleIdea(['middlegame', 'fork', 'short'])).toBe('Fork')
    expect(puzzleIdea(['pin', 'mateIn2'])).toBe('Mate in 2')
    expect(puzzleIdea(['middlegame'])).toBeNull()
    setLang('nl')
    expect(puzzleIdea(['discoveredAttack'])).toBe('Aftrekaanval')
  })
  it('noemt het idee achter één zet', () => {
    const r = goodReason('4k3/8/8/8/8/8/4N3/4R1K1 w - - 0 1', ['e2c3'])
    expect([r.kind, ideaName(r.kind)]).toEqual(['discoveredCheck', 'Discovered check'])
    expect(r.what).toBe('Discovered check: the rook on e1 now gives check.')
    expect(r.marks).toContainEqual({ from: 'e1', to: 'e8', color: 'red' })
    expect(ideaName('mate', 1)).toBe('Checkmate')
    expect(ideaName('mate', 3)).toBe('Mate in 3')
    setLang('nl')
    expect(ideaName('fork')).toBe('Vork')
  })
})
