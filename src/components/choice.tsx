import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { brand, GUTTER, useColors } from '@/theme';

type Props<Value extends string> = {
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
};

// Pick one of a few, as a row of chips that scrolls when it does not fit.
export function Chips<Value extends string>({ options, value, onChange }: Props<Value>) {
  const colors = useColors();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chips}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[styles.chip, { backgroundColor: selected ? brand.teal : colors.card }]}
          >
            <AppText variant="strong" color={selected ? brand.onTeal : undefined}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

// Pick one of two or three that always fit, side by side in one bar.
export function Segments<Value extends string>({ options, value, onChange }: Props<Value>) {
  const colors = useColors();

  return (
    <View style={[styles.bar, { backgroundColor: colors.card }]}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[styles.segment, selected && { backgroundColor: colors.background }]}
          >
            <AppText variant="strong" color={selected ? colors.link : undefined}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { gap: 8, paddingHorizontal: GUTTER },
  chip: { minHeight: 44, paddingHorizontal: 15, borderRadius: 22, justifyContent: 'center' },
  bar: { flexDirection: 'row', marginHorizontal: GUTTER, padding: 4, borderRadius: 14 },
  segment: {
    flex: 1,
    minHeight: 44,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
