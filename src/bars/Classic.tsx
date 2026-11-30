import { useEffect } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BAR_HEIGHT } from '../tabs';
import { TabButton, useTabPress, type BarProps } from './common';

const { width: W } = Dimensions.get('window');

/** Icons with a sliding underline and a scale pop on the active icon. */
export function ClassicBar(props: BarProps) {
  const insets = useSafeAreaInsets();
  const press = useTabPress(props);
  const count = props.state.routes.length;
  const slot = W / count;
  const x = useSharedValue(props.state.index * slot);
  useEffect(() => {
    x.value = withSpring(props.state.index * slot, { damping: 20, stiffness: 260 });
  }, [props.state.index, slot, x]);
  const indicator = useAnimatedStyle(() => ({ transform: [{ translateX: x.value + slot / 2 - 18 }] }));
  return (
    <View style={[styles.bar, { height: BAR_HEIGHT + insets.bottom, paddingBottom: insets.bottom }]}>
      <Animated.View style={[styles.indicator, indicator]} />
      <View style={styles.row}>
        {props.state.routes.map((route, i) => (
          <Pop key={route.key} focused={props.state.index === i}>
            <TabButton name={route.name} focused={props.state.index === i} onPress={() => press(i)} color={props.state.index === i ? '#FFFFFF' : '#6B7280'} />
          </Pop>
        ))}
      </View>
    </View>
  );
}

function Pop({ focused, children }: { focused: boolean; children: React.ReactNode }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withSpring(focused ? 1.18 : 1, { damping: 12, stiffness: 300 });
  }, [focused, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <Animated.View style={[styles.pop, style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  bar: { backgroundColor: '#15171D', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#262A33' },
  row: { flexDirection: 'row', height: BAR_HEIGHT },
  pop: { flex: 1 },
  indicator: { position: 'absolute', top: 0, width: 36, height: 3, borderRadius: 2, backgroundColor: '#6C8CFF' },
});
