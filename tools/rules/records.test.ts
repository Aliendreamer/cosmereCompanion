import { readRecords } from './records.ts';

// Made-up entries. Never copy a line from a book into a test: this repo is public.
const blade = {
  id: 'made-up.weapon.test-blade',
  kind: 'weapon',
  name: 'Test Blade',
  place: ['Gear', 'Test Weapons'],
  page: 14,
  marks: [{ page: 14, box: [0, 0, 10, 10] }],
  fields: { damage: '1d2', range: 'Melee' },
  text: 'A blade for tests.',
  questions: [],
};
const file = (records: unknown[] = [blade]) =>
  JSON.stringify({ game: 'cosmere', book: 'made-up', pageOffset: 4, records });
const corrections = (...list: { recordId?: string; field: string; value: unknown }[]) =>
  JSON.stringify({
    corrections: list.map((item) => ({ recordId: blade.id, read: null, reason: 'test', ...item })),
    approvals: [],
  });

describe('readRecords', () => {
  test('reads the records and how far the printed pages are off', () => {
    const { records, pageOffset, gone } = readRecords('made-up', file());

    expect(records).toEqual([expect.objectContaining({ name: 'Test Blade', page: 14 })]);
    expect(pageOffset).toBe(4);
    expect(gone).toEqual([]);
  });

  test('takes a book without printed page numbers as not off', () => {
    const raw = JSON.stringify({ game: 'cosmere', book: 'made-up', pageOffset: null, records: [] });

    expect(readRecords('made-up', raw).pageOffset).toBe(0);
  });

  test('lays corrections of the name, the text and a value over a record', () => {
    const overrides = corrections(
      { field: 'name', value: 'Right Blade' },
      { field: 'text', value: 'The right text.' },
      { field: 'fields.damage', value: '1d3' },
      { field: 'fields.weight', value: '2 lb.' },
    );

    expect(readRecords('made-up', file(), overrides).records[0]).toMatchObject({
      name: 'Right Blade',
      text: 'The right text.',
      fields: { damage: '1d3', range: 'Melee', weight: '2 lb.' },
    });
  });

  test('names a correction whose record is gone and skips it', () => {
    const overrides = corrections({ recordId: 'made-up.gone', field: 'name', value: 'Nobody' });

    const { records, gone } = readRecords('made-up', file(), overrides);

    expect(gone).toEqual(['made-up.gone: name']);
    expect(records[0]?.name).toBe('Test Blade');
  });

  test.each([
    ['still encrypted', '\0GITCRYPT\0abc', /made-up.*encrypted/],
    ['not JSON', '{"records": [', /made-up.*cannot be read/],
    ['of an unknown shape', file([{ ...blade, page: 'fourteen' }]), /made-up.*records\.0\.page/s],
  ])('refuses records that are %s, naming the book', (_, raw, message) => {
    expect(() => readRecords('made-up', raw)).toThrow(message);
  });

  test('refuses corrections it does not know how to lay over', () => {
    expect(() => readRecords('made-up', file(), corrections({ field: 'page', value: 3 }))).toThrow(
      /made-up.*"page" cannot be corrected/s,
    );
  });

  test('refuses a corrected name that is no text', () => {
    expect(() => readRecords('made-up', file(), corrections({ field: 'name', value: 3 }))).toThrow(
      /made-up.*name.*must be text/,
    );
  });
});
