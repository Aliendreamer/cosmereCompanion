import { useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { type Strings, useT } from '@/i18n';
import type { RuleItem } from '@/rules/library';
import { labelOf } from '@/rules/words';
import { GUTTER, useColors } from '@/theme';

type Props = {
  item: RuleItem;
  // What it is, or where it stands.
  lead?: string;
  showWorld: boolean;
};

// One entry in a list, with what tells it apart from others of the same name.
export function RuleRow({ item, lead, showWorld }: Props) {
  const router = useRouter();
  const t = useT();
  const { line } = useColors();
  const details = [lead, showWorld && worldOf(t, item), eraOf(t, item)].filter(Boolean);

  return (
    <Pressable
      testID="rule-row"
      accessibilityRole="button"
      accessibilityLabel={[item.name, ...details].join(', ')}
      onPress={() => router.push({ pathname: '/rule/[id]', params: { id: item.id } })}
      style={[styles.row, { borderColor: line }]}
    >
      <AppText variant="item">{item.name}</AppText>
      {details.length > 0 && <AppText variant="soft">{details.join(' · ')}</AppText>}
    </Pressable>
  );
}

// The name of its kind, made from the kind itself when this version of the app does not know it.
export function kindOf({ rules }: Strings, kind: string): string {
  return (rules.kinds as Record<string, string>)[kind] ?? labelOf(kind);
}

export function worldOf({ rules }: Strings, { world }: RuleItem): string | undefined {
  return world && rules.worlds[world];
}

export function eraOf({ rules }: Strings, { era }: RuleItem): string | undefined {
  return era && rules.era(era);
}

const styles = StyleSheet.create({
  row: {
    minHeight: 48,
    justifyContent: 'center',
    gap: 2,
    marginHorizontal: GUTTER,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
