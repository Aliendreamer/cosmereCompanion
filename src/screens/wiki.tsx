import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { SearchField } from '@/components/search-field';
import { Tiles } from '@/components/tiles';
import { useT } from '@/i18n';
import { GUTTER, useColors } from '@/theme';
import { STARTS } from '@/wiki/pages';

export function WikiScreen() {
  const [query, setQuery] = useState('');
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const { tabs, wiki: t } = useT();
  const colors = useColors();
  const open = (words: string) => router.push({ pathname: '/wiki/[words]', params: { words } });
  const search = () => {
    const words = query.trim();
    if (words) open(words);
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.screen, { paddingTop: top + 24 }]}
      keyboardShouldPersistTaps="handled"
    >
      <AppText variant="title" style={styles.inset}>
        {tabs.wiki}
      </AppText>
      <SearchField label={t.search} value={query} onChange={setQuery} onSubmit={search} />
      <AppText variant="heading" style={styles.inset}>
        {t.start}
      </AppText>
      <Tiles
        options={STARTS.map(({ name, words }) => ({ value: words, label: t.starts[name] }))}
        onPress={open}
      />
      <AppText variant="soft" style={styles.inset}>
        {t.credit}
      </AppText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { gap: 14, paddingBottom: 24 },
  inset: { paddingHorizontal: GUTTER },
});
