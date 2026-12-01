import { useState, type ReactElement } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import {
  createBottomTabNavigator,
  type BottomTabBarProps,
  type BottomTabNavigationOptions,
} from '@react-navigation/bottom-tabs';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  ClassicTabBar,
  ExclusionTabBar,
  FloatingTabBar,
  FluidTabBar,
  FrostedTabBar,
  PathIcon,
  ScrollAwareTabBar,
  TabBarScrollProvider,
} from '@asaddevworld/tab-bars';
import { Screen } from './Screen';
import { ICON_PATHS, STYLES, TABS, type StyleName, type TabName } from './tabs';

const Tab = createBottomTabNavigator();

const haptics = () => {
  Haptics.selectionAsync().catch(() => undefined);
};

/** Icons are drawn by `PathIcon`; Inbox carries a badge, which the Floating bar shows. */
const TAB_OPTIONS = Object.fromEntries(
  TABS.map((t): [TabName, BottomTabNavigationOptions] => [
    t.name,
    {
      tabBarIcon: ({ color, size }) => (
        <PathIcon d={t.icon} color={color} size={size} />
      ),
      tabBarBadge: t.name === 'Inbox' ? 3 : undefined,
    },
  ])
) as Record<TabName, BottomTabNavigationOptions>;

const BARS: Record<StyleName, (props: BottomTabBarProps) => ReactElement> = {
  'Classic': (p) => <ClassicTabBar {...p} haptics={haptics} />,
  'Frosted': (p) => <FrostedTabBar {...p} haptics={haptics} />,
  'Scroll-aware': (p) => <ScrollAwareTabBar {...p} haptics={haptics} />,
  'Exclusion': (p) => (
    <ExclusionTabBar {...p} iconPaths={ICON_PATHS} haptics={haptics} />
  ),
  'Fluid': (p) => <FluidTabBar {...p} haptics={haptics} />,
  'Floating': (p) => <FloatingTabBar {...p} haptics={haptics} />,
};

function Picker({
  style,
  onChange,
}: {
  style: StyleName;
  onChange: (s: StyleName) => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[styles.picker, { paddingTop: insets.top + 8 }]}
      pointerEvents="box-none"
    >
      {/* Frosted backdrop so list content scrolls under the picker and status bar cleanly. */}
      <BlurView
        intensity={50}
        tint="dark"
        style={[StyleSheet.absoluteFill, styles.pickerBackdrop]}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pickerContent}
      >
        {STYLES.map((s) => (
          <Pressable
            key={s}
            onPress={() => onChange(s)}
            style={[styles.chip, s === style && styles.chipActive]}
          >
            <Text
              style={[styles.chipText, s === style && styles.chipTextActive]}
            >
              {s}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function Root() {
  const [style, setStyle] = useState<StyleName>('Classic');
  return (
    <TabBarScrollProvider>
      <View style={styles.root}>
        <StatusBar style="light" />
        <NavigationContainer theme={DarkTheme}>
          <Tab.Navigator
            key={style}
            tabBar={BARS[style]}
            screenOptions={{
              headerShown: false,
              sceneStyle: { backgroundColor: '#0B0C10' },
            }}
          >
            {TABS.map((t) => (
              <Tab.Screen
                key={t.name}
                name={t.name}
                options={TAB_OPTIONS[t.name]}
              >
                {() => <Screen title={t.name} />}
              </Tab.Screen>
            ))}
          </Tab.Navigator>
        </NavigationContainer>
        <Picker style={style} onChange={setStyle} />
      </View>
    </TabBarScrollProvider>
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
  picker: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingBottom: 10,
  },
  pickerBackdrop: { backgroundColor: 'rgba(11,12,16,0.6)' },
  pickerContent: { paddingHorizontal: 16, gap: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(28,31,38,0.9)',
  },
  chipActive: { backgroundColor: '#6C8CFF' },
  chipText: { color: '#9AA0AB', fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: '#fff' },
});
