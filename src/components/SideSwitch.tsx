import type { Settings } from '../lib/store'

const SIDES: [Settings['side'], string][] = [['both', 'Beide'], ['w', 'Als wit'], ['b', 'Als zwart']]

export function SideSwitch({ settings, onChange }: { settings: Settings; onChange: (s: Settings) => void }) {
  return (
    <div className="switch" role="group" aria-label="Met welke kleur wil je oefenen?">
      {SIDES.map(([id, text]) => (
        <button key={id} aria-pressed={settings.side === id} onClick={() => onChange({ ...settings, side: id })}>
          {id !== 'both' && <i className={`side ${id}`} />}{text}
        </button>
      ))}
    </div>
  )
}
