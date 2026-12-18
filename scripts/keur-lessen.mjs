// Laat Stockfish elke stelling uit de lessen beoordelen en schrijft dat naar src/lib/lessons/evals.json.
// Gebruik: node scripts/keur-lessen.mjs          (alleen nieuwe stellingen)
//          node scripts/keur-lessen.mjs alles    (alles opnieuw)
// Toont daarna per les elke stap met het oordeel, en waarschuwt als de uitleg of de gevraagde zet niet klopt.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import { availableParallelism, tmpdir } from 'node:os'
import { join } from 'node:path'
import { Chess } from 'chess.js'
import { createServer } from 'vite'

const FILE = 'src/lib/lessons/evals.json', NODES = 1_000_000
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { LESSONS, frames, claimHolds, lossOf } = await vite.ssrLoadModule('/src/lib/lessons/index.ts')
const { scoreText, winFor } = await vite.ssrLoadModule('/src/lib/analysis.ts')
await vite.close()

const lessons = LESSONS.map((l) => ({ l, steps: frames(l.steps, l.side), quiz: frames(l.quiz, l.side) }))
const needed = [...new Set(lessons.flatMap(({ steps, quiz }) => [...steps, ...quiz].flatMap((f) => [f.fen, ...f.goals])))]
const old = process.argv[2] === 'alles' ? {} : JSON.parse(fs.readFileSync(FILE, 'utf8'))
const evals = Object.fromEntries(needed.filter((f) => old[f]).map((f) => [f, old[f]]))
const todo = needed.filter((f) => !evals[f])

// De engine is CommonJS en dit project niet, dus draait hij vanuit een eigen tijdelijke map.
const dir = fs.mkdtempSync(join(tmpdir(), 'keur-'))
for (const x of ['js', 'wasm']) fs.copyFileSync(`public/engine/stockfish-18-lite-single.${x}`, join(dir, `stockfish-18-lite-single.${x}`))

async function worker() {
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
    await ask(['ucinewgame', `position fen ${fen}`, `go nodes ${NODES}`], (l) => {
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
await Promise.all(Array.from({ length: Math.max(1, Math.min(6, availableParallelism() - 2)) }, worker))
fs.rmSync(dir, { recursive: true, force: true })

function read(fen) { const [kind, value, best] = evals[fen]; return { score: { kind, value, winner: kind === 'mate' && !value ? (fen.split(' ')[1] === 'w' ? 'b' : 'w') : undefined }, best } }
// Een stelling is nooit slechter dan na haar beste zet. Zag de engine een zet pas toen hij gespeeld was, dan telt dat oordeel.
for (const f of lessons.flatMap(({ steps, quiz }) => [...steps, ...quiz])) for (const g of f.goals) {
  if (winFor(read(g).score, f.turn) <= winFor(read(f.fen).score, f.turn) + 3) continue
  evals[f.fen] = [...evals[g].slice(0, 2), new Chess(f.fen).moves({ verbose: true }).find((m) => m.after === g).lan]
}
fs.writeFileSync(FILE, '{\n' + needed.map((f) => `${JSON.stringify(f)}: ${JSON.stringify(evals[f])}`).join(',\n') + '\n}\n')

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
console.log(`\n${warnings ? `${warnings} punt(en) om na te kijken` : 'Alles klopt met Stockfish'}`)
