import type { Label } from '../lib/analysis'

export const LABEL_INFO: Record<Label, { name: string; symbol: string; color: string }> = {
  brilliant: { name: 'Brilliant', symbol: '!!', color: '#35cdbf' },
  great: { name: 'Great', symbol: '!', color: '#6ba6f2' },
  best: { name: 'Beste zet', symbol: '★', color: '#8fce74' },
  good: { name: 'Goed', symbol: '✓', color: '#a9b8a0' },
  inaccuracy: { name: 'Onnauwkeurig', symbol: '?!', color: '#f2cb4e' },
  mistake: { name: 'Fout', symbol: '?', color: '#f0a04b' },
  miss: { name: 'Gemiste kans', symbol: '✕', color: '#e98bb1' },
  blunder: { name: 'Blunder', symbol: '??', color: '#ee6a5f' },
}
export function Badge({ label }: { label: Label }) {
  const { name, symbol, color } = LABEL_INFO[label]
  return <span className="badge" style={{ background: color }} role="img" aria-label={name}>{symbol}</span>
}
