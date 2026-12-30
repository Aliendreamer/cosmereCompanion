import { useRouter } from 'expo-router';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Segments } from '@/components/choice';
import { kindOf, RuleRow } from '@/components/rule-row';
import { SearchField } from '@/components/search-field';
import { Tiles } from '@/components/tiles';
import { useT } from '@/i18n';
import { groupsIn, type Library, searchRules } from '@/rules/library';
import { useRules } from '@/rules/provider';
import { GUTTER, useColors } from '@/theme';

export function RulesScreen({ library }: { library: Library }) {
  const [query, setQuery] = useState('');
  const { world, setWorld } = useRules();
  const { top } = useSafeAreaInsets();
  const t = useT();
  const colors = useColors();

  return (
    <View style={[styles.screen, { paddingTop: top + 24, backgroundColor: colors.background }]}>
      <AppText variant="title" style={styles.inset}>
        {t.tabs.rules}
      </AppText>
      <SearchField label={t.rules.search} value={query} onChange={setQuery} />
      <Segments
        value={world}
        onChange={setWorld}
        options={(['all', 'stormlight', 'mistborn'] as const).map((value) => ({
          value,
          label: t.rules.worlds[value],
        }))}
      />
      {query.trim() ? (
        <Results library={library} query={query.trim()} />
      ) : (
        <Groups library={library} />
      )}
    </View>
  );
}

function Groups({ library }: { library: Library }) {
  const router = useRouter();
  const { world } = useRules();
  const t = useT().rules;
  const groups = useMemo(() => groupsIn(library, world), [library, world]);

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.groups}>
      <Tiles
        options={groups.map((group) => ({ value: group, label: t.groups[group] }))}
        onPress={(group) => router.push({ pathname: '/rules/[group]', params: { group } })}
      />
    </ScrollView>
  );
}

function Results({ library, query }: { library: Library; query: string }) {
  const { world } = useRules();
  const t = useT();
  const list = useRef<FlatList>(null);
  // Typing stays smooth while the search runs behind it.
  const wanted = useDeferredValue(query);
  const found = useMemo(() => searchRules(library, wanted, world), [library, wanted, world]);

  // Each search starts at the top.
  useEffect(() => {
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [found]);

  if (found.length === 0) {
    return (
      <AppText style={styles.inset}>
        {world === 'all'
          ? t.rules.nothing(wanted)
          : t.rules.nothingIn(wanted, t.rules.worlds[world])}
      </AppText>
    );
  }

  return (
    <FlatList
      ref={list}
      data={found}
      keyExtractor={({ id }) => id}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.results}
      renderItem={({ item }) => (
        <RuleRow item={item} lead={kindOf(t, item.kind)} showWorld={world === 'all'} />
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, gap: 14 },
  inset: { paddingHorizontal: GUTTER },
  groups: { paddingBottom: 24 },
  results: { paddingBottom: 24 },
});
