import { t, tr, type Text } from '../lib/i18n'
import type { Settings } from '../lib/store'
import { Side } from './Side'

const SIDES: [Settings['side'], Text][] = [['both', ['Both', 'Beide']], ['w', ['As White', 'Als wit']], ['b', ['As Black', 'Als zwart']]]

export function SideSwitch({ settings, onChange }: { settings: Settings; onChange: (s: Settings) => void }) {
  return (
    <div className="switch" role="group" aria-label={t('Which colour do you want to practise with?', 'Met welke kleur wil je oefenen?')}>
      {SIDES.map(([id, text]) => (
        <button key={id} aria-pressed={settings.side === id} onClick={() => onChange({ ...settings, side: id })}>
          {id !== 'both' && <Side color={id} />}{tr(text)}
        </button>
      ))}
    </div>
  )
}
