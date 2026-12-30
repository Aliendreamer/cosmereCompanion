import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { type StyleProp, StyleSheet, type TextStyle, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { RuleTable } from '@/components/rule-table';
import { blocksOf, symbolsIn, type TextPart } from '@/rules/blocks';
import type { RuleValue } from '@/rules/types';
import { GUTTER, useColors } from '@/theme';

// The paragraphs and tables of a text.
export function Blocks({ text, style }: { text: string; style?: StyleProp<TextStyle> }) {
  return blocksOf(text).map((block, index) =>
    block.type === 'table' ? (
      <RuleTable key={index} rows={block.rows} />
    ) : (
      <AppText key={index} style={style}>
        <Parts parts={block.parts} />
      </AppText>
    ),
  );
}

// Text with its symbols as small badges.
export function Parts({ parts }: { parts: TextPart[] }) {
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

// Rows of a label and its words.
export function Values({ values }: { values: RuleValue[] }) {
  return (
    <Card>
      {values.map((value) => (
        <Value key={value.label} value={value} />
      ))}
    </Card>
  );
}

function Value({ value: { label, parts } }: { value: RuleValue }) {
  const hasLinks = parts.some(({ to }) => to);
  // Read out as one, unless there are links to reach inside.
  const spoken = !hasLinks && {
    accessible: true,
    accessibilityLabel: `${label}, ${parts.map(({ text }) => text).join('')}`,
  };

  return (
    <View {...spoken} style={styles.value}>
      <AppText variant="soft" style={styles.label}>
        {label}
      </AppText>
      <AppText style={[styles.parts, hasLinks && styles.links]}>
        {parts.map(({ text, to }, index) =>
          to ? <RuleLink key={index} to={to} text={text} /> : text,
        )}
      </AppText>
    </View>
  );
}

// A name that leads to its entry.
export function RuleLink({ to, text }: { to: string; text: string }) {
  const open = useOpenRule();
  const { link } = useColors();

  return (
    <AppText
      variant="strong"
      color={link}
      accessibilityRole="link"
      onPress={() => open(to)}
      style={[styles.links, styles.link]}
    >
      <Parts parts={symbolsIn(text)} />
    </AppText>
  );
}

export function useOpenRule(): (id: string) => void {
  const router = useRouter();
  return (id) => router.push({ pathname: '/rule/[id]', params: { id } });
}

export function Card({ children }: { children: ReactNode }) {
  const { card } = useColors();

  return <View style={[styles.card, { backgroundColor: card }]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: { gap: 10, marginHorizontal: GUTTER, padding: 16, borderRadius: 16 },
  value: { flexDirection: 'row', gap: 12 },
  label: { flex: 2, lineHeight: 23 },
  parts: { flex: 5 },
  // Room for a finger between the lines.
  links: { lineHeight: 34 },
  link: { textDecorationLine: 'underline' },
});
