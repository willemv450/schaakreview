import { Chess, type PieceSymbol } from 'chess.js'
import { Chessground } from 'chessground'
import type { Api } from 'chessground/api'
import type { DrawShape } from 'chessground/draw'
import type { Key } from 'chessground/types'
import { useEffect, useRef, useState } from 'react'
import type { Color, Label } from '../lib/analysis'
import { t, tr, type Text } from '../lib/i18n'
import type { Shape } from '../lib/coach'
import { LABEL_INFO } from './labels'
import { Piece } from './Piece'

interface Props {
  fen: string
  orientation: Color
  lastMove?: string
  arrow?: string
  hint?: string
  badge?: { square: string; label: Label }
  /** Pijlen en cirkels die bij de uitleg horen. */
  shapes?: Shape[]
  /** Zonder onMove is het bord alleen om te kijken. */
  onMove?: (uci: string) => void
  /** Ophogen zet de stukken terug naar `fen`, ook als die gelijk bleef. */
  revision?: number
}

const split = (uci?: string) => (uci ? ([uci.slice(0, 2), uci.slice(2, 4)] as Key[]) : undefined)
const PROMOTIONS: [PieceSymbol, Text][] = [['q', ['Queen', 'Dame']], ['r', ['Rook', 'Toren']], ['b', ['Bishop', 'Loper']], ['n', ['Knight', 'Paard']]]

/** Kies een stuk als je pion de overkant haalt. */
export function Promotion({ color, onPick }: { color: Color; onPick: (piece: PieceSymbol) => void }) {
  return (
    <div className="promotion" role="dialog" aria-label={t('Choose a piece', 'Kies een stuk')}>
      {PROMOTIONS.map(([p, name]) => <button key={p} className="cg-wrap" autoFocus={p === 'q'} aria-label={tr(name)} onClick={() => onPick(p)}><Piece color={color} type={p} /></button>)}
    </div>
  )
}

export function Board({ fen, orientation, lastMove, arrow, hint, badge, shapes: marks = [], onMove, revision }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const api = useRef<Api | null>(null)
  const [promotion, setPromotion] = useState<string | null>(null)
  const move = useRef(onMove)
  move.current = onMove

  useEffect(() => {
    api.current = Chessground(host.current!, {
      animation: { duration: 180 }, highlight: { check: true, lastMove: true }, premovable: { enabled: false },
    })
    const resize = new ResizeObserver(() => api.current?.redrawAll())
    resize.observe(host.current!)
    return () => { resize.disconnect(); api.current?.destroy() }
  }, [])

  const canMove = !!onMove
  useEffect(() => {
    const chess = new Chess(fen)
    const turn = chess.turn() === 'w' ? 'white' : 'black'
    const legal = chess.moves({ verbose: true })
    const dests = new Map<Key, Key[]>()
    if (canMove) for (const m of legal) dests.set(m.from, [...(dests.get(m.from) ?? []), m.to])
    setPromotion(null)
    api.current!.set({
      fen, orientation: orientation === 'w' ? 'white' : 'black', turnColor: turn, check: chess.inCheck(), lastMove: split(lastMove),
      movable: {
        free: false, color: canMove ? turn : undefined, dests, showDests: true,
        events: {
          after: (from, to) => {
            if (legal.some((m) => m.from === from && m.to === to && m.promotion)) setPromotion(from + to)
            else move.current?.(from + to)
          },
        },
      },
    })
  }, [fen, orientation, lastMove, canMove, revision])

  useEffect(() => {
    const shapes: DrawShape[] = []
    if (arrow) { const [orig, dest] = split(arrow)!; shapes.push({ orig, dest, brush: 'green' }) }
    if (hint) shapes.push({ orig: hint as Key, brush: 'yellow' })
    for (const s of marks) shapes.push({ orig: s.from as Key, dest: s.to as Key | undefined, brush: s.color })
    if (badge) {
      const { color, symbol } = LABEL_INFO[badge.label]
      shapes.push({
        orig: badge.square as Key,
        customSvg: { center: 'orig', html: `<circle cx="82" cy="18" r="19" fill="${color}" stroke="#14181b" stroke-width="3"/><text x="82" y="19" fill="#14181b" font-size="23" font-weight="800" font-family="Figtree Variable, sans-serif" text-anchor="middle" dominant-baseline="central">${symbol}</text>` },
      })
    }
    api.current!.setAutoShapes(shapes)
  }, [arrow, hint, badge?.square, badge?.label, fen, JSON.stringify(marks)])

  return (
    <div className="board">
      <div ref={host} className="cg-host" />
      {promotion && <Promotion color={fen.split(' ')[1] as Color} onPick={(p) => { setPromotion(null); onMove?.(promotion + p) }} />}
    </div>
  )
}
