import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Chips, Segments } from '@/components/choice';
import { Cover } from '@/components/cover';
import { OfflineNote } from '@/components/with-content';
import {
  type BookOrder,
  type BookSection,
  bookTitle,
  groupBooks,
  seriesFullness,
  seriesTitle,
} from '@/content/catalog';
import { formatRelease, isOut, today } from '@/content/release';
import type { Content } from '@/content/source';
import type { Book, Universe } from '@/content/types';
import { useLanguage, useT } from '@/i18n';
import { getBookOrder, saveBookOrder } from '@/storage/prefs';
import { GUTTER, useColors } from '@/theme';

type Filter = Universe | 'all';

export function BooksScreen({ content: { books } }: { content: Content }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [when, setWhen] = useState<'out' | 'coming'>('out');
  const [order, setOrder] = useBookOrder();
  const { top } = useSafeAreaInsets();
  const t = useT();
  const colors = useColors();
  const day = today();

  const shown = books.filter(
    (book) =>
      (filter === 'all' || book.universe === filter) &&
      isOut(book.release, day) === (when === 'out'),
  );
  // What is coming is read by date: its place in the reading order says little yet.
  const groups = groupBooks(shown, when === 'out' ? order : 'published');
  const asRows = when === 'coming' || order === 'published';

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.screen, { paddingTop: top + 24 }]}
    >
      <AppText variant="title" style={styles.inset}>
        {t.tabs.books}
      </AppText>
      <OfflineNote />
      <Chips
        value={filter}
        onChange={setFilter}
        options={(['all', 'cosmere', 'cytoverse', 'other'] as const).map((value) => ({
          value,
          label: t.books.universes[value],
        }))}
      />
      <Segments
        value={when}
        onChange={setWhen}
        options={[
          { value: 'out', label: t.books.out },
          { value: 'coming', label: t.books.coming },
        ]}
      />
      {when === 'out' && (
        <Chips
          value={order}
          onChange={setOrder}
          options={(['reading', 'published'] as const).map((value) => ({
            value,
            label: t.books.order[value],
          }))}
        />
      )}
      {groups.length === 0 && <AppText style={styles.inset}>{t.books.none}</AppText>}
      {groups.map(({ universe, sections }) => (
        <View key={universe} style={styles.group}>
          <AppText variant="heading" style={[styles.inset, styles.universe]}>
            {t.books.universes[universe]}
          </AppText>
          {sections.map((section) =>
            asRows ? (
              <Rows key="rows" books={section.books} all={books} />
            ) : (
              <Shelf key={section.series ?? 'standalone'} section={section} all={books} />
            ),
          )}
        </View>
      ))}
    </ScrollView>
  );
}

function useBookOrder() {
  const [order, setOrder] = useState<BookOrder>('reading');

  // Reads the saved order from the phone's storage, once.
  useEffect(() => {
    getBookOrder().then(setOrder, () => {});
  }, []);

  const choose = (next: BookOrder) => {
    setOrder(next);
    saveBookOrder(next).catch(() => {});
  };
  return [order, choose] as const;
}

// One series as a shelf of covers.
function Shelf({ section, all }: { section: BookSection; all: Book[] }) {
  const { language } = useLanguage();
  const t = useT().books;

  return (
    <View style={styles.shelf}>
      <AppText variant="strong" style={styles.inset}>
        {(section.books[0] && seriesTitle(section.books[0], language)) ?? t.standalone}
      </AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.covers}
      >
        {section.books.map((book) => (
          <BookButton key={book.id} book={book}>
            {(title, release) => (
              <View style={styles.onShelf}>
                <Cover
                  title={title}
                  world={book.world}
                  fullness={seriesFullness(book, all)}
                  width={112}
                />
                <AppText variant="soft">{release.match(/\d{4}/)?.[0]}</AppText>
              </View>
            )}
          </BookButton>
        ))}
      </ScrollView>
    </View>
  );
}

function Rows({ books, all }: { books: Book[]; all: Book[] }) {
  const { language } = useLanguage();
  const { line } = useColors();

  return books.map((book) => (
    <BookButton key={book.id} book={book}>
      {(title, release) => (
        <View style={[styles.row, { borderColor: line }]}>
          <Cover title={title} world={book.world} fullness={seriesFullness(book, all)} width={58} />
          <View style={styles.rowText}>
            <AppText variant="item">{title}</AppText>
            <AppText variant="soft">
              {[seriesTitle(book, language), release].filter(Boolean).join(' · ')}
            </AppText>
          </View>
        </View>
      )}
    </BookButton>
  ));
}

type BookButtonProps = {
  book: Book;
  children: (title: string, release: string) => React.ReactNode;
};

function BookButton({ book, children }: BookButtonProps) {
  const router = useRouter();
  const { language } = useLanguage();
  const title = bookTitle(book, language);
  const release = formatRelease(book.release, language);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, seriesTitle(book, language), release].filter(Boolean).join(', ')}
      onPress={() => router.push({ pathname: '/book/[id]', params: { id: book.id } })}
    >
      {children(title, release)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { gap: 14, paddingBottom: 24 },
  inset: { paddingHorizontal: GUTTER },
  group: { gap: 14, marginTop: 8 },
  universe: { fontSize: 26, lineHeight: 32 },
  shelf: { gap: 10 },
  covers: { gap: 12, paddingHorizontal: GUTTER },
  onShelf: { gap: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginHorizontal: GUTTER,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowText: { flex: 1, gap: 2 },
});
