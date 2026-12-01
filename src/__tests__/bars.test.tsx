import { describe, expect, it, jest } from '@jest/globals';
import type { ComponentType } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  ClassicTabBar,
  ExclusionTabBar,
  FloatingTabBar,
  FluidTabBar,
  FrostedTabBar,
  ScrollAwareTabBar,
  TabBarScrollProvider,
  type TabBarProps,
} from '../index';

const METRICS = {
  frame: { x: 0, y: 0, width: 400, height: 800 },
  insets: { top: 50, left: 0, right: 0, bottom: 34 },
};

const NAMES = ['Home', 'Search', 'Inbox'];

function makeProps(overrides: Record<string, object> = {}) {
  const routes = NAMES.map((name) => ({
    key: `${name}-key`,
    name,
    params: undefined,
  }));
  const descriptors = Object.fromEntries(
    routes.map((r) => [
      r.key,
      {
        options: {
          tabBarIcon: ({ focused }: { focused: boolean }) => (
            <Text>{`${r.name}-icon${focused ? '-on' : ''}`}</Text>
          ),
          tabBarButtonTestID: `tab-${r.name}`,
          ...overrides[r.name],
        },
      },
    ])
  );
  const navigation = {
    emit: jest.fn(() => ({ defaultPrevented: false })),
    navigate: jest.fn(),
  };
  const haptics = jest.fn();
  const props = {
    state: {
      index: 0,
      key: 'tabs',
      routes,
      routeNames: NAMES,
      type: 'tab',
      stale: false,
      history: [],
    },
    descriptors,
    navigation,
    insets: METRICS.insets,
    haptics,
  } as unknown as TabBarProps;
  return { props, navigation, haptics };
}

function renderBar(Bar: ComponentType<TabBarProps>, props: TabBarProps) {
  return render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <TabBarScrollProvider>
        <Bar {...props} />
      </TabBarScrollProvider>
    </SafeAreaProvider>
  );
}

const ICON_BARS: [string, ComponentType<TabBarProps>][] = [
  ['ClassicTabBar', ClassicTabBar],
  ['FrostedTabBar', FrostedTabBar],
  ['ScrollAwareTabBar', ScrollAwareTabBar],
  ['FluidTabBar', FluidTabBar],
  ['FloatingTabBar', FloatingTabBar],
];

describe.each(ICON_BARS)('%s', (_, Bar) => {
  it('renders the tabBarIcon of every route', () => {
    const { props } = makeProps();
    renderBar(Bar, props);
    expect(screen.getByText('Home-icon-on')).toBeTruthy();
    expect(screen.getByText('Search-icon')).toBeTruthy();
    expect(screen.getByText('Inbox-icon')).toBeTruthy();
  });

  it('navigates and fires haptics when another tab is pressed', () => {
    const { props, navigation, haptics } = makeProps();
    renderBar(Bar, props);
    fireEvent.press(screen.getByTestId('tab-Search'));
    expect(navigation.emit).toHaveBeenCalledWith({
      type: 'tabPress',
      target: 'Search-key',
      canPreventDefault: true,
    });
    expect(navigation.navigate).toHaveBeenCalledWith('Search', undefined);
    expect(haptics).toHaveBeenCalledWith('select');
  });

  it('does not navigate when the focused tab is pressed', () => {
    const { props, navigation, haptics } = makeProps();
    renderBar(Bar, props);
    fireEvent.press(screen.getByTestId('tab-Home'));
    expect(navigation.emit).toHaveBeenCalled();
    expect(navigation.navigate).not.toHaveBeenCalled();
    expect(haptics).not.toHaveBeenCalled();
  });
});

describe('icons and labels', () => {
  it('renderIcon wins over tabBarIcon', () => {
    const { props } = makeProps();
    renderBar(ClassicTabBar, {
      ...props,
      renderIcon: ({ route }) => <Text>{`custom-${route.name}`}</Text>,
    });
    expect(screen.getByText('custom-Home')).toBeTruthy();
    expect(screen.queryByText('Home-icon-on')).toBeNull();
  });

  it('falls back to the label when a route has no icon', () => {
    const { props } = makeProps({
      Search: { tabBarIcon: undefined, title: 'Find' },
    });
    renderBar(ClassicTabBar, props);
    expect(screen.getByText('Find')).toBeTruthy();
    expect(screen.getByLabelText('Find')).toBeTruthy();
  });

  it('FloatingTabBar shows tabBarBadge', () => {
    const { props } = makeProps({ Inbox: { tabBarBadge: 3 } });
    renderBar(FloatingTabBar, props);
    expect(screen.getByText('3')).toBeTruthy();
  });
});

describe('ExclusionTabBar', () => {
  it('renders a hit area per route and navigates on press', () => {
    const { props, navigation, haptics } = makeProps();
    render(
      <SafeAreaProvider initialMetrics={METRICS}>
        <ExclusionTabBar {...props} iconPaths={{ Home: 'M0 0 L24 24' }} />
      </SafeAreaProvider>
    );
    expect(screen.getByLabelText('Inbox')).toBeTruthy();
    fireEvent.press(screen.getByTestId('tab-Inbox'));
    expect(navigation.navigate).toHaveBeenCalledWith('Inbox', undefined);
    expect(haptics).toHaveBeenCalledWith('select');
  });
});

describe('ScrollAwareTabBar', () => {
  it('asks for the provider when it is missing', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { props } = makeProps();
    expect(() =>
      render(
        <SafeAreaProvider initialMetrics={METRICS}>
          <ScrollAwareTabBar {...props} />
        </SafeAreaProvider>
      )
    ).toThrow(/TabBarScrollProvider/);
    spy.mockRestore();
  });
});
