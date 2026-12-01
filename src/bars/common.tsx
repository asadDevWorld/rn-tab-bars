import { useMemo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Canvas, Group, Path, Skia } from '@shopify/react-native-skia';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { tabColor, tabLabel } from '../options';

export type TabRoute = BottomTabBarProps['state']['routes'][number];

/** Events passed to the `haptics` callback. */
export type TabBarHapticEvent = 'select';

export interface TabBarIconProps {
  route: TabRoute;
  focused: boolean;
  color: string;
  size: number;
}

export interface TabBarExtraProps {
  /** Draws the icon for a tab. Wins over the route's `tabBarIcon` option. */
  renderIcon?: (props: TabBarIconProps) => ReactNode;
  /** Called when the user switches tab. Hook up expo-haptics or any haptics library. */
  haptics?: (event: TabBarHapticEvent) => void;
}

/** Props of every bar: React Navigation's `BottomTabBarProps` plus `renderIcon` and `haptics`. */
export type TabBarProps = BottomTabBarProps & TabBarExtraProps;

export function useTabPress(
  props: BottomTabBarProps & Pick<TabBarExtraProps, 'haptics'>
) {
  return (index: number) => {
    const route = props.state.routes[index];
    if (!route) {
      return;
    }
    const focused = props.state.index === index;
    const event = props.navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });
    if (!focused && !event.defaultPrevented) {
      props.haptics?.('select');
      props.navigation.navigate(route.name, route.params);
    }
  };
}

/** Parses SVG path data once per string. */
export function useSvgPath(d: string | undefined) {
  return useMemo(() => (d ? Skia.Path.MakeFromSVGString(d) : null), [d]);
}

/** Skia stroke icon, drawn inside an existing canvas at (x, y) with the given size. */
export function IconPath({
  d,
  x,
  y,
  size,
  color,
}: {
  d: string | undefined;
  x: number;
  y: number;
  size: number;
  color: string;
}) {
  const path = useSvgPath(d);
  if (!path) {
    return null;
  }
  const scale = size / 24;
  return (
    <Group transform={[{ translateX: x }, { translateY: y }, { scale }]}>
      <Path
        path={path}
        color={color}
        style="stroke"
        strokeWidth={2}
        strokeCap="round"
        strokeJoin="round"
      />
    </Group>
  );
}

export interface PathIconProps {
  /** SVG path data in a 24x24 box. */
  d: string;
  color: string;
  /** Width and height in points. Defaults to 24. */
  size?: number;
}

/** A 24x24 stroke icon from SVG path data, drawn with Skia. Handy as a `tabBarIcon`. */
export function PathIcon({ d, color, size = 24 }: PathIconProps) {
  return (
    <Canvas style={{ width: size, height: size }} pointerEvents="none">
      <IconPath d={d} x={0} y={0} size={size} color={color} />
    </Canvas>
  );
}

interface TabButtonProps {
  bar: TabBarProps;
  index: number;
  onPress: () => void;
  activeColor: string;
  inactiveColor: string;
  size?: number;
}

/** One tab: the icon from `renderIcon` or the route's `tabBarIcon`, falling back to the label. */
export function TabButton({
  bar,
  index,
  onPress,
  activeColor,
  inactiveColor,
  size = 24,
}: TabButtonProps) {
  const route = bar.state.routes[index];
  if (!route) {
    return null;
  }
  const options = bar.descriptors[route.key]?.options ?? {};
  const focused = bar.state.index === index;
  const color = tabColor(options, focused, activeColor, inactiveColor);
  const label = tabLabel(options, route.name);
  const icon = bar.renderIcon
    ? bar.renderIcon({ route, focused, color, size })
    : options.tabBarIcon?.({ focused, color, size });
  return (
    <Pressable
      onPress={onPress}
      style={styles.button}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
      testID={options.tabBarButtonTestID}
    >
      {icon ?? <Text style={[styles.label, { color }]}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  label: { fontSize: 12, fontWeight: '600' },
});
