// Laat Stockfish elke stelling uit de lessen en de openingen beoordelen. De lessen gaan naar src/lib/lessons/evals.json,
// de openingsvarianten naar src/lib/openings/evals.json (alleen voor `npm test`, niet voor de site zelf).
// Gebruik: node scripts/keur-lessen.mjs          (alleen nieuwe stellingen)
//          node scripts/keur-lessen.mjs alles    (alles opnieuw)
// Toont daarna per les elke stap met het oordeel, en waarschuwt als de uitleg of de gevraagde zet niet klopt.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import { availableParallelism, tmpdir } from 'node:os'
import { join } from 'node:path'
import { Chess } from 'chess.js'
import { createServer } from 'vite'

const LESSON_FILE = 'src/lib/lessons/evals.json', OPENING_FILE = 'src/lib/openings/evals.json'
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { LESSONS, frames, claimHolds, lossOf } = await vite.ssrLoadModule('/src/lib/lessons/index.ts')
const { OPENINGS, quizOf } = await vite.ssrLoadModule('/src/lib/openings/index.ts')
const { openingItems, problems } = await vite.ssrLoadModule('/src/lib/openings/check.ts')
const { scoreText, winFor } = await vite.ssrLoadModule('/src/lib/analysis.ts')
await vite.close()

const lessons = [...LESSONS, ...OPENINGS.map(quizOf)].map((l) => ({ l, steps: frames(l.steps, l.side), quiz: frames(l.quiz, l.side) }))
const items = openingItems()
const inLessons = [...new Set(lessons.flatMap(({ steps, quiz }) => [...steps, ...quiz].flatMap((f) => [f.fen, ...f.goals])))]
const inOpenings = [...new Set(items.flatMap((x) => [x.moves[0].before, ...x.moves.map((m) => m.after), ...(x.wrong ? [x.wrong.after] : [])]))]
const load = (f) => (process.argv[2] !== 'alles' && fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {})
const old = { ...load(OPENING_FILE), ...load(LESSON_FILE) }
const needed = [...new Set([...inLessons, ...inOpenings])]
const evals = Object.fromEntries(needed.filter((f) => old[f]).map((f) => [f, old[f]]))
// Een lesstelling krijgt meer rekentijd dan een zet onderweg in een variant.
const nodes = new Map([...inOpenings.map((f) => [f, 400_000]), ...inLessons.map((f) => [f, 1_000_000])])
const todo = needed.filter((f) => !evals[f])

// De engine is CommonJS en dit project niet, dus draait hij vanuit een eigen tijdelijke map.
const dir = fs.mkdtempSync(join(tmpdir(), 'keur-'))
for (const x of ['js', 'wasm']) fs.copyFileSync(`public/engine/stockfish-18-lite-single.${x}`, join(dir, `stockfish-18-lite-single.${x}`))

async function worker(todo, nodesOf) {
  const engine = spawn(process.execPath, [join(dir, 'stockfish-18-lite-single.js')])
  let onLine = () => {}, rest = ''
  engine.stdout.on('data', (d) => {
    const lines = (rest + d).split('\n')
    rest = lines.pop()
    for (const l of lines) onLine(l.trim())
  })
  const ask = (commands, last) => new Promise((done) => {
    onLine = (l) => { if (last(l)) done() }
    engine.stdin.write(commands.join('\n') + '\n')
  })
  await ask(['uci', 'isready'], (l) => l === 'readyok')
  for (let fen; (fen = todo.shift());) {
    const chess = new Chess(fen), sign = chess.turn() === 'w' ? 1 : -1
    if (chess.isGameOver()) { evals[fen] = chess.isCheckmate() ? ['mate', 0] : ['cp', 0]; continue }
    let score
    await ask(['ucinewgame', `position fen ${fen}`, `go nodes ${nodesOf(fen)}`], (l) => {
      const m = l.match(/ score (cp|mate) (-?\d+) (?!lowerbound|upperbound)/)
      if (m) score = [m[1], m[2] * sign || 0]
      const best = l.match(/^bestmove (\S+)/)
      if (best) evals[fen] = [...score, best[1]]
      return !!best
    })
  }
  await new Promise((done) => { engine.on('exit', done); engine.stdin.write('quit\n') })
}
console.log(`${todo.length} van ${needed.length} stellingen beoordelen…`)
const judge = (fens, nodesOf) => Promise.all(Array.from({ length: Math.max(1, Math.min(8, availableParallelism() - 3)) }, () => worker(fens, nodesOf)))
await judge(todo, (fen) => nodes.get(fen))

function read(fen) { const [kind, value, best] = evals[fen]; return { score: { kind, value, winner: kind === 'mate' && !value ? (fen.split(' ')[1] === 'w' ? 'b' : 'w') : undefined }, best } }
// Een stelling is nooit slechter dan na haar beste zet. Zag de engine een zet pas toen hij gespeeld was, dan telt dat oordeel.
function lift(fen, after, turn) {
  if (winFor(read(after).score, turn) <= winFor(read(fen).score, turn) + 3) return
  evals[fen] = [...evals[after].slice(0, 2), new Chess(fen).moves({ verbose: true }).find((m) => m.after === after).lan]
}
for (const f of lessons.flatMap(({ steps, quiz }) => [...steps, ...quiz])) for (const g of f.goals) lift(f.fen, g, f.turn)
// Twijfelgevallen in de lessen krijgen vijf keer zo veel rekentijd, zowel vóór als na de zet. Dat oordeel telt.
const doubtful = [...new Set(lessons.flatMap(({ l, steps, quiz }) => [...steps, ...quiz].flatMap((f, i) => {
  const s = [...l.steps, ...l.quiz][i], { score } = read(f.fen)
  return (s.claim && !claimHolds(s.claim, score)) || f.goals.some((g) => lossOf(score, read(g).score, f.turn) > 3) ? [f.fen, ...f.goals] : []
})))]
if (doubtful.length) console.log(`${doubtful.length} twijfelgevallen dieper bekijken…`)
await judge(doubtful, () => 5_000_000)
fs.rmSync(dir, { recursive: true, force: true })
for (const f of lessons.flatMap(({ steps, quiz }) => [...steps, ...quiz])) for (const g of f.goals) lift(f.fen, g, f.turn)
for (const x of items) for (const m of [...x.moves].reverse()) lift(m.before, m.after, m.before.split(' ')[1])
for (const [file, fens] of [[LESSON_FILE, inLessons], [OPENING_FILE, inOpenings]]) fs.writeFileSync(file, '{\n' + fens.map((f) => `${JSON.stringify(f)}: ${JSON.stringify(evals[f])}`).join(',\n') + '\n}\n')

const san = (fen, uci) => (uci ? new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san : '-')
let warnings = 0
for (const { l, steps, quiz } of lessons) {
  console.log(`\n${l.category} / ${l.name[1]}`)
  for (const [part, items, fs_] of [['stap', l.steps, steps], ['vraag', l.quiz, quiz]]) items.forEach((s, i) => {
    const { score, best } = read(fs_[i].fen), asked = s.ask?.move ?? s.move
    const notes = []
    if (s.claim && !claimHolds(s.claim, score)) notes.push(`LET OP: uitleg zegt "${s.claim}"`)
    fs_[i].goals.forEach((g, k) => {
      const loss = lossOf(score, read(g).score, fs_[i].turn)
      if (loss > 3) notes.push(`LET OP: ${asked.split('|')[k]} kost ${loss.toFixed(1)}% (na de zet ${scoreText(read(g).score)})`)
    })
    warnings += notes.length
    console.log(`  ${part} ${i + 1}: ${scoreText(score).padStart(5)}  beste ${san(fs_[i].fen, best).padEnd(7)}${s.claim ? ` uitleg ${s.claim.padEnd(2)}` : ''}${asked ? ` gevraagd ${asked}` : ''} ${notes.join(' ')}`)
  })
}
const cost = (m) => lossOf(read(m.before).score, read(m.after).score, m.before.split(' ')[1])
for (const x of items) {
  const { o, line, trap, moves, last, wrong } = x, notes = problems(x, (f) => read(f).score).map((n) => `LET OP: ${n}`)
  for (const m of moves) if (notes.some((n) => n.startsWith(`LET OP: ${m.san} kost`))) notes.push(`beter ${san(m.before, read(m.before).best)}`)
  warnings += notes.length
  const slips = moves.filter((m) => m.before.split(' ')[1] !== o.side && cost(m) > 8).map((m) => `${m.san} (-${cost(m).toFixed(0)}%)`)
  console.log(`${trap ? 'valkuil' : 'variant'} ${o.id} / ${line.name[1]}: einde ${scoreText(read(last.after).score)}${wrong ? `, fout ${wrong.san} ${scoreText(read(wrong.after).score)}` : ''}${slips.length ? `, fout tegenstander ${slips.join(', ')}` : ''} ${notes.join(', ')}`)
}
console.log(`\n${warnings ? `${warnings} punt(en) om na te kijken` : 'Alles klopt met Stockfish'}`)
