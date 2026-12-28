export type IconName =
  | 'home'
  | 'book'
  | 'layers'
  | 'play'
  | 'palette'
  | 'menu'
  | 'sun'
  | 'moon'
  | 'chevron'
  | 'info';
const paths: Record<IconName, string> = {
  home: 'M3 10 12 3l9 7M5 9v12h14V9M10 21v-7h4v7',
  book: 'M3 4h6l3 2 3-2h6v16h-6l-3 2-3-2H3ZM12 6v16',
  layers: 'm3 7 9-4 9 4-9 4ZM3 12l9 4 9-4M3 17l9 4 9-4',
  play: 'm8 4 12 8-12 8Z',
  palette: 'M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z',
  menu: 'M3 6h18M3 12h18M3 18h18',
  sun: 'M12 3v2M12 19v2M3 12h2M19 12h2M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  moon: 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
  chevron: 'm9 5 7 7-7 7',
  info: 'M12 11v6M12 7v1M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
};
export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
