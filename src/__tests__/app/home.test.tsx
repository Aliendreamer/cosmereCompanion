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

const open = () => renderRouter('./src/app');

describe('Home', () => {
  test('shows the next release and opens it', async () => {
    await open();

    const next = await screen.findByRole('button', {
      name: /Next release.*Ghostbloods 1.*Expected December 2098/,
    });
    await fireEvent.press(next);

    expect(screen).toHavePathname('/book/ghostbloods-1');
  });

  test('shows the progress, when it was checked, and the live page', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await open();

    const bar = await screen.findByRole('progressbar', { name: 'Riftwake 3' });
    expect(bar).toHaveAccessibilityValue({ min: 0, max: 100, now: 40 });
    expect(screen.getByText('40%')).toBeOnTheScreen();
    expect(screen.getByText('Checked 25 December 2026')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('link', { name: 'Live page' }));
    expect(openURL).toHaveBeenCalledWith('https://www.brandonsanderson.com');
  });

  test('shows only the three latest news items', async () => {
    const news = [1, 2, 3, 4].map((day) => ({
      title: `News ${day}`,
      url: `https://example.com/${day}`,
      date: `2026-12-0${day}`,
      source: 'blog' as const,
    }));
    load.mockResolvedValue({ content: { ...sampleContent, news }, offline: false });
    await open();

    expect(await screen.findByText('News 4')).toBeOnTheScreen();
    expect(screen.getByText('News 2')).toBeOnTheScreen();
    expect(screen.queryByText('News 1')).toBeNull();
  });

  test('says that the content may be out of date when offline', async () => {
    load.mockResolvedValue({ content: sampleContent, offline: true });
    await open();

    expect(await screen.findByText(/may be out of date/)).toBeOnTheScreen();
    expect(screen.getByText('40%')).toBeOnTheScreen();
  });

  test('opens Settings, and going back leads home', async () => {
    await open();

    await fireEvent.press(await screen.findByRole('button', { name: 'Settings' }));
    expect(screen).toHavePathname('/settings');

    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(screen).toHavePathname('/');
  });

  test('opens Settings also when there is nothing to show yet', async () => {
    load.mockRejectedValue(new Error('offline'));
    await open();
    await screen.findByText(/needs a connection/);

    await fireEvent.press(screen.getByRole('button', { name: 'Settings' }));

    expect(screen).toHavePathname('/settings');
  });

  test('explains a first opening without a connection and recovers on retry', async () => {
    load.mockRejectedValueOnce(new Error('offline'));
    await open();
    expect(await screen.findByText(/needs a connection/)).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('40%')).toBeOnTheScreen();
  });
});
