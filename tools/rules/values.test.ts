import type { BookRecord } from './records.ts';
import { talentFinder, valuesOf } from './values.ts';

// Made-up entries. Never copy a line from a book into a test: this repo is public.
const record = (over: Partial<BookRecord>): BookRecord => ({
  id: 'record',
  kind: 'weapon',
  name: 'Heavy Spoon',
  place: [],
  page: 1,
  marks: [],
  fields: {},
  text: '',
  ...over,
});
const talent = (id: string, name: string, tree: string) =>
  record({ id, kind: 'talent', name, fields: { tree } });
const find = talentFinder([
  { world: 'stormlight', record: talent('knead', 'Knead', 'Baker') },
  { world: 'stormlight', record: talent('baker.taste', 'Taste Test', 'Baker') },
  { world: 'stormlight', record: talent('brewer.taste', 'Taste Test', 'Brewer') },
  { world: 'stormlight', record: talent('baker.snack', 'Snack (Baker Key)', 'Baker') },
  { world: 'stormlight', record: talent('nibble', 'Nibble', 'Eater') },
  { world: 'stormlight', record: talent('nibble.key', 'Nibble (Baker Key)', 'Baker') },
  { world: 'mistborn', record: talent('mist.knead', 'Knead', 'Masseur') },
  { world: 'mistborn', record: talent('mist.nap', 'Nap', 'Masseur') },
]);
const read = (over: Partial<BookRecord>) => valuesOf(record(over), 'stormlight', find);
const values = (over: Partial<BookRecord>) =>
  read(over).map(({ label, parts }) => [label, parts.map(({ text }) => text).join('')]);
const links = (over: Partial<BookRecord>) =>
  read(over).flatMap(({ parts }) => parts.flatMap(({ text, to }) => (to ? [[text, to]] : [])));

describe('valuesOf', () => {
  test('names the values of a weapon and leaves out empty ones', () => {
    expect(
      values({
        fields: { damage: '1d2 dent', traits: ['Shiny', 'Loud'], expertTraits: [], price: null },
      }),
    ).toEqual([
      ['Damage', '1d2 dent'],
      ['Traits', 'Shiny, Loud'],
    ]);
  });

  test('puts words into a key of several', () => {
    expect(values({ fields: { purchasePrice: 2 } })).toEqual([['Purchase price', '2']]);
  });

  test('leaves out what the text of a kind says already', () => {
    const fields = { health: '7', attributes: { strength: 1, speed: 3 } };

    expect(values({ kind: 'stat-block', fields })).toEqual([['Attributes', 'Strength 1, Speed 3']]);
    expect(values({ kind: 'table', fields: { rows: [['Nap', 'Hours']] } })).toEqual([]);
    expect(values({ kind: 'starting-kit', fields: { armor: 'an apron' } })).toEqual([]);
  });

  test('leaves out what is shown apart', () => {
    expect(values({ fields: { flavour: 'It shines.', asides: ['A note.'] } })).toEqual([]);
  });

  test('says what a talent needs', () => {
    const prerequisites = {
      skills: [{ skill: 'Baking', rank: 2 }],
      talents: [['Knead', 'Unwritten Talent']],
      other: ['a clean spoon'],
    };

    expect(values({ kind: 'talent', fields: { prerequisites } })).toEqual([
      ['Prerequisites', 'Baking 2+; Knead or Unwritten Talent; a clean spoon'],
    ]);
    expect(links({ kind: 'talent', fields: { prerequisites } })).toEqual([['Knead', 'knead']]);
  });

  test('says when one of several skills is enough', () => {
    const skills = [
      {
        anyOf: [
          { skill: 'Baking', rank: 1 },
          { skill: 'Brewing', rank: 2 },
        ],
      },
    ];

    expect(values({ kind: 'talent', fields: { prerequisites: { skills } } })).toEqual([
      ['Prerequisites', 'Baking 1+ or Brewing 2+'],
    ]);
  });

  test('refuses prerequisites of an unknown shape, naming the record', () => {
    expect(() => values({ fields: { prerequisites: { talents: 'Knead' } } })).toThrow(
      /record.*prerequisites/,
    );
  });

  test('says that a talent is a key talent, but not that it is none', () => {
    expect(values({ kind: 'talent', fields: { keyTalent: 'yes' } })).toEqual([
      ['Key talent', 'yes'],
    ]);
    expect(values({ kind: 'talent', fields: { keyTalent: 'no' } })).toEqual([]);
  });
});

describe('links to talents', () => {
  test('lead to the one talent of that name in the same world', () => {
    expect(links({ fields: { talents: ['KNEAD', 'Nap'] } })).toEqual([['KNEAD', 'knead']]);
  });

  test('of several with one name, lead to the one in the tree that is spoken of', () => {
    const talents = ['Taste Test'];

    expect(links({ name: 'Baker', fields: { talents } })).toEqual([['Taste Test', 'baker.taste']]);
    expect(links({ fields: { tree: 'Brewer', talents } })).toEqual([
      ['Taste Test', 'brewer.taste'],
    ]);
    expect(links({ fields: { specialties: ['Brewer'], talents } })).toEqual([
      ['Taste Test', 'brewer.taste'],
    ]);
  });

  test('find a talent whose name ends in a note in brackets', () => {
    expect(links({ fields: { talents: ['Snack', 'Snack (Baker Key)'] } })).toEqual([
      ['Snack', 'baker.snack'],
      ['Snack (Baker Key)', 'baker.snack'],
    ]);
  });

  test('prefer a talent with exactly the name', () => {
    expect(links({ fields: { talents: ['Nibble'] } })).toEqual([['Nibble', 'nibble']]);
  });

  test('are plain text when no talent has the name, or several fit', () => {
    const fields = {
      specialties: ['Baker', 'Brewer'],
      talents: ['Taste Test', 'Unwritten Talent'],
    };

    expect(links({ fields })).toEqual([]);
    expect(values({ fields })).toContainEqual(['Talents', 'Taste Test, Unwritten Talent']);
  });
});
