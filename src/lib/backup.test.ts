import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { backupAge, needsBackup, saveBackup } from './backup'
import { exportBackup, getBackupAt, importBackup } from './store'
import { Sparkline } from '../pages/HomePage'

const db = new Map<string, unknown>()
vi.mock('idb-keyval', () => ({
  get: async (k: string) => structuredClone(db.get(k)), set: async (k: string, v: unknown) => void db.set(k, structuredClone(v)), del: async (k: string) => void db.delete(k),
  getMany: async (ks: string[]) => ks.map((k) => structuredClone(db.get(k))), setMany: async (es: [string, unknown][]) => es.forEach(([k, v]) => db.set(k, v)),
  entries: async () => structuredClone([...db]), keys: async () => [...db.keys()],
  update: async (k: string, f: (x: unknown) => unknown) => void db.set(k, f(structuredClone(db.get(k)))),
}))
beforeEach(() => db.clear())

const DAY = 86_400_000, NOW = new Date(2026, 11, 20, 12).getTime()

describe('needsBackup', () => {
  it('herinnert pas als de laatste back-up meer dan 14 dagen oud is', () => {
    expect(needsBackup(NOW, 5, NOW)).toBe(false)
    expect(needsBackup(NOW - 14 * DAY, 5, NOW)).toBe(false)
    expect(needsBackup(NOW - 14 * DAY - 1, 5, NOW)).toBe(true)
  })
  it('herinnert zonder bekende datum alleen als er reviews zijn om kwijt te raken', () => {
    expect(needsBackup(undefined, 0, NOW)).toBe(false)
    expect(needsBackup(undefined, 1, NOW)).toBe(true)
  })
  it('telt hele dagen', () => {
    expect(backupAge(NOW - 15.9 * DAY, NOW)).toBe(15)
  })
})

describe('saveBackup', () => {
  it('onthoudt de datum na delen of downloaden, maar niet als je het delen afbreekt', async () => {
    expect(await saveBackup(async () => 'cancelled', NOW)).toBe('cancelled')
    expect(await getBackupAt()).toBeUndefined()
    expect(await saveBackup(async () => 'shared', NOW)).toBe('shared')
    expect(await getBackupAt()).toBe(NOW)
    expect(await saveBackup(async () => 'downloaded', NOW + 5)).toBe('downloaded')
    expect(await getBackupAt()).toBe(NOW + 5)
  })
  it('geeft een bestand met de datum van vandaag, dat weer terug te zetten is', async () => {
    db.set('puzzleStats', { rating: 900 })
    let file!: File
    await saveBackup(async (f) => { file = f; return 'downloaded' }, NOW)
    expect(file.name).toBe('chess-review-2026-12-20.json')
    db.clear()
    await importBackup(await file.text())
    expect(db.get('puzzleStats')).toEqual({ rating: 900 })
  })
  it('zet de datum niet in het bestand, en terugzetten laat hem staan', async () => {
    await saveBackup(async () => 'downloaded', NOW)
    const text = await exportBackup()
    expect(text).not.toContain('backupAt')
    await importBackup(text)
    expect(await getBackupAt()).toBe(NOW)
  })
})

describe('Sparkline', () => {
  it('toont de datum van de eerste en de laatste partij', () => {
    const html = renderToStaticMarkup(createElement(Sparkline, { label: 'x', points: [{ time: new Date(2026, 8, 3).getTime(), rating: 400 }, { time: new Date(2026, 11, 1).getTime(), rating: 450 }] }))
    expect(html).toContain('3 Sept 2026')
    expect(html).toContain('1 Dec 2026')
  })
})
