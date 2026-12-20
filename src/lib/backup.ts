import { t } from './i18n'
import { exportBackup, saveBackupAt } from './store'
import { isTouch } from './touch'

const DAY = 86_400_000
/** Ouder dan dit, dan herinnert Home je eraan. */
const MAX_AGE = 14 * DAY

export type Saved = 'shared' | 'downloaded' | 'cancelled'

export const backupAge = (at: number, now = Date.now()) => Math.floor((now - at) / DAY)
/** Zonder bekende datum herinneren we alleen als er reviews zijn om kwijt te raken. */
export const needsBackup = (at: number | undefined, reviews: number, now = Date.now()) => (at == null ? reviews > 0 : now - at > MAX_AGE)

async function deliver(file: File): Promise<Saved> {
  // Vanaf het iPhone-beginscherm werkt downloaden niet betrouwbaar, het deelmenu wel.
  if (isTouch() && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return 'shared'
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'cancelled'
    }
  }
  const url = URL.createObjectURL(file)
  Object.assign(document.createElement('a'), { href: url, download: file.name }).click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return 'downloaded'
}

/** Maakt een back-up, geeft hem aan jou, en onthoudt wanneer dat was. */
export async function saveBackup(give: (file: File) => Promise<Saved> = deliver, now = Date.now()): Promise<Saved> {
  const how = await give(new File([await exportBackup()], `chess-review-${new Date(now).toISOString().slice(0, 10)}.json`, { type: 'application/json' }))
  if (how !== 'cancelled') await saveBackupAt(now)
  return how
}

export const backupMessage = (how: Saved) => how === 'shared' ? t('Backup shared. Check that it is in Files.', 'Back-up gedeeld. Controleer of hij in Bestanden staat.')
  : how === 'cancelled' ? t('Backup not saved.', 'Back-up niet bewaard.') : t('Backup downloaded.', 'Back-up gedownload.')
