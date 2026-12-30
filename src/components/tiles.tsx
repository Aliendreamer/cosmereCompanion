import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { GUTTER, useColors } from '@/theme';

type Props<Value extends string> = {
  options: { value: Value; label: string }[];
  onPress: (value: Value) => void;
};

// Places to go to, two in a row.
export function Tiles<Value extends string>({ options, onPress }: Props<Value>) {
  const colors = useColors();

  return (
    <View style={styles.tiles}>
      {options.map(({ value, label }) => (
        <Pressable
          key={value}
          accessibilityRole="button"
          onPress={() => onPress(value)}
          style={[styles.tile, { backgroundColor: colors.card }]}
        >
          <AppText variant="item">{label}</AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: GUTTER },
  tile: {
    flexBasis: '45%',
    flexGrow: 1,
    minHeight: 64,
    padding: 14,
    borderRadius: 16,
    justifyContent: 'center',
  },
});
