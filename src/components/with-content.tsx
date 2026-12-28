import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { useContent } from '@/content/provider';
import type { Content } from '@/content/source';
import { useT } from '@/i18n';
import { brand, GUTTER, useColors } from '@/theme';

// Shows its children once there is content, and explains what is wrong when there is none.
export function WithContent({ children }: { children: (content: Content) => ReactNode }) {
  const { state, reload } = useContent();
  const t = useT().content;
  const colors = useColors();

  if (state.status === 'ready') return children(state.content);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {state.status === 'loading' ? (
        <ActivityIndicator accessibilityLabel={t.loading} color={brand.coral} size="large" />
      ) : (
        <>
          <AppText style={styles.message}>{t.failed}</AppText>
          <Pressable accessibilityRole="button" onPress={reload} style={styles.button}>
            <AppText variant="strong" color={brand.onTeal}>
              {t.retry}
            </AppText>
          </Pressable>
        </>
      )}
    </View>
  );
}

// A note above content that was saved earlier, while there is no connection.
export function OfflineNote() {
  const { state } = useContent();
  const t = useT().content;
  const colors = useColors();

  if (state.status !== 'ready' || !state.offline) return null;

  return (
    <View accessibilityRole="alert" style={[styles.note, { backgroundColor: colors.card }]}>
      <AppText variant="soft">{t.offline}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, padding: GUTTER },
  message: { textAlign: 'center' },
  button: {
    minHeight: 48,
    paddingHorizontal: 24,
    borderRadius: 24,
    justifyContent: 'center',
    backgroundColor: brand.teal,
  },
  note: { marginHorizontal: GUTTER, marginTop: 16, padding: 12, borderRadius: 12 },
});
