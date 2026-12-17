import { useEffect, useState } from 'react'
import { Icon, type IconName } from './components/Icon'
import { play, setSoundEnabled } from './lib/sound'
import { DEFAULT_SETTINGS, getSettings, saveSettings, type Settings } from './lib/store'
import { GamesPage } from './pages/GamesPage'
import { PuzzlesPage } from './pages/PuzzlesPage'
import { ReviewPage } from './pages/ReviewPage'
import { SettingsPage } from './pages/SettingsPage'
import { TrainingPage } from './pages/TrainingPage'

const readRoute = () => location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent)

interface Item { key: string; href: string; icon: IconName; text: string; sub?: [href: string, text: string][] }
const MENU: Item[] = [
  { key: 'partijen', href: '#/', icon: 'games', text: 'Partijen' },
  { key: 'puzzels', href: '#/puzzels/fouten', icon: 'puzzle', text: 'Puzzels', sub: [['#/puzzels/fouten', 'Mijn fouten'], ['#/puzzels/lichess', 'Op jouw niveau']] },
  { key: 'training', href: '#/training/openingen', icon: 'training', text: 'Training', sub: [['#/training/openingen', 'Openingen'], ['#/training/middenspel', 'Middenspel'], ['#/training/eindspel', 'Eindspel']] },
  { key: 'instellingen', href: '#/instellingen', icon: 'settings', text: 'Instellingen' },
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
  useEffect(() => { if (settings) setSoundEnabled(settings.sound) }, [settings])

  const change = (s: Settings) => { setSettings(s); saveSettings(s) }
  const [page, a = '', b] = route
  const section = !page || page === 'partij' ? 'partijen' : page
  const here = `#/${page}/${a}`

  return (
    <div className="shell">
      <aside className="sidebar">
        <a className="brand" href="#/"><span aria-hidden>♞{'\uFE0E'}</span> Schaakreview</a>
        <nav aria-label="Hoofdmenu">
          {MENU.map((m) => (
            <div key={m.key} className="menu-group">
              <a className="menu-item" href={m.href} aria-current={section === m.key ? (m.sub ? 'true' : 'page') : undefined}><Icon name={m.icon} /><span>{m.text}</span></a>
              {m.sub && <div className="submenu">{m.sub.map(([href, text]) => <a key={href} href={href} aria-current={here === href ? 'page' : undefined}>{text}</a>)}</div>}
            </div>
          ))}
        </nav>
        {settings && (
          <button className="sound" aria-pressed={settings.sound} onClick={() => {
            const sound = !settings.sound
            setSoundEnabled(sound)
            play('move')
            change({ ...settings, sound })
          }}><Icon name={settings.sound ? 'sound' : 'mute'} /><span>{settings.sound ? 'Geluid aan' : 'Geluid uit'}</span></button>
        )}
      </aside>
      {settings && (
        <main>
          {page === 'partij' && a ? <ReviewPage key={a} id={a} startPly={Number(b) || 0} settings={settings} />
            : page === 'puzzels' ? <PuzzlesPage key={`${a}/${b}`} tab={a === 'lichess' ? 'lichess' : 'fouten'} onlyGame={a === 'fouten' ? b : undefined} settings={settings} onChange={change} />
            : page === 'training' ? <TrainingPage phase={a} item={b} settings={settings} onChange={change} />
            : page === 'instellingen' ? <SettingsPage settings={settings} onChange={change} />
            : <GamesPage settings={settings} />}
        </main>
      )}
    </div>
  )
}
