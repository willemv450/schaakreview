import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ENDGAMES } from './endgames'
import { OPENINGS } from './openings'
import { endgameHref, modernHash, openingHref, readHash } from './routes'

describe('adressen', () => {
  it('stuurt elk oud Nederlands adres door naar het Engelse', () => {
    const old = {
      '#/partijen': '#/games', '#/partij/123/9': '#/game/123/9', '#/puzzels/fouten': '#/puzzles/mistakes', '#/puzzels/fouten/123': '#/puzzles/mistakes/123',
      '#/puzzels/lichess': '#/puzzles/level', '#/puzzels/lichess/00L4x': '#/puzzles/level/00L4x', '#/puzzels': '#/puzzles', '#/instellingen': '#/settings',
      '#/lessen': '#/lessons', '#/lessen/strategy/pawn-structure': '#/lessons/strategy/pawn-structure', '#/lessen/puzzels/fork': '#/lessons/puzzles/fork',
      '#/training/vandaag': '#/training/today', '#/training/vandaag/2': '#/training/today/2', '#/training/middenspel/quietMove': '#/training/middlegame/quietMove',
      '#/training/eindspel': '#/training/endgame', '#/training/eindspel/twee-torens': '#/training/endgame/two-rooks', '#/training/eindspel/rookEndgame': '#/training/endgame/rookEndgame',
      '#/training/lessen': '#/lessons', '#/training/lessen/strategy': '#/lessons/strategy', '#/training/openingen': '#/training/openings', '#/training/openingen/italiaans': '#/training/openings/italian',
      '#/training/openingen/quiz-vroege-dame': '#/training/openings/quiz-early-queen', '#/training/openingen/puzzels-tegen-frans': '#/training/openings/puzzles-against-french',
    }
    for (const [from, to] of Object.entries(old)) expect([from, modernHash(from)]).toEqual([from, to])
  })
  it('laat Engelse en onbekende adressen met rust', () => {
    for (const h of ['', '#/', '#/insights', '#/games', '#/game/fouten', '#/puzzles/level/lichess', '#/training/openings/quiz-italian', '#/iets/anders']) expect(modernHash(h)).toBe(h)
  })
  it('geeft elke opening en elk eindspel een eigen Engels adres dat terug te lezen is', () => {
    for (const [prefix, kind] of [['', undefined], ['quiz-', 'quiz'], ['puzzles-', 'puzzles']] as const) {
      const hrefs = OPENINGS.map((o) => openingHref(o.id, kind))
      expect(new Set(hrefs).size).toBe(OPENINGS.length)
      hrefs.forEach((h, i) => { expect(h).toMatch(/^#\/training\/openings\/[a-z0-9-]+$/); expect(readHash(h)).toEqual(['training', 'openings', prefix + OPENINGS[i].id]) })
    }
    const ends = ENDGAMES.map((e) => endgameHref(e.id))
    expect(new Set(ends).size).toBe(ENDGAMES.length)
    ends.forEach((h, i) => expect(readHash(h)).toEqual(['training', 'endgame', ENDGAMES[i].id]))
    expect([...OPENINGS.map((o) => openingHref(o.id)), ...ends].filter((h) => /italiaans|weens|londen|gambiet|schots|spaans|tegen|frans|dame|slavisch|indisch|toren|koning|wedloop|oppositie|remise/.test(h))).toEqual([])
  })
  it('leest ook een oud adres, en struikelt niet over een kapot adres', () => {
    expect(readHash('#/training/openingen/italiaans')).toEqual(['training', 'openings', 'italiaans'])
    expect(readHash('#/game/%E0%A4%A')).toEqual(['game', '%E0%A4%A'])
  })
  it('gebruikt nergens op de site nog een Nederlands adres', () => {
    const files = ['src', 'src/components', 'src/pages', 'src/lib', 'src/lib/lessons', 'src/lib/openings'].flatMap((d) => readdirSync(d).filter((f) => /\.tsx?$/.test(f) && !/\.test\.ts$/.test(f) && f !== 'routes.ts').map((f) => `${d}/${f}`))
    const dutch = files.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/#\/(partij|puzzels|lessen|instellingen|training\/(vandaag|middenspel|eindspel|openingen)|lessons\/puzzels)[^\s'"`]*/g)].map((m) => `${f}: ${m[0]}`))
    expect(dutch).toEqual([])
    // Ook nergens meer een vergelijking met een oude naam: dan opent een pagina niet, zonder foutmelding.
    const old = files.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/[!=]== '(partij|partijen|puzzels|lessen|instellingen|vandaag|middenspel|eindspel|openingen|fouten|lichess)'/g)].map((m) => `${f}: ${m[0]}`))
    expect(old).toEqual([])
  })
})
