import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { BackHandler, Linking } from 'react-native';

import { source } from '@/content/source';
import { sampleContent, sampleEditions } from '@/content/testing';

jest.mock('@/content/source', () => ({ source: { load: jest.fn(), editions: jest.fn() } }));

const WIKI = 'https://coppermind.net/wiki/';
const searchFor = (words: string) => `${WIKI}Special:Search?search=${words}`;

const openURL = jest.spyOn(Linking, 'openURL');
const onBack = jest.spyOn(BackHandler, 'addEventListener');

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.mocked(source.load).mockResolvedValue({ content: sampleContent, offline: false });
  jest.mocked(source.editions).mockResolvedValue(sampleEditions);
  openURL.mockReset().mockResolvedValue(undefined);
  onBack.mockReset().mockReturnValue({ remove: () => {} });
});

const open = (initialUrl = '/wiki') => renderRouter('./src/app', { initialUrl });
const web = () => screen.getByTestId('web');
const agree = async () =>
  fireEvent.press(await screen.findByRole('button', { name: 'Open the page' }));
const openRoshar = async () => {
  await open();
  await fireEvent.press(await screen.findByRole('button', { name: 'Roshar' }));
  await agree();
};
const moveTo = (url: string, canGoBack = true) =>
  fireEvent(web(), 'navigationStateChange', { url, canGoBack });
// Android does not say whether a link belongs to a frame.
const follow = (url: string, isTopFrame?: boolean): boolean =>
  web().props.onShouldStartLoadWithRequest({ url, isTopFrame });

describe('Wiki', () => {
  test('is a tab', async () => {
    await open('/');

    await fireEvent.press(await screen.findByRole('tab', { name: 'Wiki' }));

    expect(screen).toHavePathname('/wiki');
    expect(screen.getByRole('header', { name: 'Wiki' })).toBeOnTheScreen();
  });

  test('warns of spoilers before the first page and loads nothing until then', async () => {
    await open();

    await fireEvent.press(await screen.findByRole('button', { name: 'Roshar' }));

    expect(screen.getByRole('header', { name: 'Spoilers' })).toBeOnTheScreen();
    expect(screen.queryByTestId('web')).toBeNull();

    await agree();
    expect(web().props.source).toEqual({ uri: searchFor('Roshar') });
  });

  test('warns once', async () => {
    await openRoshar();
    await fireEvent.press(screen.getByRole('button', { name: 'Close' }));

    await fireEvent.press(await screen.findByRole('button', { name: 'Magic' }));

    expect(web().props.source).toEqual({ uri: searchFor('Investiture') });
  });

  test('searches for what the user types', async () => {
    await open();
    const field = await screen.findByLabelText('Search the Coppermind');

    await fireEvent.changeText(field, '  fire / 100% ');
    await fireEvent(field, 'submitEditing');
    await agree();

    expect(web().props.source).toEqual({ uri: searchFor('fire%20%2F%20100%25') });
  });

  test('does not search for nothing', async () => {
    await open();
    const field = await screen.findByLabelText('Search the Coppermind');

    await fireEvent.changeText(field, '  ');
    await fireEvent(field, 'submitEditing');

    expect(screen).toHavePathname('/wiki');
  });

  test('speaks Bulgarian', async () => {
    await AsyncStorage.setItem('language', 'bg');
    await open();

    expect(await screen.findByRole('header', { name: 'Уики' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Герои' })).toBeOnTheScreen();
  });
});

describe('A page of the wiki', () => {
  test('keeps links within the wiki and sends others out', async () => {
    await openRoshar();

    expect(follow(`${WIKI}Kaladin`)).toBe(true);
    expect(openURL).not.toHaveBeenCalled();

    expect(follow('https://example.com/')).toBe(false);
    expect(openURL).toHaveBeenCalledWith('https://example.com/');

    expect(follow('https://example.org/', true)).toBe(false);
    expect(openURL).toHaveBeenCalledWith('https://example.org/');
  });

  test.each([
    'intent://scan/#Intent;scheme=zxing;end',
    'market://details?id=x',
    'tel:123',
    'file:///x',
  ])('does not let a page open %s', async (url) => {
    await openRoshar();

    // Without this the web view opens such links by itself and does not ask.
    expect(web().props.originWhitelist).toEqual(['*']);
    expect(follow(url)).toBe(false);
    expect(openURL).not.toHaveBeenCalled();
  });

  test('leaves the parts of a page alone', async () => {
    await openRoshar();

    expect(follow('https://example.com/frame', false)).toBe(true);
    expect(follow('about:blank')).toBe(true);
    expect(openURL).not.toHaveBeenCalled();
  });

  test('goes back to the page before, and leaves from the first one', async () => {
    await openRoshar();
    await moveTo(`${WIKI}Kaladin`);

    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(web().props.goBack).toHaveBeenCalledTimes(1);
    expect(screen).toHavePathname('/wiki/Roshar');

    await moveTo(`${WIKI}Roshar`, false);
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(screen).toHavePathname('/wiki');
  });

  test("does the same for the phone's own back button, only while it is in front", async () => {
    const remove = jest.fn();
    await openRoshar();
    onBack.mockReset().mockReturnValue({ remove });

    await moveTo(`${WIKI}Kaladin`);
    const handler = onBack.mock.calls.at(-1)![1];
    expect(handler({ type: 'hardwareBackPress', timeStamp: 0 })).toBe(true);
    expect(web().props.goBack).toHaveBeenCalledTimes(1);

    await act(async () => router.push('/settings'));
    expect(remove).toHaveBeenCalled();
  });

  test('closes at once after several pages', async () => {
    await openRoshar();
    await moveTo(`${WIKI}Kaladin`);

    await fireEvent.press(screen.getByRole('button', { name: 'Close' }));

    expect(screen).toHavePathname('/wiki');
  });

  test('names the site, which opens the same page in the browser', async () => {
    await openRoshar();
    await moveTo(`${WIKI}Kaladin`);

    await fireEvent.press(screen.getByRole('link', { name: 'coppermind.net' }));

    expect(openURL).toHaveBeenCalledWith(`${WIKI}Kaladin`);
  });

  test('says so when it cannot be loaded, and tries the same page again', async () => {
    await openRoshar();
    await moveTo(`${WIKI}Kaladin`);

    await fireEvent(web(), 'error', { nativeEvent: { url: `${WIKI}Kaladin` } });
    expect(screen.getByText(/could not be opened/)).toBeOnTheScreen();
    expect(screen.queryByTestId('web')).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(web().props.source).toEqual({ uri: `${WIKI}Kaladin` });
  });

  test('can be left while it cannot be loaded', async () => {
    await openRoshar();
    await moveTo(`${WIKI}Kaladin`);
    await fireEvent(web(), 'error', { nativeEvent: {} });

    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));

    expect(screen).toHavePathname('/wiki');
  });

  test('comes back when the phone stopped it to save memory', async () => {
    await openRoshar();

    await fireEvent(web(), 'renderProcessGone', { nativeEvent: { didCrash: false } });

    expect(screen.getByRole('button', { name: 'Try again' })).toBeOnTheScreen();
  });
});

describe('The page of a book', () => {
  test('leads to its article', async () => {
    await open('/book/elantris');

    await fireEvent.press(await screen.findByRole('link', { name: 'This book in the Coppermind' }));
    await agree();

    expect(web().props.source).toEqual({ uri: searchFor('Elantris%20(book)') });
  });

  test('has no such link outside the Cosmere', async () => {
    await open('/book/skyward');

    expect(await screen.findByRole('header', { name: 'Skyward' })).toBeOnTheScreen();
    expect(screen.queryByRole('link', { name: /Coppermind/ })).toBeNull();
  });
});
