import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, screen } from '@testing-library/react-native';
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

const open = () => renderRouter('./src/app', { initialUrl: '/news' });

describe('News', () => {
  test('lists every item from the newest, with its source and date', async () => {
    await open();

    const items = await screen.findAllByRole('link');
    expect(items.map(({ props }) => props.accessibilityLabel)).toEqual([
      'Weekly update, YouTube, 22 December 2026',
      'Older post, Blog post, 4 June 2026',
    ]);
  });

  test('opens the original', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await open();

    await fireEvent.press(await screen.findByRole('link', { name: /Weekly update/ }));

    expect(openURL).toHaveBeenCalledWith('https://www.youtube.com/watch?v=abc');
  });

  test('loads the latest items when pulled down', async () => {
    await open();
    await screen.findAllByRole('link');
    const news = [{ ...sampleContent.news[0]!, title: 'Brand new' }];
    load.mockResolvedValue({ content: { ...sampleContent, news }, offline: false });

    const { refreshControl } = screen.getByTestId('news-list').props;
    await act(() => refreshControl.props.onRefresh());

    expect(await screen.findByText('Brand new')).toBeOnTheScreen();
  });
});
