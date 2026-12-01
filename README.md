


# Tab Bars

Six tab bar styles for React Navigation in one app, each a drop-in `tabBar`. A picker at the top swaps the bar live over the same four screens, so the styles can be compared fairly. Animations run on the UI thread with Reanimated; two of the bars are drawn with Skia.


https://github.com/user-attachments/assets/cbf69a19-fdad-4635-9c2f-bf8c3d998a48

_Demo recorded on the iOS Simulator: [docs/demo.mp4](docs/demo.mp4)._

## The styles

| style | idea |
|---|---|
| Classic | Sliding underline and a scale pop on the active icon. |
| Frosted | A blur bar over the content with the active icon in a soft pill. |
| Scroll-aware | Blur and tint grow as the screen scrolls; the bar hides on a fast scroll down and returns on scroll up. |
| Exclusion | A Skia pill inverts the icons it covers through a difference blend. |
| Fluid | A Skia goo droplet stretches between tabs while it travels. |
| Floating | A detached pill with a bounce on change and a badge on Inbox. |

## Run it

```bash
npm install
npx expo start
```

Expo SDK 58, React Native 0.88, React Navigation 7, Reanimated 4, React Native Skia 2, expo-blur.

## Use one in your app

Every bar in `src/bars` takes React Navigation's `BottomTabBarProps`. Copy the file and pass it as `tabBar`:

```tsx
<Tab.Navigator tabBar={(props) => <FluidBar {...props} />}>
```

The scroll-aware bar reads the focused screen's offset from a small context in `src/scroll.ts`; feed it from your list's scroll handler.

## Credits

Inspired by the tab bar demos by Enzo Mangano at reactiive.io. Implemented from scratch for this app.

## License

MIT © Asad Ali
