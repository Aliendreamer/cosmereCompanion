import type { ContentFiles } from './check.ts';
import { type Documents, publishContent, type Store } from './publish.ts';

const TODAY = '2026-12-25';
const NOW = new Date('2026-12-25T14:00:00Z');
const book = {
  id: 'the-final-empire',
  title: 'The Final Empire',
  universe: 'cosmere',
  readingOrder: 1,
  world: 'ash',
  release: { status: 'confirmed', date: '2006-07-17' },
};
const files: ContentFiles = {
  books: [book],
  progress: { checkedOn: TODAY, projects: [{ name: 'Riftwake 3', percent: 40 }] },
  news: [{ title: 'A post', url: 'https://example.com', date: '2026-12-01', source: 'blog' }],
  editions: { 'the-final-empire': [{ id: 'OL1M', year: 2006 }] },
};

// Keeps the documents in memory, and remembers each write.
function fakeStore(documents: Documents = {}) {
  const writes: Documents[] = [];
  const store: Store = {
    read: async (paths) =>
      Object.fromEntries(
        paths.flatMap((path) => (documents[path] ? [[path, documents[path]]] : [])),
      ),
    write: async (changed) => {
      writes.push(changed);
      Object.assign(documents, changed);
    },
  };
  return { store, documents, writes };
}

describe('publishContent', () => {
  test('publishes everything the first time', async () => {
    const { store, documents } = fakeStore();

    await publishContent(files, store, NOW);

    expect(documents).toEqual({
      'content/books': { books: files.books },
      'content/progress': files.progress,
      'content/news': { items: files.news },
      'editions/the-final-empire': { editions: files.editions['the-final-empire'] },
    });
  });

  test('writes nothing when nothing changed', async () => {
    const { store, writes } = fakeStore();
    await publishContent(files, store, NOW);

    expect(await publishContent(structuredClone(files), store, NOW)).toEqual([]);
    expect(writes).toHaveLength(1);
  });

  test('writes only what changed', async () => {
    const { store, writes } = fakeStore();
    await publishContent(files, store, NOW);
    const progress = { checkedOn: TODAY, projects: [{ name: 'Riftwake 3', percent: 45 }] };

    expect(await publishContent({ ...files, progress }, store, NOW)).toEqual(['content/progress']);
    expect(writes[1]).toEqual({ 'content/progress': progress });
  });

  test('publishes videos with the links added by hand, and keeps them when YouTube is down', async () => {
    const { store, documents } = fakeStore();
    const video = {
      title: 'Weekly update',
      url: 'https://www.youtube.com/watch?v=abc',
      date: '2026-12-22T18:03:44Z',
      source: 'youtube' as const,
    };
    const items = [...(files.news as object[]), video];

    await publishContent(files, store, NOW, [video]);
    expect(documents['content/news']).toEqual({ items });

    expect(await publishContent(files, store, NOW)).toEqual([]);
    expect(documents['content/news']).toEqual({ items });
  });

  test('records the alerts of a changed date in the same write, once', async () => {
    const { store, writes } = fakeStore();
    const release = { status: 'confirmed', date: '2027-04-06', source: 'https://example.com' };
    const moved = { ...files, books: [{ ...book, release }] };
    await publishContent(files, store, NOW);

    await publishContent(moved, store, NOW);
    await publishContent(moved, store, NOW);

    expect(writes).toHaveLength(2);
    expect(writes[1]).toEqual({
      'content/books': { books: moved.books },
      'alerts/the-final-empire_moved_2027-04-06_en': {
        bookId: 'the-final-empire',
        kind: 'moved',
        date: '2027-04-06',
        language: 'en',
        state: 'waiting',
      },
      'alerts/the-final-empire_moved_2027-04-06_bg': expect.objectContaining({ language: 'bg' }),
    });
  });

  test('records a release once, on a day when no file changed', async () => {
    const { store, writes } = fakeStore();
    const release = { status: 'confirmed', date: TODAY };
    const out = { ...files, books: [{ ...book, release }] };
    await publishContent(out, store, new Date('2026-12-25T10:00:00Z'));

    await publishContent(out, store, NOW);
    await publishContent(out, store, NOW);

    expect(writes.slice(1).map(Object.keys)).toEqual([
      [
        'alerts/the-final-empire_released_2026-12-25_en',
        'alerts/the-final-empire_released_2026-12-25_bg',
      ],
    ]);
  });

  test('publishes nothing when any file has a mistake', async () => {
    const { store, documents } = fakeStore();
    const progress = { checkedOn: TODAY, projects: [{ name: 'Riftwake 3', percent: 140 }] };

    await expect(publishContent({ ...files, progress }, store, NOW)).rejects.toThrow(/percent/);

    expect(documents).toEqual({});
  });
});
