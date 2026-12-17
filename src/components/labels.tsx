import type { Label } from '../lib/analysis'
import { tr, type Text } from '../lib/i18n'

export const LABEL_INFO: Record<Label, { name: Text; symbol: string; color: string }> = {
  brilliant: { name: ['Brilliant', 'Briljant'], symbol: '!!', color: '#35cdbf' },
  great: { name: ['Great', 'Geweldig'], symbol: '!', color: '#6ba6f2' },
  best: { name: ['Best move', 'Beste zet'], symbol: '★', color: '#8fce74' },
  good: { name: ['Good', 'Goed'], symbol: '✓', color: '#a9b8a0' },
  inaccuracy: { name: ['Inaccuracy', 'Onnauwkeurig'], symbol: '?!', color: '#f2cb4e' },
  mistake: { name: ['Mistake', 'Fout'], symbol: '?', color: '#f0a04b' },
  miss: { name: ['Miss', 'Gemiste kans'], symbol: '✕', color: '#e98bb1' },
  blunder: { name: ['Blunder', 'Blunder'], symbol: '??', color: '#ee6a5f' },
}
export const labelName = (l: Label) => tr(LABEL_INFO[l].name)

export function Badge({ label }: { label: Label }) {
  const { symbol, color } = LABEL_INFO[label]
  return <span className="badge" style={{ background: color }} role="img" aria-label={labelName(label)}>{symbol}</span>
}
