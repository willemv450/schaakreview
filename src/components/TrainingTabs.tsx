import { t, tr, type Text } from '../lib/i18n'

const TABS: [id: string, href: string, name: Text][] = [
  ['today', '#/training/today', ['Today', 'Vandaag']], ['lessons', '#/lessons', ['Lessons', 'Lessen']], ['middlegame', '#/training/middlegame', ['Middlegame', 'Middenspel']], ['endgame', '#/training/endgame', ['Endgame', 'Eindspel']],
]

/** Op de telefoon staan de onderdelen van Training bovenaan de pagina; op de laptop in het menu. */
export const TrainingTabs = ({ current }: { current: string }) => (
  <nav className="tabs phases" aria-label={t('Parts of Training', 'Onderdelen van Training')}>
    {TABS.map(([id, href, name]) => <a key={id} href={href} aria-current={current === id ? 'page' : undefined}>{tr(name)}</a>)}
  </nav>
)
