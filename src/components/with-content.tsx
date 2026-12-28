import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Waiting } from '@/components/waiting';
import { useContent } from '@/content/provider';
import type { Content } from '@/content/source';
import { useT } from '@/i18n';
import { GUTTER, useColors } from '@/theme';

// Shows its children once there is content, and explains what is wrong when there is none.
export function WithContent({ children }: { children: (content: Content) => ReactNode }) {
  const { state, reload } = useContent();
  const t = useT().content;

  if (state.status === 'ready') return children(state.content);
  if (state.status === 'loading') return <Waiting />;

  return (
    <Waiting message={t.failed}>
      <Button label={t.retry} onPress={reload} />
    </Waiting>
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
  note: { marginHorizontal: GUTTER, marginTop: 16, padding: 12, borderRadius: 12 },
});
