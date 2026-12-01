# rn-tab-bars

[![npm](https://img.shields.io/npm/v/@asaddevworld/tab-bars)](https://www.npmjs.com/package/@asaddevworld/tab-bars)

Six tab bar styles for React Navigation, each a drop-in `tabBar` for bottom tabs. Icons come from your routes' `tabBarIcon` option, labels from the route options. Animations run on the UI thread with Reanimated; two of the bars are drawn with Skia. The example app has a picker at the top that swaps the bar live over the same four screens, so the styles can be compared fairly.



<a href="https://github.com/asadDevWorld/rn-tab-bars/blob/main/docs/demo.mp4"><img src="https://raw.githubusercontent.com/asadDevWorld/rn-tab-bars/main/docs/demo.gif" width="300" alt="rn-tab-bars demo" /></a>



_Demo recorded on the iOS Simulator from the example app, shown at 2x speed. Full video: [docs/demo.mp4](docs/demo.mp4)._

## The styles

| style | component | idea |
|---|---|---|
| Classic | `ClassicTabBar` | Sliding underline and a scale pop on the active icon. |
| Frosted | `FrostedTabBar` | A blur bar over the content with the active icon in a soft pill. |
| Scroll-aware | `ScrollAwareTabBar` | Blur and tint grow as the screen scrolls; the bar hides on a fast scroll down and returns on scroll up. |
| Exclusion | `ExclusionTabBar` | A Skia pill inverts the icons it covers through a difference blend. |
| Fluid | `FluidTabBar` | A Skia goo droplet stretches between tabs while it travels. |
| Floating | `FloatingTabBar` | A detached pill with a bounce on change and the route's `tabBarBadge`. |

## Install

```bash
npm install @asaddevworld/tab-bars @react-navigation/bottom-tabs @shopify/react-native-skia expo-blur react-native-reanimated react-native-worklets react-native-safe-area-context
```

With Expo:

```bash
npx expo install @asaddevworld/tab-bars @react-navigation/bottom-tabs @shopify/react-native-skia expo-blur react-native-reanimated react-native-worklets react-native-safe-area-context
```

Requires React Navigation 7, Reanimated 4, React Native Skia 2 and expo-blur (in a bare React Native app, install Expo modules first). Follow their installation guides once (Babel plugin for Worklets, `SafeAreaProvider` at the root).

## Usage

Pass a bar as `tabBar` and give each screen a `tabBarIcon`:

```tsx
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { FluidTabBar, PathIcon } from '@asaddevworld/tab-bars';
import * as Haptics from 'expo-haptics';

const Tab = createBottomTabNavigator();

<Tab.Navigator
  tabBar={(props) => (
    <FluidTabBar {...props} haptics={() => Haptics.selectionAsync()} />
  )}
  screenOptions={{ headerShown: false }}
>
  <Tab.Screen
    name="Home"
    component={Home}
    options={{
      tabBarIcon: ({ color, size }) => (
        <PathIcon d="M4 10.5 L12 4 L20 10.5 V19 H4 Z" color={color} size={size} />
      ),
    }}
  />
  <Tab.Screen name="Inbox" component={Inbox} options={{ tabBarIcon: InboxIcon, tabBarBadge: 3 }} />
</Tab.Navigator>
```

Any icon works as `tabBarIcon` (vector icons, images, SVG). `PathIcon` draws a 24x24 SVG path as a rounded 2pt stroke, the look of the demo. To draw icons from the bar instead of the routes, pass `renderIcon`:

```tsx
<ClassicTabBar {...props} renderIcon={({ route, color, size }) => <Ionicons name={ICONS[route.name]} color={color} size={size} />} />
```

### Exclusion

The difference blend needs vector paths, so `ExclusionTabBar` takes SVG path data per route name instead of `tabBarIcon`:

```tsx
const ICON_PATHS = {
  Home: 'M4 10.5 L12 4 L20 10.5 V19 H4 Z',
  Inbox: 'M4 6.5 H20 V18 H4 Z M4 7 L12 13 L20 7',
};

<Tab.Navigator tabBar={(props) => <ExclusionTabBar {...props} iconPaths={ICON_PATHS} />}>
```

### Scroll-aware

The scroll-aware bar reads the focused screen's scroll offset. Put `TabBarScrollProvider` above the navigator and feed it from each screen's list:

```tsx
import Animated from 'react-native-reanimated';
import { ScrollAwareTabBar, TabBarScrollProvider, useTabBarScrollHandler } from '@asaddevworld/tab-bars';

<TabBarScrollProvider>
  <NavigationContainer>
    <Tab.Navigator tabBar={(props) => <ScrollAwareTabBar {...props} />}>{/* screens */}</Tab.Navigator>
  </NavigationContainer>
</TabBarScrollProvider>

function Feed() {
  const onScroll = useTabBarScrollHandler();
  return <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16}>{/* rows */}</Animated.ScrollView>;
}
```

Already have a scroll handler? Call `useTabBarScroll()` for the `{ y, direction }` shared values and write them yourself.

Frosted, Scroll-aware and Floating sit over the content, so pad your lists by `TAB_BAR_HEIGHT + insets.bottom`.

## API

### Props shared by every bar

Every bar takes React Navigation's `BottomTabBarProps` (spread the `props` the navigator gives `tabBar`) plus:

| prop | type | default | description |
|---|---|---|---|
| `haptics` | `(event: 'select') => void` | | Called when the user switches tab. Hook up expo-haptics or any haptics library. |
| `renderIcon` | `({ route, focused, color, size }) => ReactNode` | | Draws a tab's icon. Wins over the route's `tabBarIcon`. Not used by `ExclusionTabBar`. |

### Route options the bars read

| option | used by | description |
|---|---|---|
| `tabBarIcon` | all but Exclusion | `({ focused, color, size }) => ReactNode`. Without an icon the tab shows its label. |
| `tabBarLabel`, `title` | all | Accessibility label (and fallback text): a string `tabBarLabel`, then `title`, then the route name. |
| `tabBarAccessibilityLabel` | all | Overrides the accessibility label. |
| `tabBarActiveTintColor`, `tabBarInactiveTintColor` | all but Exclusion | Icon colours. Each bar has its own defaults that suit a dark background. |
| `tabBarBadge` | Floating | Badge text on the tab. |
| `tabBarButtonTestID` | all | `testID` of the tab's button. |

Pressing a tab emits `tabPress` (so listeners can `preventDefault()`) and then navigates, like the default tab bar.

### `ExclusionTabBar`

| prop | type | description |
|---|---|---|
| `iconPaths` | `Record<string, string>` | Required. SVG path data in a 24x24 box for each route, keyed by route name. |
| `haptics` | `(event: 'select') => void` | As above. |

### `PathIcon`

| prop | type | default | description |
|---|---|---|---|
| `d` | `string` | required | SVG path data in a 24x24 box. |
| `color` | `string` | required | Stroke colour. |
| `size` | `number` | `24` | Width and height. |

### Scroll helpers

| export | description |
|---|---|
| `TabBarScrollProvider` | Holds the scroll state. Required above the navigator when using `ScrollAwareTabBar`. |
| `useTabBarScrollHandler()` | Returns an `onScroll` handler for `Animated.ScrollView` / `Animated.FlatList`. |
| `useTabBarScroll()` | Returns `{ y, direction }` shared values: the content offset and the last scroll delta. |

### Other exports

`TAB_BAR_HEIGHT` (64, the bar height above the bottom inset), and the `tabLabel(options, routeName)` and `tabColor(options, focused, active, inactive)` helpers the bars use.

## Run the example

```bash
yarn
yarn example ios
```

The example is the original showcase: a picker at the top switches between the six bars over four screens (Home, Search, Inbox, Profile), with expo-haptics wired to `haptics`.

## Credits

Inspired by the tab bar demos by Enzo Mangano at reactiive.io. Implemented from scratch for this package.

## License

MIT © Asad Ali
