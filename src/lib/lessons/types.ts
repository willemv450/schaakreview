import type { Text } from '../i18n'

export type Category = 'strategy' | 'tactics' | 'endings' | 'masters' | 'tempo'

/**
 * Wie er volgens de uitleg beter staat. `npm test` vergelijkt dit met Stockfish:
 * w / b = beter, w+ / b+ = gewonnen (of mat), = is ongeveer gelijk.
 */
export type Claim = 'w' | 'w+' | 'b' | 'b+' | '='

/**
 * In teksten staan zetten tussen rechte haken, zoals [Nf3]: het scherm toont dan het stuksymbool, in beide talen gelijk.
 * Tekens op het bord: "G:e2e4 R:d5" is een groene pijl en een rode cirkel (G groen, R rood, B blauw, Y geel).
 */
export interface Position {
  /** Nieuwe stelling. Zonder `fen` gaat het verder vanaf de vorige stap; "start" is de beginstelling. */
  fen?: string
  /** Zetten die eerst worden voorgespeeld. */
  moves?: string
  marks?: string
  /** Kijkrichting; standaard die van de les, en bij een vraag om een zet de kant die aan zet is. */
  side?: 'w' | 'b'
  claim?: Claim
}

export interface Step extends Position {
  text: Text
  /** Je moet zelf de zet vinden. Meerdere goede zetten: "Rac1|Rfc1"; met de eerste gaat de les verder. */
  ask?: { move: string; good: Text }
}

/** Een quizvraag: kies een antwoord, of vind de zet. */
export interface Question extends Position {
  text: Text
  why: Text
  options?: Text[]
  right?: number
  move?: string
}

export interface Lesson {
  id: string
  /** 'openings' alleen voor de quiz bij een opening. */
  category: Category | 'openings'
  name: Text
  /** Eén zin op de kaart. */
  idea: Text
  side: 'w' | 'b'
  steps: Step[]
  /** Altijd drie vragen. */
  quiz: Question[]
  /** Puzzelthema van Lichess om mee verder te oefenen. */
  theme?: string
  /** Eindspelen (id's uit endgames.ts) om hierna tegen de computer te oefenen. */
  practice?: string[]
  /** Voor welk speeltempo de les is. */
  tempo?: 'bullet' | 'blitz' | 'rapid'
}

/** Voortgang van één les: `step` als je halverwege bent, `score` is je beste quizscore. */
export interface LessonState { step?: number; score?: number; doneAt?: number }
export type LessonStates = Record<string, LessonState>
