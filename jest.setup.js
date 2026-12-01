/* global jest */
// Skia needs a native module under Jest. The tests cover the bars' structure and press handling,
// so a light stand-in is enough: Skia components render as Views and paths parse to a stub.
jest.mock('@shopify/react-native-skia', () => {
  const { View } = jest.requireActual('react-native');
  return new Proxy(
    {
      Skia: {
        Path: { MakeFromSVGString: (d) => ({ d }) },
      },
    },
    { get: (target, prop) => (prop in target ? target[prop] : View) }
  );
});
// expo-blur loads an Expo native view; a plain View keeps the layout under test.
jest.mock('expo-blur', () => {
  const { View } = jest.requireActual('react-native');
  return { BlurView: View };
});
require('react-native-reanimated').setUpTests();
