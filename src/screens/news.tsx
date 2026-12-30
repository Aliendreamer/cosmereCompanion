import { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { NewsRow } from '@/components/news-row';
import { OfflineNote } from '@/components/with-content';
import { newestFirst } from '@/content/catalog';
import { useContent } from '@/content/provider';
import type { Content } from '@/content/source';
import { useT } from '@/i18n';
import { brand, GUTTER, useColors } from '@/theme';

export function NewsScreen({ content }: { content: Content }) {
  const { reload } = useContent();
  const [refreshing, setRefreshing] = useState(false);
  const { top } = useSafeAreaInsets();
  const t = useT();
  const colors = useColors();

  const refresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  return (
    <FlatList
      testID="news-list"
      data={newestFirst(content.news)}
      keyExtractor={({ url }) => url}
      renderItem={({ item }) => <NewsRow item={item} />}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[brand.main]} />
      }
      ListHeaderComponent={
        <>
          <AppText variant="title">{t.tabs.news}</AppText>
          <OfflineNote />
        </>
      }
      ListEmptyComponent={<AppText>{t.news.empty}</AppText>}
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.list, { paddingTop: top + 24 }]}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: GUTTER, paddingBottom: 24, gap: 4 },
});
