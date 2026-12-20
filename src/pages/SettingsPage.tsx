import { useState } from 'react'
import { t, tr, type Lang, type Text } from '../lib/i18n'
import { play, setSoundEnabled } from '../lib/sound'
import { isTouch } from '../lib/touch'
import { BOARD_THEMES, boardTheme, exportBackup, importBackup, parseBackup, type Settings } from '../lib/store'

const DEPTHS: [Settings['depth'], Text, Text][] = [
  ['snel', ['Fast', 'Snel'], ['Good for bullet and blitz.', 'Goed voor bullet en blitz.']],
  ['normaal', ['Normal', 'Normaal'], ['Reliable for almost any game.', 'Betrouwbaar voor bijna elke partij.']],
  ['diep', ['Deep', 'Diep'], ['More accurate, but takes over three times as long.', 'Nauwkeuriger, maar duurt ruim drie keer zo lang.']],
]
/** Elke taal staat in zijn eigen taal, zodat je hem altijd herkent. */
const LANGUAGES: [Lang, string][] = [['en', 'English'], ['nl', 'Nederlands']]

export function SettingsPage({ settings, onChange }: { settings: Settings; onChange: (s: Settings) => void }) {
  const [name, setName] = useState(settings.username)
  const [message, setMessage] = useState('')

  async function download() {
    const file = new File([await exportBackup()], `chess-review-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' })
    // Vanaf het iPhone-beginscherm werkt downloaden niet betrouwbaar, het deelmenu wel.
    if (isTouch() && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] })
        return setMessage(t('Backup shared. Check that it is in Files.', 'Back-up gedeeld. Controleer of hij in Bestanden staat.'))
      } catch (e) {
        if ((e as Error).name === 'AbortError') return setMessage(t('Backup not saved.', 'Back-up niet bewaard.'))
      }
    }
    const url = URL.createObjectURL(file)
    Object.assign(document.createElement('a'), { href: url, download: file.name }).click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
    setMessage(t('Backup downloaded.', 'Back-up gedownload.'))
  }
  async function restore(file?: File) {
    if (!file) return
    try {
      const text = await file.text()
      parseBackup(text)
      if (!confirm(t('Reviews are added to what you already have. Your puzzle rating and settings are replaced by those from the backup. Continue?',
        'Reviews worden toegevoegd aan wat je al hebt. Je puzzelrating en instellingen worden vervangen door die uit de back-up. Doorgaan?'))) return
      const n = await importBackup(text)
      alert(t(`Backup restored, with ${n} ${n === 1 ? 'review' : 'reviews'}.`, `Back-up teruggezet, met ${n} ${n === 1 ? 'review' : 'reviews'}.`))
      location.reload()
    } catch (e) { setMessage((e as Error).message) }
  }

  return (
    <div className="page narrow">
      <h1>{t('Settings', 'Instellingen')}</h1>
      <fieldset>
        <legend>{t('Language', 'Taal')}</legend>
        {LANGUAGES.map(([id, label]) => (
          <label key={id} className="option" lang={id}><input type="radio" name="language" checked={settings.language === id}
            onChange={() => { setMessage(''); onChange({ ...settings, language: id }) }} /><span><b>{label}</b></span></label>
        ))}
      </fieldset>
      <form onSubmit={(e) => { e.preventDefault(); onChange({ ...settings, username: name.trim() }); setMessage(t('Username saved.', 'Gebruikersnaam opgeslagen.')) }}>
        <h2><label htmlFor="name">{t('chess.com username', 'Gebruikersnaam op chess.com')}</label></h2>
        <div className="actions">
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" spellCheck={false} />
          <button className="primary" disabled={!name.trim() || name.trim() === settings.username}>{t('Save', 'Opslaan')}</button>
        </div>
      </form>
      <fieldset>
        <legend>{t('Depth of new reviews', 'Diepte van nieuwe reviews')}</legend>
        {DEPTHS.map(([id, label, text]) => (
          <label key={id} className="option"><input type="radio" name="depth" checked={settings.depth === id} onChange={() => onChange({ ...settings, depth: id })} /><span><b>{tr(label)}</b><small>{tr(text)}</small></span></label>
        ))}
      </fieldset>
      <fieldset>
        <legend>{t('Board colour', 'Kleur van het bord')}</legend>
        {BOARD_THEMES.map(([id, label]) => (
          <label key={id} className="option"><input type="radio" name="board" checked={boardTheme(settings.board) === id} onChange={() => onChange({ ...settings, board: id })} /><i className="swatch" data-board={id} aria-hidden /><span><b>{tr(label)}</b></span></label>
        ))}
      </fieldset>
      <fieldset>
        <legend>{t('Sound', 'Geluid')}</legend>
        <label className="option"><input type="checkbox" checked={settings.sound} onChange={(e) => { const sound = e.target.checked; setSoundEnabled(sound); play('move'); onChange({ ...settings, sound }) }} /><span><b>{t('Sound for moves and puzzles', 'Geluid bij zetten en puzzels')}</b></span></label>
      </fieldset>
      <fieldset>
        <legend>{t('Coach Tyrone', 'Coach Tyrone')}</legend>
        <label className="option"><input type="checkbox" checked={settings.jokes} onChange={(e) => onChange({ ...settings, jokes: e.target.checked })} /><span><b>{t('Jokes', 'Grapjes')}</b>
          <small>{t('What Tyrone says in his green bubble. Off: only the chess explanation.', 'Wat Tyrone zegt in zijn groene wolkje. Uit: alleen de schaakuitleg.')}</small></span></label>
      </fieldset>
      <section>
        <h2>{t('Backup', 'Back-up')}</h2>
        <p className="muted">{t('Your reviews, lessons and puzzle progress are stored only in this browser. Download a backup to keep them or to take them to another device.',
          'Je reviews, lessen en puzzelvoortgang staan alleen in deze browser. Download een back-up om ze te bewaren of mee te nemen naar een ander apparaat.')}</p>
        <div className="actions">
          <button onClick={download}>{t('Download backup', 'Back-up downloaden')}</button>
          <label className="button">{t('Restore backup', 'Back-up terugzetten')}<input className="sr" type="file" accept=".json,application/json" onChange={(e) => { restore(e.target.files?.[0]); e.target.value = '' }} /></label>
        </div>
      </section>
      <p role="status">{message}</p>
    </div>
  )
}
