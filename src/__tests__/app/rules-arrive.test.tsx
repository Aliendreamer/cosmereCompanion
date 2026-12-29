import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { AppState } from 'react-native';

import { source } from '@/content/source';
import { sampleContent } from '@/content/testing';
import { rulesStore } from '@/rules/store';
import { sampleRules } from '@/rules/testing';
import type { RulesFile } from '@/rules/types';

jest.mock('@/content/source', () => ({ source: { load: jest.fn(), editions: jest.fn() } }));
jest.mock('@/rules/store', () => ({
  rulesStore: { summary: jest.fn(), load: jest.fn(), update: jest.fn() },
}));
const store = jest.mocked(rulesStore);
const summary = { madeOn: '2026-12-28', count: 17 };

// Answers the look for published rules when the test says so.
const waitForAnswer = () => {
  let answer: (found: RulesFile | 'withdrawn' | 'same') => void = () => {};
  store.update.mockReturnValue(new Promise((resolve) => (answer = resolve)));
  return (found: Parameters<typeof answer>[0]) => act(async () => answer(found));
};
const open = (path = '/') => renderRouter('./src/app', { initialUrl: path });
const comeBack = () => {
  const listeners = jest.mocked(AppState.addEventListener).mock.calls;
  return act(async () => listeners.forEach(([, listener]) => listener('active')));
};

beforeEach(async () => {
  await AsyncStorage.clear();
  // React Native's own fake keeps its calls from test to test.
  jest
    .spyOn(AppState, 'addEventListener')
    .mockClear()
    .mockReturnValue({ remove: () => {} } as never);
  jest.mocked(source.load).mockResolvedValue({ content: sampleContent, offline: false });
  store.summary.mockReset().mockReturnValue(null);
  store.load.mockReset().mockResolvedValue(sampleRules);
  store.update.mockReset().mockResolvedValue('same');
});
afterEach(() => jest.restoreAllMocks());

describe('Published rules', () => {
  test('bring the Rules tab once they are there, and the app does not wait for them', async () => {
    const answer = waitForAnswer();
    await open();
    expect(await screen.findAllByRole('tab')).toHaveLength(4);

    store.summary.mockReturnValue(summary);
    await answer(sampleRules);

    expect(screen.getAllByRole('tab').map((tab) => tab.props.accessibilityLabel)).toEqual([
      'Home',
      'News',
      'Books',
      'Rules',
      'Settings',
    ]);
  });

  test('are looked for again when the app comes back to the front', async () => {
    await open();
    await screen.findAllByRole('tab');
    expect(store.update).toHaveBeenCalledTimes(1);

    store.summary.mockReturnValue(summary);
    store.update.mockResolvedValue(sampleRules);
    await comeBack();

    expect(store.update).toHaveBeenCalledTimes(2);
    expect(screen.getAllByRole('tab')).toHaveLength(5);
  });

  test('are not looked for twice at once', async () => {
    const answer = waitForAnswer();
    await open();
    await screen.findAllByRole('tab');

    await comeBack();
    expect(store.update).toHaveBeenCalledTimes(1);

    await answer('same');
    await comeBack();
    expect(store.update).toHaveBeenCalledTimes(2);
  });

  test('stay as they are when the look fails', async () => {
    store.summary.mockReturnValue(summary);
    store.update.mockRejectedValue(new Error('offline'));

    await open();

    expect(await screen.findAllByRole('tab')).toHaveLength(5);
  });

  test('take the place of older ones, and an open entry stays open', async () => {
    store.summary.mockReturnValue(summary);
    const answer = waitForAnswer();
    await open('/rule/storm.sleepy');
    expect(await screen.findByText('It ends after a nap.')).toBeOnTheScreen();

    const [first, ...rest] = sampleRules.entries;
    await answer({ ...sampleRules, entries: [{ ...first!, text: 'It ends at noon.' }, ...rest] });

    expect(screen.getByText('It ends at noon.')).toBeOnTheScreen();
  });

  test('that arrive while older ones are being read are the ones shown', async () => {
    store.summary.mockReturnValue(summary);
    let finish: (file: RulesFile) => void = () => {};
    store.load.mockReturnValueOnce(new Promise((resolve) => (finish = resolve)));
    const answer = waitForAnswer();
    await open('/rule/storm.sleepy');
    const [first, ...rest] = sampleRules.entries;
    const newer = { ...sampleRules, entries: [{ ...first!, text: 'It ends at noon.' }, ...rest] };

    store.load.mockResolvedValue(newer);
    await answer(newer);
    await act(async () => finish(sampleRules));

    expect(await screen.findByText('It ends at noon.')).toBeOnTheScreen();
  });

  test('take the tab with them when they are withdrawn', async () => {
    store.summary.mockReturnValue(summary);
    const answer = waitForAnswer();
    await open();
    expect(await screen.findAllByRole('tab')).toHaveLength(5);

    store.summary.mockReturnValue(null);
    await answer('withdrawn');

    expect(screen.getAllByRole('tab')).toHaveLength(4);
  });
});

describe('Settings', () => {
  test('shows when the rules were made and how many there are, and no buttons for them', async () => {
    store.summary.mockReturnValue(summary);

    await open('/settings');

    expect(await screen.findByText('17 entries, made on 28 December 2026')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /file|rules/i })).toBeNull();
  });

  test('says the same in Bulgarian', async () => {
    await AsyncStorage.setItem('language', 'bg');
    store.summary.mockReturnValue(summary);

    await open('/settings');

    expect(await screen.findByText(/Брой записи: 17/)).toBeOnTheScreen();
  });

  test('says nothing of rules when there are none', async () => {
    await open('/settings');

    expect(await screen.findByRole('header', { name: 'Settings' })).toBeOnTheScreen();
    expect(screen.queryByText(/RPG/)).toBeNull();
  });
});
