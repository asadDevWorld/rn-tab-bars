import { Pressable, StyleSheet } from 'react-native';
import { Canvas, Group, Path, Skia } from '@shopify/react-native-skia';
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

const PATHS = new Map(TABS.map((t) => [t.name as string, Skia.Path.MakeFromSVGString(t.icon)]));

/** The icon path for a tab, in a 24x24 box. */
export function iconFor(name: string) {
  return PATHS.get(name) ?? null;
}

/** Skia stroke icon, drawn inside an existing canvas at (x, y) with the given size. */
export function IconPath({ name, x, y, size, color }: { name: string; x: number; y: number; size: number; color: string }) {
  const path = iconFor(name);
  if (!path) {
    return null;
  }
  const scale = size / 24;
  return (
    <Group transform={[{ translateX: x }, { translateY: y }, { scale }]}>
      <Path path={path} color={color} style="stroke" strokeWidth={2} strokeCap="round" strokeJoin="round" />
    </Group>
  );
}

export function TabButton({ name, focused, onPress, color, size = 24 }: { name: string; focused: boolean; onPress: () => void; color: string; size?: number }) {
  return (
    <Pressable onPress={onPress} style={styles.button} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={name}>
      <Canvas style={{ width: size, height: size }} pointerEvents="none">
        <IconPath name={name} x={0} y={0} size={size} color={color} />
      </Canvas>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { flex: 1, alignItems: 'center', justifyContent: 'center', height: '100%' },
});
