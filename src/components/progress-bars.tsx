import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import type { Progress } from '@/content/types';
import { brand, useColors } from '@/theme';

export function ProgressBars({ projects }: Pick<Progress, 'projects'>) {
  const colors = useColors();

  return (
    <View style={styles.list}>
      {projects.map(({ name, percent }) => (
        <View
          key={name}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={name}
          accessibilityValue={{ min: 0, max: 100, now: percent }}
        >
          <View style={styles.label}>
            <AppText variant="strong" style={styles.name}>
              {name}
            </AppText>
            <AppText variant="strong">{`${percent}%`}</AppText>
          </View>
          <View style={[styles.track, { backgroundColor: colors.card }]}>
            <View style={[styles.fill, { width: `${percent}%` }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 14 },
  label: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  name: { flexShrink: 1 },
  track: { height: 10, marginTop: 5, borderRadius: 5, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5, backgroundColor: brand.accent },
});
