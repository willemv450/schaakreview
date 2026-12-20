import { createElement } from 'react'
import type { Color } from '../lib/analysis'

const NAME: Record<string, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }

/** Eén stuk uit dezelfde set als het grote bord. Werkt alleen binnen een element met de klasse `cg-wrap`. */
export function Piece({ color, type }: { color: Color; type: string }) {
  // chessground kleurt alleen <piece>-elementen.
  return createElement('piece', { className: `${color === 'w' ? 'white' : 'black'} ${NAME[type]}` })
}
