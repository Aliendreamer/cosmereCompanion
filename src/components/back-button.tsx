import { type Href, useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { useT } from '@/i18n';

type Props = { home: Href; color: string; onPress?: () => void };

// Goes back, or to `home` when the page was opened with nothing behind it.
export function useLeave(home: Href): () => void {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace(home));
}

// Leaves the page, unless `onPress` says otherwise.
export function BackButton({ home, color, onPress }: Props) {
  const leave = useLeave(home);
  const { back } = useT();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={back}
      onPress={onPress ?? leave}
      style={styles.back}
    >
      <AppText variant="strong" color={color}>{`‹ ${back}`}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
});
