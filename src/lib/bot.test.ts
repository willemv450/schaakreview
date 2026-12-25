import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { asGame, botMoment, botResult, endGame, isBot, KEEP, mergeBots, newBotGame, pickColor, type BotGame } from './bot'
import { colorOf, endReason, resultOf, sides } from './chesscom'
import { loadMoves } from './engine'
import { setLang } from './i18n'
import { insights } from './insights'
import { outcome, replay } from './play'
import type { GameReview } from './review'
import { mergeEntry, quiet } from './sync'

const db = vi.hoisted(() => new Map<string, unknown>())
vi.mock('idb-keyval', () => ({
  get: async (k: string) => structuredClone(db.get(k)), set: async (k: string, v: unknown) => { db.set(k, structuredClone(v)) }, del: async (k: string) => { db.delete(k) },
  entries: async () => [...db.entries()], update: async (k: string, f: (old: unknown) => unknown) => { db.set(k, structuredClone(f(structuredClone(db.get(k))))) },
}))
import { endBot, exportBackup, getBots, getReview, getSummaries, importBackup, saveBot, saveReview } from './store'

beforeEach(() => db.clear())
afterEach(() => setLang('en'))

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const FOOL = ['f2f3', 'e7e5', 'g2g4', 'd8h4']
const REPEAT = ['g1f3', 'g8f6', 'f3g1', 'f6g8', 'g1f3', 'g8f6', 'f3g1', 'f6g8']
const game = (o: Partial<BotGame> = {}): BotGame => ({ ...newBotGame('w', 2, 1000), ...o })
const done = (n: number): BotGame => game({ id: `bot-${n}`, at: n, ucis: FOOL, endedAt: n })
const review = (gameId: string) => ({ version: 2, gameId, createdAt: 5, moves: [], accuracy: { w: 50, b: 60 }, counts: { w: {}, b: {} } } as unknown as GameReview)

describe('een partij tegen de bot', () => {
  it('begint leeg, met jouw kleur en niveau', () => {
    expect(newBotGame('b', 4, 77)).toEqual({ id: 'bot-77', at: 77, me: 'b', strength: 4, ucis: [] })
    expect([isBot('bot-77'), isBot('123456')]).toEqual([true, false])
    expect([pickColor('w', 0.9), pickColor('b', 0.1), pickColor('random', 0.1), pickColor('random', 0.9)]).toEqual(['w', 'b', 'w', 'b'])
  })
  it('kent de uitslag bij mat, remise en opgeven', () => {
    expect(botResult(game({ ucis: ['e2e4'] }))).toBeNull()
    expect(botResult(game({ ucis: FOOL }))).toEqual({ result: 'loss', code: 'checkmated' })
    expect(botResult(game({ ucis: FOOL, me: 'b' }))).toEqual({ result: 'win', code: 'checkmated' })
    expect(botResult(game({ ucis: REPEAT }))).toEqual({ result: 'draw', code: 'repetition' })
    expect(botResult(game({ ucis: ['e2e4', 'e7e5'], resigned: true }))).toEqual({ result: 'loss', code: 'resigned' })
  })
  it('noemt Tyrone als tegenstander, en anders Stockfish', () => {
    expect(outcome(replay(START, FOOL), 'w', 'Tyrone')!.text).toBe('Checkmate. Tyrone wins this time.')
    expect(outcome(replay(START, FOOL), 'b', 'Tyrone')!.text).toBe('Checkmate! You beat Tyrone.')
    expect(outcome(replay(START, FOOL), 'w')!.text).toContain('Stockfish')
  })
})

describe('Tyrone reageert op wat er op het bord gebeurt', () => {
  const at = (me: 'w' | 'b', ucis: string[]) => botMoment(replay(START, ucis).history({ verbose: true }), me)
  it('begroet je aan het begin', () => {
    expect([at('w', []), at('b', ['e2e4'])]).toEqual(['greeting', 'greeting'])
    expect(at('w', ['e2e4', 'e7e5'])).toBeNull()
  })
  it('is blij als je een stuk wint, en niet bij een ruil', () => {
    // Zwart zet een paard gratis neer; daarna slaat zwart een keer wel terug.
    expect(at('w', ['e2e4', 'g8f6', 'a2a3', 'f6g4', 'd1g4', 'a7a6'])).toBe('good')
    expect(at('w', ['e2e4', 'g8f6', 'a2a3', 'f6g4', 'd1g4', 'd7d5', 'h2h3', 'c8g4'])).toBe('queenLost')
    expect(at('w', ['e2e4', 'd7d5', 'e4d5', 'd8d5'])).toBeNull()
  })
  it('zegt iets als je een stuk gratis kwijtraakt, maar niet als je kunt terugslaan', () => {
    expect(at('w', ['g1f3', 'e7e5', 'f3g5', 'd8g5'])).toBe('mistake')
    expect(at('w', ['g1f3', 'd7d5', 'f3e5', 'b8c6', 'd2d4', 'c6e5'])).toBeNull()
  })
  it('zegt iets bij het einde', () => {
    expect([at('b', FOOL), at('w', FOOL), at('w', REPEAT)]).toEqual(['mate', 'bye', 'bye'])
  })
})

describe('reviewen', () => {
  it('maakt er een gewone partij van, met dezelfde zetten en uitslag', () => {
    for (const me of ['w', 'b'] as const) {
      const g = asGame(game({ me, ucis: FOOL, endedAt: 9 }), 'Jij')
      expect(loadMoves(g.pgn).moves.map((m) => m.from + m.to)).toEqual(FOOL)
      expect([colorOf(g, 'Jij'), sides(g, 'Jij').them.name, resultOf(sides(g, 'Jij').me), endReason(g)]).toEqual([me, 'Coach Tyrone', me === 'w' ? 'loss' : 'win', 'checkmate'])
    }
    const quit = asGame(game({ me: 'b', ucis: ['e2e4', 'e7e5'], resigned: true, endedAt: 9 }), 'Jij')
    expect([resultOf(quit.black), resultOf(quit.white), endReason(quit)]).toEqual(['loss', 'win', 'resigned'])
  })
  it('telt niet mee in Inzichten', async () => {
    await saveReview(review('bot-1'))
    expect(insights([], await getSummaries(), 'Jij')).toEqual(insights([], {}, 'Jij'))
  })
})

describe('bewaren', () => {
  it('onthoudt je lopende partij, en zet hem daarna bij de gespeelde', async () => {
    expect(await getBots()).toEqual({ at: 0, done: [] })
    const g = game({ ucis: ['f2f3', 'e7e5'] })
    await saveBot(g, 5)
    expect((await getBots()).now).toEqual(g)
    const over = { ...g, ucis: FOOL }
    await endBot(over, 6)
    expect(await getBots()).toEqual({ at: 6, done: [{ ...over, endedAt: 6 }] })
    await endBot(over, 7)
    expect((await getBots()).done).toHaveLength(1)
  })
  it('bewaart de laatste 20, en ruimt de review van een oudere op', async () => {
    db.set('botGames', { at: 1, done: Array.from({ length: KEEP }, (_, i) => done(KEEP - i)) })
    for (const id of ['bot-1', 'bot-2', 'echt']) await saveReview(review(id))
    await endBot(game({ id: 'bot-99', ucis: FOOL }), 99)
    const { done: list } = await getBots()
    expect([list.length, list[0].id, list.at(-1)!.id]).toEqual([KEEP, 'bot-99', 'bot-2'])
    expect([await getReview('bot-1'), Object.keys(await getSummaries()).sort()]).toEqual([undefined, ['bot-2', 'echt']])
  })
  it('gaat mee in de back-up, en een oudere back-up wist niets', async () => {
    await saveBot(game({ ucis: ['e2e4'] }), 5)
    await endBot(done(3), 3)
    await saveBot(game({ ucis: ['e2e4'] }), 5)
    const backup = await exportBackup(), before = await getBots()
    await saveBot(game({ ucis: ['e2e4', 'e7e5'] }), 9)
    await importBackup(backup)
    expect((await getBots()).now!.ucis).toEqual(['e2e4', 'e7e5'])
    db.clear()
    await importBackup(backup)
    expect(await getBots()).toEqual(before)
    db.clear()
    await saveBot(game(), 5)
    await importBackup(JSON.stringify({ app: 'schaaksite', version: 1, data: { summaries: {} } }))
    expect((await getBots()).now).toEqual(game())
  })
  it('slaat onleesbare partijen over', async () => {
    db.set('botGames', { at: 4, now: { ...game(), ucis: ['e2e5'] }, done: [done(1), { id: 'bot-2' }, null] })
    expect(await getBots()).toEqual({ at: 4, done: [done(1)] })
    db.set('botGames', { now: 'stuk' })
    expect(await getBots()).toEqual({ at: 0, done: [] })
  })
})

describe('twee apparaten', () => {
  const a = { at: 5, now: game({ ucis: ['e2e4'] }), done: [done(1)] }, b = { at: 8, now: game({ ucis: ['e2e4', 'e7e5'] }), done: [done(2)] }
  it('gaat verder met de partij waar je het laatst aan speelde, en houdt alle gespeelde partijen', () => {
    for (const m of [mergeBots(a, b), mergeBots(b, a), mergeEntry('botGames', a, b)]) expect(m).toEqual({ at: 8, now: b.now, done: [done(2), done(1)] })
  })
  it('zet een partij die ergens al klaar is niet terug als lopende partij', () => {
    const over = endGame({ at: 1, done: [] }, { ...a.now, ucis: FOOL }, 6)
    expect(mergeBots({ ...a, at: 9 }, over).now).toBeUndefined()
  })
  it('wisselt niets tijdens een partij', () => {
    expect([quiet(['games']), quiet(['games', 'bot']), quiet(['games', 'bot', 'play'])]).toEqual([true, false, false])
  })
})
