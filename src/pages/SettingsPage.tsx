import { useState } from 'react'
import { play, setSoundEnabled } from '../lib/sound'
import { isTouch } from '../lib/touch'
import { exportBackup, importBackup, parseBackup, type Settings } from '../lib/store'

const DEPTHS: [Settings['depth'], string, string][] = [
  ['snel', 'Snel', 'Goed voor bullet en blitz.'],
  ['normaal', 'Normaal', 'Betrouwbaar voor bijna elke partij.'],
  ['diep', 'Diep', 'Nauwkeuriger, maar duurt ruim drie keer zo lang.'],
]

export function SettingsPage({ settings, onChange }: { settings: Settings; onChange: (s: Settings) => void }) {
  const [name, setName] = useState(settings.username)
  const [message, setMessage] = useState('')

  async function download() {
    const file = new File([await exportBackup()], `schaakreview-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' })
    // Vanaf het iPhone-beginscherm werkt downloaden niet betrouwbaar, het deelmenu wel.
    if (isTouch() && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] })
        return setMessage('Back-up gedeeld. Controleer of hij in Bestanden staat.')
      } catch (e) {
        if ((e as Error).name === 'AbortError') return setMessage('Back-up niet bewaard.')
      }
    }
    const url = URL.createObjectURL(file)
    Object.assign(document.createElement('a'), { href: url, download: file.name }).click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
    setMessage('Back-up gedownload.')
  }
  async function restore(file?: File) {
    if (!file) return
    try {
      const text = await file.text()
      parseBackup(text)
      if (!confirm('Reviews worden toegevoegd aan wat je al hebt. Je puzzelrating en instellingen worden vervangen door die uit de back-up. Doorgaan?')) return
      const n = await importBackup(text)
      alert(`Back-up teruggezet, met ${n} ${n === 1 ? 'review' : 'reviews'}.`)
      location.reload()
    } catch (e) { setMessage((e as Error).message) }
  }

  return (
    <div className="page narrow">
      <h1>Instellingen</h1>
      <form onSubmit={(e) => { e.preventDefault(); onChange({ ...settings, username: name.trim() }); setMessage('Gebruikersnaam opgeslagen.') }}>
        <h2><label htmlFor="name">Gebruikersnaam op chess.com</label></h2>
        <div className="actions">
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" spellCheck={false} />
          <button className="primary" disabled={!name.trim() || name.trim() === settings.username}>Opslaan</button>
        </div>
      </form>
      <fieldset>
        <legend>Diepte van nieuwe reviews</legend>
        {DEPTHS.map(([id, label, text]) => (
          <label key={id} className="option"><input type="radio" name="depth" checked={settings.depth === id} onChange={() => onChange({ ...settings, depth: id })} /><span><b>{label}</b><small>{text}</small></span></label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Geluid</legend>
        <label className="option"><input type="checkbox" checked={settings.sound} onChange={(e) => { const sound = e.target.checked; setSoundEnabled(sound); play('move'); onChange({ ...settings, sound }) }} /><span><b>Geluid bij zetten en puzzels</b></span></label>
      </fieldset>
      <section>
        <h2>Back-up</h2>
        <p className="muted">Je reviews en puzzelvoortgang staan alleen in deze browser. Download een back-up om ze te bewaren of mee te nemen naar een ander apparaat.</p>
        <div className="actions">
          <button onClick={download}>Back-up downloaden</button>
          <label className="button">Back-up terugzetten<input className="sr" type="file" accept=".json,application/json" onChange={(e) => { restore(e.target.files?.[0]); e.target.value = '' }} /></label>
        </div>
      </section>
      <p role="status">{message}</p>
    </div>
  )
}
