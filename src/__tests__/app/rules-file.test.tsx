import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Alert } from 'react-native';

import { source } from '@/content/source';
import { sampleContent } from '@/content/testing';
import { rulesStore } from '@/rules/store';
import { sampleRules } from '@/rules/testing';

jest.mock('@/content/source', () => ({ source: { load: jest.fn(), editions: jest.fn() } }));
jest.mock('@/rules/store', () => ({
  rulesStore: { summary: jest.fn(), load: jest.fn(), open: jest.fn(), remove: jest.fn() },
}));
const store = jest.mocked(rulesStore);
const summary = { madeOn: '2026-12-28', count: 17 };

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.mocked(source.load).mockResolvedValue({ content: sampleContent, offline: false });
  store.summary.mockReset().mockReturnValue(null);
  store.load.mockReset().mockResolvedValue(sampleRules);
  store.open.mockReset();
  store.remove.mockReset();
});

const openSettings = async () => {
  await renderRouter('./src/app', { initialUrl: '/settings' });
  await screen.findByRole('header', { name: 'Settings' });
};
const pressOpen = () => fireEvent.press(screen.getByRole('button', { name: 'Open a rules file' }));

describe('Rules file', () => {
  test('opening one shows the Rules tab, the date and the count', async () => {
    store.open.mockImplementation(async () => {
      store.summary.mockReturnValue(summary);
      return { file: sampleRules };
    });
    await openSettings();
    expect(screen.getAllByRole('tab')).toHaveLength(4);

    await pressOpen();

    expect(await screen.findByText('17 entries, made on 28 December 2026')).toBeOnTheScreen();
    expect(screen.getAllByRole('tab').map((tab) => tab.props.accessibilityLabel)).toEqual([
      'Home',
      'News',
      'Books',
      'Rules',
      'Settings',
    ]);
    await fireEvent.press(screen.getByRole('tab', { name: 'Rules' }));
    expect(await screen.findByRole('button', { name: 'Conditions' })).toBeOnTheScreen();
    expect(store.load).not.toHaveBeenCalled();
  });

  test('is still there after a restart', async () => {
    store.summary.mockReturnValue(summary);

    await openSettings();

    expect(screen.getAllByRole('tab')).toHaveLength(5);
    expect(screen.getByRole('button', { name: 'Open a newer file' })).toBeOnTheScreen();
  });

  test.each([
    ['notRules', /not a rules file/],
    ['damaged', /damaged/],
    ['newer', /newer version of the app/],
    ['failed', /could not be opened/],
  ] as const)('says what is wrong with a file: %s', async (problem, message) => {
    store.open.mockResolvedValue({ problem });
    await openSettings();

    await pressOpen();

    expect(await screen.findByText(message)).toBeOnTheScreen();
    expect(screen.getAllByRole('tab')).toHaveLength(4);
  });

  test('closing the picker says nothing', async () => {
    store.open.mockResolvedValue({ cancelled: true });
    await openSettings();

    await pressOpen();

    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('button', { name: 'Open a rules file' })).toBeEnabled();
  });

  test('removing it asks first, then hides the tab', async () => {
    store.summary.mockReturnValue(summary);
    const ask = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await openSettings();

    await fireEvent.press(screen.getByRole('button', { name: 'Remove the rules' }));
    expect(store.remove).not.toHaveBeenCalled();
    store.summary.mockReturnValue(null);
    const buttons = ask.mock.calls[0]![2]!;
    expect(buttons.map(({ text }) => text)).toEqual(['Cancel', 'Remove']);
    await act(async () => buttons[1]!.onPress!());

    expect(store.remove).toHaveBeenCalledTimes(1);
    expect(screen.getAllByRole('tab')).toHaveLength(4);
    expect(screen.getByRole('button', { name: 'Open a rules file' })).toBeOnTheScreen();
  });

  test('rules that came with the app cannot be removed', async () => {
    store.summary.mockReturnValue({ ...summary, builtIn: true });

    await openSettings();

    expect(screen.getAllByRole('tab')).toHaveLength(5);
    expect(screen.queryByRole('button', { name: 'Remove the rules' })).toBeNull();
  });
});
