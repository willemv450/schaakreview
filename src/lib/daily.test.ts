import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Game } from './chesscom'
import {
  addPuzzle, addResult, alsoDone, chooseLesson, chooseMistakes, chooseOpening, chooseTheme, complete, createSession, dayOf, explain, finishPart, missedTheme, needsNew, nextPart,
  partDone, partName, partText, reason, started, streak, usable, type Known, type LessonPart, type Session,
} from './daily'
import { ENDGAMES } from './endgames'
import { setLang, type Lang } from './i18n'
import { LESSONS, lessonsOf } from './lessons'
import { itemsOf, OPENINGS } from './openings'
import type { Puzzle } from './puzzles'

const db = vi.hoisted(() => new Map<string, unknown>())
vi.mock('idb-keyval', () => ({
  get: async (k: string) => structuredClone(db.get(k)), set: async (k: string, v: unknown) => { db.set(k, structuredClone(v)) }, del: async (k: string) => { db.delete(k) },
  entries: async () => [...db.entries()], update: async (k: string, f: (old: unknown) => unknown) => { db.set(k, structuredClone(f(structuredClone(db.get(k))))) },
}))
import { DEFAULT_STATS, exportBackup, getDaily, getThemes, importBackup, getPracticed, recordPracticed, recordThemes, saveLesson, saveSession, updateSession, type Mistake, type Summary } from './store'

beforeEach(() => db.clear())
afterEach(() => setLang('en'))

const NOW = new Date(2026, 11, 19, 12), DAY = 86_400_000
let n = 0
const game = (o: { me?: 'w' | 'b'; result?: string; opening?: string; tempo?: string; time?: number } = {}): Game => {
  const { me = 'w', result = 'win', opening = 'Undefined', tempo = 'bullet' } = o
  const ik = { name: 'ik', rating: 500, result }, zij = { name: 'zij', rating: 500, result: result === 'win' ? 'resigned' : 'win' }
  return { id: String(++n), url: '', pgn: '', endTime: o.time ?? NOW.getTime() - n * 1000, timeClass: tempo, timeControl: '60', rated: true, opening, white: me === 'w' ? ik : zij, black: me === 'w' ? zij : ik }
}
const many = (count: number, o: Parameters<typeof game>[0]) => Array.from({ length: count }, () => game(o))
const known = (o: Partial<Known> = {}): Known => ({ games: [], username: 'ik', side: 'both', summaries: {}, mistakes: {}, openings: {}, endgames: {}, lessons: {}, practiced: {}, themes: {}, ...o })

/** Wit kan met de paardzet naar c7 koning en toren tegelijk aanvallen. */
const FORK = { fen: 'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1', best: 'd5c7' }
const MATE = { fen: '6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1', best: 'a1a8' }
const mistake = (ply: number, p = FORK, color: 'w' | 'b' = 'w'): Mistake => ({ ply, color, fen: p.fen, played: 'e1d1', best: p.best, label: 'blunder', loss: 30 })
const summary = (mistakes: Mistake[]): Summary => ({ createdAt: 1, accuracy: { w: 70, b: 70 }, counts: { w: {}, b: {} }, mistakes } as unknown as Summary)
const reviewed = (lists: Mistake[][]) => {
  const games = lists.map(() => game())
  return { games, summaries: Object.fromEntries(games.map((g, i) => [g.id, summary(lists[i])])) }
}

describe('eigen fouten', () => {
  it('neemt de drie nieuwste die nog niet opgelost zijn', () => {
    const r = reviewed([[mistake(2), mistake(4)], [mistake(6)], [mistake(8)]])
    const [a, b] = r.games
    const k = known({ ...r, mistakes: { [`${a.id}:2`]: { tries: 1, solvedAt: 5, lastAt: 5 } } })
    expect(chooseMistakes(k).puzzles.map((p) => p.id)).toEqual([`${a.id}:4`, `${b.id}:6`, `${r.games[2].id}:8`])
    expect(chooseMistakes(k).why).toEqual({ own: 3, open: 3, games: 3 })
  })
  it('telt fouten van de tegenstander niet, en zegt het als er geen zijn', () => {
    expect(chooseMistakes(known(reviewed([[mistake(3, FORK, 'b')]])))).toEqual({ puzzles: [], why: null })
    expect(chooseMistakes(known({ games: many(30, {}) })).why).toBeNull()
  })
})

describe('puzzelthema', () => {
  it('bewaart per thema de laatste 20 uitslagen, en geen spelfases', () => {
    let s = addResult({}, ['fork', 'middlegame', 'Sicilian_Defense'], true)
    expect(s).toEqual({ fork: '1' })
    for (let i = 0; i < 25; i++) s = addResult(s, ['fork', 'pin'], i % 2 === 0)
    expect(s.fork).toHaveLength(20)
    expect(s.pin.endsWith('01')).toBe(true)
  })
  it('kiest het laagste percentage, maar niet twee keer achter elkaar hetzelfde thema', () => {
    const k = known({ themes: { fork: '1111100000', pin: '10000', skewer: '11111', sacrifice: '0000' } })
    expect(chooseTheme(k)).toEqual({ theme: 'pin', why: { from: 'puzzles', solved: 1, played: 5 } })
    expect(chooseTheme(k, 'pin')).toEqual({ theme: 'fork', why: { from: 'puzzles', solved: 5, played: 10 } })
  })
  it('kijkt met te weinig puzzels naar wat je in partijen miste', () => {
    const r = reviewed([[mistake(2), mistake(4), mistake(6, MATE)], [mistake(2), mistake(4, MATE)], [mistake(8, MATE), mistake(10)]])
    const k = known({ ...r, themes: { fork: '00000', pin: '00000' } })
    expect(chooseTheme(k)).toEqual({ theme: 'fork', why: { from: 'mistakes', missed: 4, games: 3 } })
    expect(chooseTheme(k, 'fork')).toEqual({ theme: 'mateIn1', why: { from: 'mistakes', missed: 3, games: 3 } })
    // Is dit het enige idee dat je vaak mist, dan komt het terug.
    expect(chooseTheme(known(reviewed([[mistake(2), mistake(4), mistake(6)]])), 'fork').theme).toBe('fork')
  })
  it('geeft gemengde puzzels als een idee minder dan drie keer gemist is', () => {
    expect(chooseTheme(known(reviewed([[mistake(2), mistake(4)]])))).toEqual({ theme: 'mix', why: null })
  })
  it('herkent het idee van een gemiste zet', () => {
    const p = (x: typeof FORK) => missedTheme({ fen: x.fen, solution: [x.best] } as Puzzle)
    expect([p(FORK), p(MATE), p({ fen: '4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1', best: 'd1d5' }), p({ fen: '4k3/8/8/8/8/8/8/3RK3 w - - 0 1', best: 'd1d2' })]).toEqual(['fork', 'mateIn1', 'hangingPiece', undefined])
  })
})

describe('opening', () => {
  const caro = OPENINGS.find((o) => o.id === 'carokann')!, vienna = OPENINGS.find((o) => o.id === 'weens')!
  const games = [...many(4, { me: 'b', opening: 'Caro Kann Defense' }), ...many(6, { me: 'b', result: 'resigned', opening: 'Caro Kann Defense' }), ...many(7, { opening: 'Vienna Game' }), ...many(3, { result: 'resigned', opening: 'Vienna Game' })]
  it('kiest de laagste score vanaf 10 partijen', () => {
    expect(chooseOpening(known({ games }))).toEqual({ opening: caro.id, item: `${caro.id}:0`, why: { score: 40, games: 10 } })
    // Negen partijen is te weinig, hoe slecht ze ook gingen.
    expect(chooseOpening(known({ games: games.slice(1) })).opening).toBe(vienna.id)
  })
  it('houdt zich aan de kleur waarmee je oefent', () => expect(chooseOpening(known({ games, side: 'w' }))).toMatchObject({ opening: vienna.id, why: { score: 70, games: 10 } }))
  it('gaat verder met wat je nog niet kent, en daarna met wat je het minst deed', () => {
    expect(chooseOpening(known({ games, openings: { [`${caro.id}:0`]: 2 } })).item).toBe(itemsOf(caro)[1].key)
    const all = Object.fromEntries(itemsOf(caro).map((x, i) => [x.key, i === 2 ? 1 : 3]))
    expect(chooseOpening(known({ games, openings: all })).opening).toBe(vienna.id)
    expect(chooseOpening(known({ games, side: 'b', openings: all }))).toMatchObject({ opening: caro.id, item: itemsOf(caro)[2].key })
  })
  it('geeft na een variant met fouten de volgende keer een andere', () => {
    const practiced = { [`${caro.id}:0`]: 5 }
    expect(chooseOpening(known({ games, practiced })).item).toBe(itemsOf(caro)[1].key)
  })
  it('laat een geoefende variant pas terugkomen als alles van je eigen openingen geoefend is, de langst geleden geoefende eerst', () => {
    const all = [...itemsOf(caro), ...itemsOf(vienna)].map((x) => x.key), practiced: Record<string, number> = {}, order: string[] = []
    for (let day = 1; day <= all.length + 2; day++) { const { item } = chooseOpening(known({ games, practiced })); order.push(item); practiced[item] = day * DAY }
    expect(order.slice(0, all.length)).toEqual(all)
    expect(order.slice(all.length)).toEqual(all.slice(0, 2))
  })
  it('kiest zonder genoeg partijen de eerste open opening en zegt dat het algemeen is', () => {
    expect(chooseOpening(known())).toEqual({ opening: OPENINGS[0].id, item: `${OPENINGS[0].id}:0`, why: null })
    const all = Object.fromEntries(OPENINGS.flatMap((o) => itemsOf(o).map((x) => [x.key, 1])))
    expect(chooseOpening(known({ openings: all })).why).toBeNull()
  })
})

describe('les over tijd of eindspel', () => {
  const at = NOW.getTime(), tempo = lessonsOf('tempo').filter((l) => l.tempo === 'bullet'), endings = lessonsOf('endings')
  const lost = (time: number, other: number, o = {}) => [...many(time, { result: 'timeout', ...o }), ...many(other, { result: 'resigned', ...o })]
  it('geeft een tijdles vanaf 30% van je verliespartijen op tijd', () => {
    expect(chooseLesson(known({ games: lost(3, 7) }), at)).toEqual({ type: 'lesson', id: tempo[0].id, why: { tempo: 'bullet', onTime: 3, losses: 10, because: 'often' } })
    expect(chooseLesson(known({ games: lost(3, 8) }), at)).toEqual({ type: 'lesson', id: endings[0].id, why: { tempo: 'bullet', onTime: 3, losses: 11, because: 'rare' } })
  })
  it('kijkt naar je meest gespeelde tempo van de laatste 90 dagen', () => {
    const old = many(40, { result: 'timeout', time: at - 100 * DAY }), recent = lost(1, 11, { tempo: 'rapid' })
    expect(chooseLesson(known({ games: [...old, ...recent] }), at).why).toEqual({ tempo: 'rapid', onTime: 1, losses: 12, because: 'rare' })
  })
  const own = (o: Partial<Known>, days: number) => {
    const k = known(o), ids: string[] = []
    for (let d = 0; d < days; d++) {
      const { type, id } = chooseLesson(k, at)
      ids.push(id)
      if (type === 'lesson') k.lessons[id] = { doneAt: at + d * DAY, score: 3 }
      else k.practiced[`endgame:${id}`] = at + d * DAY
    }
    return ids
  }
  const order = [...tempo, ...endings, ...lessonsOf('tactics'), ...lessonsOf('strategy'), ...lessonsOf('masters')].map((l) => l.id)
  it('laat een les pas terugkomen als alle andere passende lessen en eindspelen gedaan zijn', () => {
    const all = [...order, ...ENDGAMES.map((e) => e.id)]
    expect(order).toHaveLength(35)
    expect(own({ games: lost(9, 1), lessons: {}, practiced: {} }, all.length + 3)).toEqual([...all, ...all.slice(0, 3)])
  })
  it('zet de tijdlessen achteraan als je bijna nooit op tijd verliest, en zegt dan waarom ze toch komen', () => {
    const games = lost(1, 11), lessons = Object.fromEntries(order.slice(3).map((id) => [id, { doneAt: 1 }]))
    expect(own({ games, lessons: {}, practiced: {} }, 35).slice(32)).toEqual(tempo.map((l) => l.id))
    expect(chooseLesson(known({ games, lessons }), at)).toMatchObject({ id: tempo[0].id, why: { because: 'last' } })
  })
  it('zegt het als de tijdlessen gedaan zijn, en als alles gedaan is', () => {
    const games = lost(9, 1), some = Object.fromEntries(tempo.map((l) => [l.id, { doneAt: at }]))
    expect(chooseLesson(known({ games, lessons: some }), at)).toMatchObject({ id: endings[0].id, why: { because: 'recent' } })
    const lessons = Object.fromEntries(order.map((id, i) => [id, { doneAt: 100 - i }])), practiced = Object.fromEntries(ENDGAMES.map((e) => [`endgame:${e.id}`, 500]))
    expect(chooseLesson(known({ games, lessons, practiced }), at)).toMatchObject({ id: order[34], why: { because: 'again' } })
  })
  it('gebruikt ook eerdere eindspelen zonder datum', () => {
    const lessons = Object.fromEntries(order.map((id) => [id, { doneAt: 1 }]))
    expect(chooseLesson(known({ lessons }), at)).toEqual({ type: 'play', id: ENDGAMES[0].id, why: null })
    expect(chooseLesson(known({ lessons, endgames: { [ENDGAMES[0].id]: 1 } }), at).id).toBe(ENDGAMES[1].id)
  })
  it('geeft met te weinig verliespartijen een algemene les', () => expect(chooseLesson(known({ games: lost(9, 0) }), at)).toEqual({ type: 'lesson', id: endings[0].id, why: null }))
  it('kent bij een tempo zonder lessen geen tijdles', () => expect(chooseLesson(known({ games: lost(10, 0, { tempo: 'daily' }) }), at).why).toBeNull())
})

/** Puzzels met oplopende nummers; nooit een die al gezien is. */
const take = async (theme: string, stats: { seen: string[] }): Promise<Puzzle> => ({ id: `${theme}-${stats.seen.length}`, fen: FORK.fen, solution: [FORK.best], themes: [theme], source: { text: ['a', 'b'], href: '', external: true } })
const make = (k = known(), old?: Session, now = NOW) => createSession(k, DEFAULT_STATS, take, now, old)
const finish = (s: Session) => {
  for (let i = 0; i < 3; i++) s = addPuzzle('mistakes', true)(s)
  for (let i = 0; i < 5; i++) s = addPuzzle('theme', false)(s)
  return finishPart('lesson', 2)(finishPart('opening', 1)(s))
}

const puzzlesOf = (s: Session) => s.parts.find((p) => p.kind === 'theme')!
const lessonOf = (s: Session) => s.parts.find((p) => p.kind === 'lesson')!

describe('training samenstellen', () => {
  it('heeft altijd vier onderdelen, met 3 en 5 verschillende puzzels', async () => {
    const s = await make()
    expect(s.parts.map((p) => p.kind)).toEqual(['mistakes', 'theme', 'opening', 'lesson'])
    const ids = [...s.parts[0].puzzles, ...puzzlesOf(s).puzzles].map((p) => p.id)
    expect([s.parts[0].puzzles.length, puzzlesOf(s).puzzles.length, new Set(ids).size]).toEqual([3, 5, 8])
    expect(s.day).toBe('2026-12-19')
    expect(usable(s)).toBe(true)
  })
  it('vult te weinig eigen fouten aan met gewone puzzels', async () => {
    const s = await make(known(reviewed([[mistake(2)]])))
    expect(s.parts[0].puzzles.map((p) => p.themes)).toEqual([[], ['mix'], ['mix']])
    expect(partText(s.parts[0])).toContain('Plus 2 general')
  })
  it('slaat het thema van de vorige training over, ook als je daarna opnieuw samenstelt', async () => {
    const k = known({ themes: { fork: '00000', pin: '10000', skewer: '11111' } })
    const first = await make(k)
    expect(puzzlesOf(first).theme).toBe('fork')
    const second = await make(k, finish(first))
    expect(puzzlesOf(second).theme).toBe('pin')
    expect(puzzlesOf(await make(k, second)).theme).toBe('pin')
    // Niets gedaan in de vorige: dan blijft het gewoon je zwakste thema.
    expect(puzzlesOf(await make(k, first)).theme).toBe('fork')
  })
})

describe('voortgang', () => {
  it('telt onderdelen en weet wat er nog open is', async () => {
    let s = await make()
    expect([started(s), complete(s), nextPart(s)]).toEqual([false, false, 0])
    s = addPuzzle('mistakes', false)(s)
    expect([started(s), partDone(s.parts[0]), nextPart(s)]).toEqual([true, false, 0])
    s = finishPart('lesson', 9)(s)
    expect([nextPart(s, 3), nextPart(s, 2), nextPart(s, 0)]).toEqual([0, 0, 1])
    s = finish(s)
    expect([complete(s), nextPart(s, 3), lessonOf(s).doneAt]).toEqual([true, -1, 9])
    // Een klaar onderdeel groeit niet verder.
    expect(addPuzzle('mistakes', true)(s).parts[0].results).toEqual([false, true, true])
  })
  it('maakt pas een nieuwe als de vorige af is of nooit begonnen', async () => {
    const s = await make(), half = addPuzzle('theme', true)(s), today = '2026-12-19', next = '2026-12-20'
    expect(needsNew(undefined, {}, today)).toBe(true)
    expect([needsNew(s, {}, today), needsNew(half, {}, today), needsNew(finish(s), { [today]: 1 }, today)]).toEqual([false, false, false])
    expect([needsNew(s, {}, next), needsNew(half, {}, next), needsNew(finish(s), { [today]: 1 }, next)]).toEqual([true, false, true])
    // De training van gisteren vandaag afgemaakt: dan is vandaag klaar.
    expect(needsNew(finish(s), { [next]: 1 }, next)).toBe(false)
  })
  it('gooit een training weg die naar iets onbekends verwijst', async () => {
    const s = await make()
    expect(needsNew({ ...s, parts: [s.parts[0], s.parts[1], { ...s.parts[2], opening: 'weg' }, s.parts[3]] }, {}, s.day)).toBe(true)
    expect(needsNew({} as Session, {}, s.day)).toBe(true)
  })
})

describe('dagreeks', () => {
  const days = (...list: string[]) => Object.fromEntries(list.map((d) => [d, 1]))
  it('telt dagen op rij, ook over een maand- en jaargrens', () => {
    expect(streak(days('2026-12-30', '2026-12-31', '2027-01-01'), '2027-01-01')).toEqual({ now: 3, best: 3 })
    expect(streak({}, '2026-12-19')).toEqual({ now: 0, best: 0 })
  })
  it('breekt pas na een hele gemiste dag', () => {
    const d = days('2026-12-10', '2026-12-11', '2026-12-12', '2026-12-17', '2026-12-18')
    expect(streak(d, '2026-12-19')).toEqual({ now: 2, best: 3 })
    expect(streak(d, '2026-12-20')).toEqual({ now: 0, best: 3 })
  })
  it('blijft goed als de klok wordt verzet', () => expect(streak(days('2026-03-28', '2026-03-29', '2026-03-30', '2026-10-24', '2026-10-25', '2026-10-26'), '2026-10-26')).toEqual({ now: 3, best: 3 }))
  it('gebruikt de datum van je eigen klok', () => expect([dayOf(new Date(2026, 0, 5, 0, 1)), dayOf(new Date(2026, 0, 5, 23, 59))]).toEqual(['2026-01-05', '2026-01-05']))
})

describe('uitleg van Tyrone', () => {
  const sentences = (text: string) => text.split(/[.!?](?:\s|$)/).filter(Boolean).length
  const full = () => known({
    games: [...many(4, { me: 'b', opening: 'Caro Kann Defense' }), ...many(6, { me: 'b', result: 'timeout', opening: 'Caro Kann Defense' }), ...many(4, { result: 'resigned' })],
    themes: { fork: '1110000000', pin: '11111', skewer: '11111' },
  })
  it.each(['en', 'nl'] as Lang[])('is twee of drie zinnen met de cijfers erbij (%s)', async (lang) => {
    setLang(lang)
    const text = explain(await make(full()))
    expect(sentences(text)).toBe(3)
    for (const bit of ['3', '10', '40%', '60%', lang === 'nl' ? '6 van 10' : '6 of 10']) expect(text).toContain(bit)
    const some = known({ games: many(12, { result: 'timeout' }) })
    for (const k of [known(), some, known({ themes: full().themes })]) {
      const said = explain(await make(k))
      expect(sentences(said), said).toBeGreaterThanOrEqual(2)
      expect(sentences(said), said).toBeLessThanOrEqual(3)
      expect(said).toMatch(/general|algemene/)
    }
  })
  it('verschilt per taal voor elke reden en elk onderdeel', async () => {
    const base = { kind: 'lesson', type: 'play', id: ENDGAMES[0].id } as const
    const why = (because: 'often' | 'rare' | 'recent' | 'last' | 'again'): LessonPart => ({ ...base, why: { tempo: 'blitz', onTime: 2, losses: 20, because } })
    const s = await make(full()), m = await make(known(reviewed([[mistake(2), mistake(4), mistake(6)]])))
    for (const p of [...s.parts, ...m.parts, why('often'), why('rare'), why('recent'), why('last'), why('again')]) {
      const both = (['en', 'nl'] as Lang[]).map((l) => { setLang(l); return [reason(p), partText(p), partName(p)] })
      if (both[0][0]) expect(both[0][0]).not.toBe(both[1][0])
      expect(both.flat().every((x) => x === null || (x.length > 2 && !x.includes('undefined')))).toBe(true)
    }
  })
  it('kan elke les en elk eindspel benoemen', () => {
    for (const [type, list] of [['lesson', LESSONS], ['play', ENDGAMES]] as const) for (const x of list) expect(partText({ kind: 'lesson', type, id: x.id, why: null }).length).toBeGreaterThan(5)
  })
})

describe('opslag', () => {
  it('telt de dag precies één keer, op de dag dat je klaar bent', async () => {
    const s = await make()
    await saveSession(s)
    const tomorrow = new Date(NOW.getTime() + DAY)
    await updateSession(addPuzzle('mistakes', true), NOW)
    expect((await getDaily()).days).toEqual({})
    await updateSession(finish, tomorrow)
    expect(Object.keys((await getDaily()).days)).toEqual(['2026-12-20'])
    await updateSession(finishPart('lesson', 5), new Date(NOW.getTime() + 3 * DAY))
    expect(Object.keys((await getDaily()).days)).toEqual(['2026-12-20'])
  })
  it('telt mee wat je buiten de training om doet: de les, de variant en het eindspel van vandaag', async () => {
    const s = await make(), today = s.day
    const { id } = s.parts[3] as LessonPart, { item } = s.parts[2]
    expect(lessonOf(alsoDone(id, 7, today)(s)).doneAt).toBe(7)
    expect(alsoDone(item, 8, today)(s).parts[2].doneAt).toBe(8)
    const play = { ...s, parts: [s.parts[0], s.parts[1], s.parts[2], { kind: 'lesson', type: 'play', id: ENDGAMES[0].id, why: null }] } as Session
    expect(lessonOf(alsoDone(`endgame:${ENDGAMES[0].id}`, 9, today)(play)).doneAt).toBe(9)
    expect(alsoDone('iets-anders', 9, today)(s)).toBe(s)
    // Aan de training van gisteren die je nooit begon, verandert niets: die wordt toch vervangen.
    expect(alsoDone(id, 9, '2026-12-20')(s)).toBe(s)
    expect(lessonOf(alsoDone(id, 9, '2026-12-20')(addPuzzle('theme', true)(s))).doneAt).toBe(9)
  })
  it('zet een les van de lessenpagina en een geoefende variant meteen in de training', async () => {
    const s = await make(known(), undefined, new Date())
    await saveSession(s)
    const { id } = s.parts[3] as LessonPart
    await saveLesson(id, { step: 2 })
    expect(lessonOf((await getDaily()).session!).doneAt).toBeUndefined()
    await saveLesson(id, { doneAt: 77, score: 2 })
    await recordPracticed(s.parts[2].item)
    expect((await getDaily()).session!.parts.map((p) => partDone(p))).toEqual([false, false, true, true])
    expect(Object.keys(await getPracticed())).toEqual([s.parts[2].item])
  })
  it('maakt buiten de training om geen training aan', async () => {
    await saveLesson('fork', { doneAt: 77, score: 2 })
    await recordPracticed('endgame:kq')
    expect(db.has('trainingSession')).toBe(false)
  })
  it('neemt de oefendata mee in de back-up en voegt ze samen', async () => {
    db.set('practicedAt', { a: 1, b: 2 })
    const backup = await exportBackup()
    db.set('practicedAt', { b: 3, c: 4 })
    await importBackup(backup)
    expect(await getPracticed()).toEqual({ a: 1, b: 2, c: 4 })
  })
  it('doet niets zonder training', async () => {
    expect(await updateSession(finish)).toBeUndefined()
    expect(await getDaily()).toEqual({ session: undefined, days: {} })
  })
  it('gaat mee in de back-up en komt terug', async () => {
    const s = await make()
    await saveSession(s)
    await updateSession(finish, NOW)
    await recordThemes(['fork', 'endgame'], true)
    const backup = await exportBackup(), before = structuredClone([...db])
    db.clear()
    await importBackup(backup)
    expect([...db].sort()).toEqual(before.sort())
    expect(await getThemes()).toEqual({ fork: '1' })
  })
  it('laat bij een oudere back-up je nieuwere training en dagen staan', async () => {
    const old = await make()
    await saveSession(old)
    await updateSession(finish, NOW)
    const backup = await exportBackup()
    const next = await make(known(), undefined, new Date(NOW.getTime() + DAY))
    await saveSession(next)
    await updateSession(finish, new Date(NOW.getTime() + DAY))
    db.set('trainingDays', { '2026-12-20': 7 })
    await importBackup(backup)
    const d = await getDaily()
    expect(d.session!.day).toBe('2026-12-20')
    expect(Object.keys(d.days).sort()).toEqual(['2026-12-19', '2026-12-20'])
  })
  it('zet een back-up van vóór de dagelijkse training gewoon terug', async () => {
    const s = await make()
    await saveSession(s)
    await recordThemes(['pin'], false)
    const data = { summaries: {}, settings: { username: 'ik' }, puzzleStats: { rating: 1234 }, lessonProgress: {}, reviewBatch: { ids: [], total: 0 } }
    await importBackup(JSON.stringify({ app: 'schaaksite', version: 1, data }))
    expect((await getDaily()).session).toEqual(JSON.parse(JSON.stringify(s)))
    expect([await getThemes(), db.get('puzzleStats')]).toEqual([{ pin: '0' }, { rating: 1234 }])
  })
})
