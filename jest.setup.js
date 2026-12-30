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

// The config of a built app is not there in tests. This is the label in label/.
jest.mock('@/theme/label', () => ({ labelColors: require('./label/label.json').colors }));

// A web page needs a phone. This fake is a view with the properties of the real one, and keeps the calls to go back.
jest.mock('react-native-webview', () => {
  const { createElement, useImperativeHandle, useState } = require('react');
  const { View } = require('react-native');
  function WebView({ ref, ...props }) {
    const [goBack] = useState(() => jest.fn());
    useImperativeHandle(ref, () => ({ goBack }));
    return createElement(View, { ...props, goBack, testID: 'web' });
  }
  return { WebView };
});

// Gesture Handler's own Jest setup (mocks its native module).
require('react-native-gesture-handler/jestSetup');
