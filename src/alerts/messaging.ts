import {
  AuthorizationStatus,
  getInitialNotification,
  getMessaging,
  hasPermission,
  onMessage,
  onNotificationOpenedApp,
  type RemoteMessage,
  requestPermission,
  subscribeToTopic,
  unsubscribeFromTopic,
} from '@react-native-firebase/messaging';
import { PermissionsAndroid, Platform } from 'react-native';

export type ReceivedAlert = { bookId: string; title: string; body: string };

export type AlertMessaging = {
  // Whether the app may show notifications. Asks the user when the phone has not asked yet.
  askPermission: () => Promise<boolean>;
  follow: (topic: string) => Promise<void>;
  unfollow: (topic: string) => Promise<void>;
  // An alert was tapped, also when that started the app. Returns a function that stops listening.
  onOpened: (listener: (bookId: string) => void) => () => void;
  // An alert arrived while the app is open; the phone does not show it then.
  onReceived: (listener: (alert: ReceivedAlert) => void) => () => void;
};

export const messaging: AlertMessaging = {
  askPermission: async () => {
    // Android has a question since version 13, and Firebase does not ask it.
    if (Platform.OS === 'android' && Number(Platform.Version) >= 33) {
      const answer = await PermissionsAndroid.request('android.permission.POST_NOTIFICATIONS');
      return answer === 'granted';
    }
    const ask = Platform.OS === 'ios' ? requestPermission : hasPermission;
    return (await ask(getMessaging())) === AuthorizationStatus.AUTHORIZED;
  },
  follow: (topic) => subscribeToTopic(getMessaging(), topic),
  unfollow: (topic) => unsubscribeFromTopic(getMessaging(), topic),
  onOpened: (listener) => {
    const open = (message: RemoteMessage | null) => {
      const bookId = message && bookOf(message);
      if (bookId) listener(bookId);
    };
    getInitialNotification(getMessaging()).then(open, () => {});
    return onNotificationOpenedApp(getMessaging(), open);
  },
  onReceived: (listener) =>
    onMessage(getMessaging(), (message) => {
      const bookId = bookOf(message);
      const { title, body } = message.notification ?? {};
      if (bookId && title && body) listener({ bookId, title, body });
    }),
};

function bookOf({ data }: RemoteMessage): string | undefined {
  return typeof data?.bookId === 'string' ? data.bookId : undefined;
}
