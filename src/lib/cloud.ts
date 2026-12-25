import { del, get, set } from 'idb-keyval'
import { t } from './i18n'

/**
 * Je gegevens online, in je eigen Firebase-project (Firestore), zonder extra pakket.
 * Deze twee waarden zijn geen geheim: ze zeggen alleen om welk project het gaat. De regels in Firebase bepalen wie erbij mag.
 * Leeg: de site werkt zonder account, en bij Instellingen staat er niets over.
 */
export const PROJECT = { key: '', id: '' }
/** Alleen om te testen, in .env.local: het adres van een nagebootste Firebase. */
const TEST = import.meta.env.VITE_CLOUD_TEST as string | undefined
export const hasCloud = !!TEST || !!PROJECT.id
const LOGIN = TEST ?? 'https://identitytoolkit.googleapis.com', TOKEN = TEST ?? 'https://securetoken.googleapis.com', STORE = TEST ?? 'https://firestore.googleapis.com'
const ROOT = `projects/${PROJECT.id || 'test'}/databases/(default)/documents`

/** Een verkeerd e-mailadres of wachtwoord. */
export class WrongLogin extends Error {}
/** Je inlog geldt niet meer, bijvoorbeeld na een nieuw wachtwoord. */
export class SignedOut extends Error {}
/** Iemand anders, dus je andere apparaat, was eerder. */
export class Conflict extends Error {}

/** Staat alleen op dit apparaat en gaat niet mee in de back-up. Je wachtwoord bewaren we nooit. */
export interface Account { uid: string; email: string; refreshToken: string }
export const getAccount = () => get<Account>('account')

const TIMEOUT = 30_000
async function post(url: string, body: string, headers: Record<string, string>): Promise<{ ok: boolean; status: number; data: any }> {
  const r = await fetch(url, { method: 'POST', body, headers, signal: AbortSignal.timeout(TIMEOUT) })
  return { ok: r.ok, status: r.status, data: await r.json().catch(() => null) }
}
const JSON_TYPE = { 'content-type': 'application/json' }
const code = (data: any): string => String(data?.error?.status ?? '') + ' ' + String(data?.error?.message ?? '')

/** Geldt een uur. Hoort bij één inlog, zodat een ander account nooit de oude gebruikt. */
let pass: { from: string; token: string; until: number } | undefined

export async function signIn(email: string, password: string): Promise<Account> {
  const { ok, data } = await post(`${LOGIN}/v1/accounts:signInWithPassword?key=${PROJECT.key}`, JSON.stringify({ email, password, returnSecureToken: true }), JSON_TYPE)
  if (!ok) {
    if (/INVALID_LOGIN_CREDENTIALS|EMAIL_NOT_FOUND|INVALID_PASSWORD|INVALID_EMAIL|MISSING_PASSWORD/.test(code(data))) throw new WrongLogin()
    throw new Error(code(data).trim())
  }
  const account = { uid: data.localId, email, refreshToken: data.refreshToken }
  pass = { from: account.refreshToken, token: data.idToken, until: Date.now() + (Number(data.expiresIn) - 60) * 1000 }
  await set('account', account)
  return account
}
/** Je gegevens blijven op dit apparaat staan. */
export async function signOut() {
  pass = undefined
  await del('account')
  await del('cloudState')
}

async function tokenOf(a: Account): Promise<string> {
  if (pass?.from === a.refreshToken && pass.until > Date.now()) return pass.token
  const { ok, status, data } = await post(`${TOKEN}/v1/token?key=${PROJECT.key}`, new URLSearchParams({ grant_type: 'refresh_token', refresh_token: a.refreshToken }).toString(), { 'content-type': 'application/x-www-form-urlencoded' })
  if (!ok) {
    if (status === 400 && /TOKEN|USER/.test(code(data))) throw new SignedOut()
    throw new Error(code(data).trim())
  }
  pass = { from: a.refreshToken, token: data.id_token, until: Date.now() + (Number(data.expires_in) - 60) * 1000 }
  return pass.token
}

/** `at`: wanneer het online kwam, volgens de server. `time`: de versie, om te merken dat een ander apparaat eerder was. */
export interface Change { id: string; at: string; time: string }
export interface Entry { id: string; json: string; time: string }
export interface Cloud {
  uid: string
  /** Wat er sinds dat moment online veranderde, oudste eerst. Nog zonder inhoud. */
  changed: (since?: string) => Promise<Change[]>
  read: (ids: string[]) => Promise<Entry[]>
  /** Bewaart alles of niets. `time` is de versie die je kende; leeg als het er nog niet hoort te staan. Geeft de nieuwe versies terug. */
  write: (entries: { id: string; json: string; time?: string }[]) => Promise<string[]>
}

const PAGE = 300

/** De verbinding met je account; leeg als je niet bent ingelogd. */
export async function connect(): Promise<Cloud | undefined> {
  const account = await getAccount()
  if (!account) return undefined
  const home = `${ROOT}/users/${account.uid}`, nameOf = (id: string) => `${home}/data/${id}`, idOf = (name: string) => name.slice(home.length + '/data/'.length)
  async function call(path: string, body: unknown) {
    const { ok, status, data } = await post(`${STORE}/v1/${path}`, JSON.stringify(body), { ...JSON_TYPE, authorization: `Bearer ${await tokenOf(account!)}` })
    if (ok) return data
    if (/ALREADY_EXISTS|FAILED_PRECONDITION|ABORTED/.test(code(data))) throw new Conflict()
    if (status === 401) { pass = undefined; throw new SignedOut() }
    throw new Error(code(data).trim() || `HTTP ${status}`)
  }
  return {
    uid: account.uid,
    async changed(since) {
      const out: Change[] = []
      for (;;) {
        const last = out.at(-1)
        const rows: any[] = await call(`${home}:runQuery`, { structuredQuery: {
          select: { fields: [{ fieldPath: 'at' }] }, from: [{ collectionId: 'data' }],
          ...(since && { where: { fieldFilter: { field: { fieldPath: 'at' }, op: 'GREATER_THAN_OR_EQUAL', value: { timestampValue: since } } } }),
          orderBy: [{ field: { fieldPath: 'at' }, direction: 'ASCENDING' }, { field: { fieldPath: '__name__' }, direction: 'ASCENDING' }],
          ...(last && { startAt: { values: [{ timestampValue: last.at }, { referenceValue: nameOf(last.id) }], before: false } }),
          limit: PAGE,
        } })
        const found = rows.flatMap(({ document: d }) => (d ? [{ id: idOf(d.name), at: d.fields.at.timestampValue as string, time: d.updateTime as string }] : []))
        out.push(...found)
        if (found.length < PAGE) return out
      }
    },
    async read(ids) {
      const rows: any[] = await call(`${ROOT}:batchGet`, { documents: ids.map(nameOf) })
      return rows.flatMap(({ found: d }) => (d ? [{ id: idOf(d.name), json: String(d.fields?.json?.stringValue ?? ''), time: d.updateTime as string }] : []))
    },
    async write(entries) {
      const { writeResults } = await call(`${ROOT}:commit`, { writes: entries.map(({ id, json, time }) => ({
        update: { name: nameOf(id), fields: { json: { stringValue: json } } },
        updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }],
        currentDocument: time ? { updateTime: time } : { exists: false },
      })) })
      return writeResults.map((r: { updateTime: string }) => r.updateTime)
    },
  }
}

/** Wat er misging, in gewone taal. */
export function cloudMessage(e: unknown): string {
  if (e instanceof WrongLogin) return t('That email address or password is not right.', 'Dat e-mailadres of wachtwoord klopt niet.')
  if (e instanceof SignedOut) return t('Your login is no longer valid. Log in again.', 'Je inlog geldt niet meer. Log opnieuw in.')
  if (e instanceof TypeError || (e as Error)?.name === 'TimeoutError') return t('No connection. Your progress is safe on this device and will be saved online later.', 'Geen verbinding. Je voortgang staat veilig op dit apparaat en wordt later online bewaard.')
  const text = (e as Error)?.message ?? ''
  if (text.includes('TOO_MANY_ATTEMPTS')) return t('Too many attempts. Wait a moment and try again.', 'Te vaak geprobeerd. Wacht even en probeer het opnieuw.')
  if (text.includes('PERMISSION_DENIED')) return t('This account may not store data here. Check the rules in Firebase.', 'Dit account mag hier niets bewaren. Controleer de regels in Firebase.')
  if (text.includes('RESOURCE_EXHAUSTED')) return t('The free limit for today has been reached. It will continue tomorrow.', 'De gratis grens van vandaag is bereikt. Morgen gaat het verder.')
  return t(`Saving online failed: ${text}`, `Online bewaren is mislukt: ${text}`)
}
