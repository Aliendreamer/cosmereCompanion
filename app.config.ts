import type { ExpoConfig } from 'expo/config';

const id = 'com.aliendreamer.sandersonhub';

const config: ExpoConfig = {
  name: 'Sanderson Hub',
  slug: 'sanderson-hub',
  version: '0.1.0',
  scheme: 'sandersonhub',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  platforms: ['ios', 'android'],
  // The Firebase settings are ignored by Git, so a cloud build passes them as files.
  android: {
    package: id,
    googleServicesFile: process.env.GOOGLE_SERVICES_JSON ?? './config/google-services.json',
  },
  ios: {
    bundleIdentifier: id,
    supportsTablet: true,
    googleServicesFile: process.env.GOOGLE_SERVICES_PLIST ?? './config/GoogleService-Info.plist',
  },
  plugins: [
    'expo-router',
    'expo-font',
    'expo-localization',
    'expo-splash-screen',
    'expo-dev-client',
    '@react-native-firebase/app',
    // Firebase on iOS needs dynamic frameworks.
    ['expo-build-properties', { ios: { useFrameworks: 'dynamic' } }],
  ],
  experiments: { typedRoutes: true, reactCompiler: true },
};

export default config;
