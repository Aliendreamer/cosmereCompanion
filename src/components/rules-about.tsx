import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { formatDate } from '@/content/release';
import { useLanguage, useT } from '@/i18n';
import { useRules } from '@/rules/provider';
import { GUTTER } from '@/theme';

// The part of Settings that tells which rules are on the phone.
export function RulesAbout() {
  const { summary } = useRules();
  const { language } = useLanguage();
  const t = useT().rules;

  if (!summary) return null;
  return (
    <View style={styles.part}>
      <AppText variant="heading">{t.title}</AppText>
      <AppText>{t.about(summary.count, formatDate(summary.madeOn, language))}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({ part: { gap: 10, paddingHorizontal: GUTTER } });
