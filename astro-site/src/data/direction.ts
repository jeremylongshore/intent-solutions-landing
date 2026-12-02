// Which candidate visual direction this build renders (preview/directions only).
//
// A build picks one direction with PUBLIC_DIRECTION=a|b|c; anything else, or nothing, is C.
// The surface table below is the ONLY place a direction changes which surface (night or paper)
// a region of a page gets. What each surface's tokens resolve to lives in styles/tokens.css
// (direction C, the default) and styles/directions/index.css (the overrides for A and B).
//
//   A: obsidian, every region on night.
//   B: light editorial, paper everywhere except the navigation, bands, footer and contrasting cards.
//   C: Night & Gold, night-led chrome and title blocks with paper reading sections.

export type Direction = 'a' | 'b' | 'c';

const requested = String(import.meta.env.PUBLIC_DIRECTION ?? '').trim().toLowerCase();

export const direction: Direction = requested === 'a' || requested === 'b' ? requested : 'c';

export type Surface = 'night' | 'paper';

export type Region =
  | 'page'
  | 'nav'
  | 'hero'
  | 'page-header'
  | 'section'
  | 'section-alt'
  | 'band'
  | 'closing'
  | 'footer'
  | 'action-bar'
  | 'card';

const surfaces: Record<Region, Record<Direction, Surface>> = {
  page: { a: 'night', b: 'paper', c: 'paper' },
  nav: { a: 'night', b: 'night', c: 'night' },
  hero: { a: 'night', b: 'paper', c: 'night' },
  'page-header': { a: 'night', b: 'paper', c: 'night' },
  section: { a: 'night', b: 'paper', c: 'paper' },
  'section-alt': { a: 'night', b: 'paper', c: 'paper' },
  band: { a: 'night', b: 'night', c: 'night' },
  closing: { a: 'night', b: 'paper', c: 'night' },
  footer: { a: 'night', b: 'night', c: 'night' },
  'action-bar': { a: 'night', b: 'paper', c: 'night' },
  // A card region is a night chip: it contrasts on a paper section and sits flush on a night one.
  card: { a: 'night', b: 'night', c: 'night' },
};

export function surface(region: Region): Surface {
  return surfaces[region][direction];
}

// The attributes for an element that is a region: its surface, plus a stable data-region hook
// for direction-specific styling. Spread it onto the element: <section {...region('section')}>.
export function region(name: Region): { 'data-surface': Surface; 'data-region': Region } {
  return { 'data-surface': surface(name), 'data-region': name };
}

// The logo file for a region: the gold mark on night, the night mark on paper.
export function markFor(region: Region): string {
  return surface(region) === 'night' ? '/images/brand/mark-gold.svg' : '/images/brand/mark-night.svg';
}

// Team photographs exist as the same crops on three grounds. The folder is chosen here only.
const photoGround: Record<Direction, 'graphite' | 'night' | 'paper'> = { a: 'graphite', b: 'night', c: 'night' };

export function teamPhoto(path: string): string {
  return path.replace(/^\/images\/team\/[^/]+\//, `/images/team/${photoGround[direction]}/`);
}
