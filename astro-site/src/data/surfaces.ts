// Which surface (night or paper) each region of a page sits on.
//
// Night & Gold is night-led: night for the navigation, title blocks, the closing block, the
// footer and contrasting cards; paper for reading sections. This table is the only place a
// region is given its surface. What each surface's tokens resolve to lives in styles/tokens.css.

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

const surfaces: Record<Region, Surface> = {
  page: 'paper',
  nav: 'night',
  hero: 'night',
  'page-header': 'night',
  section: 'paper',
  'section-alt': 'paper',
  band: 'night',
  closing: 'night',
  footer: 'night',
  'action-bar': 'night',
  // A card region is a night chip: it contrasts on a paper section and steps up on a night one.
  card: 'night',
};

export function surface(region: Region): Surface {
  return surfaces[region];
}

// The attributes for an element that is a region: its surface, plus a stable data-region hook
// for component styling. Spread it onto the element: <section {...region('section')}>.
export function region(name: Region): { 'data-surface': Surface; 'data-region': Region } {
  return { 'data-surface': surface(name), 'data-region': name };
}

// The logo file for a region: the gold mark on night, the night mark on paper.
export function markFor(region: Region): string {
  return surface(region) === 'night' ? '/images/brand/mark-gold.svg' : '/images/brand/mark-night.svg';
}
