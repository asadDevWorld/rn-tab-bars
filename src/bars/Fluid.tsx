import { useEffect } from 'react';
import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { Blur, Canvas, Circle, ColorMatrix, Group, Paint, Rect } from '@shopify/react-native-skia';
import { useDerivedValue, useFrameCallback, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BAR_HEIGHT } from '../tabs';
import { TabButton, useTabPress, type BarProps } from './common';

const { width: W } = Dimensions.get('window');

/** The indicator is a goo droplet that stretches between tabs while it moves. */
export function FluidBar(props: BarProps) {
  const insets = useSafeAreaInsets();
  const press = useTabPress(props);
  const slot = W / props.state.routes.length;
  const target = useSharedValue(props.state.index * slot + slot / 2);
  const head = useSharedValue(target.value);
  const tail = useSharedValue(target.value);
  useEffect(() => {
    target.value = props.state.index * slot + slot / 2;
    head.value = withSpring(target.value, { damping: 16, stiffness: 240 });
  }, [props.state.index, slot, target, head]);
  useFrameCallback(() => {
    // The tail lags the head, which stretches the droplet while it travels.
    tail.value += (head.value - tail.value) * 0.12;
  });
  const mid = useDerivedValue(() => (head.value + tail.value) / 2);
  const midR = useDerivedValue(() => Math.max(10, 22 - Math.abs(head.value - tail.value) * 0.15));
  const height = BAR_HEIGHT + insets.bottom;

  return (
    <View style={[styles.bar, { height }]}>
      <Canvas style={[StyleSheet.absoluteFill, { height }]}>
        <Rect x={0} y={0} width={W} height={height} color="#15171D" />
        <Group
          layer={
            <Paint>
              <Blur blur={8} />
              <ColorMatrix matrix={[1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 20, -8]} />
            </Paint>
          }
        >
          <Rect x={0} y={0} width={W} height={8} color="#6C8CFF" />
          <Circle cx={head} cy={6} r={22} color="#6C8CFF" />
          <Circle cx={mid} cy={6} r={midR} color="#6C8CFF" />
          <Circle cx={tail} cy={6} r={16} color="#6C8CFF" />
        </Group>
      </Canvas>
      <View style={[styles.row, { paddingBottom: insets.bottom }]}>
        {props.state.routes.map((route, i) => (
          <TabButton key={route.key} name={route.name} focused={props.state.index === i} onPress={() => press(i)} color={props.state.index === i ? '#FFFFFF' : '#6B7280'} />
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
