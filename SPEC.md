# tab-bars: behaviour spec

Written from the behaviour of six earlier demos (a Twitter-style bar, a blurred bar, blur that follows
scroll, an exclusion-blend bar, a fluid Skia bar, and a floating pill) and from what a tab bar gallery
should be. Built from this document.

## Goal

One app, six tab bar styles, each a drop-in `tabBar` for React Navigation's bottom tabs. A style picker
at the top switches the bar live; the same four screens (Home, Search, Inbox, Profile) sit under every
bar so the comparison is fair.

## Styles

1. Classic: icons with a sliding underline indicator and a scale pop on press.
2. Frosted: a BlurView bar over scrolling content, with the active icon in a soft pill.
3. Scroll-aware: the bar's blur intensity and tint grow as the screen scrolls, and the bar slides away
   when scrolling down fast and back when scrolling up.
4. Exclusion: a Skia bar where a moving pill inverts the icon colours it passes over (difference blend),
   so the active icon reads dark on light and the others light on dark.
5. Fluid: a Skia bar whose indicator is a goo droplet that stretches between tabs while moving.
6. Floating: a detached pill bar with a spring bounce on tab change and a badge on Inbox.

## Shared

Four screens with the same scrollable content; haptics on tab change; icons drawn as simple vector
glyphs (text glyphs or Skia paths); reduced motion shortens the animations.

## Not in scope

Nested navigators, deep links, real data.
