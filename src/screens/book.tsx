import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';

import { AlertSwitch } from '@/components/alert-switch';
import { AppText } from '@/components/app-text';
import { BackButton } from '@/components/back-button';
import { Chips } from '@/components/choice';
import { Cover } from '@/components/cover';
import { ExternalLink } from '@/components/external-link';
import { Tag } from '@/components/tag';
import { TextLink } from '@/components/text-link';
import { useLightStatusBar } from '@/components/use-light-status-bar';
import { bookTitle, seriesFullness, seriesTitle } from '@/content/catalog';
import { formatRelease, isOut, today } from '@/content/release';
import { source, type Content } from '@/content/source';
import type { Book, Edition } from '@/content/types';
import { type Strings, useLanguage, useT } from '@/i18n';
import { brand, GUTTER, useColors } from '@/theme';
import { wordsFor } from '@/wiki/pages';
import { groundColor, weatherSvg } from '@/worlds/scene';

type Props = { id: string; content: Content };

export function BookScreen({ id, content: { books } }: Props) {
  useLightStatusBar();
  const colors = useColors();
  const { book: t, remind } = useT();
  const book = books.find((candidate) => candidate.id === id);
  const isComing = book && !isOut(book.release, today());

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.screen}
    >
      <Top book={book} books={books} />
      {book ? (
        <>
          {isComing && <AlertSwitch choice={{ bookId: book.id }} label={remind.book} />}
          {isComing && 'source' in book.release && book.release.source && (
            <View style={styles.inset}>
              <ExternalLink label={t.source} url={book.release.source} />
            </View>
          )}
          <WikiLink book={book} />
          <Editions key={book.id} bookId={book.id} />
        </>
      ) : (
        <AppText style={styles.inset}>{t.missing}</AppText>
      )}
    </ScrollView>
  );
}

function WikiLink({ book }: { book: Book }) {
  const router = useRouter();
  const { book: t } = useT();
  const words = wordsFor(book);

  if (!words) return null;
  return (
    <View style={styles.inset}>
      <TextLink
        label={t.wiki}
        onPress={() => router.push({ pathname: '/wiki/[words]', params: { words } })}
      />
    </View>
  );
}

// The top of the page, in the colours and weather of the book's world.
function Top({ book, books }: { book?: Book; books: Book[] }) {
  const { top } = useSafeAreaInsets();
  const { language } = useLanguage();
  const t = useT();
  const title = book && bookTitle(book, language);

  return (
    <View
      style={[
        styles.top,
        { paddingTop: top + 8, backgroundColor: book ? groundColor(book.world) : brand.main },
      ]}
    >
      {book && (
        <View style={styles.weather}>
          <SvgXml xml={weatherSvg(book.world)} width="100%" height="100%" />
        </View>
      )}
      <BackButton home="/books" color={brand.onMain} />
      {book && title && (
        <View style={styles.summary}>
          <Cover
            title={title}
            world={book.world}
            fullness={seriesFullness(book, books)}
            width={132}
          />
          <View style={styles.summaryText}>
            <AppText color={brand.onMain}>
              {seriesTitle(book, language) ?? t.books.standalone}
            </AppText>
            <AppText variant="title" color={brand.onMain} style={styles.name}>
              {title}
            </AppText>
            {title !== book.title && <AppText color={brand.onMain}>{book.title}</AppText>}
            <Tag label={formatRelease(book.release, language)} />
          </View>
        </View>
      )}
    </View>
  );
}

function Editions({ bookId }: { bookId: string }) {
  const [editions, setEditions] = useState<Edition[] | 'loading' | 'failed'>('loading');
  const [language, setLanguage] = useState('all');
  const t = useT();
  const { line } = useColors();

  // Loads the editions of this book from the content source.
  useEffect(() => {
    let current = true;
    source.editions(bookId).then(
      (loaded) => current && setEditions(loaded),
      () => current && setEditions('failed'),
    );
    return () => {
      current = false;
    };
  }, [bookId]);

  if (editions === 'loading') {
    return <ActivityIndicator accessibilityLabel={t.content.loading} color={brand.accent} />;
  }

  const languages =
    editions === 'failed'
      ? []
      : [...new Set(editions.flatMap((edition) => edition.language ?? []))].sort((a, b) =>
          languageName(t, a).localeCompare(languageName(t, b)),
        );

  return (
    <View style={styles.editions}>
      <AppText variant="heading" style={styles.inset}>
        {t.book.editions}
      </AppText>
      {editions === 'failed' && <AppText style={styles.inset}>{t.book.editionsFailed}</AppText>}
      {editions.length === 0 && <AppText style={styles.inset}>{t.book.noEditions}</AppText>}
      {languages.length > 1 && (
        <Chips
          value={language}
          onChange={setLanguage}
          options={[
            { value: 'all', label: t.book.allLanguages },
            ...languages.map((code) => ({ value: code, label: languageName(t, code) })),
          ]}
        />
      )}
      {editions !== 'failed' &&
        editions
          .filter((edition) => language === 'all' || edition.language === language)
          .map((edition) => (
            <View key={edition.id} style={[styles.edition, { borderColor: line }]}>
              <AppText variant="strong">
                {edition.format ? t.book.formats[edition.format] : t.book.edition}
              </AppText>
              <AppText variant="soft">
                {[
                  edition.publisher,
                  edition.language && languageName(t, edition.language),
                  edition.year,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </AppText>
            </View>
          ))}
    </View>
  );
}

function languageName({ languages }: Strings, code: string): string {
  return languages[code as keyof Strings['languages']] ?? code.toUpperCase();
}

const styles = StyleSheet.create({
  screen: { gap: 16, paddingBottom: 32 },
  inset: { paddingHorizontal: GUTTER },
  top: { gap: 6, paddingHorizontal: GUTTER, paddingBottom: 24, overflow: 'hidden' },
  weather: { ...StyleSheet.absoluteFill, opacity: 0.4 },
  summary: { flexDirection: 'row', alignItems: 'flex-end', gap: 18 },
  summaryText: { flex: 1, gap: 6 },
  name: { fontSize: 28, lineHeight: 33 },
  editions: { gap: 12 },
  edition: {
    gap: 2,
    marginHorizontal: GUTTER,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
