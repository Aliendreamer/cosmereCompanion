import { getDocFromServer } from '@react-native-firebase/firestore';

import { published } from '@/rules/published';

jest.unmock('@/rules/published');
jest.mock('@react-native-firebase/firestore', () => ({
  getFirestore: () => 'firestore',
  doc: (_firestore: string, path: string) => path,
  getDocFromServer: jest.fn(),
}));
const index = { id: 'abc', version: 1, madeOn: '2026-12-28', count: 2, parts: 2 };
const publish = (documents: Record<string, object>) =>
  (getDocFromServer as jest.Mock).mockImplementation(async (path: string) => ({
    data: () => documents[path],
  }));

describe('published rules', () => {
  test('are named by their index', async () => {
    publish({ 'rules/index': index });

    expect(await published.index()).toEqual(index);
  });

  test('are missing when nothing is published', async () => {
    publish({});

    expect(await published.index()).toBeNull();
  });

  test('are not missing when the phone is offline', async () => {
    (getDocFromServer as jest.Mock).mockRejectedValue(new Error('unavailable'));

    await expect(published.index()).rejects.toThrow('unavailable');
  });

  test('are put together from their parts', async () => {
    publish({ 'rules/abc-0': { text: 'one ' }, 'rules/abc-1': { text: 'two' } });

    expect(await published.text(index)).toBe('one two');
  });

  test('fail when a part is gone', async () => {
    publish({ 'rules/abc-0': { text: 'one ' } });

    await expect(published.text(index)).rejects.toThrow();
  });
});
