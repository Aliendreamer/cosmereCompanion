import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen, within } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { source } from '@/content/source';
import { sampleContent } from '@/content/testing';
import { rulesStore } from '@/rules/store';
import { sampleRules } from '@/rules/testing';

jest.mock('@/content/source', () => ({ source: { load: jest.fn(), editions: jest.fn() } }));
jest.mock('@/rules/store', () => ({
  rulesStore: { summary: jest.fn(), load: jest.fn(), update: jest.fn() },
}));
const store = jest.mocked(rulesStore);

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.mocked(source.load).mockResolvedValue({ content: sampleContent, offline: false });
  store.summary.mockReset().mockReturnValue({ madeOn: '2026-12-28', count: 17 });
  store.load.mockReset().mockResolvedValue(sampleRules);
  store.update.mockReset().mockResolvedValue('same');
});

const open = (path = '/rules') => renderRouter('./src/app', { initialUrl: path });
const press = async (role: 'button' | 'link', name: string | RegExp) =>
  fireEvent.press(await screen.findByRole(role, { name }));
const type = async (words: string) =>
  fireEvent.changeText(await screen.findByLabelText('Search the rules'), words);
const rows = () => screen.getAllByTestId('rule-row').map((row) => row.props.accessibilityLabel);

describe('Rules tab', () => {
  test('reads the rules only when the tab is opened', async () => {
    await open('/');
    await screen.findByRole('tab', { name: 'Rules' });
    expect(store.load).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByRole('tab', { name: 'Rules' }));

    expect(await screen.findByRole('button', { name: 'Conditions' })).toBeOnTheScreen();
    expect(store.load).toHaveBeenCalledTimes(1);
  });

  test('shows the groups of the chosen world and remembers the choice', async () => {
    await open();
    expect(await screen.findByRole('button', { name: 'Opponents' })).toBeOnTheScreen();

    await press('button', 'Mistborn');

    expect(screen.queryByRole('button', { name: 'Opponents' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Conditions' })).toBeOnTheScreen();
    expect(await AsyncStorage.getItem('rulesWorld')).toBe('mistborn');
  });

  test('starts with the remembered world', async () => {
    await AsyncStorage.setItem('rulesWorld', 'mistborn');

    await open();

    expect(await screen.findByRole('button', { name: 'Mistborn' })).toBeSelected();
  });

  test('finds entries by name and opens one', async () => {
    await open();

    await type('sleepy');

    expect(rows()).toEqual([
      'Sleepy, Condition, Stormlight',
      'Sleepy, Condition, Mistborn, Era 2',
      'Bored, Condition, Stormlight',
    ]);
    await fireEvent.press(screen.getAllByTestId('rule-row')[1]!);
    expect(await screen.findByText('You yawn in the mist.')).toBeOnTheScreen();
  });

  test('says so when nothing is found, and where it looked', async () => {
    await open();
    await type('dragon');
    expect(screen.getByText('Nothing found for “dragon”.')).toBeOnTheScreen();

    await press('button', 'Mistborn');

    expect(screen.getByText('Nothing found for “dragon” in Mistborn.')).toBeOnTheScreen();
  });

  test('says so when the saved rules cannot be read', async () => {
    store.load.mockRejectedValue(new Error('damaged'));

    await open();

    expect(await screen.findByText(/rules cannot be read/)).toBeOnTheScreen();
  });

  test('keeps the rules in English when the app is in Bulgarian', async () => {
    await AsyncStorage.setItem('language', 'bg');

    await open('/rules/conditions');

    expect(await screen.findByRole('header', { name: 'Състояния' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Нараняване' })).toBeOnTheScreen();
    expect(screen.getByText('Bored')).toBeOnTheScreen();
  });
});

describe('Lists', () => {
  test('list a group by name, with the world of each entry', async () => {
    await open('/rules/conditions');

    expect(await screen.findByRole('header', { name: 'Conditions' })).toBeOnTheScreen();
    expect(rows()).toEqual([
      'Bored, Stormlight',
      'Sleepy, Stormlight',
      'Sleepy, Mistborn, Era 2',
      'Stubbed Toe, Stormlight',
    ]);
    expect(screen.getByRole('header', { name: 'Injury' })).toBeOnTheScreen();
  });

  test('list the ready characters under their books, with what each one is', async () => {
    await open('/rules/heroes');

    expect(await screen.findByRole('header', { name: 'Ready characters' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Storm Characters' })).toBeOnTheScreen();
    expect(rows()).toEqual([
      'Crumb, Stormlight, Level 2 · Human · Cook (Brewer)',
      'Dough, Stormlight, Level 2 · Goose · Cook (Baker)',
      'Aged Yeast, Stormlight, Level 5 · Human · Cook (Brewer)',
    ]);
  });

  test('list talents under their trees', async () => {
    await open('/rules/talents');

    expect(await screen.findByRole('header', { name: 'Baker' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Brewer' })).toBeOnTheScreen();
  });

  test('list general rules one book at a time, by chapter', async () => {
    await open('/rules/rules');
    expect(await screen.findByRole('header', { name: 'Chapter 2' })).toBeOnTheScreen();
    expect(rows()).toEqual(['Introduction', 'Resting, Free Time', 'Déjà Vu, Free Time']);

    await press('button', 'Mist Book');

    expect(rows()).toEqual(['Metals']);
  });

  test('list what this app does not know under Other', async () => {
    await open('/rules/other');

    expect(await screen.findByText('Riddle')).toBeOnTheScreen();
  });
});

describe('Ready character', () => {
  test('shows who it is, its numbers and its story', async () => {
    await open('/rule/storm.dough');

    expect(await screen.findByRole('header', { name: 'Dough' })).toBeOnTheScreen();
    expect(
      screen.getByText('Ready character · Stormlight · Level 2 · Goose · Cook (Baker)'),
    ).toBeOnTheScreen();
    // Read out as one.
    expect(screen.getByLabelText('Health, 12')).toBeOnTheScreen();
    expect(screen.getByLabelText('Movement, 20 ft.')).toBeOnTheScreen();
    expect(screen.getByLabelText('Stealth, 1')).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Skills' })).toBeOnTheScreen();
    expect(screen.getByText('An apron (1 action to tie)')).toBeOnTheScreen();
    expect(screen.getByText('Born in an oven.')).toBeOnTheScreen();
    expect(screen.getByText('Storm Characters, page 3')).toBeOnTheScreen();
  });

  test('gives a number more room when the letters are large', async () => {
    await open('/rule/storm.dough');

    // The letters of the test phone are twice as large.
    expect(await screen.findByLabelText('Health, 12')).toHaveStyle({ minWidth: 192 });
  });

  test('has the full text of a talent and what it costs to use', async () => {
    await open('/rule/storm.dough');

    expect(await screen.findByText('2 actions')).toBeOnTheScreen();
    expect(screen.getByText('Push the dough.')).toBeOnTheScreen();
    expect(screen.getByText('Spend 1 action to fold it.')).toBeOnTheScreen();
    expect(screen.getByText('You may learn more.')).toBeOnTheScreen();
  });

  test.each([
    ['a skill', 'Spooning, 5, 2 ranks', '1d2 dent'],
    ['a talent', 'Knead', 'Make dough.'],
    ['its path', 'Cook', 'You feed people.'],
    ['equipment', 'Spare spoon (1 action to draw)', '1d2 dent'],
  ])('leads from %s to its entry, and back', async (_, name, text) => {
    await open('/rule/storm.dough');

    await press('link', name);
    expect(await screen.findByText(text)).toBeOnTheScreen();
    await press('button', 'Back');

    expect(await screen.findByText('Born in an oven.')).toBeOnTheScreen();
    expect(screen.queryByRole('link', { name: /Stealth/ })).toBeNull();
  });
});

describe('Entry', () => {
  test('shows the values of a weapon, its book and its page', async () => {
    await open('/rule/storm.spoon');

    expect(await screen.findByRole('header', { name: 'Heavy Spoon' })).toBeOnTheScreen();
    expect(screen.getByText('Weapon · Stormlight')).toBeOnTheScreen();
    expect(screen.getByText('Damage')).toBeOnTheScreen();
    expect(screen.getByText('1d2 dent')).toBeOnTheScreen();
    expect(screen.getByText('Shiny, Loud')).toBeOnTheScreen();
    expect(screen.getByText('Storm Book, page 60')).toBeOnTheScreen();
  });

  test('names the era when the book gives one', async () => {
    await open('/rule/mist.sleepy');

    expect(await screen.findByText('Condition · Mistborn · Era 2')).toBeOnTheScreen();
  });

  test('shows an opponent once, not its values again', async () => {
    await open('/rule/storm.goose');

    expect(await screen.findByText('Health: 7')).toBeOnTheScreen();
    expect(screen.getByText('Strength 1, Speed 3')).toBeOnTheScreen();
    expect(screen.queryByText('Health')).toBeNull();
  });

  test('has symbols as words inside the sentence', async () => {
    await open('/rule/storm.sleepy');

    expect(await screen.findByText('You yawn. Spend 1 action to stretch.')).toBeOnTheScreen();
  });

  test('shows a table that scrolls sideways and is read row by row', async () => {
    await open('/rule/storm.naps');

    const table = await screen.findByTestId('rule-table');
    expect(table.props.horizontal).toBe(true);
    expect(within(table).getByLabelText('Short, 1')).toBeOnTheScreen();
  });

  test('shows the mood and what stands beside the text', async () => {
    await open('/rule/storm.knead');
    expect(await screen.findByText('Flour flies.')).toBeOnTheScreen();

    await open('/rule/storm.rest');
    expect(await screen.findByText('A note at the side.')).toBeOnTheScreen();
  });

  test('leads to a talent it names, and back', async () => {
    await open('/rule/storm.cook');

    await press('link', 'Knead');
    expect(await screen.findByText('Make dough.')).toBeOnTheScreen();
    await press('button', 'Back');

    expect(await screen.findByText('You feed people.')).toBeOnTheScreen();
    expect(screen.queryByRole('link', { name: 'Unwritten Talent' })).toBeNull();
  });

  test('says so when the entry is not in the file', async () => {
    await open('/rule/gone');

    expect(await screen.findByText('This entry is not in the rules.')).toBeOnTheScreen();
  });
});
