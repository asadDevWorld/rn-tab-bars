import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSharedValue } from 'react-native-reanimated';
import { ClassicBar } from './src/bars/Classic';
import { ExclusionBar } from './src/bars/Exclusion';
import { FloatingBar } from './src/bars/Floating';
import { FluidBar } from './src/bars/Fluid';
import { FrostedBar } from './src/bars/Frosted';
import { ScrollAwareBar } from './src/bars/ScrollAware';
import { ScrollContext } from './src/scroll';
import { Screen } from './src/Screen';
import { STYLES, TABS, type StyleName } from './src/tabs';

const Tab = createBottomTabNavigator();

const BARS: Record<StyleName, (props: BottomTabBarProps) => React.ReactElement> = {
  'Classic': (p) => <ClassicBar {...p} />,
  'Frosted': (p) => <FrostedBar {...p} />,
  'Scroll-aware': (p) => <ScrollAwareBar {...p} />,
  'Exclusion': (p) => <ExclusionBar {...p} />,
  'Fluid': (p) => <FluidBar {...p} />,
  'Floating': (p) => <FloatingBar {...p} />,
};

function Picker({ style, onChange }: { style: StyleName; onChange: (s: StyleName) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.picker, { paddingTop: insets.top + 8 }]} pointerEvents="box-none">
      {/* Frosted backdrop so list content scrolls under the picker and status bar cleanly. */}
      <BlurView intensity={50} tint="dark" style={[StyleSheet.absoluteFill, styles.pickerBackdrop]} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pickerContent}>
        {STYLES.map((s) => (
          <Pressable key={s} onPress={() => onChange(s)} style={[styles.chip, s === style && styles.chipActive]}>
            <Text style={[styles.chipText, s === style && styles.chipTextActive]}>{s}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function Root() {
  const [style, setStyle] = useState<StyleName>('Classic');
  const y = useSharedValue(0);
  const direction = useSharedValue(0);
  return (
    <ScrollContext.Provider value={{ y, direction }}>
      <View style={styles.root}>
        <StatusBar style="light" />
        <NavigationContainer theme={DarkTheme}>
          <Tab.Navigator
            key={style}
            tabBar={BARS[style]}
            screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: '#0B0C10' } }}
          >
            {TABS.map((t) => (
              <Tab.Screen key={t.name} name={t.name}>
                {() => <Screen title={t.name} />}
              </Tab.Screen>
            ))}
          </Tab.Navigator>
        </NavigationContainer>
        <Picker style={style} onChange={setStyle} />
      </View>
    </ScrollContext.Provider>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <Root />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B0C10' },
  picker: { position: 'absolute', top: 0, left: 0, right: 0, paddingBottom: 10 },
  pickerBackdrop: { backgroundColor: 'rgba(11,12,16,0.6)' },
  pickerContent: { paddingHorizontal: 16, gap: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 14, backgroundColor: 'rgba(28,31,38,0.9)' },
  chipActive: { backgroundColor: '#6C8CFF' },
  chipText: { color: '#9AA0AB', fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: '#fff' },
});
