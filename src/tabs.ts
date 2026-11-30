export const TABS = [
  { name: 'Home', glyph: '⌂' },
  { name: 'Search', glyph: '⌕' },
  { name: 'Inbox', glyph: '✉' },
  { name: 'Profile', glyph: '◯' },
] as const;

export type TabName = (typeof TABS)[number]['name'];

export const STYLES = ['Classic', 'Frosted', 'Scroll-aware', 'Exclusion', 'Fluid', 'Floating'] as const;
export type StyleName = (typeof STYLES)[number];

export const BAR_HEIGHT = 64;
