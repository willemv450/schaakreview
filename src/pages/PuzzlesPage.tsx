import { useEffect, useState } from 'react'
import { cachedGames } from '../lib/chesscom'
import { mistakePuzzles, THEMES, type Puzzle } from '../lib/puzzles'
import { getProgress, getSummaries, recordMistake, type Settings } from '../lib/store'
import { PuzzleTrainer } from '../components/PuzzleTrainer'
import { SideSwitch } from '../components/SideSwitch'
import { PuzzleSolver } from '../components/PuzzleSolver'

export function PuzzlesPage({ tab, onlyGame, settings, onChange }: { tab: 'fouten' | 'lichess'; onlyGame?: string; settings: Settings; onChange: (s: Settings) => void }) {
  return (
    <div className="page wide">
      <div className="heading">
        <h1>{tab === 'fouten' ? 'Mijn fouten' : 'Puzzels op jouw niveau'}</h1>
        <nav className="tabs" aria-label="Soort puzzels">
          <a href="#/puzzels/fouten" aria-current={tab === 'fouten' ? 'page' : undefined}>Mijn fouten</a>
          <a href="#/puzzels/lichess" aria-current={tab === 'lichess' ? 'page' : undefined}>Op jouw niveau</a>
        </nav>
      </div>
      {tab === 'fouten' ? <Mistakes onlyGame={onlyGame} username={settings.username} /> : <Training settings={settings} onChange={onChange} />}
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

  if (!puzzles) return <p className="muted">Laden…</p>
  if (!puzzles.length) return (
    <div className="empty">
      <p>{onlyGame ? 'In deze partij maakte je geen fouten om te oefenen.' : 'Hier komen je eigen fouten en blunders als puzzel. Review eerst een partij.'}</p>
      <div className="actions"><a className="button primary" href="#/">Kies een partij</a><a className="button" href="#/puzzels/lichess">Puzzels op jouw niveau</a></div>
    </div>
  )
  const puzzle = puzzles[index % puzzles.length]
  return (
    <PuzzleSolver key={index} puzzle={puzzle} onNext={() => setIndex((i) => i + 1)}
      onResult={(ok) => {
        recordMistake(puzzle.id, ok)
        setSolved((s) => { const n = new Set(s); if (ok) n.add(puzzle.id); else n.delete(puzzle.id); return n })
      }}>
      <div className="tally"><p><b>{solved.size}</b> van {puzzles.length} opgelost{onlyGame && ' uit deze partij'}</p><progress value={solved.size} max={puzzles.length} /></div>
      {onlyGame && <p><a href="#/puzzels/fouten">Oefen fouten uit al je partijen</a></p>}
    </PuzzleSolver>
  )
}

function Training({ settings, onChange }: { settings: Settings; onChange: (s: Settings) => void }) {
  const [theme, setTheme] = useState('mix')
  return (
    <PuzzleTrainer key={theme + settings.side} theme={theme} side={settings.side}>
      <SideSwitch settings={settings} onChange={onChange} />
      <fieldset className="themes"><legend>Thema</legend>
        {THEMES.map(([id, name]) => <button key={id} aria-pressed={theme === id} onClick={() => setTheme(id)}>{name}</button>)}
      </fieldset>
    </PuzzleTrainer>
  )
}
