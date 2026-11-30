import { createContext, useContext } from 'react';
import type { SharedValue } from 'react-native-reanimated';

export interface ScrollState {
  /** Current content offset of the focused screen. */
  y: SharedValue<number>;
  /** Positive while scrolling down, negative while scrolling up. */
  direction: SharedValue<number>;
}

export const ScrollContext = createContext<ScrollState | null>(null);

export function useScrollState(): ScrollState {
  const value = useContext(ScrollContext);
  if (!value) {
    throw new Error('ScrollContext missing');
  }
  return value;
}
