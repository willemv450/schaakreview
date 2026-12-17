import { Chess } from 'chess.js'
import { useEffect, useRef, useState } from 'react'
import type { Color } from '../lib/analysis'
import { checkGoal, HOLD, probe, startFen, type Endgame } from '../lib/endgames'
import { Engine } from '../lib/engine'
import { applyUci } from '../lib/review'
import { play, playMove } from '../lib/sound'
import { recordProgress } from '../lib/store'
import { Board } from './Board'

type Phase = 'mine' | 'waiting' | 'failed' | 'done'
const GOAL = { mate: 'Zet mat.', promotion: 'Laat je pion promoveren.', draw: `Houd ${HOLD} zetten stand en maak remise.` }
const FAILED = { mate: 'Hiermee geef je de winst weg.', promotion: 'Hiermee geef je de winst weg.', draw: 'Hiermee verlies je de stelling.' }

/** Jij speelt tegen Stockfish; de tablebase bewaakt of je het resultaat nog vasthoudt. */
export function EndgameTrainer({ endgame, side }: { endgame: Endgame; side: Color }) {
  const start = startFen(endgame, side)
  const [state, setState] = useState<{ fen: string; last?: string; moves: number }>({ fen: start, moves: 0 })
  const [phase, setPhase] = useState<Phase>('mine')
  const [message, setMessage] = useState('')
  const [hint, setHint] = useState<string>()
  const [revision, setRevision] = useState(0)
  const engine = useRef<Engine | null>(null)
  /** Verandert bij opnieuw beginnen of weggaan, zodat oude antwoorden niets meer doen. */
  const round = useRef(0)
  const seen = useRef<string[]>([])

  useEffect(() => () => { round.current++; engine.current?.stop(); engine.current = null }, [])

  function reset() {
    round.current++
    seen.current = []
    setState({ fen: start, moves: 0 })
    setPhase('mine')
    setMessage('')
    setHint(undefined)
    setRevision((r) => r + 1)
  }

  async function onMove(uci: string) {
    const mine = round.current
    const live = () => mine === round.current
    const before = state
    const move = applyUci(before.fen, uci)
    playMove(move.san)
    setHint(undefined)
    setMessage('')
    setPhase('waiting')
    setState({ fen: move.after, last: uci, moves: before.moves + 1 })
    const undo = (text: string) => { setState(before); setPhase('mine'); setMessage(text); setRevision((r) => r + 1) }
    try {
      const over = new Chess(move.after).isGameOver()
      const forOpponent = over ? 'draw' : (await probe(move.after)).outcome
      if (!live()) return
      const position = move.after.split(' ').slice(0, 4).join(' ')
      const repeated = seen.current.filter((p) => p === position).length >= 2
      let status = checkGoal(endgame.goal, move.after, !!move.promotion, forOpponent, before.moves + 1)
      if (repeated && status === 'playing') status = endgame.goal === 'draw' ? 'done' : 'failed'
      if (status === 'failed') {
        play('wrong')
        setPhase('failed')
        setMessage(repeated ? 'Dit is drie keer dezelfde stelling, dus remise.' : new Chess(move.after).isStalemate() ? 'Pat! De koning kan nergens heen, dus het is remise.' : FAILED[endgame.goal])
        setTimeout(() => { if (live()) { setState(before); setPhase('mine'); setRevision((r) => r + 1) } }, 1400)
        return
      }
      if (status === 'done') return finish(before.moves + 1)
      seen.current.push(position)

      engine.current ??= new Engine()
      const [answer] = await Promise.all([engine.current.evaluate(move.after, 120_000), new Promise((r) => setTimeout(r, 350))])
      if (!live()) return
      const reply = applyUci(move.after, answer.lines[0].uci)
      playMove(reply.san)
      setState({ fen: reply.after, last: answer.lines[0].uci, moves: before.moves + 1 })
      if (new Chess(reply.after).isDraw() && endgame.goal === 'draw') return finish(before.moves + 1)
      setPhase('mine')
    } catch (e) {
      if (live()) undo((e as Error).message)
    }
  }

  function finish(moves: number) {
    play('right', 0.25)
    setPhase('done')
    setMessage(endgame.goal === 'mate' ? `Mat in ${moves} zetten!` : endgame.goal === 'promotion' ? 'Je pion is binnen. Goed gedaan!' : 'Remise gehouden!')
    recordProgress('endgameProgress', endgame.id)
  }

  async function showHint() {
    const mine = round.current
    try {
      const { best } = await probe(state.fen)
      if (mine === round.current) setHint(best)
    } catch (e) { if (mine === round.current) setMessage((e as Error).message) }
  }

  return (
    <div className="review">
      <section className="board-side">
        <Board fen={state.fen} orientation={side} lastMove={state.last} revision={revision} arrow={phase === 'mine' ? hint : undefined} onMove={phase === 'mine' ? onMove : undefined} />
      </section>
      <section className="panel">
        <div className={`comment ${phase === 'done' ? 'ok' : phase === 'failed' ? 'bad' : ''}`} aria-live="polite">
          <p className="verdict-line"><i className={`side ${side}`} /> <b>{GOAL[endgame.goal]}</b></p>
          <p>{message || (state.moves ? `${state.moves} ${state.moves === 1 ? 'zet' : 'zetten'} gespeeld.` : `Jij speelt ${side === 'w' ? 'wit' : 'zwart'} en bent aan zet.`)}</p>
          <div className="actions">
            {phase === 'done' ? <><button className="primary" autoFocus onClick={reset}>Nog een keer</button><a className="button" href="#/training/eindspel">Ander eindspel</a></> : <>
              <button onClick={showHint} disabled={phase !== 'mine' || !!hint}>Toon een goede zet</button>
              <button onClick={reset} disabled={!state.moves}>Opnieuw</button>
            </>}
          </div>
        </div>
        <div className="tips"><h2>Zo pak je het aan</h2><ol>{endgame.tips.map((t) => <li key={t}>{t}</li>)}</ol></div>
      </section>
    </div>
  )
}
