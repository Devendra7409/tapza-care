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
