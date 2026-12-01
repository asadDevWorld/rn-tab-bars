import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR_HEIGHT as BAR_HEIGHT } from '../options';
import { TabButton, useTabPress, type TabBarProps } from './common';

/** A blur bar over the content with the active icon in a soft pill. */
export function FrostedTabBar(props: TabBarProps) {
  const insets = useSafeAreaInsets();
  const { width: W } = useWindowDimensions();
  const press = useTabPress(props);
  const slot = W / props.state.routes.length;
  const x = useSharedValue(props.state.index * slot);
  useEffect(() => {
    x.value = withSpring(props.state.index * slot, {
      damping: 20,
      stiffness: 240,
    });
  }, [props.state.index, slot, x]);
  const pill = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value + slot / 2 - 30 }],
  }));
  return (
    <BlurView
      intensity={60}
      tint="dark"
      style={[
        styles.bar,
        { height: BAR_HEIGHT + insets.bottom, paddingBottom: insets.bottom },
      ]}
    >
      <Animated.View style={[styles.pill, pill]} />
      <View style={styles.row}>
        {props.state.routes.map((route, i) => (
          <TabButton
            key={route.key}
            bar={props}
            index={i}
            onPress={() => press(i)}
            activeColor="#FFFFFF"
            inactiveColor="rgba(255,255,255,0.55)"
          />
        ))}
      </View>
    </BlurView>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    backgroundColor: 'rgba(11,12,16,0.5)',
  },
  row: { flexDirection: 'row', height: BAR_HEIGHT },
  pill: {
    position: 'absolute',
    top: 12,
    width: 60,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
});
