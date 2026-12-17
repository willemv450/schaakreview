/** Twee talen. Elke tekst staat er in beide, Engels eerst, zodat er nooit een vertaling ontbreekt. */
export type Lang = 'en' | 'nl'
export type Text = readonly [en: string, nl: string]

let current: Lang = 'en'

export const lang = () => current
export function setLang(l: unknown) {
  current = l === 'nl' ? 'nl' : 'en'
  if (typeof document !== 'undefined') document.documentElement.lang = current
}

export const t = (en: string, nl: string) => (current === 'nl' ? nl : en)
export const tr = (text: Text) => text[current === 'nl' ? 1 : 0]

/** Voor datums: dag-maand-jaar in beide talen. */
export const locale = () => (current === 'nl' ? 'nl-NL' : 'en-GB')
