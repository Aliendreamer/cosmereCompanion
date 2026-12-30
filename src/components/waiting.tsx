import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { useT } from '@/i18n';
import { brand, GUTTER, useColors } from '@/theme';

// Fills a screen that has nothing to show: with a spinner, or with a message once it is clear why.
export function Waiting({ message, children }: { message?: string; children?: ReactNode }) {
  const t = useT().content;
  const colors = useColors();

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {message ? (
        <AppText style={styles.message}>{message}</AppText>
      ) : (
        <ActivityIndicator accessibilityLabel={t.loading} color={brand.accent} size="large" />
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, padding: GUTTER },
  message: { textAlign: 'center' },
});
