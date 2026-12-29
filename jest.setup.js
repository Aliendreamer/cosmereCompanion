// Reanimated 4 runs animations on worklets, whose native module does not exist under Jest: use
// the libraries' own mocks.
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
require('react-native-reanimated').setUpTests();

// AsyncStorage's official in-memory mock; tests clear it in beforeEach where they read it back.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Safe-area hooks need a provider; the library's mock supplies fixed insets.
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

// Push messages need a phone. This fake allows everything and receives nothing.
jest.mock('@/alerts/messaging', () => ({
  messaging: {
    askPermission: jest.fn(async () => true),
    follow: jest.fn(async () => {}),
    unfollow: jest.fn(async () => {}),
    onOpened: jest.fn(() => () => {}),
    onReceived: jest.fn(() => () => {}),
  },
}));

// No rules are published, unless a test says so.
jest.mock('@/rules/published', () => ({
  published: { index: jest.fn(async () => null), text: jest.fn() },
}));

// Gesture Handler's own Jest setup (mocks its native module).
require('react-native-gesture-handler/jestSetup');
