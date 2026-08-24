// Stroke-based line icons, drawn inline as SVG.
//
// Why not an icon library: this is a handful of shapes, and a dependency would
// add weight plus a build step for something we can express in a few paths.
// Every icon inherits `currentColor`, so an icon takes the colour of whatever
// text it sits next to — no per-icon colour props to keep in sync.
//
// Usage:  <Icon name="bolt" />            (1em, matches surrounding text)
//         <Icon name="search" size={20} />
//         <Icon name="wrench" className="tile-icon" />

const PATHS = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </>
  ),
  bolt: <path d="M13 2 4.5 13.2a.6.6 0 0 0 .5 1h6L10 22l8.5-11.2a.6.6 0 0 0-.5-1h-6L13 2Z" />,
  // Installation — a wall socket
  socket: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M9 9v2.5M15 9v2.5" />
      <path d="M8 15h8" />
    </>
  ),
  // Repair & maintenance
  wrench: <path d="M14.7 6.3a4 4 0 0 0 5.1 5.1l-8.4 8.4a2.5 2.5 0 0 1-3.6-3.6l8.4-8.4a4 4 0 0 0-5.1-5.1" />,
  // Wiring
  cable: (
    <>
      <path d="M4 20c0-6 6-4 6-9a4 4 0 0 0-4-4" />
      <path d="M20 4c0 6-6 4-6 9a4 4 0 0 0 4 4" />
    </>
  ),
  // Emergency
  alert: (
    <>
      <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4M12 17h.01" />
    </>
  ),
  // Smart home
  smartHome: (
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.8V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.8" />
      <circle cx="12" cy="14" r="2.2" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </>
  ),
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9L12 3Z" />,
  shield: (
    <>
      <path d="M12 3 4.5 6v6c0 4.6 3.2 8 7.5 9 4.3-1 7.5-4.4 7.5-9V6L12 3Z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3 1.8" />
    </>
  ),
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  card: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="3" />
      <path d="M2.5 10h19" />
    </>
  ),
  tag: (
    <>
      <path d="M3 12.5V4a1 1 0 0 1 1-1h8.5a1 1 0 0 1 .7.3l7.5 7.5a1 1 0 0 1 0 1.4l-8.5 8.5a1 1 0 0 1-1.4 0L3.3 13.2a1 1 0 0 1-.3-.7Z" />
      <path d="M7.5 7.5h.01" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8.5a6 6 0 1 0-12 0c0 5-2 6.5-2 6.5h16s-2-1.5-2-6.5" />
      <path d="M13.7 19a2 2 0 0 1-3.4 0" />
    </>
  ),
  camera: (
    <>
      <path d="M3 8.5a2 2 0 0 1 2-2h1.8l1.3-2h5.8l1.3 2H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
      <circle cx="12" cy="12.5" r="3.2" />
    </>
  ),
  inbox: (
    <>
      <path d="M3 13h5l1.5 3h5L16 13h5" />
      <path d="M4.7 5.3 3 13v5a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-5l-1.7-7.7a1 1 0 0 0-1-.8H5.7a1 1 0 0 0-1 .8Z" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  trash: (
    <>
      <path d="M4 7h16M10 4h4M9.5 7v11M14.5 7v11" />
      <path d="M6 7v12.5a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5V7" />
    </>
  ),
  wallet: (
    <>
      <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H18a1 1 0 0 1 1 1v2" />
      <path d="M3 7.5v9A2.5 2.5 0 0 0 5.5 19H19a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H5.5" />
      <path d="M16.5 13.5h.01" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.6" />
    </>
  ),
};

export default function Icon({ name, size, className = '', title }) {
  const path = PATHS[name];
  if (!path) return null;

  return (
    <svg
      className={`icon ${className}`}
      viewBox="0 0 24 24"
      width={size || '1em'}
      height={size || '1em'}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      // Decorative unless given a title — screen readers skip it either way
      // when the neighbouring text already says the same thing.
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : 'true'}
      focusable="false"
    >
      {title && <title>{title}</title>}
      {path}
    </svg>
  );
}

/**
 * Pick an icon for a service category by name. The catalog is seeded with fixed
 * category names, but this matches on keywords so a renamed or new category
 * still lands on something sensible instead of nothing.
 */
export function categoryIcon(categoryName = '') {
  const name = categoryName.toLowerCase();
  if (name.includes('install')) return 'socket';
  if (name.includes('repair') || name.includes('maintenance')) return 'wrench';
  if (name.includes('wir')) return 'cable';
  if (name.includes('emergency') || name.includes('urgent')) return 'alert';
  if (name.includes('smart') || name.includes('automation')) return 'smartHome';
  return 'bolt';
}
