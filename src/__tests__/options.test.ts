import { describe, expect, it } from '@jest/globals';
import { tabColor, tabLabel } from '../options';

describe('tabLabel', () => {
  it('prefers a string tabBarLabel, then title, then the route name', () => {
    expect(tabLabel({ tabBarLabel: 'Start', title: 'Home page' }, 'Home')).toBe(
      'Start'
    );
    expect(tabLabel({ title: 'Home page' }, 'Home')).toBe('Home page');
    expect(tabLabel({}, 'Home')).toBe('Home');
  });

  it('ignores a function tabBarLabel', () => {
    expect(tabLabel({ tabBarLabel: () => null, title: 'Feed' }, 'Home')).toBe(
      'Feed'
    );
  });
});

describe('tabColor', () => {
  it('uses the bar colours by default', () => {
    expect(tabColor({}, true, '#fff', '#666')).toBe('#fff');
    expect(tabColor({}, false, '#fff', '#666')).toBe('#666');
  });

  it('lets the route tint options win', () => {
    const options = {
      tabBarActiveTintColor: 'red',
      tabBarInactiveTintColor: 'blue',
    };
    expect(tabColor(options, true, '#fff', '#666')).toBe('red');
    expect(tabColor(options, false, '#fff', '#666')).toBe('blue');
  });
});
