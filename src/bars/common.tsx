import { Pressable, StyleSheet, Text } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { TABS } from '../tabs';

export type BarProps = BottomTabBarProps;

export function useTabPress(props: BarProps) {
  return (index: number) => {
    const route = props.state.routes[index];
    if (!route) {
      return;
    }
    const focused = props.state.index === index;
    const event = props.navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (!focused && !event.defaultPrevented) {
      Haptics.selectionAsync().catch(() => undefined);
      props.navigation.navigate(route.name);
    }
  };
}

export function glyphFor(name: string): string {
  return TABS.find((t) => t.name === name)?.glyph ?? '•';
}

export function TabButton({ name, focused, onPress, color, size = 24 }: { name: string; focused: boolean; onPress: () => void; color: string; size?: number }) {
  return (
    <Pressable onPress={onPress} style={styles.button} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={name}>
      <Text style={[styles.glyph, { color, fontSize: size }]}>{glyphFor(name)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { flex: 1, alignItems: 'center', justifyContent: 'center', height: '100%' },
  glyph: { fontWeight: '700' },
});
