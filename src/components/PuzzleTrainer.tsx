import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { t } from '../lib/i18n'
import { applyResult, takePuzzle, type Puzzle } from '../lib/puzzles'
import { DEFAULT_STATS, getStats, recordThemes, saveStats, type PuzzleStats, type Settings } from '../lib/store'
import { PuzzleSolver } from './PuzzleSolver'

/** Puzzels over één thema of opening. Geef een `key` mee met thema en kleur om opnieuw te beginnen. */
export function PuzzleTrainer({ theme, side, first, children }: { theme: string; side: Settings['side']; first?: string; children?: ReactNode }) {
  const [stats, setStats] = useState<PuzzleStats>(DEFAULT_STATS)
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const [error, setError] = useState('')
  const [delta, setDelta] = useState<number | null>(null)
  const request = useRef(0)
  const statsRef = useRef(stats)
  /** Een gekozen eerste puzzel, alleen de eerste keer. */
  const firstRef = useRef(first)

  const next = useCallback(async () => {
    const mine = ++request.current
    setPuzzle(null)
    setDelta(null)
    setError('')
    try {
      const found = await takePuzzle(theme, side, statsRef.current, firstRef.current)
      // Pas wissen als deze puzzel ook echt getoond wordt.
      if (mine === request.current) { firstRef.current = undefined; setPuzzle(found) }
    } catch (e) {
      if (mine === request.current) setError(e instanceof TypeError ? t('The puzzles could not be loaded. Check your connection, or on the laptop whether the start window is still open.', 'De puzzels konden niet worden geladen. Controleer je verbinding, of op de laptop of het startvenster nog open staat.') : (e as Error).message)
    }
  }, [theme, side])

  useEffect(() => {
    let live = true
    getStats().then((s) => { if (live) { statsRef.current = s; setStats(s); next() } })
    return () => { live = false; request.current++ }
  }, [next])

  const info = <>
    <div className="tally">
      <p className="rating"><b>{stats.rating}</b> {t('puzzle rating', 'puzzelrating')} {delta !== null && <span className={delta >= 0 ? 'up' : 'down'}>{delta >= 0 ? '+' : ''}{delta}</span>}</p>
      <p>{t('Streak', 'Reeks')} <b>{stats.streak}</b>, {t('best', 'beste')} <b>{stats.bestStreak}</b>. {t('Solved', 'Opgelost')}: <b>{stats.solved}</b> {t('of', 'van')} {stats.played}.</p>
    </div>
    {children}
  </>

  if (!puzzle) return (
    <div className="review">
      <div className="board-side"><div className="board placeholder">
        {error ? <div className="notice"><p>{error}</p><div className="actions"><button onClick={next}>{t('Try again', 'Opnieuw proberen')}</button><a className="button" href="#/puzzles/mistakes">{t('Practise my mistakes', 'Mijn fouten oefenen')}</a></div></div> : <p className="muted">{t('Loading puzzle…', 'Puzzel laden…')}</p>}
      </div></div>
      <section className="panel">{info}</section>
    </div>
  )
  return (
    <PuzzleSolver key={puzzle.id} puzzle={puzzle} onNext={next}
      onResult={(ok) => {
        const s = applyResult(statsRef.current, puzzle, ok)
        setDelta(s.rating - statsRef.current.rating)
        statsRef.current = s
        setStats(s)
        saveStats(s)
        recordThemes(puzzle.themes, ok)
      }}>{info}</PuzzleSolver>
  )
}
