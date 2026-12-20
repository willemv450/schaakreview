import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Promotion } from '../components/Board'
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
