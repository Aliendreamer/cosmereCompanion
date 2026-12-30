import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { BackButton } from '@/components/back-button';
import { eraOf, kindOf, worldOf } from '@/components/rule-row';
import { RuleSheet } from '@/components/rule-sheet';
import { Blocks, Card, Parts, Values } from '@/components/rule-text';
import { useT } from '@/i18n';
import { symbolsIn } from '@/rules/blocks';
import type { Library, RuleItem } from '@/rules/library';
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
        {[kindOf(t, item.kind), worldOf(t, item), eraOf(t, item), item.about]
          .filter(Boolean)
          .join(' · ')}
      </AppText>
    </>
  );
}

function Entry({ item }: { item: RuleItem }) {
  const t = useT().rules;
  const colors = useColors();
  const { flavour, values = [], sheet = [], asides = [] } = item;

  return (
    <>
      {flavour && (
        <AppText color={colors.soft} style={styles.inset}>
          {flavour}
        </AppText>
      )}
      {values.length > 0 && <Values values={values} />}
      <RuleSheet sections={sheet} />
      <Blocks text={item.text} style={styles.inset} />
      {asides.map((aside, index) => (
        <Card key={index}>
          <AppText>
            <Parts parts={symbolsIn(aside)} />
          </AppText>
        </Card>
      ))}
      <AppText variant="soft" style={styles.inset}>
        {t.source(item.bookTitle, item.page)}
      </AppText>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { gap: 14, paddingBottom: 32 },
  inset: { paddingHorizontal: GUTTER },
});
