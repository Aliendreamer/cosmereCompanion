import { useMemo, useState } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { BackButton } from '@/components/back-button';
import { Chips } from '@/components/choice';
import { kindOf, RuleRow } from '@/components/rule-row';
import { useT } from '@/i18n';
import type { GroupId } from '@/rules/groups';
import { booksIn, type Library, listGroup } from '@/rules/library';
import { useRules } from '@/rules/provider';
import { GUTTER, useColors } from '@/theme';

type Props = { group: GroupId; library: Library };

export function RuleGroupScreen({ group, library }: Props) {
  const { world } = useRules();
  const { top } = useSafeAreaInsets();
  const t = useT();
  const colors = useColors();
  // General rules are read one book at a time.
  const books = useMemo(
    () => (group === 'rules' ? booksIn(library, world) : []),
    [group, library, world],
  );
  const [picked, setPicked] = useState<string>();
  const book = picked ?? books[0]?.id;
  const sections = useMemo(
    () =>
      listGroup(library, group, world, book).map(({ title, kind, items }) => ({
        title: kind ? kindOf(t, kind) : title,
        data: items,
      })),
    [library, group, world, book, t],
  );

  return (
    <View style={[styles.screen, { paddingTop: top + 8, backgroundColor: colors.background }]}>
      <View style={styles.inset}>
        <BackButton home="/rules" color={colors.link} />
        <AppText variant="title">{t.rules.groups[group]}</AppText>
      </View>
      {books.length > 1 && (
        <View>
          <Chips
            value={book ?? ''}
            onChange={setPicked}
            options={books.map(({ id, title }) => ({ value: id, label: title }))}
          />
        </View>
      )}
      <SectionList
        // Each book starts at the top.
        key={book}
        sections={sections}
        keyExtractor={({ id }) => id}
        stickySectionHeadersEnabled
        contentContainerStyle={styles.list}
        renderSectionHeader={({ section: { title } }) =>
          title ? (
            <AppText
              variant="heading"
              style={[styles.heading, { backgroundColor: colors.background }]}
            >
              {title}
            </AppText>
          ) : null
        }
        renderItem={({ item }) =>
          group === 'rules' ? (
            <RuleRow item={item} lead={item.place.slice(1).join(' › ')} showWorld={false} />
          ) : (
            <RuleRow item={item} showWorld={world === 'all'} />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, gap: 12 },
  inset: { paddingHorizontal: GUTTER },
  list: { paddingBottom: 32 },
  heading: { paddingHorizontal: GUTTER, paddingTop: 14, paddingBottom: 6 },
});
