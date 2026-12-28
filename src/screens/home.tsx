import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { ExternalLink } from '@/components/external-link';
import { NewsRow } from '@/components/news-row';
import { ProgressBars } from '@/components/progress-bars';
import { Tag } from '@/components/tag';
import { useLightStatusBar } from '@/components/use-light-status-bar';
import { OfflineNote } from '@/components/with-content';
import { bookTitle, seriesFullness, newestFirst } from '@/content/catalog';
import { formatDate, formatRelease, nextRelease, today } from '@/content/release';
import type { Content } from '@/content/source';
import type { Book } from '@/content/types';
import { useLanguage, useT } from '@/i18n';
import { OFFICIAL_SITES } from '@/links';
import { brand, GUTTER, useColors } from '@/theme';
import { groundColor, sceneSvg } from '@/worlds/scene';

// Darkens the lower part of the scene, so the text on it stays readable.
const SHADE =
  '<svg viewBox="0 0 10 10" preserveAspectRatio="none"><defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">' +
  '<stop offset="0.35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.72"/>' +
  '</linearGradient></defs><rect width="10" height="10" fill="url(#shade)"/></svg>';

export function HomeScreen({ content }: { content: Content }) {
  useLightStatusBar();
  const router = useRouter();
  const { language } = useLanguage();
  const t = useT().home;
  const colors = useColors();
  const next = nextRelease(content.books, today());

  return (
    <ScrollView style={{ backgroundColor: colors.background }}>
      {next ? <NextRelease book={next} books={content.books} /> : <TopSpace />}
      <OfflineNote />
      <View style={styles.section}>
        <View style={styles.heading}>
          <AppText variant="heading" style={styles.headingText}>
            {t.progress}
          </AppText>
          <ExternalLink label={t.live} url={OFFICIAL_SITES.sanderson} />
        </View>
        <ProgressBars projects={content.progress.projects} />
        <AppText variant="soft">
          {t.checked(formatDate(content.progress.checkedOn, language))}
        </AppText>
      </View>
      <View style={styles.section}>
        <View style={styles.heading}>
          <AppText variant="heading" style={styles.headingText}>
            {t.latest}
          </AppText>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.navigate('/news')}
            style={styles.all}
          >
            <AppText variant="strong" color={colors.link} style={styles.underline}>
              {t.all}
            </AppText>
          </Pressable>
        </View>
        <View>
          {newestFirst(content.news)
            .slice(0, 3)
            .map((item) => (
              <NewsRow key={item.url} item={item} />
            ))}
        </View>
      </View>
    </ScrollView>
  );
}

function TopSpace() {
  return <View style={{ height: useSafeAreaInsets().top }} />;
}

function NextRelease({ book, books }: { book: Book; books: Book[] }) {
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const { language } = useLanguage();
  const t = useT().home;
  const title = bookTitle(book, language);
  const release = formatRelease(book.release, language);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t.next}: ${title}, ${release}`}
      onPress={() => router.push({ pathname: '/book/[id]', params: { id: book.id } })}
      style={[styles.hero, { paddingTop: top, backgroundColor: groundColor(book.world) }]}
    >
      <View style={StyleSheet.absoluteFill}>
        <SvgXml
          xml={sceneSvg(book.world, seriesFullness(book, books))}
          width="100%"
          height="100%"
        />
      </View>
      <View style={StyleSheet.absoluteFill}>
        <SvgXml xml={SHADE} width="100%" height="100%" />
      </View>
      <AppText color={brand.onTeal}>{t.next}</AppText>
      <AppText variant="title" color={brand.onTeal}>
        {title}
      </AppText>
      <Tag label={release} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: { minHeight: 320, justifyContent: 'flex-end', gap: 6, padding: GUTTER, overflow: 'hidden' },
  section: { gap: 12, paddingHorizontal: GUTTER, paddingVertical: 20 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  headingText: { flexShrink: 1 },
  all: { minHeight: 44, justifyContent: 'center' },
  underline: { textDecorationLine: 'underline' },
});
