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

const open = async (id: string) => {
  await renderRouter('./src/app', { initialUrl: `/book/${id}` });
};

describe('Book page', () => {
  test('shows the date and the editions with what is known of them', async () => {
    await open('the-final-empire');

    expect(await screen.findByRole('header', { name: 'The Final Empire' })).toBeOnTheScreen();
    expect(screen.getByText('17 July 2006')).toBeOnTheScreen();
    expect(await screen.findByText('Tor Books · English · 2006')).toBeOnTheScreen();
    expect(screen.getByText('Ediciones B · Spanish · 2024')).toBeOnTheScreen();
    expect(editions).toHaveBeenCalledWith('the-final-empire');
  });

  test('filters the editions by language', async () => {
    await open('the-final-empire');

    await fireEvent.press(await screen.findByRole('button', { name: 'Spanish' }));

    expect(screen.getByText('Ediciones B · Spanish · 2024')).toBeOnTheScreen();
    expect(screen.queryByText('Tor Books · English · 2006')).toBeNull();
  });

  test('says so when no editions are known', async () => {
    editions.mockResolvedValue([]);

    await open('the-final-empire');

    expect(await screen.findByText('No editions listed yet.')).toBeOnTheScreen();
  });

  test('says so when the editions cannot be loaded', async () => {
    editions.mockRejectedValue(new Error('offline'));

    await open('the-final-empire');

    expect(await screen.findByText(/editions could not be loaded/)).toBeOnTheScreen();
  });

  test('opens the source of a coming date', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await open('ghostbloods-1');

    await fireEvent.press(await screen.findByRole('link', { name: 'Where this date comes from' }));

    expect(openURL).toHaveBeenCalledWith('https://example.com/ghostbloods');
  });

  test('shows the original title under a translated one', async () => {
    await AsyncStorage.setItem('language', 'bg');

    await open('the-final-empire');

    expect(await screen.findByRole('header', { name: 'Последната империя' })).toBeOnTheScreen();
    expect(screen.getByText('The Final Empire')).toBeOnTheScreen();
  });

  test('says so when the book does not exist', async () => {
    await open('missing');

    expect(await screen.findByText('This book is not in the list.')).toBeOnTheScreen();
  });
});
