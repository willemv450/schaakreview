import type { Color } from './analysis'
import { dayOf, type Practiced } from './daily'
import { t } from './i18n'
import { itemsOf, OPENINGS } from './openings'
import { REPEAT_DAYS } from './plan'
import type { Progress } from './store'

/** Een geleerde openingslijn komt terug na 1, 3, 7 en 14 dagen. Daarna ken je hem. */
export const STEPS = REPEAT_DAYS

/** `step`: welke herhaling nu komt (4: alle vier gedaan). `due`: de dag waarop, als 2026-12-20. Leeg als je klaar bent. */
export interface Repeat { step: number; due: string; at: number }
export type Repeats = Record<string, Repeat>
/** Een lijn die vandaag aan de beurt is. `days`: zo lang zat er sinds de vorige keer tussen. */
export interface DueLine { key: string; opening: string; days: number }

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number)
  return dayOf(new Date(y, m - 1, d + n))
}

/** Na het uit je hoofd uitspelen van een lijn. Een fout begint opnieuw bij 1 dag; te vroeg oefenen verandert niets. */
export function afterLine(old: Repeat | undefined, flawless: boolean, today: string, at: number): Repeat | undefined {
  if (!old) return flawless ? { step: 0, due: addDays(today, STEPS[0]), at } : undefined
  if (!flawless) return { step: 0, due: addDays(today, STEPS[0]), at }
  if (!old.due || old.due > today) return old
  const step = old.step + 1
  return { step, due: step < STEPS.length ? addDays(today, STEPS[step]) : '', at }
}

/** Hoeveel dagen het nog duurt; hooguit 99. */
export function daysUntil(due: string, today: string): number {
  let n = 0
  while (n < 99 && addDays(today, n) < due) n++
  return n
}

/** Wanneer een lijn terugkomt, in één zin. Leeg als hij nog niet geleerd is. */
export function whenBack(r: Repeat | undefined, today: string): string {
  if (!r) return ''
  if (!r.due) return t('You repeated this line after 1, 3, 7 and 14 days, so it is finished.', 'Je herhaalde deze variant na 1, 3, 7 en 14 dagen, dus hij is klaar.')
  const n = daysUntil(r.due, today)
  return n <= 1 ? t('This line comes back tomorrow.', 'Deze variant komt morgen terug.') : t(`This line comes back in ${n} days.`, `Deze variant komt over ${n} dagen terug.`)
}

export interface RepeatInput { openings: Progress; practiced: Practiced; repeats: Repeats }
/** Waar een lijn staat. Lijnen van vóór de herhaling doen mee vanaf een dag na de laatste keer oefenen. */
export function repeatOf(key: string, { openings, practiced, repeats }: RepeatInput, today: string): Repeat | undefined {
  return repeats[key] ?? (openings[key] ? { step: 0, due: practiced[key] ? addDays(dayOf(new Date(practiced[key])), STEPS[0]) : today, at: 0 } : undefined)
}

/** Alles wat vandaag aan de beurt is of was blijven liggen, het langst wachtende eerst. */
export function dueLines(input: RepeatInput, side: 'both' | Color, today: string): DueLine[] {
  return OPENINGS.filter((o) => side === 'both' || o.side === side)
    .flatMap((o) => itemsOf(o).flatMap(({ key }) => { const r = repeatOf(key, input, today); return r?.due && r.due <= today ? [{ key, opening: o.id, days: STEPS[r.step], due: r.due }] : [] }))
    .sort((a, b) => a.due.localeCompare(b.due)).map(({ due: _, ...line }) => line)
}

/** Per lijn de nieuwste, zodat een oudere back-up je schema niet terugzet. */
export function mergeRepeats<R extends Repeat>(a: Record<string, R> = {}, b: Record<string, R> = {}): Record<string, R> {
  const out = { ...a }
  for (const [key, r] of Object.entries(b)) if (!out[key] || r.at > out[key].at) out[key] = r
  return out
}
