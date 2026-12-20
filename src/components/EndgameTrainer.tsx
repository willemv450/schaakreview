import { Chess } from 'chess.js'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Color } from '../lib/analysis'
import { endgameKey } from '../lib/daily'
import { checkGoal, HOLD, probe, startFen, type Endgame } from '../lib/endgames'
import { Engine } from '../lib/engine'
import { t, tr, type Text } from '../lib/i18n'
import { applyUci } from '../lib/review'
import { play, playMove } from '../lib/sound'
import { recordPracticed, recordProgress } from '../lib/store'
import { Board } from './Board'
import { playEndgameHref } from '../lib/routes'
import { PlayLink } from './PlayOut'
import { Side } from './Side'

type Phase = 'mine' | 'waiting' | 'failed' | 'done'
const GOAL: Record<Endgame['goal'], Text> = { mate: ['Give mate.', 'Zet mat.'], promotion: ['Promote your pawn.', 'Laat je pion promoveren.'], draw: [`Hold out for ${HOLD} moves and make a draw.`, `Houd ${HOLD} zetten stand en maak remise.`] }
const FAILED: Record<Endgame['goal'], Text> = { mate: ['This throws away the win.', 'Hiermee geef je de winst weg.'], promotion: ['This throws away the win.', 'Hiermee geef je de winst weg.'], draw: ['This loses the position.', 'Hiermee verlies je de stelling.'] }

/** Jij speelt tegen Stockfish; de tablebase bewaakt of je het resultaat nog vasthoudt. */
export function EndgameTrainer({ endgame, side, after, onDone }: { endgame: Endgame; side: Color; after?: ReactNode; onDone?: () => void }) {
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
        setMessage(repeated ? t('This is the same position for the third time, so it is a draw.', 'Dit is drie keer dezelfde stelling, dus remise.') : new Chess(move.after).isStalemate() ? t('Stalemate! The king has nowhere to go, so it is a draw.', 'Pat! De koning kan nergens heen, dus het is remise.') : tr(FAILED[endgame.goal]))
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
    setMessage(endgame.goal === 'mate' ? t(`Mate in ${moves} moves!`, `Mat in ${moves} zetten!`) : endgame.goal === 'promotion' ? t('Your pawn made it. Well done!', 'Je pion is binnen. Goed gedaan!') : t('Draw held!', 'Remise gehouden!'))
    recordProgress('endgameProgress', endgame.id)
    recordPracticed(endgameKey(endgame.id))
    onDone?.()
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
          <p className="verdict-line"><Side color={side} /> <b>{tr(GOAL[endgame.goal])}</b></p>
          <p>{message || (state.moves ? t(`${state.moves} ${state.moves === 1 ? 'move' : 'moves'} played.`, `${state.moves} ${state.moves === 1 ? 'zet' : 'zetten'} gespeeld.`)
            : side === 'w' ? t('You play White and it is your move.', 'Jij speelt wit en bent aan zet.') : t('You play Black and it is your move.', 'Jij speelt zwart en bent aan zet.'))}</p>
          <div className="actions">
            {phase === 'done' ? <>{after}<button className={after ? '' : 'primary'} autoFocus={!after} onClick={reset}>{t('Once more', 'Nog een keer')}</button>{!after && <a className="button" href="#/training/endgame">{t('Another endgame', 'Ander eindspel')}</a>}</> : <>
              <button onClick={showHint} disabled={phase !== 'mine' || !!hint}>{t('Show a good move', 'Toon een goede zet')}</button>
              <button onClick={reset} disabled={!state.moves}>{t('Restart', 'Opnieuw')}</button>
            </>}
            {!after && phase !== 'waiting' && phase !== 'failed' && <PlayLink fen={state.fen} href={playEndgameHref(endgame.id, state.fen)} />}
          </div>
        </div>
        <div className="tips"><h2>{t('How to approach it', 'Zo pak je het aan')}</h2><ol>{endgame.tips.map((tip) => <li key={tip[1]}>{tr(tip)}</li>)}</ol></div>
      </section>
    </div>
  )
}
