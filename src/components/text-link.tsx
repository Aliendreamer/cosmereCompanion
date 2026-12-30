import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { useColors } from '@/theme';

type Props = { label: string; onPress: () => void };

export function TextLink({ label, onPress }: Props) {
  const { link } = useColors();

  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={styles.link}>
      <AppText variant="strong" color={link} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  label: { textDecorationLine: 'underline' },
});
