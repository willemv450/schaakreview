import { useEffect, useState } from 'react'
import { Icon, type IconName } from './components/Icon'
import { setLang, t, tr, type Text } from './lib/i18n'
import { setJokes } from './lib/tyrone'
import { play, setSoundEnabled, wakeSound } from './lib/sound'
import { dayOf } from './lib/daily'
import { modernHash, readHash } from './lib/routes'
import { boardTheme, DEFAULT_SETTINGS, getSettings, saveSettings, type Settings } from './lib/store'
import { DailyPage } from './pages/DailyPage'
import { GamesPage } from './pages/GamesPage'
import { HomePage } from './pages/HomePage'
import { LessonsPage } from './pages/LessonsPage'
import { InsightsPage } from './pages/InsightsPage'
import { PuzzlesPage } from './pages/PuzzlesPage'
import { ReviewPage } from './pages/ReviewPage'
import { SettingsPage } from './pages/SettingsPage'
import { TrainingPage } from './pages/TrainingPage'

/** Een oud Nederlands adres verandert meteen in het nieuwe, zonder extra stap bij "terug". */
const readRoute = () => {
  const now = modernHash(location.hash)
  if (now !== location.hash) history.replaceState(history.state, '', now)
  return readHash(now)
}

interface Item { key: string; href: string; icon: IconName; text: Text; sub?: [href: string, text: Text, icon: IconName][] }
const MENU: Item[] = [
  { key: 'home', href: '#/', icon: 'home', text: ['Home', 'Start'] },
  { key: 'games', href: '#/games', icon: 'games', text: ['Games', 'Partijen'] },
  { key: 'puzzles', href: '#/puzzles/mistakes', icon: 'puzzle', text: ['Puzzles', 'Puzzels'], sub: [['#/puzzles/mistakes', ['My mistakes', 'Mijn fouten'], 'mistakes'], ['#/puzzles/level', ['At your level', 'Op jouw niveau'], 'level'], ['#/puzzles/rush', ['Puzzle Rush', 'Puzzle Rush'], 'tempo']] },
  { key: 'training', href: '#/lessons', icon: 'training', text: ['Training', 'Training'], sub: [['#/training/today', ['Today', 'Vandaag'], 'today'], ['#/lessons', ['Lessons', 'Lessen'], 'lessons'], ['#/training/middlegame', ['Middlegame', 'Middenspel'], 'middlegame'], ['#/training/endgame', ['Endgame', 'Eindspel'], 'endgame']] },
  { key: 'insights', href: '#/insights', icon: 'insights', text: ['Insights', 'Inzichten'] },
]

export function App() {
  const [route, setRoute] = useState(readRoute)
  const [settings, setSettings] = useState<Settings | null>(null)

  useEffect(() => {
    const onHash = () => { setRoute(readRoute()); scrollTo(0, 0) }
    addEventListener('hashchange', onHash)
    getSettings().then(setSettings, () => setSettings(DEFAULT_SETTINGS))
    return () => removeEventListener('hashchange', onHash)
  }, [])
  // Op de telefoon blijft de site soms dagen open staan: op een nieuwe dag horen een nieuwe training en reeks.
  const [day, setDay] = useState(() => dayOf(new Date()))
  useEffect(() => {
    const onShow = () => { if (!document.hidden) setDay(dayOf(new Date())) }
    document.addEventListener('visibilitychange', onShow)
    return () => document.removeEventListener('visibilitychange', onShow)
  }, [])
  useEffect(() => { if (settings) setSoundEnabled(settings.sound) }, [settings])
  useEffect(() => {
    addEventListener('click', wakeSound)
    addEventListener('keydown', wakeSound)
    return () => { removeEventListener('click', wakeSound); removeEventListener('keydown', wakeSound) }
  }, [])

  const change = (s: Settings) => { setSettings(s); saveSettings(s) }
  // Wachten op de instellingen, zodat de site niet eerst in de verkeerde taal verschijnt.
  if (!settings) return null
  setLang(settings.language)
  setJokes(settings.jokes)
  const [page, a = '', b, c, d] = route
  const section = !page ? 'home' : page === 'game' ? 'games' : page === 'lessons' ? 'training' : page
  // De openingen horen bij de lessen, maar hebben hun eigen adres.
  const here = page === 'lessons' || (page === 'training' && a === 'openings') ? '#/lessons' : `#/${page}/${a}`

  return (
    <div className="shell" data-board={boardTheme(settings.board)}>
      <aside className="sidebar">
        <a className="brand" href="#/"><span aria-hidden>♞{'\uFE0E'}</span> Chess Review</a>
        <nav aria-label={t('Main menu', 'Hoofdmenu')}>
          {MENU.map((m) => (
            <div key={m.key} className="menu-group">
              <a className="menu-item" href={m.href} aria-current={section === m.key ? (m.sub ? 'true' : 'page') : undefined}><Icon name={m.icon} /><span>{tr(m.text)}</span></a>
              {m.sub && <div className="submenu">{m.sub.map(([href, text, icon]) => <a key={href} href={href} aria-current={here === href ? 'page' : undefined}><Icon name={icon} /><span>{tr(text)}</span></a>)}</div>}
            </div>
          ))}
        </nav>
        <div className="sidebar-foot">
          <a className="foot-item" href="#/settings" aria-current={section === 'settings' ? 'page' : undefined}><Icon name="settings" /><span>{t('Settings', 'Instellingen')}</span></a>
          <button className="foot-item sound" aria-pressed={settings.sound} onClick={() => {
            const sound = !settings.sound
            setSoundEnabled(sound)
            play('move')
            change({ ...settings, sound })
          }}><Icon name={settings.sound ? 'sound' : 'mute'} /><span>{settings.sound ? t('Sound on', 'Geluid aan') : t('Sound off', 'Geluid uit')}</span></button>
        </div>
      </aside>
      <main>
        {page === 'game' && a ? <ReviewPage key={a} id={a} startPly={Math.max(0, Number(b) || 0)} playing={c === 'play'} settings={settings} onChange={change} />
          : page === 'puzzles' ? <PuzzlesPage key={`${a}/${b}`} tab={a === 'level' || a === 'rush' ? a : 'mistakes'} onlyGame={a === 'mistakes' ? b : undefined} first={a === 'level' ? b : undefined} settings={settings} onChange={change} />
          : page === 'lessons' ? <LessonsPage category={a} item={b} settings={settings} />
          : page === 'training' && a === 'today' ? <DailyPage key={b ?? day} part={b} settings={settings} onChange={change} />
          : page === 'training' ? <TrainingPage phase={a} item={b} sub={c} from={d} settings={settings} onChange={change} />
          : page === 'settings' ? <SettingsPage settings={settings} onChange={change} />
          : page === 'games' ? <GamesPage settings={settings} />
          : page === 'insights' ? <InsightsPage settings={settings} />
          : <HomePage key={day} settings={settings} />}
      </main>
    </div>
  )
}
