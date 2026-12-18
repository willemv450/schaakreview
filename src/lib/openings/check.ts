import type { Score } from '../analysis'
import { winFor } from '../analysis'
import { lossOf } from '../lessons'
import { OPENINGS, itemsOf, parseLine } from '.'
import { Chess } from 'chess.js'

/** Keurt de openingen met de oordelen van Stockfish. Gebruikt door `npm test` en scripts/keur-lessen.mjs, niet door de site. */
export const openingItems = () => OPENINGS.flatMap((o) => itemsOf(o).map((x) => {
  const moves = parseLine(x.line.moves), last = moves.at(-1)!
  const wrong = 'wrong' in x.line && x.line.wrong ? { san: x.line.wrong as string, after: new Chess(last.before).move(x.line.wrong as string).after } : undefined
  return { o, ...x, moves, last, wrong }
}))
export type OpeningItem = ReturnType<typeof openingItems>[number]

export function problems({ o, line, trap, moves, last, wrong }: OpeningItem, read: (fen: string) => Score): string[] {
  const cost = (m: { before: string; after: string }) => lossOf(read(m.before), read(m.after), m.before.split(' ')[1] as 'w' | 'b')
  const end = winFor(read(last.after), o.side), out: string[] = []
  for (const m of moves) {
    const mine = m.before.split(' ')[1] === o.side
    if (mine && cost(m) > (line.gambit ? 7 : 5)) out.push(`${m.san} kost ${cost(m).toFixed(1)}%`)
  }
  if (end < 40) out.push(`eindigt slecht voor jou (${end.toFixed(0)}%)`)
  if (trap && wrong && cost({ before: last.before, after: wrong.after }) < 5) out.push(`de foute zet ${wrong.san} is geen echte fout`)
  // Zonder foute zet van jou moet de tegenstander misgaan: aan het eind sta je gewonnen (ongeveer +2 of meer).
  if (trap && !wrong && end < 67) out.push(`levert te weinig op (${end.toFixed(0)}%)`)
  return out
}
