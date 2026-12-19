import { Chess } from 'chess.js'
import { whiteWin, winFor, type Color, type Score } from '../analysis'
import { evalText, type Shape } from '../coach'
import { prettySan } from '../explain'
import { t, tr, type Text } from '../i18n'
import EVALS from './evals.json'
import { ENDINGS } from './endings'
import { MASTERS } from './masters'
import { STRATEGY } from './strategy'
import { TACTICS } from './tactics'
import { TEMPO } from './tempo'
import type { Category, Claim, Lesson, LessonStates, Position } from './types'

export * from './types'

export const LESSONS: Lesson[] = [...STRATEGY, ...TACTICS, ...ENDINGS, ...MASTERS, ...TEMPO]
export const lessonsOf = (c: Category) => LESSONS.filter((l) => l.category === c)

export const CATEGORIES: [Category, Text, Text][] = [
  ['strategy', ['Strategy', 'Strategie'], ['What to do when there is nothing to take.', 'Wat je doet als er niets te slaan valt.']],
  ['tactics', ['Tactics', 'Tactiek'], ['Six patterns that win material or the game.', 'Zes patronen die materiaal of de partij winnen.']],
  ['endings', ['Endgames', 'Eindspelen'], ['Six positions you should know, and ten to play out against the computer.', 'Zes stellingen die je moet kennen, en tien om uit te spelen tegen de computer.']],
  ['masters', ['Master games', 'Meesterpartijen'], ['Eight famous games, played through move by move.', 'Acht beroemde partijen, zet voor zet nagespeeld.']],
  ['tempo', ['Time controls', 'Speeltempo'], ['What changes in bullet, blitz and rapid.', 'Wat er verandert in bullet, blitz en rapid.']],
]

/** Een stelling uit een les, uitgerekend: `before` is waar de animatie begint. */
/** `goals`: de stellingen na elk goed antwoord. */
export interface Frame { before: string; fen: string; line: { san: string; fen: string; from: string; to: string }[]; turn: Color; orientation: Color; goals: string[] }

/** Rekent alle stellingen van een les uit. Na een vraag gaat de les verder na de gevraagde zet. Gooit een fout bij een onmogelijke zet. */
export function frames(steps: readonly (Position & { ask?: { move: string }; move?: string })[], side: Color): Frame[] {
  let fen = new Chess().fen()
  return steps.map((s) => {
    if (s.fen) fen = s.fen === 'start' ? new Chess().fen() : s.fen
    const chess = new Chess(fen)
    const before = fen
    const line = (s.moves?.split(' ') ?? []).map((san) => {
      const m = chess.move(san)
      return { san: m.san, fen: chess.fen(), from: m.from, to: m.to }
    })
    const shown = chess.fen()
    const turn = chess.turn()
    const asked = s.ask?.move ?? s.move
    const goals = (asked?.split('|') ?? []).map((san) => { const c = new Chess(shown); c.move(san); return c.fen() })
    fen = goals[0] ?? shown
    return { before, fen: shown, line, turn, orientation: s.side ?? (asked ? turn : side), goals }
  })
}

const BRUSH = { G: 'green', R: 'red', B: 'blue', Y: 'yellow' } as const
export const marksOf = (marks = ''): Shape[] =>
  marks.split(' ').filter(Boolean).map((m) => ({ color: BRUSH[m[0] as keyof typeof BRUSH], from: m.slice(2, 4), to: m.slice(4, 6) || undefined }) as Shape)

/** Lestekst voor op het scherm: [Nf3] wordt het stuksymbool met het veld. */
export const lessonText = (text: Text) => tr(text).replace(/\[([^\]]+)\]/g, (_, san) => prettySan(san))

export interface LessonEval { score: Score; best?: string }
/** Oordeel van Stockfish over een stelling in een les, gemaakt met `node scripts/keur-lessen.mjs`. Vanuit wit gezien. */
export function evalOf(fen: string): LessonEval | undefined {
  const e = (EVALS as unknown as Record<string, [Score['kind'], number, string?]>)[fen]
  if (!e) return undefined
  const [kind, value, best] = e
  return { score: { kind, value, winner: kind === 'mate' && !value ? (fen.split(' ')[1] === 'w' ? 'b' : 'w') : undefined }, best }
}

/** Klopt wat de uitleg beweert met Stockfish? */
export function claimHolds(claim: Claim, s: Score): boolean {
  const cp = s.kind === 'cp' ? s.value : whiteWin(s) > 50 ? 10000 : -10000
  if (claim === '=') return Math.abs(cp) <= 35
  const mine = claim[0] === 'w' ? cp : -cp
  return claim.endsWith('+') ? mine >= 250 : mine >= 30
}

/** Hoeveel winstkans (0-100) de speler aan zet weggeeft als de stelling van `before` naar `after` gaat. */
export const lossOf = (before: Score, after: Score, turn: Color) => Math.max(0, winFor(before, turn) - winFor(after, turn))

/** Is een andere zet ook goed genoeg? Bij mat moet het mat ook dichterbij komen. */
export function goodEnough(before: Score, after: Score, turn: Color): boolean {
  if (before.kind === 'mate') return after.kind === 'mate' && winFor(after, turn) === 100 && Math.abs(after.value) < Math.abs(before.value)
  return lossOf(before, after, turn) < 4
}

/** Het oordeel in gewone woorden, vanuit wit gezien. */
export function evalNote(s: Score): string {
  if (s.kind === 'mate' && !s.value) return t('Checkmate.', 'Schaakmat.')
  const side = whiteWin(s) > 50 ? t('White', 'wit') : t('Black', 'zwart'), n = Math.abs(s.value)
  if (s.kind === 'mate') return `Stockfish: ${t(`${side} mates in ${n}`, `${side} geeft mat in ${n}`)}.`
  const words = n <= 35 ? t('about equal', 'ongeveer gelijk') : n < 100 ? t(`${side} is slightly better`, `${side} staat iets beter`)
    : n < 250 ? t(`${side} is better`, `${side} staat beter`) : t(`${side} is winning`, `${side} staat gewonnen`)
  return `Stockfish: ${evalText(s, 'w')}, ${words}.`
}

/** De les om mee verder te gaan: eerst een les waar je halverwege bent, dan de eerste nieuwe. */
export function nextLesson(states: LessonStates, after?: string): Lesson | undefined {
  const open = LESSONS.filter((l) => !states[l.id]?.doneAt && l.id !== after)
  if (after) {
    const i = LESSONS.findIndex((l) => l.id === after)
    return open.find((l) => LESSONS.indexOf(l) > i) ?? open[0]
  }
  return open.find((l) => states[l.id]?.step) ?? open[0]
}
