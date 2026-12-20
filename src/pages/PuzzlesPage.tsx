import { useEffect, useState } from 'react'
import { cachedGames } from '../lib/chesscom'
import { t, tr } from '../lib/i18n'
import { mistakePuzzles, THEMES, type Puzzle } from '../lib/puzzles'
import { getProgress, getSummaries, recordMistake, type Settings } from '../lib/store'
import { PuzzleRush } from '../components/PuzzleRush'
import { PuzzleTrainer } from '../components/PuzzleTrainer'
import { SideSwitch } from '../components/SideSwitch'
import { PuzzleSolver } from '../components/PuzzleSolver'

export function PuzzlesPage({ tab, onlyGame, first, settings, onChange }: { tab: 'mistakes' | 'level' | 'rush'; onlyGame?: string; first?: string; settings: Settings; onChange: (s: Settings) => void }) {
  return (
    <div className="page wide">
      <div className="heading">
        <h1>{tab === 'mistakes' ? t('My mistakes', 'Mijn fouten') : tab === 'rush' ? t('Puzzle Rush', 'Puzzle Rush') : t('Puzzles at your level', 'Puzzels op jouw niveau')}</h1>
        <nav className="tabs puzzle-tabs" aria-label={t('Kind of puzzles', 'Soort puzzels')}>
          <a href="#/puzzles/mistakes" aria-current={tab === 'mistakes' ? 'page' : undefined}>{t('My mistakes', 'Mijn fouten')}</a>
          <a href="#/puzzles/level" aria-current={tab === 'level' ? 'page' : undefined}>{t('At your level', 'Op jouw niveau')}</a>
          <a href="#/puzzles/rush" aria-current={tab === 'rush' ? 'page' : undefined}>{t('Puzzle Rush', 'Puzzle Rush')}</a>
        </nav>
      </div>
      {tab === 'mistakes' ? <Mistakes onlyGame={onlyGame} username={settings.username} /> : tab === 'rush' ? <PuzzleRush /> : <Training first={first} settings={settings} onChange={onChange} />}
    </div>
  )
}

function Mistakes({ onlyGame, username }: { onlyGame?: string; username: string }) {
  const [puzzles, setPuzzles] = useState<Puzzle[] | null>(null)
  const [index, setIndex] = useState(0)
  const [solved, setSolved] = useState<Set<string>>(new Set())

  useEffect(() => {
    let live = true
    Promise.all([cachedGames(username), getSummaries(), getProgress()]).then(([g, s, p]) => {
      if (!live) return
      const all = mistakePuzzles(g, s, p, username, onlyGame)
      setSolved(new Set(all.filter((x) => p[x.id]?.solvedAt).map((x) => x.id)))
      setPuzzles(all)
    })
    return () => { live = false }
  }, [onlyGame, username])

  if (!puzzles) return <p className="muted">{t('Loading…', 'Laden…')}</p>
  if (!puzzles.length) return (
    <div className="empty">
      <p>{onlyGame ? t('You made no mistakes to practise in this game.', 'In deze partij maakte je geen fouten om te oefenen.') : t('Your own mistakes and blunders appear here as puzzles. Review a game first.', 'Hier komen je eigen fouten en blunders als puzzel. Review eerst een partij.')}</p>
      <div className="actions"><a className="button primary" href="#/games">{t('Choose a game', 'Kies een partij')}</a><a className="button" href="#/puzzles/level">{t('Puzzles at your level', 'Puzzels op jouw niveau')}</a></div>
    </div>
  )
  const puzzle = puzzles[index % puzzles.length]
  return (
    <PuzzleSolver key={index} puzzle={puzzle} onNext={() => setIndex((i) => i + 1)}
      onResult={(ok) => {
        recordMistake(puzzle.id, ok)
        setSolved((s) => { const n = new Set(s); if (ok) n.add(puzzle.id); else n.delete(puzzle.id); return n })
      }}>
      <div className="tally"><p><b>{solved.size}</b> {t('of', 'van')} {puzzles.length} {t('solved', 'opgelost')}{onlyGame && t(' from this game', ' uit deze partij')}</p><progress value={solved.size} max={puzzles.length} /></div>
      {onlyGame && <p><a href="#/puzzles/mistakes">{t('Practise mistakes from all your games', 'Oefen fouten uit al je partijen')}</a></p>}
    </PuzzleSolver>
  )
}

function Training({ first, settings, onChange }: { first?: string; settings: Settings; onChange: (s: Settings) => void }) {
  const [theme, setTheme] = useState('mix')
  return (
    <PuzzleTrainer key={theme + settings.side} theme={theme} side={settings.side} first={first}>
      <SideSwitch settings={settings} onChange={onChange} />
      <fieldset className="themes"><legend>{t('Theme', 'Thema')}</legend>
        {THEMES.map(([id, name]) => <button key={id} aria-pressed={theme === id} onClick={() => setTheme(id)}>{tr(name)}</button>)}
      </fieldset>
    </PuzzleTrainer>
  )
}
