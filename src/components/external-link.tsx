import { Linking, Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { useColors } from '@/theme';

type Props = { label: string; url: string };

export function ExternalLink({ label, url }: Props) {
  const { link } = useColors();

  return (
    <Pressable accessibilityRole="link" onPress={() => Linking.openURL(url)} style={styles.link}>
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
