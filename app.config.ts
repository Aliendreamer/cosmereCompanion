import type { ConfigContext, ExpoConfig } from 'expo/config';

import { readLabel } from './tools/label/label.ts';

// What makes the app someone's own comes from its label: label/, or the folder that LABEL names.
export default function config({ projectRoot }: ConfigContext): ExpoConfig {
  const { name, id, scheme, folder, firebase, own, colors } = readLabel(projectRoot);
  const icon = `./${folder}/icon.png`;
  // Git ignores our Firebase settings, so a cloud build of our app passes them as files.
  const android = own && process.env.GOOGLE_SERVICES_JSON;
  const ios = own && process.env.GOOGLE_SERVICES_PLIST;

  return {
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    version: '0.1.0',
    scheme,
    icon,
    orientation: 'portrait',
    userInterfaceStyle: 'automatic',
    platforms: ['ios', 'android'],
    android: {
      package: id,
      googleServicesFile: android || `./${firebase}/google-services.json`,
      adaptiveIcon: { foregroundImage: icon, backgroundColor: colors.main },
    },
    ios: {
      bundleIdentifier: id,
      supportsTablet: true,
      googleServicesFile: ios || `./${firebase}/GoogleService-Info.plist`,
    },
    plugins: [
      'expo-router',
      'expo-font',
      'expo-localization',
      ['expo-splash-screen', { image: icon, imageWidth: 200, backgroundColor: colors.main }],
      'expo-dev-client',
      '@react-native-firebase/app',
      // Firebase on iOS needs dynamic frameworks.
      ['expo-build-properties', { ios: { useFrameworks: 'dynamic' } }],
    ],
    // The app reads its colours from here; see src/theme/label.ts.
    extra: { colors },
    experiments: { typedRoutes: true, reactCompiler: true },
  };
}
