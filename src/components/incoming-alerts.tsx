import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { messaging, type ReceivedAlert } from '@/alerts/messaging';
import { AppText } from '@/components/app-text';
import { useT } from '@/i18n';
import { brand, GUTTER } from '@/theme';

// Opens the book of a tapped alert, and shows an alert that arrives while the app is open.
export function IncomingAlerts() {
  const [alert, setAlert] = useState<ReceivedAlert>();
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const t = useT();

  useEffect(
    () => messaging.onOpened((id) => router.push({ pathname: '/book/[id]', params: { id } })),
    [router],
  );
  useEffect(() => messaging.onReceived(setAlert), []);

  if (!alert) return null;

  const open = () => {
    setAlert(undefined);
    router.push({ pathname: '/book/[id]', params: { id: alert.bookId } });
  };

  return (
    <View accessibilityLiveRegion="polite" style={[styles.banner, { top: top + 8 }]}>
      <Pressable accessibilityRole="button" onPress={open} style={styles.text}>
        <AppText variant="strong" color={brand.onAccent}>
          {alert.title}
        </AppText>
        <AppText color={brand.onAccent}>{alert.body}</AppText>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.close}
        onPress={() => setAlert(undefined)}
        style={styles.close}
      >
        <AppText variant="strong" color={brand.onAccent}>
          ✕
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    left: GUTTER,
    right: GUTTER,
    flexDirection: 'row',
    borderRadius: 16,
    backgroundColor: brand.accent,
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.25)',
  },
  text: { flex: 1, gap: 2, paddingVertical: 14, paddingLeft: 16 },
  close: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});
