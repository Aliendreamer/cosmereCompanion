import * as firebase from '@react-native-firebase/messaging';
import { PermissionsAndroid, Platform } from 'react-native';

import { messaging, type ReceivedAlert } from '@/alerts/messaging';

jest.unmock('@/alerts/messaging');
jest.mock('@react-native-firebase/messaging', () => ({
  AuthorizationStatus: { DENIED: 0, AUTHORIZED: 1 },
  getMessaging: () => 'messaging',
  hasPermission: jest.fn(),
  requestPermission: jest.fn(),
  getInitialNotification: jest.fn(),
  onNotificationOpenedApp: jest.fn(() => () => {}),
  onMessage: jest.fn(() => () => {}),
}));
const native = jest.mocked(firebase);
const message = (bookId?: string) =>
  ({
    data: bookId ? { bookId } : {},
    notification: { title: 'Songrise', body: 'This book is out now.' },
  }) as unknown as firebase.RemoteMessage;

const phone = (os: 'android' | 'ios', version: number) => {
  jest.replaceProperty(Platform, 'OS', os);
  jest.spyOn(Platform, 'Version', 'get').mockReturnValue(version);
};
afterEach(() => jest.restoreAllMocks());

describe('askPermission', () => {
  test.each([
    ['granted', true],
    ['denied', false],
    ['never_ask_again', false],
  ] as const)('asks on Android 13 and later: %s', async (answer, allowed) => {
    phone('android', 33);
    const request = jest.spyOn(PermissionsAndroid, 'request').mockResolvedValue(answer);

    expect(await messaging.askPermission()).toBe(allowed);
    expect(request).toHaveBeenCalledWith('android.permission.POST_NOTIFICATIONS');
  });

  test('reads the system setting on older Android, which has no question', async () => {
    phone('android', 32);
    const request = jest.spyOn(PermissionsAndroid, 'request');
    native.hasPermission.mockResolvedValue(0);

    expect(await messaging.askPermission()).toBe(false);
    expect(request).not.toHaveBeenCalled();
  });

  test('asks on an iPhone', async () => {
    phone('ios', 26);
    native.requestPermission.mockResolvedValue(1);

    expect(await messaging.askPermission()).toBe(true);
  });
});

describe('alerts that arrive', () => {
  test('gives the book of the alert that opened the app', async () => {
    const opened: string[] = [];
    native.getInitialNotification.mockResolvedValue(message('songrise'));

    messaging.onOpened((bookId) => opened.push(bookId));
    await Promise.resolve();
    native.onNotificationOpenedApp.mock.calls.at(-1)?.[1](message('elantris-2'));

    expect(opened).toEqual(['songrise', 'elantris-2']);
  });

  test('gives the text of an alert while the app is open, and skips one without a book', () => {
    const received: ReceivedAlert[] = [];

    messaging.onReceived((alert) => received.push(alert));
    const listener = native.onMessage.mock.calls.at(-1)?.[1];
    listener?.(message('songrise'));
    listener?.(message());

    expect(received).toEqual([
      { bookId: 'songrise', title: 'Songrise', body: 'This book is out now.' },
    ]);
  });
});
