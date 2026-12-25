import { useEffect, useState, type FormEvent } from 'react'
import { cloudMessage, getAccount, hasCloud, signIn, signOut, SignedOut, type Account } from '../lib/cloud'
import { locale, t } from '../lib/i18n'
import { getSyncedAt, syncNow, syncProblem } from '../lib/sync'

/** Inloggen, zodat je voortgang op al je apparaten hetzelfde is. */
export function AccountCard() {
  const [account, setAccount] = useState<Account | null>()
  const [at, setAt] = useState<number>()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<unknown>(syncProblem)

  const load = async () => { const a = await getAccount(); setAccount(a ?? null); setAt(await getSyncedAt()); if (a) setEmail(a.email) }
  useEffect(() => { load() }, [])
  if (!hasCloud || account === undefined) return null

  async function run(first = false) {
    setBusy(true)
    setProblem(undefined)
    try {
      if (first) await signIn(email.trim(), password)
      const got = await syncNow()
      // Instellingen zoals je taal kunnen veranderd zijn.
      if (got?.pulled) return location.reload()
    } catch (e) { setProblem(e) }
    setPassword('')
    await load()
    setBusy(false)
  }
  const login = (e: FormEvent) => { e.preventDefault(); run(true) }
  const again = problem instanceof SignedOut
  const when = at && new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(at)

  return (
    <section>
      <h2>{t('Account', 'Account')}</h2>
      {account && !again ? <>
        <p>{t('Logged in as', 'Ingelogd als')} <b className="email">{account.email}</b></p>
        <p className="muted">{when ? t(`Last updated: ${when}.`, `Laatst bijgewerkt: ${when}.`) : t('Not updated yet.', 'Nog niet bijgewerkt.')} {t('This happens by itself. You choose sound and board colour per device.', 'Dit gaat vanzelf. Geluid en bordkleur kies je per apparaat.')}</p>
        <div className="actions">
          <button className="primary" disabled={busy} onClick={() => run()}>{t('Update now', 'Nu bijwerken')}</button>
          <button disabled={busy} onClick={async () => { await signOut(); setProblem(undefined); await load() }}>{t('Log out', 'Uitloggen')}</button>
        </div>
      </> : <form className="login" onSubmit={login}>
        <p className="muted">{t('Log in on your phone and laptop, and your progress is the same on both. The first time, the progress on both devices is added together. Of your two puzzle ratings, the one with the most puzzles stays.',
          'Log in op je telefoon en laptop, dan is je voortgang op allebei hetzelfde. De eerste keer worden de gegevens van beide apparaten samengevoegd. Van je twee puzzelratings blijft die met de meeste puzzels staan.')}</p>
        <label>{t('Email address', 'E-mailadres')}<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>{t('Password', 'Wachtwoord')}<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <div className="actions"><button className="primary" disabled={busy}>{t('Log in', 'Inloggen')}</button></div>
      </form>}
      <p role="status">{busy ? t('Updating… The first time this can take a minute.', 'Bijwerken… De eerste keer kan dit een minuut duren.') : problem ? cloudMessage(problem) : ''}</p>
    </section>
  )
}
