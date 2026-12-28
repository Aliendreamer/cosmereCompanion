import { Pressable, StyleSheet, type ViewStyle } from 'react-native';

import { AppText } from '@/components/app-text';
import { brand } from '@/theme';

type Props = { label: string; onPress: () => void; disabled?: boolean; style?: ViewStyle };

// The main thing to do on a screen.
export function Button({ label, onPress, disabled, style }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, disabled && styles.disabled, style]}
    >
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
  disabled: { opacity: 0.5 },
});
