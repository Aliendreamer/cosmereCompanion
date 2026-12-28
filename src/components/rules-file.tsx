import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { formatDate } from '@/content/release';
import { useLanguage, useT } from '@/i18n';
import type { RulesProblem } from '@/rules/file';
import { useRules } from '@/rules/provider';
import { GUTTER, useColors } from '@/theme';

// The part of Settings that opens, replaces and removes the rules file.
export function RulesFilePart() {
  const [problem, setProblem] = useState<RulesProblem | null>(null);
  const [busy, setBusy] = useState(false);
  const { summary, open, remove } = useRules();
  const { language } = useLanguage();
  const t = useT().rules.file;
  const colors = useColors();

  const pick = async () => {
    setBusy(true);
    setProblem(null);
    setProblem(await open());
    setBusy(false);
  };

  const askToRemove = () =>
    Alert.alert(t.remove, t.removeAsk, [
      { text: t.cancel, style: 'cancel' },
      { text: t.removeYes, style: 'destructive', onPress: remove },
    ]);

  return (
    <View style={styles.part}>
      <AppText variant="heading">{t.title}</AppText>
      <AppText>
        {summary ? t.about(summary.count, formatDate(summary.madeOn, language)) : t.hint}
      </AppText>
      {problem && (
        <View accessibilityRole="alert" style={[styles.problem, { backgroundColor: colors.card }]}>
          <AppText>{t.problems[problem]}</AppText>
        </View>
      )}
      <Button
        label={summary ? t.openNewer : t.open}
        disabled={busy}
        onPress={pick}
        style={styles.open}
      />
      {summary && !summary.builtIn && (
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={askToRemove}
          style={styles.remove}
        >
          <AppText variant="strong" color={colors.link}>
            {t.remove}
          </AppText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  part: { gap: 10, paddingHorizontal: GUTTER },
  problem: { padding: 12, borderRadius: 12 },
  open: { alignSelf: 'flex-start' },
  remove: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
});
