import { GROUPS, groupOf } from '@/rules/groups';
import { createLibrary, groupsIn, listGroup, searchRules } from '@/rules/library';
import { sampleRules } from '@/rules/testing';

const library = createLibrary(sampleRules);
const ids = (items: { id: string }[]) => items.map(({ id }) => id);
const sections = (
  ...args: Parameters<typeof listGroup> extends [unknown, ...infer Rest] ? Rest : never
) => listGroup(library, ...args).map(({ kind, title, items }) => [kind ?? title, ids(items)]);

describe('groups', () => {
  test.each([
    ['heroes', ['hero']],
    ['conditions', ['condition', 'injury', 'damage-type']],
    ['actions', ['action']],
    ['skills', ['attribute', 'skill', 'expertise']],
    ['origins', ['path', 'specialty', 'ancestry', 'culture', 'singer-form', 'starting-kit']],
    ['talents', ['talent']],
    ['radiants', ['order', 'surge']],
    ['weapons', ['weapon', 'armor', 'trait']],
    ['equipment', ['equipment', 'fabrial', 'vehicle', 'lodging', 'reward']],
    ['opponents', ['stat-block']],
    ['tables', ['table', 'level-table', 'chart-entry']],
    ['glossary', ['term']],
    ['rules', ['rule']],
  ])('%s holds its kinds', (group, kinds) => {
    expect(kinds.map(groupOf)).toEqual(kinds.map(() => group));
  });

  test('a kind the app does not know goes under other', () => {
    expect(groupOf('puzzle')).toBe('other');
  });

  test('groups without entries in the chosen world are left out', () => {
    expect(groupsIn(library, 'mistborn')).toEqual(['conditions', 'talents', 'rules', 'other']);
    expect(groupsIn(library, 'all')[0]).toBe('heroes');
    expect(GROUPS).toEqual(expect.arrayContaining(groupsIn(library, 'all')));
  });
});

describe('listGroup', () => {
  test('lists by name, apart for each kind', () => {
    expect(sections('conditions', 'all')).toEqual([
      ['condition', ['storm.bored', 'storm.sleepy', 'mist.sleepy']],
      ['injury', ['storm.stubbed-toe']],
    ]);
  });

  test('needs no title for a single kind', () => {
    expect(sections('conditions', 'mistborn')).toEqual([['', ['mist.sleepy']]]);
  });

  test('lists talents under their trees', () => {
    expect(sections('talents', 'stormlight')).toEqual([
      ['Baker', ['storm.knead', 'storm.baker.taste']],
      ['Brewer', ['storm.brewer.taste']],
    ]);
  });

  test('lists the rules of a book under its chapters, in its order', () => {
    expect(sections('rules', 'all', 'storm-book')).toEqual([
      ['Introduction', ['storm.intro']],
      ['Chapter 2', ['storm.rest', 'storm.deja']],
    ]);
  });

  test('lists characters under their books', () => {
    expect(sections('heroes', 'all')).toEqual([
      ['Storm Characters', ['storm.crumb', 'storm.dough']],
      ['More Characters', ['storm.yeast']],
    ]);
  });

  test('shows entries of no single world in every world', () => {
    expect(sections('other', 'mistborn')).toEqual([['', ['magazine.puzzle']]]);
  });
});

describe('searchRules', () => {
  const search = (query: string, world: 'all' | 'stormlight' | 'mistborn' = 'all') =>
    ids(searchRules(library, query, world));

  test('puts a name before texts that mention it', () => {
    expect(search('sleepy')).toEqual(['storm.sleepy', 'mist.sleepy', 'storm.bored']);
  });

  test('finds the start of a name first', () => {
    expect(search('rest')[0]).toBe('storm.rest');
  });

  test('puts what is looked up most before general rules of the same rank', () => {
    const twice = createLibrary({
      ...sampleRules,
      entries: [
        { ...sampleRules.entries[0]!, id: 'as-rule', kind: 'rule' },
        { ...sampleRules.entries[0]!, id: 'as-condition' },
      ],
    });

    expect(ids(searchRules(twice, 'Sleepy', 'all'))).toEqual(['as-condition', 'as-rule']);
  });

  test('finds only entries with all the words', () => {
    expect(search('spoon heavy')).toEqual(['storm.spoon']);
    expect(search('spoon yawn')).toEqual([]);
  });

  test('looks in the values too', () => {
    expect(search('dent')).toEqual(['storm.spoon']);
  });

  test('finds a character by what tells it from others, not by all it can do', () => {
    expect(search('dough')).toEqual(['storm.dough', 'storm.knead']);
    expect(search('goose cook')).toEqual(['storm.dough']);
    expect(search('stealth')).toEqual([]);
  });

  test('takes no notice of upper case, accents and the shape of a quote', () => {
    expect(search('DEJA vu')).toEqual(['storm.deja']);
    expect(search("you've")).toEqual(['storm.deja']);
  });

  test('looks only in the chosen world', () => {
    expect(search('sleepy', 'mistborn')).toEqual(['mist.sleepy']);
  });

  test('finds nothing for an empty search', () => {
    expect(search('  ')).toEqual([]);
  });
});
