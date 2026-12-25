/**
 * Nagebootste Firebase voor de tests: alleen de vijf aanroepen die cloud.ts gebruikt, met dezelfde regels.
 * Zit niet in de site zelf.
 */
interface Stored { json: string; at: string; time: string }
const answer = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
const refuse = (status: number, name: string) => answer({ error: { code: status, message: name, status: name } }, status)

export function fakeCloud(users: Record<string, { password: string; uid: string }>, allowed: string[] = Object.values(users).map((u) => u.uid)) {
  const docs = new Map<string, Stored>(), requests: string[] = []
  let clock = Date.UTC(2026, 11, 25, 12), offline = false
  const token = (uid: string) => ({ idToken: `id-${uid}`, refreshToken: `refresh-${uid}` })
  const tick = () => new Date((clock += 1000)).toISOString()

  async function handle(url: string, init: { method?: string; headers?: HeadersInit; body?: unknown } = {}): Promise<Response> {
    if (offline) throw new TypeError('Failed to fetch')
    const { pathname } = new URL(url)
    if (init.method !== 'POST') return refuse(404, 'NOT_FOUND')
    if (pathname === '/v1/accounts:signInWithPassword') {
      const { email, password } = JSON.parse(String(init.body)), u = users[email]
      return u && u.password === password ? answer({ ...token(u.uid), localId: u.uid, expiresIn: '3600' }) : refuse(400, 'INVALID_LOGIN_CREDENTIALS')
    }
    if (pathname === '/v1/token') {
      const old = new URLSearchParams(String(init.body)).get('refresh_token'), u = Object.values(users).find((x) => `refresh-${x.uid}` === old)
      return u ? answer({ id_token: `id-${u.uid}`, refresh_token: old, expires_in: '3600', user_id: u.uid }) : refuse(400, 'INVALID_REFRESH_TOKEN')
    }
    const [, root, rest] = pathname.match(/^\/v1\/(projects\/[^/]+\/databases\/\(default\)\/documents)(.*)$/) ?? []
    if (!root) return refuse(404, 'NOT_FOUND')
    const uid = new Headers(init.headers).get('authorization')?.replace('Bearer id-', '') ?? ''
    if (!allowed.includes(uid)) return refuse(403, 'PERMISSION_DENIED')
    const own = `${root}/users/${uid}/data/`, body = JSON.parse(String(init.body))
    const full = (name: string, d: Stored, json: boolean) => ({ name, updateTime: d.time, createTime: d.time, fields: { at: { timestampValue: d.at }, ...(json && { json: { stringValue: d.json } }) } })

    if (rest === `/users/${uid}:runQuery`) {
      const q = body.structuredQuery, from = q.where?.fieldFilter.value.timestampValue ?? '', cursor = q.startAt?.values
      const hits = [...docs].filter(([n, d]) => n.startsWith(own) && d.at >= from)
        .sort(([n, a], [m, b]) => (a.at < b.at ? -1 : a.at > b.at ? 1 : n < m ? -1 : 1))
        .filter(([n, d]) => !cursor || d.at > cursor[0].timestampValue || (d.at === cursor[0].timestampValue && n > cursor[1].referenceValue))
        .slice(0, q.limit)
      requests.push(`query ${hits.length}`)
      return answer(hits.length ? hits.map(([n, d]) => ({ document: full(n, d, false), readTime: d.time })) : [{ readTime: tick() }])
    }
    if (rest === ':batchGet') {
      const names: string[] = body.documents
      if (names.some((n) => !n.startsWith(own))) return refuse(403, 'PERMISSION_DENIED')
      requests.push(`read ${names.length}`)
      return answer(names.map((n) => (docs.has(n) ? { found: full(n, docs.get(n)!, true) } : { missing: n })))
    }
    if (rest === ':commit') {
      const at = tick()
      for (const w of body.writes) {
        const old = docs.get(w.update.name)
        if (!w.update.name.startsWith(own)) return refuse(403, 'PERMISSION_DENIED')
        if (w.update.fields.json.stringValue.length > 1_048_487) return refuse(400, 'INVALID_ARGUMENT')
        if (w.currentDocument.exists === false && old) return refuse(409, 'ALREADY_EXISTS')
        if (w.currentDocument.updateTime && w.currentDocument.updateTime !== old?.time) return refuse(400, 'FAILED_PRECONDITION')
      }
      for (const w of body.writes) docs.set(w.update.name, { json: w.update.fields.json.stringValue, at, time: at })
      requests.push(`write ${body.writes.length}`)
      return answer({ writeResults: body.writes.map(() => ({ updateTime: at, transformResults: [{ timestampValue: at }] })), commitTime: at })
    }
    return refuse(404, 'NOT_FOUND')
  }
  return {
    handle, requests, docs,
    offline: (x: boolean) => { offline = x },
    /** Wat er online staat, per naam. */
    data: () => Object.fromEntries([...docs].map(([n, d]) => [n.split('/data/')[1], JSON.parse(d.json)])),
  }
}
