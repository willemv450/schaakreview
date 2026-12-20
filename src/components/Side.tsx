import type { Color } from '../lib/analysis'

/** Met welke kleur iemand speelt: een schijfje in die kleur met een koning erop. `title` alleen als er geen tekst naast staat die hetzelfde zegt. */
export function Side({ color, title }: { color: Color; title?: string }) {
  return (
    <svg className={`side ${color}`} viewBox="-5 -5 34 34" fill="currentColor" {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}>
      {title && <title>{title}</title>}
      <path d="M11 1h2v2h2v2h-2v3.2C16.2 6 21 7 21 11.2c0 2.4-1.7 4.1-3.2 5.8v1.5H6.2V17C4.7 15.3 3 13.6 3 11.2 3 7 7.8 6 11 8.2V5H9V3h2zM5.5 20h13v2.5h-13z" />
    </svg>
  )
}
