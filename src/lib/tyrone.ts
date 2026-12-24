import type { Label } from './analysis'
import { tr, type Text } from './i18n'

/** Coach Tyrone: zijn gezicht en zijn vaste uitspraken. De schaakuitleg zelf komt nooit uit dit bestand. */

export const MOODS = ['happy', 'cheering', 'amazed', 'shocked', 'thinking', 'disappointed', 'laughing', 'proud', 'wink', 'waving', 'calm', 'ouch', 'hiding', 'secret', 'sad', 'respect'] as const
export type Mood = (typeof MOODS)[number]
export type Moment = 'good' | 'brilliant' | 'solved' | 'mate' | 'wrong' | 'mistake' | 'blunder' | 'queenLost' | 'hint' | 'greeting' | 'bye'

export const MOOD: Record<Moment, Mood> = {
  good: 'happy', brilliant: 'amazed', solved: 'cheering', mate: 'laughing', wrong: 'disappointed', mistake: 'disappointed', blunder: 'shocked', queenLost: 'shocked', hint: 'wink', greeting: 'happy', bye: 'proud',
}

/** Zijn gezicht bij een zet in de review. `matedYou`: je tegenstander zette je net mat. */
export function reviewMood(label: Label, mine: boolean, moment: Moment | null, matedYou: boolean): Mood {
  if (matedYou) return 'disappointed'
  if (mine && label === 'great' && moment === 'good') return 'proud'
  if (moment) return MOOD[moment]
  if (mine) return label === 'good' ? 'happy' : 'thinking'
  return ['brilliant', 'blunder', 'mistake', 'miss'].includes(label) ? 'amazed' : 'thinking'
}

/**
 * Tyrone is van Jamaicaanse afkomst: elke uitspraak begint met een echte uitdrukking van daar, gespeld zoals het hoort.
 * De grap gaat altijd over schaken: geen scheldwoorden, geen clichés en geen nagebootst accent. Vriendelijk en kort, nooit gemeen.
 */
export const SAYINGS: Record<Moment, Text[]> = {
  // Wah gwaan: hoe gaat het? Mi deh yah: ik ben er. Bless up: het ga je goed (bij komen en gaan).
  // One one coco full basket en Every mickle mek a muckle: spreekwoorden, beetje bij beetje kom je er.
  greeting: [
    ['Wah gwaan! Your pieces were already asking for you.', 'Wah gwaan! Je stukken vroegen al naar je.'],
    ['Mi deh yah. The board is ready, so no excuses.', 'Mi deh yah. Het bord staat klaar, dus geen smoesjes.'],
    ['One one coco full basket. Step by step, just like a pawn.', 'One one coco full basket. Stap voor stap, net als een pion.'],
    ['Every mickle mek a muckle. One good move, then another.', 'Every mickle mek a muckle. Eén goede zet, en dan nog een.'],
    ['Bless up! Your knights are already jumping about.', 'Bless up! Je paarden springen al in het rond.'],
  ],
  // Likkle more: tot later. Walk good: het ga je goed. Nuff respect: veel respect.
  bye: [
    ['Likkle more! Same board, new day.', 'Likkle more! Zelfde bord, nieuwe dag.'],
    ['Walk good! Your pieces can have a rest now.', 'Walk good! Je stukken mogen nu uitrusten.'],
    ['Bless up! The king can take his crown off now.', 'Bless up! De koning mag zijn kroon nu afzetten.'],
    ['Nuff respect! Even your pawns worked overtime.', 'Nuff respect! Zelfs je pionnen hebben overgewerkt.'],
  ],
  // Irie: goed, fijn. Big up yuhself: je mag trots zijn. Yuh dun know: dat weet je toch. Everyting criss: alles prima.
  good: [
    ['Irie. More of that, please.', 'Irie. Doe er nog maar zo een.'],
    ['Big up yuhself! That was sharp.', 'Big up yuhself! Die was scherp.'],
    ['Yuh dun know! Straight from the textbook.', 'Yuh dun know! Zo uit het boekje.'],
    ['Everyting criss. Even the board is smiling.', 'Everyting criss. Zelfs het bord lacht.'],
    ['Nuff respect. That hand did not shake.', 'Nuff respect. Die hand trilde niet.'],
  ],
  // Big tings a gwaan: er gebeuren grote dingen.
  brilliant: [
    ['Nuff respect! Even the engine sat up straight.', 'Nuff respect! Zelfs de engine ging rechtop zitten.'],
    ['Big tings a gwaan! Put a frame around this move.', 'Big tings a gwaan! Hang deze zet maar in een lijstje.'],
    ['Big up yuhself! Did you really just do that?', 'Big up yuhself! Deed je dat nou echt?'],
  ],
  solved: [
    ['Everyting criss! The next one is getting nervous.', 'Everyting criss! De volgende wordt al zenuwachtig.'],
    ['Irie! That one never stood a chance.', 'Irie! Die had geen schijn van kans.'],
    ['Big tings a gwaan! Too easy for you.', 'Big tings a gwaan! Te makkelijk voor jou.'],
    ['Yuh dun know! Bring on the next one.', 'Yuh dun know! Kom maar op met de volgende.'],
  ],
  mate: [
    ['Walk good, king. Not that there is anywhere left to walk.', 'Walk good, koning. Al kun je nergens meer heen.'],
    ['Likkle more, king! No extra lives in this game.', 'Likkle more, koning! Extra levens zijn er niet.'],
    ['Big tings a gwaan! Lights out for the king.', 'Big tings a gwaan! Licht uit voor de koning.'],
  ],
  // Nuh worry: maak je geen zorgen. Tek time: rustig aan. Cho: ach, kom nou (netjes).
  wrong: [
    ['Nuh worry. Wrong moves are free in here.', 'Nuh worry. Foute zetten zijn hier gratis.'],
    ['Tek time. Shake it off and look again.', 'Tek time. Even schudden en opnieuw kijken.'],
    ['Cho! Plot twist: that one does not work.', 'Cho! Plotwending: die werkt niet.'],
    ['One one coco full basket. Just not this one.', 'One one coco full basket. Alleen deze niet.'],
  ],
  // Chicken merry, hawk deh near: spreekwoord, juist als je vrolijk bent is het gevaar dichtbij. Bwoy: jongen toch.
  mistake: [
    ['Cho! And that square looked so friendly.', 'Cho! En dat veld zag er zo vriendelijk uit.'],
    ['Chicken merry, hawk deh near. And this hawk plays chess.', 'Chicken merry, hawk deh near. En deze havik kan schaken.'],
    ['Nuh worry. We have all been there.', 'Nuh worry. Dat hebben we allemaal weleens.'],
    ['Bwoy… that one stings a little.', 'Bwoy… die doet een beetje pijn.'],
  ],
  // Mash up: kapot.
  blunder: [
    ['Bwoy… even the pawns looked away.', 'Bwoy… zelfs de pionnen keken even weg.'],
    ['Bwoy… that one is not going in the family album.', 'Bwoy… die komt niet in het familiealbum.'],
    ['Cho! We never saw that one, deal?', 'Cho! Die hebben we nooit gezien, afgesproken?'],
    ['Mash up! That plan needs a plaster.', 'Mash up! Dat plan heeft een pleister nodig.'],
  ],
  queenLost: [
    ['Likkle more, queen. We will miss you.', 'Likkle more, dame. We gaan je missen.'],
    ['Walk good, queen. Send us a postcard.', 'Walk good, dame. Stuur ons een kaartje.'],
    ['Cho! The queen just went on holiday.', 'Cho! De dame is net op vakantie gegaan.'],
  ],
  // Mi soon come: ik kom er zo aan. Wi likkle but wi tallawah: we zijn klein, maar sterk.
  hint: [
    ['Mi soon come with the answer, but you go first.', 'Mi soon come met het antwoord, maar jij mag eerst.'],
    ['Tek time. The clock is not looking.', 'Tek time. De klok kijkt even niet.'],
    ['Wi likkle but wi tallawah. Small hint, big help.', 'Wi likkle but wi tallawah. Kleine hint, grote hulp.'],
    ['Mi deh yah. And I never told you this.', 'Mi deh yah. En dit heb je niet van mij.'],
  ],
}

/**
 * Ingesproken zinnen: de Engelse tekst van hierboven, met het nummer uit de zinnenlijst. Zin 1 is public/voice/tyrone-01.mp3.
 * Een zin zonder opname, en elke Nederlandse zin, blijft alleen tekst.
 */
export const VOICES: Record<string, string> = {
  'Wah gwaan! Your pieces were already asking for you.': 'tyrone-01',
  'Mi deh yah. The board is ready, so no excuses.': 'tyrone-02',
  'One one coco full basket. Step by step, just like a pawn.': 'tyrone-03',
  'Every mickle mek a muckle. One good move, then another.': 'tyrone-04',
  'Bless up! Your knights are already jumping about.': 'tyrone-05',
  'Irie. More of that, please.': 'tyrone-06',
  'Big up yuhself! That was sharp.': 'tyrone-07',
  'Yuh dun know! Straight from the textbook.': 'tyrone-08',
  'Everyting criss. Even the board is smiling.': 'tyrone-09',
  'Nuff respect. That hand did not shake.': 'tyrone-10',
  'Nuff respect! Even the engine sat up straight.': 'tyrone-11',
  'Big tings a gwaan! Put a frame around this move.': 'tyrone-12',
  'Big up yuhself! Did you really just do that?': 'tyrone-13',
  'Everyting criss! The next one is getting nervous.': 'tyrone-14',
  'Irie! That one never stood a chance.': 'tyrone-15',
  'Big tings a gwaan! Too easy for you.': 'tyrone-16',
  'Yuh dun know! Bring on the next one.': 'tyrone-17',
  'Walk good, king. Not that there is anywhere left to walk.': 'tyrone-18',
  'Likkle more, king! No extra lives in this game.': 'tyrone-19',
  'Big tings a gwaan! Lights out for the king.': 'tyrone-20',
  'Nuh worry. Wrong moves are free in here.': 'tyrone-21',
  'Tek time. Shake it off and look again.': 'tyrone-22',
  'Cho! Plot twist: that one does not work.': 'tyrone-23',
  'One one coco full basket. Just not this one.': 'tyrone-24',
  'Cho! And that square looked so friendly.': 'tyrone-25',
  'Chicken merry, hawk deh near. And this hawk plays chess.': 'tyrone-26',
  'Nuh worry. We have all been there.': 'tyrone-27',
  'Bwoy… that one stings a little.': 'tyrone-28',
  'Bwoy… even the pawns looked away.': 'tyrone-29',
  'Bwoy… that one is not going in the family album.': 'tyrone-30',
  'Cho! We never saw that one, deal?': 'tyrone-31',
  'Mash up! That plan needs a plaster.': 'tyrone-32',
  'Likkle more, queen. We will miss you.': 'tyrone-33',
  'Walk good, queen. Send us a postcard.': 'tyrone-34',
  'Cho! The queen just went on holiday.': 'tyrone-35',
  'Mi soon come with the answer, but you go first.': 'tyrone-36',
  'Tek time. The clock is not looking.': 'tyrone-37',
  'Wi likkle but wi tallawah. Small hint, big help.': 'tyrone-38',
  'Mi deh yah. And I never told you this.': 'tyrone-39',
  'Likkle more! Same board, new day.': 'tyrone-40',
  'Walk good! Your pieces can have a rest now.': 'tyrone-41',
  'Bless up! The king can take his crown off now.': 'tyrone-42',
  'Nuff respect! Even your pawns worked overtime.': 'tyrone-43',
}
export const voiceOf = (says?: string | null) => (says && VOICES[says] ? `voice/${VOICES[says]}.mp3` : null)

/** Het gezicht bij elke zin, zodat hij kijkt zoals hij praat. Zegt hij niets, dan telt het gezicht van het moment (`MOOD`). */
const FACES: Partial<Record<Mood, string[]>> = {
  waving: ['Wah gwaan! Your pieces were already asking for you.', 'Likkle more! Same board, new day.', 'Bless up! The king can take his crown off now.', 'Walk good, king. Not that there is anywhere left to walk.', 'Walk good, queen. Send us a postcard.'],
  calm: ['One one coco full basket. Step by step, just like a pawn.', 'Walk good! Your pieces can have a rest now.', 'Irie. More of that, please.', 'Nuh worry. Wrong moves are free in here.', 'Nuh worry. We have all been there.', 'Tek time. The clock is not looking.'],
  happy: ['Every mickle mek a muckle. One good move, then another.', 'Yuh dun know! Straight from the textbook.', 'Everyting criss. Even the board is smiling.'],
  proud: ['Mi deh yah. The board is ready, so no excuses.', 'Big up yuhself! That was sharp.', 'Irie! That one never stood a chance.'],
  respect: ['Nuff respect! Even your pawns worked overtime.', 'Nuff respect. That hand did not shake.'],
  cheering: ['Bless up! Your knights are already jumping about.', 'Big tings a gwaan! Put a frame around this move.', 'Big tings a gwaan! Too easy for you.', 'Yuh dun know! Bring on the next one.', 'Big tings a gwaan! Lights out for the king.'],
  amazed: ['Nuff respect! Even the engine sat up straight.', 'Big up yuhself! Did you really just do that?'],
  laughing: ['Everyting criss! The next one is getting nervous.', 'Likkle more, king! No extra lives in this game.'],
  thinking: ['Tek time. Shake it off and look again.'],
  wink: ['Mi soon come with the answer, but you go first.', 'Wi likkle but wi tallawah. Small hint, big help.'],
  secret: ['Mi deh yah. And I never told you this.', 'Cho! We never saw that one, deal?'],
  disappointed: ['One one coco full basket. Just not this one.', 'Cho! And that square looked so friendly.'],
  ouch: ['Bwoy… that one stings a little.', 'Bwoy… that one is not going in the family album.'],
  hiding: ['Bwoy… even the pawns looked away.'],
  shocked: ['Cho! Plot twist: that one does not work.', 'Chicken merry, hawk deh near. And this hawk plays chess.', 'Mash up! That plan needs a plaster.', 'Cho! The queen just went on holiday.'],
  sad: ['Likkle more, queen. We will miss you.'],
}
const FACE_OF = new Map(MOODS.flatMap((mood) => Object.values(SAYINGS).flat().filter(([en]) => FACES[mood]?.includes(en)).flatMap(([en, nl]) => [[en, mood], [nl, mood]] as const)))
export const moodOf = (says?: string | null): Mood | null => (says && FACE_OF.get(says)) || null

let jokes = true
/** Staat uit als je in Settings de grapjes uitzet. Dan zegt Tyrone alleen nog de zakelijke uitleg. */
export const setJokes = (on: boolean) => { jokes = on }
export const jokesOn = () => jokes

/** Getal uit een tekst, zodat dezelfde puzzel of zet altijd dezelfde keuze geeft. */
function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/** Bij de andere momenten zegt hij ongeveer drie van de vier keer iets: elke keer wordt irritant. */
const ALWAYS: Moment[] = ['mistake', 'blunder', 'queenLost', 'mate', 'brilliant', 'solved', 'greeting', 'bye']

/**
 * Kiest een uitspraak. Hetzelfde `seed` geeft dezelfde uitspraak (het scherm tekent vaak opnieuw);
 * bij elk moment komen eerst alle andere uitspraken aan de beurt voordat er een terugkomt. Met grapjes uit: altijd null.
 */
export function createPicker() {
  const chosen = new Map<string, Text | null>()
  /** Per moment wat er in deze ronde al is gezegd. */
  const used = new Map<Moment, Text[]>()
  return (moment: Moment, seed: string): string | null => {
    if (!jokes) return null
    const key = `${moment}|${seed}`
    if (!chosen.has(key)) {
      const h = hash(key)
      let pick: Text | null = null
      if (ALWAYS.includes(moment) || h % 4 !== 0) {
        const said = used.get(moment) ?? []
        const round = said.length < SAYINGS[moment].length ? said : []
        const left = SAYINGS[moment].filter((s) => !round.includes(s) && s !== said.at(-1))
        pick = left[(h >>> 2) % left.length]
        used.set(moment, [...round, pick])
      }
      chosen.set(key, pick)
    }
    const pick = chosen.get(key)
    return pick ? tr(pick) : null
  }
}

/** Eén gedeelde keuze voor de hele site, zodat Tyrone zich ook tussen puzzels niet herhaalt. */
export const saying = createPicker()
