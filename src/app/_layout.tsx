import { Commissioner_400Regular } from '@expo-google-fonts/commissioner/400Regular';
import { Commissioner_600SemiBold } from '@expo-google-fonts/commissioner/600SemiBold';
import { Commissioner_700Bold } from '@expo-google-fonts/commissioner/700Bold';
import { Literata_500Medium } from '@expo-google-fonts/literata/500Medium';
import { Literata_700Bold } from '@expo-google-fonts/literata/700Bold';
import { useFonts } from 'expo-font';
import { getLocales } from 'expo-localization';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { StatusBar, useColorScheme } from 'react-native';

import { type AlertChoices, NO_ALERTS } from '@/alerts/following';
import { AlertsProvider } from '@/alerts/provider';
import { IncomingAlerts } from '@/components/incoming-alerts';
import { ContentProvider } from '@/content/provider';
import { LanguageProvider } from '@/i18n';
import { chooseLanguage, type Language } from '@/i18n/language';
import type { WorldChoice } from '@/rules/library';
import { RulesProvider } from '@/rules/provider';
import { getAlertChoices, getRulesWorld, getSavedLanguage } from '@/storage/prefs';
import { WikiProvider } from '@/wiki/provider';

type Saved = { language: Language; alerts: AlertChoices; rulesWorld: WorldChoice };

// Keep the splash up until the fonts and the saved choices are known, so nothing flashes in the wrong one. This rejects
// when the splash is already gone (after a fast refresh); nothing to do then.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [fontsLoaded, fontsError] = useFonts({
    Commissioner_400Regular,
    Commissioner_600SemiBold,
    Commissioner_700Bold,
    Literata_500Medium,
    Literata_700Bold,
  });
  const scheme = useColorScheme();
  // A font that fails to load falls back to the system font rather than blocking the app.
  const ready = saved !== null && (fontsLoaded || fontsError !== null);

  // Reads the saved choices from the phone's storage, once.
  useEffect(() => {
    void Promise.all([
      getSavedLanguage().catch(() => null),
      getAlertChoices().catch(() => NO_ALERTS),
      getRulesWorld().catch(() => 'all' as const),
    ]).then(([language, alerts, rulesWorld]) => {
      const phone = getLocales().flatMap(({ languageCode }) => languageCode ?? []);
      setSaved({ language: chooseLanguage(language, phone), alerts, rulesWorld });
    });
  }, []);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return null;

  return (
    <LanguageProvider initial={saved.language}>
      <AlertsProvider initial={saved.alerts}>
        <ContentProvider>
          <RulesProvider initialWorld={saved.rulesWorld}>
            <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} />
            <WikiProvider>
              <Stack screenOptions={{ headerShown: false }} />
            </WikiProvider>
            <IncomingAlerts />
          </RulesProvider>
        </ContentProvider>
      </AlertsProvider>
    </LanguageProvider>
  );
}
