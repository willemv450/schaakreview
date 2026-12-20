import { readdirSync, readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Promotion } from '../components/Board'
import { Side } from '../components/Side'
import { BOARD_THEMES, boardTheme, DEFAULT_SETTINGS, parseBackup } from './store'
import { setLang } from './i18n'

const css = readFileSync('src/styles.css', 'utf8')

describe('bordthema', () => {
  it('is groen zolang je niets kiest, ook met instellingen van vóór deze keuze', () => {
    const { board, ...old } = DEFAULT_SETTINGS
    expect(board).toBe('green')
    expect(boardTheme(undefined)).toBe('green')
    const backup = JSON.stringify({ app: 'schaaksite', version: 1, data: { settings: old } })
    expect({ ...DEFAULT_SETTINGS, ...parseBackup(backup).settings }.board).toBe('green')
  })
  it('kent groen, bruin en blauw, en valt bij iets onbekends terug op groen', () => {
    expect(BOARD_THEMES.map(([id]) => id)).toEqual(['green', 'brown', 'blue'])
    expect(boardTheme('blue')).toBe('blue')
    expect(boardTheme('paars')).toBe('green')
  })
  it('heeft voor elk thema eigen veldkleuren, met leesbare coördinaten', () => {
    const channel = (h: string) => { const c = parseInt(h, 16) / 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4 }
    const light = (hex: string) => { const [r, g, b] = hex.match(/[0-9a-f]{2}/g)!.map(channel); return .2126 * r + .7152 * g + .0722 * b }
    const contrast = (a: string, b: string) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + .05) / (y + .05) }
    const seen = BOARD_THEMES.map(([id]) => {
      const rule = css.match(new RegExp(`\\[data-board=${id}\\] \\{([^}]*)\\}`))![1]
      const color = (name: string) => rule.match(new RegExp(`--${name}: #([0-9a-f]{6})`))![1]
      // Een cijfer op een licht veld is donker (--ink), op een donker veld wit.
      expect(contrast(color('light'), color('ink'))).toBeGreaterThan(4.5)
      expect(contrast(color('dark'), 'ffffff')).toBeGreaterThan(3.8)
      return color('dark')
    })
    expect(new Set(seen).size).toBe(BOARD_THEMES.length)
  })
})

describe('promotiemenu', () => {
  const menu = (color: 'w' | 'b') => renderToStaticMarkup(createElement(Promotion, { color, onPick: () => {} }))
  it('toont de stukken van het bord in de kleur die promoveert, zonder tekstsymbolen', () => {
    for (const [c, name] of [['w', 'white'], ['b', 'black']] as const)
      expect(menu(c).match(/<piece class="[a-z ]+"/g)).toEqual(['queen', 'rook', 'bishop', 'knight'].map((p) => `<piece class="${name} ${p}"`))
    expect(menu('w')).not.toMatch(/[\u2654-\u265f]/)
  })
  it('noemt elk stuk in je eigen taal', () => {
    setLang('nl')
    expect(menu('w').match(/<button[^>]*aria-label="(\w+)"/g)!.map((b) => b.match(/aria-label="(\w+)"/)![1])).toEqual(['Dame', 'Toren', 'Loper', 'Paard'])
    setLang('en')
  })
})

describe('kleuricoon', () => {
  const side = (color: 'w' | 'b', title?: string) => renderToStaticMarkup(createElement(Side, { color, title }))
  it('is een rond schijfje in de kleur van de speler met een koning erop, geen vakje om aan te vinken', () => {
    for (const c of ['w', 'b'] as const) expect(side(c)).toMatch(new RegExp(`^<svg class="side ${c}"[^>]*><path `))
    expect(css.match(/\.side \{([^}]*)\}/)![1]).toContain('border-radius: 50%')
    // Het schijfje heeft de kleur van de speler.
    const disc = (c: string) => parseInt(css.match(new RegExp(`\\.side\\.${c} \\{[^}]*background: #(..)`))![1], 16)
    expect(disc('w')).toBeGreaterThan(220)
    expect(disc('b')).toBeLessThan(30)
  })
  it('heeft alleen een naam als er geen tekst naast staat', () => {
    expect(side('w')).toContain('aria-hidden="true"')
    expect(side('b', 'Zwart')).toMatch(/role="img" aria-label="Zwart"><title>Zwart</)
  })
  it('hoort bij de naam waar het naast staat: in de partijenlijst dus de kleur van je tegenstander', () => {
    expect(readFileSync('src/pages/GamesPage.tsx', 'utf8')).toMatch(/<Side color=\{color === 'w' \? 'b' : 'w'\}[^>]*\/> <b>\{them\.name\}/)
  })
  it('vervangt overal het oude vakje', () => {
    const files = ['src/components', 'src/pages'].flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.tsx')).map((f) => `${d}/${f}`))
    expect(files.filter((f) => /<i className=\{`side /.test(readFileSync(f, 'utf8')))).toEqual([])
  })
})
