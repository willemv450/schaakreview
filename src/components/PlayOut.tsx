import { useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import type { Color } from '../lib/analysis'
import { moveLabel } from '../lib/coach'
import { Engine } from '../lib/engine'
import { prettySan } from '../lib/explain'
import { t, tr } from '../lib/i18n'
import { outcome, pickReply, replay, STRENGTHS, strengthOf, takeBack, type Strength } from '../lib/play'
import { uciOf } from '../lib/review'
import { playMove } from '../lib/sound'
import type { Settings } from '../lib/store'
import { Board } from './Board'
import { Side } from './Side'
import { Coach } from './Tyrone'

const MOOD = { win: 'cheering', loss: 'disappointed', draw: 'happy' } as const

/** Vanaf een stelling verder spelen tegen Stockfish, op een sterkte die je zelf kiest. */
export function PlayOut({ fen, me, intro, settings, onChange }: { fen: string; me: Color; intro: string; settings: Settings; onChange: (s: Settings) => void }) {
  const [ucis, setUcis] = useState<string[]>([])
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const engine = useRef<Engine | null>(null)
  const strength = strengthOf(settings.strength)
  const chosen = useRef(strength)
  chosen.current = strength

  const chess = useMemo(() => replay(fen, ucis), [fen, ucis])
  const over = outcome(chess, me), mine = chess.turn() === me
  const moves = chess.history({ verbose: true }), last = moves.at(-1)

  useEffect(() => () => { engine.current?.stop(); engine.current = null }, [])
  useEffect(() => {
    if (over || mine) return
    let live = true, busy = true
    setError('')
    ;(async () => {
      const level = chosen.current, { lines, nodes } = STRENGTHS[level - 1]
      engine.current ??= new Engine()
      const [answer] = await Promise.all([engine.current.evaluate(chess.fen(), nodes, lines), new Promise((r) => setTimeout(r, 450))])
      busy = false
      if (!live) return
      const uci = pickReply(answer.lines, chess.turn(), level)
      playMove(replay(fen, [...ucis, uci]).history().at(-1)!)
      setUcis([...ucis, uci])
    })().catch((e: Error) => { busy = false; engine.current?.stop(); engine.current = null; if (live) setError(e.message) })
    // Neem je terug terwijl hij nog denkt, dan stopt die berekening.
    return () => { live = false; if (busy) { engine.current?.stop(); engine.current = null } }
  }, [ucis, attempt])

  function onMove(uci: string) {
    const next = [...ucis, uci]
    playMove(replay(fen, next).history().at(-1)!)
    setUcis(next)
  }
  const back = takeBack(fen, ucis, me)
  const title = over ? (over.kind === 'win' ? t('You won!', 'Je hebt gewonnen!') : over.kind === 'loss' ? t('You lost', 'Je hebt verloren') : t('Draw', 'Remise'))
    : mine ? t('Your move', 'Jij bent aan zet') : t('Stockfish is thinking…', 'Stockfish denkt na…')

  return (
    <div className="review play">
      <section className="board-side">
        <Board fen={chess.fen()} orientation={me} lastMove={last && uciOf(last)} onMove={mine && !over ? onMove : undefined} />
      </section>
      <section className="panel">
        <p className="verdict-line"><Side color={me} /> <b>{me === 'w' ? t('You play White', 'Jij speelt wit') : t('You play Black', 'Jij speelt zwart')}</b></p>
        <div className="puzzle-talk">
          <Coach mood={over ? MOOD[over.kind] : 'thinking'} tone={over?.kind === 'win' ? 'ok' : ''} title={title}>
            <p>{over ? `${over.text}${over.kind === 'loss' ? t(' Take a few moves back, or choose an easier level.', ' Neem een paar zetten terug, of kies een makkelijker niveau.') : ''}` : back !== ucis ? t('Playing on against Stockfish.', 'Je speelt verder tegen Stockfish.') : intro}</p>
          </Coach>
          {error && <div className="notice"><p>{error}</p><button onClick={() => setAttempt((n) => n + 1)}>{t('Try again', 'Opnieuw proberen')}</button></div>}
          <div className="actions">
            <button disabled={back === ucis} onClick={() => setUcis(back)}>{t('Take back', 'Zet terugnemen')}</button>
            <button disabled={back === ucis} onClick={() => setUcis([])}>{t('Start again', 'Opnieuw beginnen')}</button>
          </div>
        </div>
        <label className="strength"><span>{t('Strength of Stockfish', 'Sterkte van Stockfish')}</span>
          <select value={strength} onChange={(e) => onChange({ ...settings, strength: strengthOf(+e.target.value) as Strength })}>
            {STRENGTHS.map((s, i) => <option key={i} value={i + 1}>{tr(s.name)}</option>)}
          </select>
        </label>
        {moves.length > 0 && <p className="played">{moves.map((m, i) => <span key={i}>{m.color === 'w' || !i ? moveLabel(m.before, uciOf(m)) : prettySan(m.san)}</span>)}</p>}
      </section>
    </div>
  )
}

/** De knop naar deze pagina. Is de partij in deze stelling al afgelopen, dan valt er niets meer te spelen. */
export function PlayLink({ fen, href, onClick, primary }: { fen: string; href: string; onClick?: () => void; primary?: boolean }) {
  if (new Chess(fen).isGameOver()) return null
  return <a className={`button ${primary ? 'primary' : ''}`} href={href} onClick={onClick}>{t('Play from here against Stockfish', 'Speel vanaf hier tegen Stockfish')}</a>
}
