import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { brand } from '@/theme';

type Props = { label: string; onPress: () => void };

// The main thing to do on a screen.
export function Button({ label, onPress }: Props) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.button}>
      <AppText variant="strong" color={brand.onTeal}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: 24,
    borderRadius: 24,
    justifyContent: 'center',
    backgroundColor: brand.teal,
  },
});
