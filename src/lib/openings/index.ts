import { Chess } from 'chess.js'
import { colorOf, type Game } from '../chesscom'
import type { Text } from '../i18n'
import type { Lesson } from '../lessons/types'
import { BLACK } from './black'
import type { Line, Opening } from './types'
import { familyOf, firstMoves } from './names'
import { WHITE } from './white'

export type { Line, Opening, Trap } from './types'

export const OPENINGS: Opening[] = [...WHITE, ...BLACK]

export interface LineMove { san: string; uci: string; before: string; after: string; note?: Text }

export function parseLine(text: string): LineMove[] {
  const chess = new Chess()
  const out: LineMove[] = []
  for (const [token, note] of text.matchAll(/\{([^}]*)\}|\S+/g)) {
    if (note !== undefined) {
      const [en, nl, extra] = note.split(' | ')
      if (!nl || extra !== undefined) throw new Error(`Uitleg zonder twee talen: {${note}}`)
      out[out.length - 1].note = [en, nl]
      continue
    }
    const m = chess.move(token)
    out.push({ san: m.san, uci: m.from + m.to + (m.promotion ?? ''), before: m.before, after: m.after })
  }
  return out
}

/** Alles wat je van een opening kunt oefenen, met de sleutel waaronder de voortgang staat. */
export const itemsOf = (o: Opening): { key: string; line: Line; trap: boolean }[] => [
  ...o.lines.map((line, i) => ({ key: `${o.id}:${i}`, line, trap: false })),
  ...o.traps.map((line, i) => ({ key: `${o.id}:v${i}`, line, trap: true })),
]

/** Speelde jij deze opening in deze partij? */
export const playedIn = (o: Opening, g: Game, username: string) =>
  colorOf(g, username) === o.side && o.families.includes(familyOf(g) ?? '') && (!o.first || o.first.test(firstMoves(g.pgn)))

/** De les die bij jouw kant van deze partij hoort. Passen er meer, dan de meest gerichte. */
export const lessonFor = (g: Game, username: string): Opening | undefined =>
  OPENINGS.filter((o) => playedIn(o, g, username)).sort((a, b) => +!a.first - +!b.first || a.families.length - b.families.length)[0]

/** De quiz van een opening: drie keer zelf de zet vinden, in de vorm van een les zonder stappen. */
export function quizOf(o: Opening): Lesson {
  return {
    id: `opening-${o.id}`, category: 'openings', name: o.name, idea: o.idea, side: o.side, steps: [],
    quiz: o.quiz.map((ref) => {
      const [item, san] = ref.split(':')
      const line = itemsOf(o).find((x) => x.key === `${o.id}:${item}`)!.line
      const moves = parseLine(line.moves), at = moves.findIndex((m) => m.san === san && m.before.split(' ')[1] === o.side)
      return { fen: 'start', moves: moves.slice(0, at).map((m) => m.san).join(' '), move: san, why: moves[at].note!,
        text: ['What do you play here in this opening?', 'Wat speel je hier in deze opening?'] as Text }
    }),
  }
}
