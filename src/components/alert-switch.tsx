import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Switch, View } from 'react-native';

import type { Choice } from '@/alerts/following';
import { type AlertProblem, useAlerts } from '@/alerts/provider';
import { AppText } from '@/components/app-text';
import { useT } from '@/i18n';
import { brand, GUTTER, useColors } from '@/theme';

type Props = { choice: Choice; label: string };

export function AlertSwitch({ choice, label }: Props) {
  const { isOn, turn } = useAlerts();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<AlertProblem>();
  const colors = useColors();
  const t = useT().remind;

  const change = async (on: boolean) => {
    setBusy(true);
    setProblem(undefined);
    setProblem(await turn(choice, on));
    setBusy(false);
  };

  return (
    <View style={styles.block}>
      <View style={[styles.row, { borderColor: colors.line }]}>
        <View style={styles.text}>
          <AppText variant="strong">{label}</AppText>
          <AppText variant="soft">{t.when}</AppText>
        </View>
        <Switch
          accessibilityLabel={label}
          value={isOn(choice)}
          onValueChange={change}
          disabled={busy}
          trackColor={{ false: colors.line, true: brand.accent }}
          thumbColor="#ffffff"
        />
      </View>
      {problem && (
        <View accessibilityRole="alert">
          <AppText variant="soft">{t[problem]}</AppText>
        </View>
      )}
      {problem === 'refused' && (
        <Pressable
          accessibilityRole="button"
          onPress={() => Linking.openSettings()}
          style={styles.link}
        >
          <AppText variant="strong" color={colors.link}>
            {t.openSettings}
          </AppText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: 8, marginHorizontal: GUTTER },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 56,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  text: { flex: 1, gap: 2 },
  link: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
});
