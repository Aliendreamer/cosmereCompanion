import { File, Paths } from 'expo-file-system';

import { published } from '@/rules/published';
import { rulesStore } from '@/rules/store';
import { sampleRules } from '@/rules/testing';
import type { RulesFile } from '@/rules/types';

const { index, text } = jest.mocked(published);
const publish = (id: string, file: RulesFile, over: object = {}) => {
  const { madeOn, version, entries } = file;
  index.mockResolvedValue({ id, version, madeOn, count: entries.length, parts: 1, ...over });
  text.mockResolvedValue(JSON.stringify(file));
};
const other = { ...sampleRules, madeOn: '2027-01-05', entries: sampleRules.entries.slice(0, 1) };

const namesOnPhone = () => Paths.document.list().map(({ name }) => name);
// Makes one kind of work on one file fail, as on a full phone.
const failFor = (work: 'move' | 'write', name: string) => {
  const original = File.prototype[work] as (...args: unknown[]) => Promise<void>;
  jest.spyOn(File.prototype, work).mockImplementation(function (this: File, ...args: unknown[]) {
    return this.name === name ? Promise.reject(new Error('no space')) : original.apply(this, args);
  });
};

beforeEach(async () => {
  index.mockReset().mockResolvedValue(null);
  text.mockReset();
  await rulesStore.update();
});
afterEach(() => jest.restoreAllMocks());

describe('rulesStore', () => {
  test('has nothing while nothing is published', async () => {
    expect(await rulesStore.update()).toBe('same');
    expect(rulesStore.summary()).toBeNull();
  });

  test('downloads published rules and keeps them for later', async () => {
    publish('one', sampleRules);

    expect(await rulesStore.update()).toEqual(sampleRules);

    expect(rulesStore.summary()).toMatchObject({
      madeOn: '2026-12-28',
      count: sampleRules.entries.length,
    });
    index.mockRejectedValue(new Error('offline'));
    await expect(rulesStore.update()).rejects.toThrow();
    expect(await rulesStore.load()).toEqual(sampleRules);
  });

  test('downloads the same rules only once', async () => {
    publish('one', sampleRules);
    await rulesStore.update();

    expect(await rulesStore.update()).toBe('same');
    expect(text).toHaveBeenCalledTimes(1);
  });

  test('replaces the rules with newer ones', async () => {
    publish('one', sampleRules);
    await rulesStore.update();
    publish('two', other);

    expect(await rulesStore.update()).toEqual(other);

    expect(rulesStore.summary()).toMatchObject({ madeOn: '2027-01-05', count: 1 });
    expect(await rulesStore.load()).toEqual(other);
  });

  test('keeps the old rules when the download fails, and tries again', async () => {
    publish('one', sampleRules);
    await rulesStore.update();
    publish('two', other);
    text.mockRejectedValueOnce(new Error('connection lost'));

    await expect(rulesStore.update()).rejects.toThrow('connection lost');

    expect(await rulesStore.load()).toEqual(sampleRules);
    expect(await rulesStore.update()).toEqual(other);
  });

  test('keeps the old rules when the new ones are damaged, and downloads those only once', async () => {
    publish('one', sampleRules);
    await rulesStore.update();
    publish('two', other);
    text.mockResolvedValue('{"format":"sanderson-hub-rules"');

    await expect(rulesStore.update()).rejects.toThrow('damaged');

    expect(await rulesStore.update()).toBe('same');
    expect(text).toHaveBeenCalledTimes(2);
    expect(await rulesStore.load()).toEqual(sampleRules);
  });

  test('does not download rules that need a newer app', async () => {
    publish('one', sampleRules);
    await rulesStore.update();
    publish('two', other, { version: 99 });

    expect(await rulesStore.update()).toBe('same');

    expect(text).toHaveBeenCalledTimes(1);
    expect(await rulesStore.load()).toEqual(sampleRules);
  });

  test('removes the rules when they are withdrawn', async () => {
    publish('one', sampleRules);
    await rulesStore.update();
    index.mockResolvedValue(null);

    expect(await rulesStore.update()).toBe('withdrawn');

    expect(rulesStore.summary()).toBeNull();
    expect(namesOnPhone()).toEqual([]);
  });

  test.each([
    ['the rules', 'write', 'rules-two.json'],
    ['their summary', 'write', 'rules.part.json'],
    ['their summary in its place', 'move', 'rules.part.json'],
  ] as const)('keeps the old rules when the phone has no space for %s', async (_, work, name) => {
    publish('one', sampleRules);
    await rulesStore.update();
    const before = namesOnPhone();
    publish('two', other);
    failFor(work, name);

    await expect(rulesStore.update()).rejects.toThrow('no space');

    expect(rulesStore.summary()?.madeOn).toBe('2026-12-28');
    expect(await rulesStore.load()).toEqual(sampleRules);
    expect(namesOnPhone()).toEqual(before);
  });

  test('keeps only the newest rules', async () => {
    publish('one', sampleRules);
    await rulesStore.update();
    publish('two', other);
    await rulesStore.update();

    expect(namesOnPhone().sort()).toEqual(['rules-summary.json', 'rules-two.json']);
  });

  test('removes what a stopped download left behind once nothing is published', async () => {
    await new File(Paths.document, 'rules-half.json').write('{"form');

    expect(await rulesStore.update()).toBe('same');

    expect(namesOnPhone()).toEqual([]);
  });

  test('forgets rules that can no longer be read, so they are downloaded again', async () => {
    publish('one', sampleRules);
    await rulesStore.update();
    await new File(Paths.document, 'rules-one.json').write('broken');

    await expect(rulesStore.load()).rejects.toThrow();

    expect(await rulesStore.update()).toEqual(sampleRules);
  });

  test('uses the rules inside the owner’s own build while none are published', async () => {
    const inApp = (name: string) => new File(Paths.bundle, name);
    await inApp('rules.json').write(JSON.stringify(sampleRules));
    await inApp('rules-summary.json').write(JSON.stringify({ madeOn: '2026-12-28', count: 17 }));

    expect(await rulesStore.update()).toBe('same');
    expect(rulesStore.summary()).toEqual({ madeOn: '2026-12-28', count: 17 });
    expect(await rulesStore.load()).toEqual(sampleRules);

    publish('two', other);
    await rulesStore.update();
    expect(await rulesStore.load()).toEqual(other);

    inApp('rules.json').delete();
    inApp('rules-summary.json').delete();
  });
});
