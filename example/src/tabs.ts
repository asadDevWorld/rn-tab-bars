/** Simple 24x24 stroke icons, drawn with Skia so every bar (including the blend ones) renders them the same. */
export const TABS = [
  {
    name: 'Home',
    icon: 'M4 10.5 L12 4 L20 10.5 V19 a1 1 0 0 1 -1 1 H15 V14.5 H9 V20 H5 a1 1 0 0 1 -1 -1 Z',
  },
  {
    name: 'Search',
    icon: 'M10.5 4 a6.5 6.5 0 1 0 0 13 a6.5 6.5 0 1 0 0 -13 Z M15.5 15.5 L20 20',
  },
  { name: 'Inbox', icon: 'M4 6.5 H20 V18 H4 Z M4 7 L12 13 L20 7' },
  {
    name: 'Profile',
    icon: 'M12 4 a4 4 0 1 0 0 8 a4 4 0 1 0 0 -8 Z M5 20 c0 -3.8 3.1 -6 7 -6 s7 2.2 7 6',
  },
] as const;

export type TabName = (typeof TABS)[number]['name'];

/** Route name to icon path, for the Exclusion bar. */
export const ICON_PATHS: Record<string, string> = Object.fromEntries(
  TABS.map((t) => [t.name, t.icon])
);

export const STYLES = [
  'Classic',
  'Frosted',
  'Scroll-aware',
  'Exclusion',
  'Fluid',
  'Floating',
] as const;
export type StyleName = (typeof STYLES)[number];
