import { entryFinder } from './find.ts';
import { heroOf } from './heroes.ts';
import { record } from './testing.ts';

const FIELDS = {
  level: 2,
  paths: 'Cook (Baker) 1 / Napper 1',
  ancestry: 'Goose',
  attributes: { strength: 1, speed: 3 },
  defenses: { physical: 14, cognitive: 11 },
  health: 12,
  focus: 3,
  investiture: 0,
  deflect: 1,
  skills: ['Baking 5 (2 ranks)', 'Light Sleeping 1', 'Rising 2 (1 rank)'],
  movement: '20 ft.',
  sensesRange: '5 feet when asleep',
  recoveryDie: '1d3',
  liftingCapacity: '9 buns',
  expertises: [
    { name: 'Flour', text: 'You know flour.' },
    { name: 'Heavy Spoon (weapon)', text: 'You know spoons.' },
  ],
  weapons: [{ name: 'Heavy Spoon', text: '+2, 1d2 dent' }, { text: 'You may find a fork.' }],
  talents: [
    { name: 'Taste Test', activation: '[1 action] [1 action]', text: 'Taste it.' },
    { name: 'First Bun (Napper)', activation: '[free action]', text: 'Eat it.' },
    { name: 'Yawn', text: 'Yawn.' },
    { name: 'Rising', text: 'Rise.' },
  ],
  equipment: ['Apron (white)', 'Heavy Spoon', 'A lucky crumb'],
  marks: 7,
  purpose: 'Feed them.',
  obstacle: 'Sleepy.',
  goals: ['Bake a pie. (0 of 3)', 'Nap. (1 of 3)'],
  connections: 'A goose.',
};
const known = (kind: string, name: string, id: string, tree?: string) => ({
  world: 'stormlight' as const,
  record: record({ id, kind, name, fields: tree ? { tree } : {} }),
});
const find = entryFinder([
  known('path', 'Cook', 'cook'),
  known('specialty', 'Baker', 'baker'),
  known('order', 'Napper', 'napper'),
  known('ancestry', 'Goose', 'goose'),
  known('skill', 'Baking', 'baking'),
  known('surge', 'Rising', 'rising'),
  known('weapon', 'Heavy Spoon', 'spoon'),
  known('equipment', 'Apron (white)', 'apron.white'),
  known('equipment', 'Apron (red)', 'apron.red'),
  known('talent', 'Taste Test', 'baker.taste', 'Baker'),
  known('talent', 'Taste Test', 'brewer.taste', 'Brewer'),
  known('talent', 'First Bun (Napper Key)', 'napper.bun', 'Napper'),
  known('talent', 'First Bun (Brewer Key)', 'brewer.bun', 'Brewer'),
  known('action', 'Yawn', 'yawn'),
  known('term', 'Flour', 'flour'),
]);
const read = (over: object = {}) =>
  heroOf(record({ id: 'storm.hero.dough', fields: { ...FIELDS, ...over } }), 'stormlight', find);
const section = (title: string, over: object = {}) =>
  read(over).sheet.find((each) => each.title === title);

describe('heroOf', () => {
  test('says in one line who it is', () => {
    expect(read().about).toBe('Level 2 · Goose · Cook (Baker) 1 / Napper 1');
  });

  test('puts what is asked for most first', () => {
    expect(read().sheet.map(({ title }) => title)).toEqual([
      undefined,
      'Attributes',
      'Skills',
      'Weapons',
      'Talents',
      'Expertises',
      'Equipment',
      'Purpose and goals',
    ]);
  });

  test('starts with the numbers and what goes with them', () => {
    expect(read().sheet[0]).toEqual({
      tiles: [
        { label: 'Health', text: '12' },
        { label: 'Focus', text: '3' },
        { label: 'Investiture', text: '0' },
        { label: 'Physical defense', text: '14' },
        { label: 'Cognitive defense', text: '11' },
        { label: 'Deflect', text: '1' },
      ],
      values: [
        {
          label: 'Path',
          parts: [
            { text: 'Cook', to: 'cook' },
            { text: ' (' },
            { text: 'Baker', to: 'baker' },
            { text: ') 1 / ' },
            { text: 'Napper', to: 'napper' },
            { text: ' 1' },
          ],
        },
        { label: 'Ancestry', parts: [{ text: 'Goose', to: 'goose' }] },
        { label: 'Movement', parts: [{ text: '20 ft.' }] },
        { label: 'Senses range', parts: [{ text: '5 feet when asleep' }] },
        { label: 'Recovery die', parts: [{ text: '1d3' }] },
        { label: 'Lifting capacity', parts: [{ text: '9 buns' }] },
      ],
    });
    expect(section('Attributes')?.tiles).toEqual([
      { label: 'Strength', text: '1' },
      { label: 'Speed', text: '3' },
    ]);
  });

  test('gives a skill its number, its ranks and its entry, which may be a surge', () => {
    expect(section('Skills')?.tiles).toEqual([
      { label: 'Baking', text: '5', note: '2 ranks', to: 'baking' },
      { label: 'Light Sleeping', text: '1' },
      { label: 'Rising', text: '2', note: '1 rank', to: 'rising' },
    ]);
  });

  test('links a talent in a tree of the paths, or the action or surge it is', () => {
    expect(section('Talents')?.notes).toEqual([
      { name: 'Taste Test', to: 'baker.taste', activation: '[2 actions]', text: 'Taste it.' },
      {
        name: 'First Bun (Napper)',
        to: 'napper.bun',
        activation: '[free action]',
        text: 'Eat it.',
      },
      { name: 'Yawn', to: 'yawn', text: 'Yawn.' },
      { name: 'Rising', to: 'rising', text: 'Rise.' },
    ]);
  });

  test('keeps a note without a name, and what is not in the rules, as text', () => {
    expect(section('Weapons')?.notes).toEqual([
      { name: 'Heavy Spoon', to: 'spoon', text: '+2, 1d2 dent' },
      { text: 'You may find a fork.' },
    ]);
    expect(section('Equipment')?.notes).toEqual([
      { name: 'Apron (white)', to: 'apron.white' },
      { name: 'Heavy Spoon', to: 'spoon' },
      { name: 'A lucky crumb' },
      { name: '7 marks' },
    ]);
  });

  test('links the expertise in a weapon to the weapon', () => {
    expect(section('Expertises')?.notes).toEqual([
      { name: 'Flour', text: 'You know flour.' },
      { name: 'Heavy Spoon (weapon)', to: 'spoon', text: 'You know spoons.' },
    ]);
  });

  test('ends with what the character wants', () => {
    expect(section('Purpose and goals')?.notes).toEqual([
      { name: 'Purpose', text: 'Feed them.' },
      { name: 'Obstacle', text: 'Sleepy.' },
      { name: 'Goals', text: 'Bake a pie. (0 of 3)\nNap. (1 of 3)' },
      { name: 'Connections', text: 'A goose.' },
    ]);
  });

  test('does without marks and connections', () => {
    const none = { marks: undefined, connections: undefined };

    expect(section('Equipment', none)?.notes).toHaveLength(3);
    expect(section('Purpose and goals', none)?.notes).toHaveLength(3);
  });

  test.each([
    ['a field it does not know', { hat: 'tall' }, /storm\.hero\.dough.*hat/s],
    ['a field that is missing', { health: undefined }, /storm\.hero\.dough.*health/s],
    ['a skill without a number', { skills: ['Baking'] }, /storm\.hero\.dough.*skills\.0/s],
  ])('refuses %s, naming the character', (_, over, message) => {
    expect(() => read(over)).toThrow(message);
  });
});
