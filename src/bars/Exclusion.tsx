import { useEffect } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Canvas, Group, RoundedRect } from '@shopify/react-native-skia';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import {
  useDerivedValue,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR_HEIGHT as BAR_HEIGHT, tabLabel } from '../options';
import { IconPath, useTabPress, type TabBarExtraProps } from './common';

const ICON = 24;

export interface ExclusionTabBarProps
  extends BottomTabBarProps, Pick<TabBarExtraProps, 'haptics'> {
  /**
   * SVG path data (24x24 box, drawn as a 2pt stroke) for each route, keyed by route name.
   * The blend needs vector paths, so this bar does not use `tabBarIcon`.
   */
  iconPaths: Record<string, string>;
}

/** A moving pill inverts the icons it covers through a difference blend. */
export function ExclusionTabBar(props: ExclusionTabBarProps) {
  const insets = useSafeAreaInsets();
  const { width: W } = useWindowDimensions();
  const press = useTabPress(props);
  const slot = W / props.state.routes.length;
  const x = useSharedValue(props.state.index * slot);
  useEffect(() => {
    x.value = withSpring(props.state.index * slot, {
      damping: 18,
      stiffness: 220,
    });
  }, [props.state.index, slot, x]);
  const pillX = useDerivedValue(() => x.value + slot / 2 - 34);
  const height = BAR_HEIGHT + insets.bottom;

  return (
    <View style={[styles.bar, { height }]}>
      <Canvas style={{ width: W, height }}>
        <RoundedRect
          x={0}
          y={0}
          width={W}
          height={height}
          r={0}
          color="#0B0C10"
        />
        {props.state.routes.map((route, i) => (
          <IconPath
            key={route.key}
            d={props.iconPaths[route.name]}
            x={i * slot + slot / 2 - ICON / 2}
            y={BAR_HEIGHT / 2 - ICON / 2}
            size={ICON}
            color="#FFFFFF"
          />
        ))}
        <Group blendMode="difference">
          <RoundedRect
            x={pillX}
            y={10}
            width={68}
            height={44}
            r={22}
            color="#FFFFFF"
          />
        </Group>
      </Canvas>
      <View style={[StyleSheet.absoluteFill, styles.row]}>
        {props.state.routes.map((route, i) => {
          const options = props.descriptors[route.key]?.options ?? {};
          return (
            <Pressable
              key={route.key}
              onPress={() => press(i)}
              style={styles.hit}
              accessibilityRole="tab"
              accessibilityLabel={
                options.tabBarAccessibilityLabel ??
                tabLabel(options, route.name)
              }
              accessibilityState={{ selected: props.state.index === i }}
              testID={options.tabBarButtonTestID}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: '#0B0C10' },
  row: { flexDirection: 'row' },
  hit: { flex: 1, height: BAR_HEIGHT },
});
