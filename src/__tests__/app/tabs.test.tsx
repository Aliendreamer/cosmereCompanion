import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { source } from '@/content/source';
import { sampleContent } from '@/content/testing';

jest.mock('@/content/source', () => ({ source: { load: jest.fn(), editions: jest.fn() } }));

beforeEach(() => {
  jest.mocked(source.load).mockResolvedValue({ content: sampleContent, offline: false });
});

describe('tabs', () => {
  beforeEach(() => AsyncStorage.clear());

  test('opens on Home with four tabs', async () => {
    await renderRouter('./src/app');

    expect(await screen.findAllByRole('tab')).toHaveLength(4);
    expect(screen).toHavePathname('/');
    expect(screen.getByRole('tab', { name: /Home/ })).toBeSelected();
  });

  test('switches to Books', async () => {
    await renderRouter('./src/app');

    await fireEvent.press(await screen.findByRole('tab', { name: /Books/ }));

    expect(screen).toHavePathname('/books');
    expect(screen.getByRole('tab', { name: /Books/ })).toBeSelected();
    expect(screen.getByRole('tab', { name: /Home/ })).not.toBeSelected();
  });

  test('shows the saved language from the start', async () => {
    await AsyncStorage.setItem('language', 'bg');

    await renderRouter('./src/app');

    expect(await screen.findByRole('tab', { name: /Книги/ })).toBeOnTheScreen();
  });
});
