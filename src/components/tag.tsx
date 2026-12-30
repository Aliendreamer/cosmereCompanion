import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { brand } from '@/theme';

export function Tag({ label }: { label: string }) {
  return (
    <View style={styles.tag}>
      <AppText variant="strong" color={brand.onAccent} style={styles.label}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 11,
    paddingVertical: 3,
    borderRadius: 20,
    backgroundColor: brand.accent,
  },
  label: { fontSize: 14, lineHeight: 20 },
});
