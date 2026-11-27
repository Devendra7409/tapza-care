/* eslint-disable @typescript-eslint/no-empty-function */
import '@testing-library/react-native/extend-expect';

// Reanimated ships a Jest mock that must be installed before tests run.
jest.mock('react-native-reanimated', () =>
  require('react-native-reanimated/mock'),
);

// Silence the useNativeDriver warning that the mock emits in the test env.
jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper', () => ({}), {
  virtual: true,
});

// AsyncStorage mock so config caching can be exercised in tests.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Icons are presentational and their font loader (expo-font) isn't available in
// the jest environment, so stub every @expo/vector-icons set with a light
// component that just renders its glyph name.
jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  const IconStub = ({ name, ...rest }: { name?: string }) =>
    React.createElement(Text, rest, name ?? '');
  return new Proxy(
    { __esModule: true } as Record<string, unknown>,
    {
      get: (target, prop: string) =>
        prop in target ? target[prop] : IconStub,
    },
  );
});
