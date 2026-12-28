import { type Href, useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { useT } from '@/i18n';

// Goes back, or to `home` when the page was opened with nothing behind it.
export function BackButton({ home, color }: { home: Href; color: string }) {
  const router = useRouter();
  const { back } = useT();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={back}
      onPress={() => (router.canGoBack() ? router.back() : router.replace(home))}
      style={styles.back}
    >
      <AppText variant="strong" color={color}>{`‹ ${back}`}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
});
