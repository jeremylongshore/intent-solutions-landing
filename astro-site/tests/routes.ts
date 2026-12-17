// The route and viewport matrix for every browser check. One place, so a page
// cannot be covered by screenshots and missed by axe, and so the ratchet
// checker knows which measurements a complete run must contain.

export interface Route {
  slug: string;
  path: string;
  /** One of the five routes also rendered in Firefox and WebKit on every PR. */
  key?: boolean;
  /**
   * Regions hidden under a solid block in screenshots because their content
   * changes without a design change.
   */
  mask?: string[];
  /**
   * Run in the page before a screenshot, for a page whose content (not design)
   * changes between builds. Screenshots only; the measured checks see the real
   * page.
   */
  prepare?: () => void;
}

export const ROUTES: Route[] = [
  { slug: 'home', path: '/', key: true },
  { slug: 'about', path: '/about/', key: true, mask: ['video'] },
  { slug: 'contact', path: '/contact/', key: true },
  { slug: 'services', path: '/services/' },
  { slug: 'service', path: '/services/ai-coding-agent-enablement/' },
  { slug: 'customers', path: '/customers/' },
  { slug: 'customer', path: '/customers/gotham-city-limit/' },
  { slug: 'assessment', path: '/assessment/' },
  { slug: 'projects', path: '/projects/' },
  { slug: 'estate', path: '/estate/' },
  { slug: 'economics', path: '/estate/economics/', key: true },
  { slug: 'economics-chapter', path: '/estate/economics/network-economy/' },
  { slug: 'how-it-works', path: '/how-it-works/' },
  { slug: 'alliance', path: '/alliance/' },
  {
    slug: 'field-notes',
    path: '/field-notes/',
    // A new note lands most days and the list is newest-first, so keep only the
    // three oldest cards: the card design is under test, not the publishing log.
    prepare: () => {
      const cards = [...document.querySelectorAll('main .space-y-6 > a')];
      cards.slice(0, -3).forEach((card) => card.remove());
    },
  },
  { slug: 'field-note', path: '/field-notes/a-dead-socket-is-not-a-dead-host/', key: true },
  { slug: 'bbb', path: '/bbb/' },
  { slug: 'privacy', path: '/privacy/' },
  { slug: 'legacy', path: '/agents/' },
  // The file production serves for an unknown address (Caddy handle_errors).
  { slug: 'not-found', path: '/404.html' },
];

export const KEY_ROUTES = ROUTES.filter((route) => route.key);

// Routes outside the key set whose first screen carries a gold primary action, so the gold
// budget must hold there too.
const GOLD_EXTRA_SLUGS = ['estate', 'bbb'];

export const HEIGHT_FOR: Record<number, number> = {
  320: 568,
  375: 667,
  390: 844,
  430: 932,
  768: 1024,
  1024: 768,
  1440: 900,
  1920: 1080,
};

export interface Cell {
  route: Route;
  width: number;
  height: number;
  /** Screenshot the whole page rather than the first screen. */
  fullPage?: boolean;
}

const cells = (routes: Route[], widths: number[], fullPage?: boolean): Cell[] =>
  routes.flatMap((route) => widths.map((width) => ({ route, width, height: HEIGHT_FOR[width], fullPage })));

export const cellName = (cell: Cell) => `${cell.route.slug}@${cell.width}`;

// ---------------------------------------------------------------------------
// Measured checks. Each runs once, in Chromium, and feeds a ratchet of the same
// name (tests/baselines/<name>.json). scripts/ratchet.mjs refuses a run that
// is missing any cell listed here, so a skipped or deleted check cannot pass.
// ---------------------------------------------------------------------------

const FOCUS_SLUGS = ['home', 'economics-chapter', 'bbb', 'contact'];

export const MEASURED: Record<string, Cell[]> = {
  // axe, WCAG 2.0 to 2.2 A and AA
  axe: cells(ROUTES, [375, 1440]),
  // 320 CSS px is the WCAG 1.4.10 reflow width
  overflow: cells(ROUTES, [320, 375, 768, 1440]),
  'tap-targets': cells(ROUTES, [375]),
  // A short phone screen, where sticky and fixed chrome take the most room
  'focus-obscured': cells(ROUTES.filter((route) => FOCUS_SLUGS.includes(route.slug)), [375]),
  // Key routes plus every other route that puts a gold primary action on its first screen.
  'gold-area': cells(ROUTES.filter((route) => route.key || GOLD_EXTRA_SLUGS.includes(route.slug)), [390, 1440]),
};

// ---------------------------------------------------------------------------
// Screenshots.
//
// Chromium carries the page-wide regression guard, so its screenshots are full
// pages. Firefox and WebKit are in the committed matrix to catch an engine
// rendering the chrome differently, so they capture the first screen only;
// that keeps the committed baseline near 22 MB instead of 37. The release
// matrix renders full pages in every engine.
// ---------------------------------------------------------------------------

const ENGINES = ['chromium', 'firefox', 'webkit'];
const RELEASE_WIDTHS = [320, 375, 390, 430, 768, 1024, 1366, 1440, 1920];

/** Screenshot cells for one project. The emulated iPhone has a fixed viewport and takes none. */
export function visualCells(project: string): Cell[] {
  if (!ENGINES.includes(project)) return [];
  if (process.env.VISUAL_MATRIX === 'release') return cells(ROUTES, RELEASE_WIDTHS, true);
  return project === 'chromium' ? cells(ROUTES, [375, 768, 1440], true) : cells(KEY_ROUTES, [390, 1440], false);
}

/**
 * Every screenshot cell any engine takes in the current matrix. The spec
 * declares one test per cell and each engine skips the cells that are not its
 * own, so the list of declared tests stays small.
 */
export function allVisualCells(): Cell[] {
  const seen = new Map<string, Cell>();
  for (const project of ENGINES) for (const cell of visualCells(project)) seen.set(cellName(cell), cell);
  return [...seen.values()];
}

/** What a complete run must produce. Written to tests/reports/expected.json by global-setup. */
export function expectedRun() {
  return {
    matrix: process.env.VISUAL_MATRIX === 'release' ? 'release' : 'ci',
    measured: Object.fromEntries(Object.entries(MEASURED).map(([name, list]) => [name, list.map(cellName)])),
    screenshots: Object.fromEntries(ENGINES.map((project) => [project, visualCells(project).map(cellName)])),
  };
}
