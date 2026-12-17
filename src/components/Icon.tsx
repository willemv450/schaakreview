const PATHS = {
  home: 'M3.500 11 12 4l8.500 7M6 9.500V20h4.500v-5.500h3V20H18V9.500',
  insights: 'M4 4v16h16M7.500 15.500l3.500-4.500 3 2.500 5-6.500',
  games: 'M4 4h16v16H4ZM4 12h16M12 4v16M4 4h8v8H4ZM12 12h8v8h-8Z',
  puzzle: 'M4 8h4.500a2.200 2.200 0 1 1 4 0H17v4.500a2.200 2.200 0 1 1 0 4V21H4Z',
  training: 'M12 3l9 5-9 5-9-5ZM7 10.500V16c1.500 1.500 3 2 5 2s3.500-.5 5-2v-5.500M21 8v6',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  sound: 'M4 9.500h3.500L12 5.500v13l-4.500-4H4ZM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11',
  mute: 'M4 9.500h3.500L12 5.500v13l-4.500-4H4ZM16 9.500l5 5M21 9.500l-5 5',
  check: 'M5 12.500l4.500 4.500L19 7.500',
}
export type IconName = keyof typeof PATHS

export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={PATHS[name]} />
    {name === 'games' && <path d="M4 4h8v8H4ZM12 12h8v8h-8Z" fill="currentColor" stroke="none" />}
  </svg>
)
