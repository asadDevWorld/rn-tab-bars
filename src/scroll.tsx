import { createContext, useContext, useMemo, type ReactNode } from 'react';
import {
  useAnimatedScrollHandler,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';

export interface TabBarScrollState {
  /** Current content offset of the focused screen. */
  y: SharedValue<number>;
  /** Positive while scrolling down, negative while scrolling up. */
  direction: SharedValue<number>;
}

const ScrollContext = createContext<TabBarScrollState | null>(null);

/** Holds the scroll state `ScrollAwareTabBar` reacts to. Put it above the navigator. */
export function TabBarScrollProvider({ children }: { children: ReactNode }) {
  const y = useSharedValue(0);
  const direction = useSharedValue(0);
  const value = useMemo(() => ({ y, direction }), [y, direction]);
  return (
    <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>
  );
}

/** The shared scroll values, for screens that write their own scroll handler. */
export function useTabBarScroll(): TabBarScrollState {
  const value = useContext(ScrollContext);
  if (!value) {
    throw new Error(
      'ScrollAwareTabBar and the tab bar scroll hooks must be used inside <TabBarScrollProvider>.'
    );
  }
  return value;
}

/** An `onScroll` handler for an `Animated.ScrollView` / `Animated.FlatList` that feeds `ScrollAwareTabBar`. */
export function useTabBarScrollHandler() {
  const { y, direction } = useTabBarScroll();
  return useAnimatedScrollHandler({
    onScroll: (e) => {
      const next = e.contentOffset.y;
      direction.value = next - y.value;
      y.value = next;
    },
  });
}
