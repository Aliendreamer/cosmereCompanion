import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { BackButton } from '@/components/back-button';
import { eraOf, kindOf, worldOf } from '@/components/rule-row';
import { RuleTable } from '@/components/rule-table';
import { useT } from '@/i18n';
import { blocksOf, symbolsIn, type TextPart } from '@/rules/blocks';
import type { Library, RuleItem } from '@/rules/library';
import type { RuleValue } from '@/rules/types';
import { GUTTER, useColors } from '@/theme';

export function RuleScreen({ id, library }: { id: string; library: Library }) {
  const { top } = useSafeAreaInsets();
  const t = useT().rules;
  const colors = useColors();
  const item = library.byId.get(id);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.screen, { paddingTop: top + 8 }]}
    >
      <View style={styles.inset}>
        <BackButton home="/rules" color={colors.link} />
        {item ? <Heading item={item} /> : <AppText>{t.missing}</AppText>}
      </View>
      {item && <Entry item={item} />}
    </ScrollView>
  );
}

function Heading({ item }: { item: RuleItem }) {
  const t = useT();

  return (
    <>
      <AppText variant="title">{item.name}</AppText>
      <AppText variant="soft">
        {[kindOf(t, item.kind), worldOf(t, item), eraOf(t, item)].filter(Boolean).join(' · ')}
      </AppText>
    </>
  );
}

function Entry({ item }: { item: RuleItem }) {
  const t = useT().rules;
  const colors = useColors();
  const { flavour, values = [], asides = [] } = item;

  return (
    <>
      {flavour && (
        <AppText color={colors.soft} style={styles.inset}>
          {flavour}
        </AppText>
      )}
      {values.length > 0 && (
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          {values.map((value) => (
            <Value key={value.label} value={value} />
          ))}
        </View>
      )}
      {blocksOf(item.text).map((block, index) =>
        block.type === 'table' ? (
          <RuleTable key={index} rows={block.rows} />
        ) : (
          <Paragraph key={index} parts={block.parts} />
        ),
      )}
      {asides.map((aside, index) => (
        <View key={index} style={[styles.card, { backgroundColor: colors.card }]}>
          <AppText>
            <Parts parts={symbolsIn(aside)} />
          </AppText>
        </View>
      ))}
      <AppText variant="soft" style={styles.inset}>
        {t.source(item.bookTitle, item.page)}
      </AppText>
    </>
  );
}

function Value({ value: { label, parts } }: { value: RuleValue }) {
  const router = useRouter();
  const { link } = useColors();
  const hasLinks = parts.some(({ to }) => to);

  return (
    <View style={styles.value}>
      <AppText variant="soft" style={styles.label}>
        {label}
      </AppText>
      <AppText style={[styles.parts, hasLinks && styles.links]}>
        {parts.map(({ text, to }, index) =>
          to ? (
            <AppText
              key={index}
              variant="strong"
              color={link}
              accessibilityRole="link"
              onPress={() => router.push({ pathname: '/rule/[id]', params: { id: to } })}
              style={[styles.links, styles.link]}
            >
              {text}
            </AppText>
          ) : (
            text
          ),
        )}
      </AppText>
    </View>
  );
}

function Paragraph({ parts }: { parts: TextPart[] }) {
  return (
    <AppText style={styles.inset}>
      <Parts parts={parts} />
    </AppText>
  );
}

// Text with its symbols as small badges.
function Parts({ parts }: { parts: TextPart[] }) {
  const { card, link } = useColors();

  return parts.map(({ text, symbol }, index) =>
    symbol ? (
      <AppText key={index} variant="strong" color={link} style={{ backgroundColor: card }}>
        {text}
      </AppText>
    ) : (
      text
    ),
  );
}

const styles = StyleSheet.create({
  screen: { gap: 14, paddingBottom: 32 },
  inset: { paddingHorizontal: GUTTER },
  card: { gap: 10, marginHorizontal: GUTTER, padding: 16, borderRadius: 16 },
  value: { flexDirection: 'row', gap: 12 },
  label: { flex: 2, lineHeight: 23 },
  parts: { flex: 5 },
  // Room for a finger between the lines.
  links: { lineHeight: 34 },
  link: { textDecorationLine: 'underline' },
});
