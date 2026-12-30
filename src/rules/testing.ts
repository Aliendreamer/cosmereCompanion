import { type RuleEntry, RULES_FORMAT, RULES_VERSION, type RulesFile } from '@/rules/types';

// Made-up rules for tests. Never copy a line from a book here: this repo is public.
const entry = (over: Partial<RuleEntry> & Pick<RuleEntry, 'id' | 'kind' | 'name'>): RuleEntry => ({
  book: 'storm-book',
  place: [],
  page: 1,
  text: '',
  ...over,
});

export const sampleRules: RulesFile = {
  format: RULES_FORMAT,
  version: RULES_VERSION,
  madeOn: '2026-12-28',
  books: [
    { id: 'storm-book', title: 'Storm Book', world: 'stormlight' },
    { id: 'mist-book', title: 'Mist Book', world: 'mistborn' },
    { id: 'magazine', title: 'Magazine' },
    { id: 'storm-characters', title: 'Storm Characters', world: 'stormlight' },
    { id: 'more-characters', title: 'More Characters', world: 'stormlight' },
  ],
  entries: [
    entry({
      id: 'storm.sleepy',
      kind: 'condition',
      name: 'Sleepy',
      page: 40,
      text: 'You yawn. Spend [1 action] to stretch.\nIt ends after a nap.',
    }),
    entry({
      id: 'mist.sleepy',
      kind: 'condition',
      name: 'Sleepy',
      book: 'mist-book',
      page: 51,
      era: '2',
      text: 'You yawn in the mist.',
    }),
    entry({
      id: 'storm.bored',
      kind: 'condition',
      name: 'Bored',
      text: 'Being sleepy may follow.',
    }),
    entry({ id: 'storm.stubbed-toe', kind: 'injury', name: 'Stubbed Toe', text: 'It hurts.' }),
    entry({
      id: 'storm.spoon',
      kind: 'weapon',
      name: 'Heavy Spoon',
      page: 60,
      values: [
        { label: 'Damage', parts: [{ text: '1d2 dent' }] },
        { label: 'Traits', parts: [{ text: 'Shiny, Loud' }] },
      ],
    }),
    entry({
      id: 'storm.cook',
      kind: 'path',
      name: 'Cook',
      values: [
        {
          label: 'Talents',
          parts: [
            { text: 'Knead', to: 'storm.knead' },
            { text: ', ' },
            { text: 'Unwritten Talent' },
          ],
        },
      ],
      text: 'You feed people.',
    }),
    entry({
      id: 'storm.knead',
      kind: 'talent',
      name: 'Knead',
      tree: 'Baker',
      flavour: 'Flour flies.',
      values: [{ label: 'Activation', parts: [{ text: '1 action' }] }],
      text: 'Make dough.',
    }),
    entry({
      id: 'storm.baker.taste',
      kind: 'talent',
      name: 'Taste Test',
      tree: 'Baker',
      text: 'Taste it.',
    }),
    entry({
      id: 'storm.brewer.taste',
      kind: 'talent',
      name: 'Taste Test',
      tree: 'Brewer',
      text: 'Sip it.',
    }),
    entry({
      id: 'mist.knead',
      kind: 'talent',
      name: 'Knead',
      book: 'mist-book',
      tree: 'Masseur',
      text: 'Relax a shoulder.',
    }),
    entry({
      id: 'storm.goose',
      kind: 'stat-block',
      name: 'Angry Goose',
      values: [{ label: 'Attributes', parts: [{ text: 'Strength 1, Speed 3' }] }],
      text: 'Health: 7\nIt honks.',
    }),
    entry({
      id: 'storm.naps',
      kind: 'table',
      name: 'Naps',
      text: 'How long a nap takes.\nNap | Hours\nShort | 1\nLong | 3\nRound up.',
    }),
    entry({ id: 'storm.intro', kind: 'rule', name: 'Introduction', page: 2, text: 'Welcome.' }),
    entry({
      id: 'storm.rest',
      kind: 'rule',
      name: 'Resting',
      place: ['Chapter 2', 'Free Time'],
      page: 20,
      asides: ['A note at the side.'],
      text: 'Lie down.',
    }),
    entry({
      id: 'storm.deja',
      kind: 'rule',
      name: 'Déjà Vu',
      place: ['Chapter 2', 'Free Time'],
      page: 21,
      text: 'You’ve read this before.',
    }),
    entry({
      id: 'mist.metal',
      kind: 'rule',
      name: 'Metals',
      book: 'mist-book',
      place: ['Basics'],
      text: 'Shiny.',
    }),
    entry({
      id: 'magazine.puzzle',
      kind: 'puzzle',
      name: 'Riddle',
      book: 'magazine',
      text: 'Why?',
    }),
    entry({
      id: 'storm.dough',
      kind: 'hero',
      name: 'Dough',
      about: 'Level 2 · Goose · Cook (Baker)',
      book: 'storm-characters',
      page: 3,
      text: 'Backstory\nBorn in an oven.',
      sheet: [
        {
          tiles: [
            { label: 'Health', text: '12' },
            { label: 'Physical defense', text: '14' },
          ],
          values: [
            { label: 'Path', parts: [{ text: 'Cook', to: 'storm.cook' }, { text: ' (Baker)' }] },
            { label: 'Movement', parts: [{ text: '20 ft.' }] },
          ],
        },
        {
          title: 'Skills',
          tiles: [
            { label: 'Spooning', text: '5', note: '2 ranks', to: 'storm.spoon' },
            { label: 'Stealth', text: '1' },
          ],
        },
        {
          title: 'Talents',
          notes: [
            {
              name: 'Knead',
              to: 'storm.knead',
              activation: '[2 actions]',
              text: 'Push the dough.\nSpend [1 action] to fold it.',
            },
            { text: 'You may learn more.' },
          ],
        },
        {
          title: 'Equipment',
          notes: [
            { name: 'An apron ([1 action] to tie)' },
            { name: 'Spare spoon ([1 action] to draw)', to: 'storm.spoon' },
          ],
        },
      ],
    }),
    entry({
      id: 'storm.crumb',
      kind: 'hero',
      name: 'Crumb',
      about: 'Level 2 · Human · Cook (Brewer)',
      book: 'storm-characters',
    }),
    entry({
      id: 'storm.yeast',
      kind: 'hero',
      name: 'Aged Yeast',
      about: 'Level 5 · Human · Cook (Brewer)',
      book: 'more-characters',
    }),
  ],
};
