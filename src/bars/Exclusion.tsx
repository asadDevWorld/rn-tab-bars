import { useEffect } from 'react';
import { Dimensions, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Canvas, Group, RoundedRect, Text as SkiaText, matchFont } from '@shopify/react-native-skia';
import { useDerivedValue, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BAR_HEIGHT } from '../tabs';
import { glyphFor, useTabPress, type BarProps } from './common';

const { width: W } = Dimensions.get('window');
const font = matchFont({ fontFamily: Platform.select({ ios: 'Helvetica', default: 'sans-serif' }), fontSize: 24, fontWeight: 'bold' });

/** A moving pill inverts the icons it covers through a difference blend. */
export function ExclusionBar(props: BarProps) {
  const insets = useSafeAreaInsets();
  const press = useTabPress(props);
  const slot = W / props.state.routes.length;
  const x = useSharedValue(props.state.index * slot);
  useEffect(() => {
    x.value = withSpring(props.state.index * slot, { damping: 18, stiffness: 220 });
  }, [props.state.index, slot, x]);
  const pillX = useDerivedValue(() => x.value + slot / 2 - 34);
  const height = BAR_HEIGHT + insets.bottom;

  return (
    <View style={[styles.bar, { height }]}>
      <Canvas style={{ width: W, height }}>
        <RoundedRect x={0} y={0} width={W} height={height} r={0} color="#0B0C10" />
        {props.state.routes.map((route, i) =>
          font ? (
            <SkiaText key={route.key} x={i * slot + slot / 2 - font.measureText(glyphFor(route.name)).width / 2} y={BAR_HEIGHT / 2 + 9} text={glyphFor(route.name)} font={font} color="#FFFFFF" />
          ) : null
        )}
        <Group blendMode="difference">
          <RoundedRect x={pillX} y={10} width={68} height={44} r={22} color="#FFFFFF" />
        </Group>
      </Canvas>
      <View style={[StyleSheet.absoluteFill, styles.row]}>
        {props.state.routes.map((route, i) => (
          <Pressable key={route.key} onPress={() => press(i)} style={styles.hit} accessibilityRole="tab" accessibilityLabel={route.name} accessibilityState={{ selected: props.state.index === i }} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: '#0B0C10' },
  row: { flexDirection: 'row' },
  hit: { flex: 1, height: BAR_HEIGHT },
});
