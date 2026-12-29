import type { RulesBookSource } from './books.ts';
import { buildRules } from './build.ts';
import type { BookRecord } from './records.ts';

// Made-up entries. Never copy a line from a book into a test: this repo is public.
const record = (over: Partial<BookRecord>): BookRecord => ({
  id: 'record',
  kind: 'condition',
  name: 'Sleepy',
  place: ['Conditions'],
  page: 12,
  marks: [],
  fields: {},
  text: 'You yawn.',
  ...over,
});
const long: RulesBookSource = { id: 'long-book', title: 'Long Book', world: 'stormlight' };
const short: RulesBookSource = { id: 'short-book', title: 'Short Book', shortOf: 'long-book' };
const build = (...books: [RulesBookSource, BookRecord[]][]) =>
  buildRules(
    books.map(([book, records]) => ({ book, records, pageOffset: 2 })),
    '2026-12-28',
  );
const names = (file: ReturnType<typeof build>) => file.entries.map(({ name }) => name);

describe('buildRules', () => {
  test('gives an entry its book, its printed page and its era', () => {
    const file = build([long, [record({ fields: { era: 2, cost: 'one yawn' } })]]);

    expect(file).toEqual({
      format: 'sanderson-hub-rules',
      version: 1,
      private: true,
      madeOn: '2026-12-28',
      books: [{ id: 'long-book', title: 'Long Book', world: 'stormlight' }],
      entries: [
        {
          id: 'record',
          kind: 'condition',
          name: 'Sleepy',
          book: 'long-book',
          place: ['Conditions'],
          page: 10,
          era: '2',
          text: 'You yawn.',
          values: [{ label: 'Cost', parts: [{ text: 'one yawn' }] }],
        },
      ],
    });
  });

  test('leaves out lines that only say where to look', () => {
    const file = build([
      long,
      [
        record({
          kind: 'term',
          name: 'Index line',
          fields: { pages: ['3'], see: ['Nap'] },
          text: ' ',
        }),
        record({
          kind: 'term',
          name: 'Explained',
          fields: { pages: ['3'], note: 'a rest' },
          text: '',
        }),
      ],
    ]);

    expect(names(file)).toEqual(['Explained']);
  });

  test('leaves out what stands on an adventure page, or runs onto one', () => {
    const magazine = { ...long, hiddenPages: [18, 21] as const };

    const file = build([
      magazine,
      [
        record({ name: 'Before', page: 17 }),
        record({ name: 'On it', page: 18 }),
        record({ name: 'Runs onto it', page: 17, marks: [{ page: 17 }, { page: 18 }] }),
        record({ name: 'Last', page: 21 }),
        record({ name: 'After', page: 22 }),
      ],
    ]);

    expect(names(file)).toEqual(['Before', 'After']);
  });

  test('takes an entry printed twice from the full book', () => {
    const file = build(
      [
        short,
        [record({ name: 'SLEEPY' }), record({ name: 'Only here' }), record({ kind: 'rule' })],
      ],
      [long, [record({ name: 'Sleepy' })]],
    );

    expect(file.entries.map(({ book, kind, name }) => [book, kind, name])).toEqual([
      ['short-book', 'condition', 'Only here'],
      ['short-book', 'rule', 'Sleepy'],
      ['long-book', 'condition', 'Sleepy'],
    ]);
  });

  test('keeps the tree, the mood and what stands beside a talent', () => {
    const fields = { tree: 'Baker', flavour: 'Flour flies.', asides: ['A note.'] };
    const file = build([long, [record({ kind: 'talent', fields })]]);

    expect(file.entries[0]).toMatchObject(fields);
  });

  test('links a talent only to one that is in the file', () => {
    const talents = { kind: 'talent', name: 'Knead' };
    const file = build(
      [short, [record({ ...talents, id: 'short.knead' })]],
      [
        long,
        [
          record({ ...talents, id: 'long.knead' }),
          record({ kind: 'path', name: 'Cook', fields: { talents: ['Knead'] } }),
        ],
      ],
    );

    expect(file.entries.at(-1)?.values).toEqual([
      { label: 'Talents', parts: [{ text: 'Knead', to: 'long.knead' }] },
    ]);
  });
});
