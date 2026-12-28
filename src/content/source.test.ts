import { getDoc, getDocFromCache } from '@react-native-firebase/firestore';

import { source } from '@/content/source';
import { sampleContent, sampleEditions } from '@/content/testing';

jest.mock('@react-native-firebase/firestore', () => ({
  getFirestore: () => 'firestore',
  doc: (_firestore: string, path: string) => path,
  getDoc: jest.fn(),
  getDocFromCache: jest.fn(),
}));

const PUBLISHED: Record<string, object> = {
  'content/books': { books: sampleContent.books },
  'content/progress': sampleContent.progress,
  'content/news': { items: sampleContent.news },
  'editions/the-final-empire': { editions: sampleEditions },
};

const snapshot = (path: unknown, fromCache: boolean) => ({
  data: () => PUBLISHED[path as string],
  metadata: { fromCache },
});
const answer = (reader: unknown, fromCache: boolean) =>
  (reader as jest.Mock).mockImplementation(async (path) => snapshot(path, fromCache));
const fail = (reader: unknown) => (reader as jest.Mock).mockRejectedValue(new Error('unavailable'));
const neverAnswer = (reader: unknown) =>
  (reader as jest.Mock).mockReturnValue(new Promise(() => {}));

beforeEach(() => {
  jest.useFakeTimers();
  fail(getDocFromCache);
});
afterEach(() => jest.useRealTimers());

describe('load', () => {
  test('gives the published content', async () => {
    answer(getDoc, false);

    expect(await source.load()).toEqual({ content: sampleContent, offline: false });
  });

  test('says when the content was saved on the phone earlier', async () => {
    answer(getDoc, true);

    expect(await source.load()).toEqual({ content: sampleContent, offline: true });
  });

  test('turns to the saved content when the connection hangs', async () => {
    neverAnswer(getDoc);
    answer(getDocFromCache, true);

    const loading = source.load();
    await jest.advanceTimersByTimeAsync(4000);

    expect(await loading).toEqual({ content: sampleContent, offline: true });
  });

  test('fails when there is neither a connection nor saved content', async () => {
    fail(getDoc);

    const loading = expect(source.load()).rejects.toThrow();
    await jest.advanceTimersByTimeAsync(4000);
    await loading;
  });

  test('fails when nothing has been published', async () => {
    (getDoc as jest.Mock).mockResolvedValue({
      data: () => undefined,
      metadata: { fromCache: false },
    });

    const loading = expect(source.load()).rejects.toThrow();
    await jest.advanceTimersByTimeAsync(4000);
    await loading;
  });
});

describe('editions', () => {
  test('gives the editions of one book', async () => {
    answer(getDoc, false);

    expect(await source.editions('the-final-empire')).toEqual(sampleEditions);
  });

  test('gives none for a book without editions', async () => {
    answer(getDoc, false);

    expect(await source.editions('ghostbloods-1')).toEqual([]);
  });

  test('fails offline when the editions of the book were never loaded', async () => {
    (getDoc as jest.Mock).mockResolvedValue({
      data: () => undefined,
      metadata: { fromCache: true },
    });

    const loading = expect(source.editions('the-final-empire')).rejects.toThrow();
    await jest.advanceTimersByTimeAsync(4000);
    await loading;
  });
});
