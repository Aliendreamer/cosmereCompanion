import { File, Paths } from 'expo-file-system';

import { rulesStore } from '@/rules/store';
import { sampleRules } from '@/rules/testing';

const downloaded = () => new File(Paths.cache, 'downloaded.json');
const pick = async (text: string) => {
  const file = downloaded();
  await file.write(text);
  jest.spyOn(File, 'pickFileAsync').mockResolvedValue({ canceled: false, result: file } as never);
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

beforeEach(() => {
  rulesStore.remove();
  jest.restoreAllMocks();
});

describe('rulesStore', () => {
  test('has nothing at first', () => {
    expect(rulesStore.summary()).toBeNull();
  });

  test('keeps its own copy of the picked file', async () => {
    await pick(JSON.stringify(sampleRules));

    expect(await rulesStore.open()).toEqual({ file: sampleRules });
    // On Android this is the user's own file, not a copy.
    expect(downloaded().exists).toBe(true);
    downloaded().delete();

    expect(rulesStore.summary()).toEqual({
      madeOn: '2026-12-28',
      count: sampleRules.entries.length,
    });
    expect(await rulesStore.load()).toEqual(sampleRules);
  });

  test('replaces the rules with those of a newer file', async () => {
    await pick(JSON.stringify(sampleRules));
    await rulesStore.open();
    await pick(JSON.stringify(other));

    await rulesStore.open();

    expect(rulesStore.summary()).toEqual({ madeOn: '2027-01-05', count: 1 });
    expect(await rulesStore.load()).toEqual(other);
  });

  test('keeps the old rules when the new file is wrong', async () => {
    await pick(JSON.stringify(sampleRules));
    await rulesStore.open();
    await pick('Dear diary');

    expect(await rulesStore.open()).toEqual({ problem: 'notRules' });

    expect(await rulesStore.load()).toEqual(sampleRules);
  });

  test('changes nothing when no file is picked', async () => {
    jest.spyOn(File, 'pickFileAsync').mockResolvedValue({ canceled: true, result: null } as never);

    expect(await rulesStore.open()).toEqual({ cancelled: true });
    expect(rulesStore.summary()).toBeNull();
  });

  test('says so when the phone cannot read the file', async () => {
    jest.spyOn(File, 'pickFileAsync').mockRejectedValue(new Error('no access'));

    expect(await rulesStore.open()).toEqual({ problem: 'failed' });
  });

  test('keeps the old rules and nothing else when the phone is full', async () => {
    await pick(JSON.stringify(sampleRules));
    await rulesStore.open();
    await pick(JSON.stringify(other));
    failFor('move', 'rules.part.json');

    expect(await rulesStore.open()).toEqual({ problem: 'failed' });

    expect(rulesStore.summary()?.madeOn).toBe('2026-12-28');
    expect(await rulesStore.load()).toEqual(sampleRules);
    expect(namesOnPhone()).not.toContain('rules.part.json');
  });

  test('knows the new rules even when their summary could not be saved', async () => {
    await pick(JSON.stringify(sampleRules));
    await rulesStore.open();
    await pick(JSON.stringify(other));
    failFor('write', 'rules-summary.json');

    expect(await rulesStore.open()).toEqual({ file: other });

    expect(rulesStore.summary()).toEqual({ madeOn: '2027-01-05', count: 1 });
  });

  test('forgets the rules when they are removed', async () => {
    await pick(JSON.stringify(sampleRules));
    await rulesStore.open();

    rulesStore.remove();

    expect(rulesStore.summary()).toBeNull();
    expect(namesOnPhone()).toEqual([]);
    await expect(rulesStore.load()).rejects.toThrow();
  });

  describe('in the owner’s own build, with the rules inside', () => {
    const inApp = (name: string) => new File(Paths.bundle, name);
    beforeEach(async () => {
      await inApp('rules.json').write(JSON.stringify(sampleRules));
      await inApp('rules-summary.json').write(JSON.stringify({ madeOn: '2026-12-28', count: 17 }));
    });
    afterEach(() => {
      inApp('rules.json').delete();
      inApp('rules-summary.json').delete();
    });

    test('has them without opening a file', async () => {
      expect(rulesStore.summary()).toEqual({ madeOn: '2026-12-28', count: 17, builtIn: true });
      expect(await rulesStore.load()).toEqual(sampleRules);
    });

    test('uses an opened file instead, until it is removed', async () => {
      await pick(JSON.stringify(other));
      await rulesStore.open();
      expect(rulesStore.summary()).toEqual({ madeOn: '2027-01-05', count: 1 });
      expect(await rulesStore.load()).toEqual(other);

      rulesStore.remove();

      expect(rulesStore.summary()?.builtIn).toBe(true);
      expect(await rulesStore.load()).toEqual(sampleRules);
    });
  });
});
