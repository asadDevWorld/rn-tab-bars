import { useEffect } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabButton, useTabPress, type BarProps } from './common';

const { width: W } = Dimensions.get('window');
const PILL_W = W - 64;
const PILL_H = 60;

/** A detached pill that bounces on tab change, with a badge on Inbox. */
export function FloatingBar(props: BarProps) {
  const insets = useSafeAreaInsets();
  const press = useTabPress(props);
  const slot = PILL_W / props.state.routes.length;
  const x = useSharedValue(props.state.index * slot);
  const bounce = useSharedValue(1);
  useEffect(() => {
    x.value = withSpring(props.state.index * slot, { damping: 14, stiffness: 220 });
    bounce.value = withSequence(withTiming(0.96, { duration: 80 }), withSpring(1, { damping: 10, stiffness: 300 }));
  }, [props.state.index, slot, x, bounce]);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.value + slot / 2 - 26 }] }));
  const shell = useAnimatedStyle(() => ({ transform: [{ scale: bounce.value }] }));

  return (
    <View style={[styles.wrap, { bottom: insets.bottom + 12 }]} pointerEvents="box-none">
      <Animated.View style={[styles.shell, shell]}>
        <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFill} />
        <Animated.View style={[styles.active, pill]} />
        <View style={styles.row}>
          {props.state.routes.map((route, i) => (
            <View key={route.key} style={styles.slot}>
              <TabButton name={route.name} focused={props.state.index === i} onPress={() => press(i)} color={props.state.index === i ? '#0B0C10' : '#D1D5DB'} size={22} />
              {route.name === 'Inbox' ? (
                <View style={styles.badge} pointerEvents="none">
                  <Text style={styles.badgeText}>3</Text>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 32, right: 32, alignItems: 'center' },
  shell: { width: PILL_W, height: PILL_H, borderRadius: PILL_H / 2, overflow: 'hidden', backgroundColor: 'rgba(28,31,38,0.7)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.15)' },
  active: { position: 'absolute', top: 8, width: 52, height: 44, borderRadius: 22, backgroundColor: '#FFFFFF' },
  row: { flexDirection: 'row', height: '100%' },
  slot: { flex: 1 },
  badge: { position: 'absolute', top: 10, right: 14, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: '#F43F5E', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
});
