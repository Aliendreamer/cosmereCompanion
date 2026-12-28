import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Pressable, Text } from 'react-native';

import { LanguageProvider, useLanguage, useT } from '@/i18n';

function Probe() {
  const t = useT();
  const { language, setLanguage } = useLanguage();
  return (
    <Pressable accessibilityRole="button" onPress={() => setLanguage('bg')}>
      <Text>{`${language}: ${t.tabs.settings}`}</Text>
    </Pressable>
  );
}

describe('app language', () => {
  beforeEach(() => AsyncStorage.clear());

  test('switches at once and remembers the choice', async () => {
    await render(
      <LanguageProvider initial="en">
        <Probe />
      </LanguageProvider>,
    );
    expect(screen.getByText('en: Settings')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button'));

    expect(screen.getByText('bg: Настройки')).toBeOnTheScreen();
    expect(await AsyncStorage.getItem('language')).toBe('bg');
  });
});
