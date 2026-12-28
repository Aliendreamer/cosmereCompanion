import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { makeRulesFile } from './files.ts';

const books = [
  { id: 'first', title: 'First', world: 'stormlight' as const },
  { id: 'second', title: 'Second', world: 'mistborn' as const },
];
const records = (id: string, count: number) =>
  JSON.stringify({
    game: 'cosmere',
    book: id,
    pageOffset: 0,
    records: Array.from({ length: count }, (_, index) => ({
      id: `${id}.${index}`,
      kind: 'rule',
      name: `Made-up rule ${index}`,
      place: [],
      page: 1,
      marks: [],
      fields: {},
      text: 'Made up.',
      questions: [],
    })),
  });

let folder: string;
let target: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'rules-'));
  target = join(folder, 'out', 'rules.json');
  writeFileSync(join(folder, 'first.records.json'), records('first', 2));
  writeFileSync(join(folder, 'second.records.json'), records('second', 3));
});
afterEach(() => rmSync(folder, { recursive: true }));

const make = () => makeRulesFile({ books, folder, target, madeOn: '2026-12-28' });

describe('makeRulesFile', () => {
  test('writes one file and counts the entries of each book', () => {
    expect(make()).toEqual({
      counts: [
        ['First', 2],
        ['Second', 3],
      ],
      gone: [],
    });
    expect(JSON.parse(readFileSync(target, 'utf8')).entries).toHaveLength(5);
  });

  test('lays the corrections beside the records over them', () => {
    writeFileSync(
      join(folder, 'first.overrides.json'),
      JSON.stringify({
        corrections: [{ recordId: 'first.0', field: 'name', value: 'Corrected' }],
        approvals: [],
      }),
    );

    make();

    expect(JSON.parse(readFileSync(target, 'utf8')).entries[0].name).toBe('Corrected');
  });

  test('names a book whose records are missing, and keeps the file made before', () => {
    make();
    const before = readFileSync(target, 'utf8');
    rmSync(join(folder, 'second.records.json'));

    expect(make).toThrow(/second/);

    expect(readFileSync(target, 'utf8')).toBe(before);
    expect(readdirSync(join(folder, 'out'))).toEqual(['rules.json']);
  });

  test('makes no file when the first run fails', () => {
    writeFileSync(join(folder, 'first.records.json'), '\0GITCRYPT\0');

    expect(make).toThrow(/first.*encrypted/);

    expect(existsSync(target)).toBe(false);
  });
});
