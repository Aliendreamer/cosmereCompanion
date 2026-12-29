import { isDeepStrictEqual } from 'node:util';

import type { Book, NewsItem } from '../../src/content/types.ts';
import { alertId, alertsFor } from './alerts.ts';
import { checkContent, type ContentFiles } from './check.ts';
import type { AlertState } from './outbox.ts';
import { mergeNews } from './youtube.ts';

// Firestore documents by path, such as "content/books".
export type Documents = Record<string, unknown>;

const BOOKS = 'content/books';
const NEWS = 'content/news';

export type Store = {
  // Leaves out the documents that do not exist.
  read: (paths: string[]) => Promise<Documents>;
  // Writes all of them or none.
  write: (documents: Documents) => Promise<void>;
  // The paths of all documents in a collection.
  list: (collection: string) => Promise<string[]>;
  // Removes all of them or none.
  remove: (paths: string[]) => Promise<void>;
};

// Publishes the documents that changed, with the alerts they cause, and returns their paths. Throws when a file has
// a mistake.
// Without "videos", the videos published earlier stay.
export async function publishContent(
  files: ContentFiles,
  store: Store,
  now: Date,
  videos?: NewsItem[],
): Promise<string[]> {
  const mistakes = checkContent(files, now.toISOString().slice(0, 10));
  if (mistakes.length > 0) throw new Error(`Nothing was published:\n${mistakes.join('\n')}`);

  const documents = toDocuments(files);
  const published = await store.read(Object.keys(documents));
  const saved = published[NEWS] as { items: NewsItem[] } | undefined;
  documents[NEWS] = { items: mergeNews(files.news as NewsItem[], videos, saved?.items) };

  const changed = Object.entries(documents).filter(
    ([path, document]) => !isDeepStrictEqual(document, published[path]),
  );
  const before = published[BOOKS] as { books: Book[] } | undefined;
  const alerts = await newAlerts(before?.books, files.books as Book[], store, now);
  const writes = { ...Object.fromEntries(changed), ...alerts };

  if (Object.keys(writes).length > 0) await store.write(writes);
  return Object.keys(writes);
}

// The alerts that were not recorded before, waiting to be sent.
async function newAlerts(
  before: Book[] | undefined,
  after: Book[],
  store: Store,
  now: Date,
): Promise<Documents> {
  const state: AlertState = 'waiting';
  const alerts = Object.fromEntries(
    alertsFor(before, after, now).map((alert) => [`alerts/${alertId(alert)}`, { ...alert, state }]),
  );
  const paths = Object.keys(alerts);
  const recorded = paths.length > 0 ? await store.read(paths) : {};
  return Object.fromEntries(Object.entries(alerts).filter(([path]) => !recorded[path]));
}

function toDocuments({ books, progress, news, editions }: ContentFiles): Documents {
  return {
    [BOOKS]: { books },
    'content/progress': progress,
    [NEWS]: { items: news },
    ...Object.fromEntries(
      Object.entries(editions).map(([bookId, list]) => [`editions/${bookId}`, { editions: list }]),
    ),
  };
}
