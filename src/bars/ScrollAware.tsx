import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR_HEIGHT as BAR_HEIGHT } from '../options';
import { useTabBarScroll } from '../scroll';
import { TabButton, useTabPress, type TabBarProps } from './common';

const AnimatedBlur = Animated.createAnimatedComponent(BlurView);

/**
 * Blur grows with scroll; the bar hides on a fast scroll down and returns on scroll up.
 * Needs a `TabBarScrollProvider` above the navigator, fed by `useTabBarScrollHandler` in each screen.
 */
export function ScrollAwareTabBar(props: TabBarProps) {
  const insets = useSafeAreaInsets();
  const { width: W } = useWindowDimensions();
  const press = useTabPress(props);
  const { y, direction } = useTabBarScroll();
  const hidden = useSharedValue(0);
  const slot = W / props.state.routes.length;
  const x = useSharedValue(props.state.index * slot);
  useEffect(() => {
    x.value = withSpring(props.state.index * slot, {
      damping: 20,
      stiffness: 240,
    });
  }, [props.state.index, slot, x]);

  useDerivedValue(() => {
    if (direction.value > 6 && y.value > 80) {
      hidden.value = withTiming(1, { duration: 220 });
    } else if (direction.value < -4 || y.value <= 0) {
      hidden.value = withTiming(0, { duration: 220 });
    }
  });

  const barStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: hidden.value * (BAR_HEIGHT + insets.bottom + 12) },
    ],
  }));
  const blurProps = useAnimatedProps(() => ({
    intensity: interpolate(y.value, [0, 160], [10, 80], Extrapolation.CLAMP),
  }));
  const tint = useAnimatedStyle(() => ({
    backgroundColor: `rgba(11,12,16,${interpolate(y.value, [0, 160], [0.2, 0.6], Extrapolation.CLAMP)})`,
  }));
  const line = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value + slot / 2 - 18 }],
  }));

  return (
    <Animated.View
      style={[styles.wrap, { height: BAR_HEIGHT + insets.bottom }, barStyle]}
    >
      <AnimatedBlur
        animatedProps={blurProps}
        tint="dark"
        style={StyleSheet.absoluteFill}
      />
      <Animated.View style={[StyleSheet.absoluteFill, tint]} />
      <Animated.View style={[styles.line, line]} />
      <View style={[styles.row, { paddingBottom: insets.bottom }]}>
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
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', height: '100%' },
  line: {
    position: 'absolute',
    top: 0,
    width: 36,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },
});
