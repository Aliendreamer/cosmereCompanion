import { sampleRules } from '../../src/rules/testing.ts';
import type { PublishedRules } from '../../src/rules/types.ts';
import type { Documents } from './publish.ts';
import { PART_SIZE, publishRules } from './rules.ts';
import { fakeStore } from './testing.ts';

const raw = JSON.stringify(sampleRules, null, 2);
const newer = JSON.stringify({ ...sampleRules, madeOn: '2027-02-01' });
const indexOf = (documents: Documents) => documents['rules/index'] as PublishedRules;
const textOf = (documents: Documents) => {
  const { id, parts } = indexOf(documents);
  return Array.from({ length: parts }, (_, part) => documents[`rules/${id}-${part}`])
    .map((document) => (document as { text: string }).text)
    .join('');
};

describe('publishRules', () => {
  test('publishes the rules, and says last that they are there', async () => {
    const { store, documents, work } = fakeStore();

    await publishRules(raw, store);

    expect(indexOf(documents)).toEqual({
      id: expect.stringMatching(/^[0-9a-f]{16}$/),
      version: 1,
      madeOn: '2026-12-28',
      count: sampleRules.entries.length,
      parts: 1,
    });
    expect(JSON.parse(textOf(documents))).toEqual(sampleRules);
    expect(work.at(-1)).toBe('write rules/index');
  });

  test('cuts long rules into parts that fit a document, and never through a letter', async () => {
    const { store, documents } = fakeStore();
    // Letters of one, two, three and four bytes, so that a cut by bytes falls inside one sooner or later.
    const text = 'aж’🦀'.repeat(250_000);
    const long = { ...sampleRules, entries: [{ ...sampleRules.entries[0]!, text }] };

    await publishRules(JSON.stringify(long), store);

    expect(indexOf(documents).parts).toBe(3);
    for (const document of Object.values(documents)) {
      expect(Buffer.byteLength(JSON.stringify(document))).toBeLessThan(PART_SIZE + 100);
    }
    expect(JSON.parse(textOf(documents))).toEqual(long);
  });

  test('writes nothing when the rules are the same', async () => {
    const { store, work } = fakeStore();
    await publishRules(raw, store);
    work.length = 0;

    expect(await publishRules(JSON.stringify(sampleRules), store)).toEqual([]);
    expect(work).toEqual([]);
  });

  test('removes the parts of older rules once the newer ones are there', async () => {
    const { store, documents, work } = fakeStore();
    await publishRules(raw, store);
    const { id } = indexOf(documents);
    work.length = 0;

    await publishRules(newer, store);

    expect(work.slice(-2)).toEqual(['write rules/index', `remove rules/${id}-0`]);
    expect(JSON.parse(textOf(documents)).madeOn).toBe('2027-02-01');
  });

  test('withdraws the rules when there is no file, also what an earlier run left behind', async () => {
    const { store, documents } = fakeStore({ 'content/books': {}, 'rules/old-0': { text: '' } });
    await publishRules(raw, store);

    await publishRules(undefined, store);

    expect(Object.keys(documents)).toEqual(['content/books']);
    expect(await publishRules(undefined, store)).toEqual([]);
  });
});
