/** Height of every bar above the bottom safe-area inset. Pad your screens by this plus the inset. */
export const TAB_BAR_HEIGHT = 64;

interface LabelOptions {
  tabBarLabel?: unknown;
  title?: string;
}

interface TintOptions {
  tabBarActiveTintColor?: string;
  tabBarInactiveTintColor?: string;
}

/** The text that names a tab: a string `tabBarLabel`, then `title`, then the route name. */
export function tabLabel(options: LabelOptions, routeName: string): string {
  if (typeof options.tabBarLabel === 'string') {
    return options.tabBarLabel;
  }
  return options.title ?? routeName;
}

/** The icon colour for a tab: the route's tint options win over the bar's own colours. */
export function tabColor(
  options: TintOptions,
  focused: boolean,
  active: string,
  inactive: string
): string {
  if (focused) {
    return options.tabBarActiveTintColor ?? active;
  }
  return options.tabBarInactiveTintColor ?? inactive;
}
