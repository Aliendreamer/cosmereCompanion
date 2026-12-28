import { useRouter } from 'expo-router';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Segments } from '@/components/choice';
import { kindOf, RuleRow } from '@/components/rule-row';
import { useT } from '@/i18n';
import { groupsIn, type Library, searchRules } from '@/rules/library';
import { useRules } from '@/rules/provider';
import { fonts, GUTTER, useColors } from '@/theme';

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
      <TextInput
        accessibilityLabel={t.rules.search}
        placeholder={t.rules.search}
        placeholderTextColor={colors.soft}
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
        clearButtonMode="while-editing"
        returnKeyType="search"
        // The next search replaces the last one.
        selectTextOnFocus
        style={[styles.search, { backgroundColor: colors.card, color: colors.text }]}
      />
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
  const colors = useColors();
  const groups = useMemo(() => groupsIn(library, world), [library, world]);

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.groups}>
      {groups.map((group) => (
        <Pressable
          key={group}
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/rules/[group]', params: { group } })}
          style={[styles.group, { backgroundColor: colors.card }]}
        >
          <AppText variant="item">{t.groups[group]}</AppText>
        </Pressable>
      ))}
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
  search: {
    minHeight: 48,
    marginHorizontal: GUTTER,
    paddingHorizontal: 16,
    borderRadius: 14,
    fontFamily: fonts.body,
    fontSize: 16,
  },
  groups: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: GUTTER,
    paddingBottom: 24,
  },
  group: {
    flexBasis: '45%',
    flexGrow: 1,
    minHeight: 64,
    padding: 14,
    borderRadius: 16,
    justifyContent: 'center',
  },
  results: { paddingBottom: 24 },
});
