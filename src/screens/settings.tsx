import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AlertSwitch } from '@/components/alert-switch';
import { AppText } from '@/components/app-text';
import { BackButton } from '@/components/back-button';
import { Segments } from '@/components/choice';
import { ExternalLink } from '@/components/external-link';
import { RulesAbout } from '@/components/rules-about';
import { useLanguage, useT } from '@/i18n';
import { OFFICIAL_SITES } from '@/links';
import { GUTTER, useColors } from '@/theme';

export function SettingsScreen() {
  const { language, setLanguage } = useLanguage();
  const { top } = useSafeAreaInsets();
  const t = useT();
  const colors = useColors();

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.screen, { paddingTop: top + 8 }]}
    >
      <View style={styles.inset}>
        <BackButton home="/" color={colors.link} />
      </View>
      <AppText variant="title" style={styles.inset}>
        {t.tabs.settings}
      </AppText>
      <AlertSwitch choice="all" label={t.remind.all} />
      <View style={styles.section}>
        <AppText variant="heading" style={styles.inset}>
          {t.settings.language}
        </AppText>
        {/* Each language in its own words, so someone in the wrong one finds the way back. */}
        <Segments
          value={language}
          onChange={setLanguage}
          options={[
            { value: 'en', label: 'English' },
            { value: 'bg', label: 'Български' },
          ]}
        />
      </View>
      <RulesAbout />
      <View style={[styles.about, { backgroundColor: colors.card }]}>
        <AppText variant="heading">{t.settings.about}</AppText>
        <AppText>{t.settings.notice}</AppText>
        <ExternalLink label="brandonsanderson.com" url={OFFICIAL_SITES.sanderson} />
        <ExternalLink label="dragonsteelbooks.com" url={OFFICIAL_SITES.dragonsteel} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { gap: 24, paddingBottom: 24 },
  inset: { paddingHorizontal: GUTTER },
  section: { gap: 10 },
  about: { gap: 6, marginHorizontal: GUTTER, padding: 16, borderRadius: 16 },
});
