import { parseRules } from '@/rules/file';
import { sampleRules } from '@/rules/testing';

const raw = (over: object) => JSON.stringify({ ...sampleRules, ...over });
const withEntry = (over: object) => raw({ entries: [{ ...sampleRules.entries[0], ...over }] });

describe('parseRules', () => {
  test('reads a rules file', () => {
    expect(parseRules(raw({}))).toEqual({ file: sampleRules });
  });

  test.each([
    ['some text', 'Dear diary', 'notRules'],
    ['other JSON', '{"books": []}', 'notRules'],
    ['a list', '[]', 'notRules'],
    ['nothing', 'null', 'notRules'],
    ['a file cut off halfway', raw({}).slice(0, 400), 'damaged'],
    ['entries that are no list', raw({ entries: {} }), 'damaged'],
    [
      'an entry without a name',
      raw({ entries: [{ ...sampleRules.entries[0], name: 3 }] }),
      'damaged',
    ],
    ['an entry of an unknown book', raw({ books: [] }), 'damaged'],
    ['no version', raw({ version: undefined }), 'damaged'],
    ['a value without words', withEntry({ values: [{ label: 'Damage' }] }), 'damaged'],
    ['a value without a label', withEntry({ values: [{ parts: [{ text: 'dent' }] }] }), 'damaged'],
    [
      'a piece of a value that is no text',
      withEntry({ values: [{ label: 'Damage', parts: [2] }] }),
      'damaged',
    ],
    ['a note that is no text', withEntry({ asides: [2] }), 'damaged'],
    ['a mood that is no text', withEntry({ flavour: {} }), 'damaged'],
    ['a heading that is no text', withEntry({ place: [2] }), 'damaged'],
    ['a line about it that is no text', withEntry({ about: 2 }), 'damaged'],
    ['a sheet that is no list', withEntry({ sheet: {} }), 'damaged'],
    ['a title that is no text', withEntry({ sheet: [{ title: 2 }] }), 'damaged'],
    [
      'a number of a sheet without a name',
      withEntry({ sheet: [{ tiles: [{ text: '2' }] }] }),
      'damaged',
    ],
    [
      'a row of a sheet without words',
      withEntry({ sheet: [{ values: [{ label: 'Path' }] }] }),
      'damaged',
    ],
    ['a note that is no object', withEntry({ sheet: [{ notes: ['Spoon'] }] }), 'damaged'],
    [
      'a note whose text is no text',
      withEntry({ sheet: [{ notes: [{ name: 'Spoon', text: 2 }] }] }),
      'damaged',
    ],
    ['a newer version', raw({ version: 2, entries: 'new shape' }), 'newer'],
  ])('refuses %s', (_, text, problem) => {
    expect(parseRules(text)).toEqual({ problem });
  });
});
