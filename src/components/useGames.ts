import { useEffect, useState } from 'react'
import { cachedGames, syncGames, type Game } from '../lib/chesscom'
import { t } from '../lib/i18n'

/** Wanneer per speler voor het laatst is opgehaald; binnen twee minuten niet opnieuw. */
const lastSync = new Map<string, number>()
const FRESH = 2 * 60_000

/** Je bewaarde partijen meteen, en daarna wat er nieuw is op chess.com. */
export function useGames(username: string) {
  const [games, setGames] = useState<Game[] | null>(null)
  const [syncing, setSyncing] = useState(!!username)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!username) { setSyncing(false); return }
    const ctrl = new AbortController()
    const live = () => !ctrl.signal.aborted
    const key = username.toLowerCase()
    setError('')
    ;(async () => {
      const cached = await cachedGames(username)
      if (!live()) return
      if (cached.length) setGames(cached)
      if (!attempt && Date.now() - (lastSync.get(key) ?? 0) < FRESH) return setGames(cached)
      setSyncing(true)
      await syncGames(username, setGames, ctrl.signal)
      if (live()) { lastSync.set(key, Date.now()); setGames((g) => g ?? []) }
    })()
      .catch((e: Error) => { if (live()) setError(e instanceof TypeError ? t('chess.com cannot be reached. Check your internet connection.', 'chess.com is niet bereikbaar. Controleer je internetverbinding.') : e.message) })
      .finally(() => { if (live()) setSyncing(false) })
    return () => ctrl.abort()
  }, [username, attempt])

  return { games, syncing, error, retry: () => setAttempt((n) => n + 1) }
}
