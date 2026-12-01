import { useEffect } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  Blur,
  Canvas,
  Circle,
  ColorMatrix,
  Group,
  Paint,
  Rect,
} from '@shopify/react-native-skia';
import {
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR_HEIGHT as BAR_HEIGHT } from '../options';
import { TabButton, useTabPress, type TabBarProps } from './common';

const CY = BAR_HEIGHT / 2;

/** The indicator is a goo droplet that stretches between tabs while it moves. */
export function FluidTabBar(props: TabBarProps) {
  const insets = useSafeAreaInsets();
  const { width: W } = useWindowDimensions();
  const press = useTabPress(props);
  const slot = W / props.state.routes.length;
  const target = useSharedValue(props.state.index * slot + slot / 2);
  const head = useSharedValue(target.value);
  const tail = useSharedValue(target.value);
  useEffect(() => {
    // Use the computed value, not target.value: a JS-side read right after a write can still be stale.
    const next = props.state.index * slot + slot / 2;
    target.value = next;
    head.value = withSpring(next, { damping: 16, stiffness: 240 });
  }, [props.state.index, slot, target, head]);
  useFrameCallback(() => {
    // The tail lags the head, which stretches the droplet while it travels.
    tail.value += (head.value - tail.value) * 0.12;
  });
  const mid = useDerivedValue(() => (head.value + tail.value) / 2);
  const midR = useDerivedValue(() =>
    Math.max(10, 22 - Math.abs(head.value - tail.value) * 0.15)
  );
  const height = BAR_HEIGHT + insets.bottom;

  return (
    <View style={[styles.bar, { height }]}>
      <Canvas style={[StyleSheet.absoluteFill, { height }]}>
        <Rect x={0} y={0} width={W} height={height} color="#15171D" />
        {/* Sharpen after blurring (nested layers keep the order explicit), so touching circles read as one drop. */}
        <Group
          layer={
            <Paint>
              <ColorMatrix
                matrix={[
                  1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 20, -8,
                ]}
              />
            </Paint>
          }
        >
          <Group
            layer={
              <Paint>
                <Blur blur={8} />
              </Paint>
            }
          >
            <Circle cx={head} cy={CY} r={22} color="#6C8CFF" />
            <Circle cx={mid} cy={CY} r={midR} color="#6C8CFF" />
            <Circle cx={tail} cy={CY} r={16} color="#6C8CFF" />
          </Group>
        </Group>
      </Canvas>
      <View style={[styles.row, { paddingBottom: insets.bottom }]}>
        {props.state.routes.map((route, i) => (
          <TabButton
            key={route.key}
            bar={props}
            index={i}
            onPress={() => press(i)}
            activeColor="#FFFFFF"
            inactiveColor="#6B7280"
          />
        ))}
      </View>
      <View style={[StyleSheet.absoluteFill, styles.row]} pointerEvents="none">
        {props.state.routes.map((route) => (
          <Pressable key={route.key} style={styles.hit} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { overflow: 'hidden' },
  row: { flexDirection: 'row', height: '100%' },
  hit: { flex: 1 },
});
