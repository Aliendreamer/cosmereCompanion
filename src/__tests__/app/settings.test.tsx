import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Linking } from 'react-native';

import { source } from '@/content/source';
import { sampleContent, sampleEditions } from '@/content/testing';

jest.mock('@/content/source', () => ({ source: { load: jest.fn(), editions: jest.fn() } }));
const load = jest.mocked(source.load);
const editions = jest.mocked(source.editions);

beforeEach(async () => {
  await AsyncStorage.clear();
  load.mockReset().mockResolvedValue({ content: sampleContent, offline: false });
  editions.mockReset().mockResolvedValue(sampleEditions);
});

const open = () => renderRouter('./src/app', { initialUrl: '/settings' });

describe('Settings', () => {
  test('changes the language of the whole app and remembers it', async () => {
    await open();
    expect(await screen.findByRole('button', { name: 'English' })).toBeSelected();

    await fireEvent.press(screen.getByRole('button', { name: 'Български' }));

    expect(screen.getByRole('header', { name: 'Настройки' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Назад' })).toBeOnTheScreen();
    expect(await AsyncStorage.getItem('language')).toBe('bg');
  });

  test('says that the app is unofficial and links to the official sites', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await open();

    expect(await screen.findByText(/unofficial fan app/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('link', { name: 'brandonsanderson.com' }));
    await fireEvent.press(screen.getByRole('link', { name: 'dragonsteelbooks.com' }));

    expect(openURL.mock.calls).toEqual([
      ['https://www.brandonsanderson.com'],
      ['https://www.dragonsteelbooks.com'],
    ]);
  });
});
