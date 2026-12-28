import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { GUTTER, useColors } from '@/theme';

// About what a letter takes, and the narrowest and widest a column gets; longer cells wrap.
const LETTER = 8.5;
const PADDING = 10;
const NARROWEST = 56;
const WIDEST = 240;

// A table that scrolls sideways when it is wider than the screen. A screen reader reads it row by row.
export function RuleTable({ rows }: { rows: string[][] }) {
  const { fontScale } = useWindowDimensions();
  const { card, line } = useColors();
  const columns = Math.max(...rows.map((row) => row.length));
  const widths = Array.from({ length: columns }, (_, column) => {
    const longest = Math.max(...rows.map((row) => row[column]?.length ?? 0));
    const width = longest * LETTER + 2 * PADDING;
    return Math.min(WIDEST, Math.max(NARROWEST, width)) * fontScale;
  });

  return (
    <ScrollView testID="rule-table" horizontal contentContainerStyle={styles.table}>
      <View>
        {rows.map((row, index) => (
          <View
            key={index}
            accessible
            accessibilityLabel={row.filter(Boolean).join(', ')}
            style={[styles.row, { borderColor: line }, index === 0 && { backgroundColor: card }]}
          >
            {row.map((cell, column) => (
              <AppText
                key={column}
                variant={index === 0 ? 'strong' : 'body'}
                style={[styles.cell, { width: widths[column] }]}
              >
                {cell}
              </AppText>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  table: { paddingHorizontal: GUTTER },
  row: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth },
  cell: { paddingHorizontal: PADDING, paddingVertical: 8 },
});
