import type { Color } from '../lib/analysis'
import { Piece } from './Piece'

/** Een klein, stilstaand bord met dezelfde stukken als het grote bord. */
export function MiniBoard({ fen, orientation, label }: { fen: string; orientation: Color; label: string }) {
  const rows = fen.split(' ')[0].split('/').map((r) => [...r.replace(/\d/g, (n) => '.'.repeat(+n))])
  const squares = rows.flatMap((row, r) => row.map((p, f) => ({ p, light: (r + f) % 2 === 0 })))
  if (orientation === 'b') squares.reverse()
  return (
    <div className="mini-board cg-wrap" role="img" aria-label={label}>
      {squares.map(({ p, light }, i) => (
        <span key={i} className={light ? 'light' : 'dark'}>
          {p !== '.' && <Piece color={p === p.toUpperCase() ? 'w' : 'b'} type={p.toLowerCase()} />}
        </span>
      ))}
    </div>
  )
}
