import { sampleRules } from '../../src/rules/testing.ts';
import { type ContentFiles, checkContent } from './check.ts';

const TODAY = '2026-12-25';
const SOURCE = 'https://example.com/source';

const book = (fields: object = {}) => ({
  id: 'the-final-empire',
  title: 'The Final Empire',
  universe: 'cosmere',
  series: 'Mistborn',
  position: 1,
  readingOrder: 1,
  world: 'ash',
  release: { status: 'confirmed', date: '2006-07-17' },
  ...fields,
});

const files = (changes: Partial<ContentFiles> = {}): ContentFiles => ({
  books: [book()],
  progress: { checkedOn: '2026-12-25', projects: [{ name: 'Riftwake 3', percent: 40 }] },
  news: [{ title: 'A post', url: SOURCE, date: '2026-12-01', source: 'blog' }],
  editions: {
    'the-final-empire': [{ id: 'OL1M', format: 'hardcover', year: 2006, language: 'en' }],
  },
  ...changes,
});

const check = (changes: Partial<ContentFiles>) => checkContent(files(changes), TODAY);
const checkRelease = (release: object) => check({ books: [book({ release })] });

describe('checkContent', () => {
  test('finds nothing wrong in good files', () => {
    expect(check({})).toEqual([]);
  });

  test.each([
    ['2027-02-30', 'a day that does not exist'],
    ['2027-13', 'a month that does not exist'],
    ['soon', 'words'],
  ])('refuses the date %s: %s', (date) => {
    const mistakes = checkRelease({ status: 'expected', date, source: SOURCE });

    expect(mistakes).toHaveLength(1);
    expect(mistakes[0]).toMatch(/^data\/books\.json: the-final-empire: release\.date: /);
  });

  test.each(['2027', '2027-06', '2027-06-15'])('accepts the expected date %s', (date) => {
    expect(checkRelease({ status: 'expected', date, source: SOURCE })).toEqual([]);
  });

  test('refuses a confirmed date without a day', () => {
    expect(checkRelease({ status: 'confirmed', date: '2027-06', source: SOURCE })).toEqual([
      expect.stringMatching(/the-final-empire: release\.date: .*full day/),
    ]);
  });

  test('accepts just a year or a month for a book that has been out for longer than that', () => {
    expect(checkRelease({ status: 'confirmed', date: '2025' })).toEqual([]);
    expect(checkRelease({ status: 'confirmed', date: '2026-11' })).toEqual([]);
    expect(checkRelease({ status: 'confirmed', date: '2026', source: SOURCE })).toHaveLength(1);
  });

  test('refuses a coming date without a source', () => {
    const message = expect.stringMatching(/the-final-empire: .*source/);

    expect(checkRelease({ status: 'confirmed', date: '2027-06-15' })).toEqual([message]);
    expect(checkRelease({ status: 'expected', date: '2027' })).toEqual([message]);
  });

  test('refuses a percentage above 100', () => {
    const projects = [{ name: 'Riftwake 3', percent: 140 }];

    expect(check({ progress: { checkedOn: '2026-12-25', projects } })).toEqual([
      expect.stringMatching(/^data\/progress\.json: projects\.0\.percent: /),
    ]);
  });

  test('refuses a missing field and a misspelled one', () => {
    expect(check({ books: [book({ title: undefined })] })).toEqual([
      expect.stringMatching(/the-final-empire: title: /),
    ]);
    expect(check({ books: [book({ translation: {} })] })).toEqual([
      expect.stringMatching(/translation/),
    ]);
  });

  test('refuses a repeated book', () => {
    expect(check({ books: [book(), book({ position: 2, readingOrder: 2 })] })).toEqual([
      expect.stringMatching(/the-final-empire: .*more than once/),
    ]);
  });

  test('refuses two books in one place of the reading order', () => {
    expect(check({ books: [book(), book({ id: 'other', position: 2 })] })).toEqual([
      expect.stringMatching(/other: .*reading order 1/),
    ]);
  });

  test('accepts a translated title and series', () => {
    const translations = { bg: { title: 'Последната империя', series: 'Мъглороден' } };

    expect(check({ books: [book({ translations })] })).toEqual([]);
  });

  test('refuses a world nobody has drawn', () => {
    expect(check({ books: [book({ world: 'asch' })] })).toEqual([
      expect.stringMatching(/the-final-empire: world: /),
    ]);
  });

  test('refuses a news link that is not a web address', () => {
    const news = [{ title: 'A post', url: 'example', date: '2026-12-01', source: 'blog' }];

    expect(check({ news })).toEqual([expect.stringMatching(/^data\/news\.json: 0\.url: /)]);
  });

  test('refuses editions of a book that is not in the list, and repeated ones', () => {
    expect(check({ editions: { missing: [] } })).toEqual([
      expect.stringMatching(/^data\/editions\/missing\.json: /),
    ]);
    expect(check({ editions: { 'the-final-empire': [{ id: 'OL1M' }, { id: 'OL1M' }] } })).toEqual([
      expect.stringMatching(/^data\/editions\/the-final-empire\.json: OL1M: .*more than once/),
    ]);
  });

  describe('rules', () => {
    const rules = (over: object = {}) =>
      JSON.stringify({ ...sampleRules, private: false, ...over });

    test('accepts a good file', () => {
      expect(check({ rules: rules() })).toEqual([]);
    });

    test.each([
      ['something else', '{}', /not a rules file/],
      ['a damaged file', rules({ entries: 'none' }), /damaged/],
      ['a file for a newer app', rules({ version: 99 }), /newer/],
      ['a private file', rules({ private: true }), /private/],
      ['a file that does not say whether it is private', rules({ private: undefined }), /private/],
      [
        'a repeated entry',
        rules({ entries: [sampleRules.entries[0], sampleRules.entries[0]] }),
        /storm\.sleepy: .*more than once/,
      ],
    ])('refuses %s', (_, raw, message) => {
      const mistakes = check({ rules: raw });

      expect(mistakes).toEqual([expect.stringMatching(message)]);
      expect(mistakes[0]).toMatch(/^data\/rules\.json: /);
    });
  });
});
