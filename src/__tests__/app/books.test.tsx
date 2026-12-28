import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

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

const open = async () => {
  await renderRouter('./src/app', { initialUrl: '/books' });
  await screen.findByRole('header', { name: 'Books' });
};
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const titles = () =>
  screen
    .getAllByRole('button', { name: /Final Empire|Elantris|Skyward,|Ghostbloods/ })
    .map(({ props }) => props.accessibilityLabel.split(',')[0]);

describe('Books', () => {
  test('lists the books that are out under their universe and series', async () => {
    await open();

    expect(await screen.findByText('Mistborn')).toBeOnTheScreen();
    expect(screen.getByText('Standalone')).toBeOnTheScreen();
    expect(titles()).toEqual(['The Final Empire', 'Elantris', 'Skyward']);
  });

  test('shows coming books with how certain their date is', async () => {
    await open();

    await fireEvent.press(button('Coming'));

    expect(titles()).toEqual(['Ghostbloods 1']);
    expect(screen.getByText(/Expected December 2098/)).toBeOnTheScreen();
  });

  test('shows one universe only', async () => {
    await open();

    await fireEvent.press(button('Cytoverse'));

    expect(titles()).toEqual(['Skyward']);
  });

  test('orders by date and remembers it', async () => {
    await open();

    await fireEvent.press(button('By date'));

    expect(titles()).toEqual(['Elantris', 'The Final Empire', 'Skyward']);
    expect(await AsyncStorage.getItem('bookOrder')).toBe('published');
  });

  test('starts in the remembered order', async () => {
    await AsyncStorage.setItem('bookOrder', 'published');

    await open();

    expect(await screen.findByRole('button', { name: 'By date' })).toBeSelected();
    expect(titles()).toEqual(['Elantris', 'The Final Empire', 'Skyward']);
  });

  test('shows translated titles and series in that language', async () => {
    await AsyncStorage.setItem('language', 'bg');

    await renderRouter('./src/app', { initialUrl: '/books' });

    expect(await screen.findByRole('button', { name: /Последната империя/ })).toBeOnTheScreen();
    expect(screen.getByText('Мъглороден')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: /Elantris/ })).toBeOnTheScreen();
  });

  test('opens the page of a book', async () => {
    await open();

    await fireEvent.press(await screen.findByRole('button', { name: /Final Empire/ }));

    expect(screen).toHavePathname('/book/the-final-empire');
  });
});
