import { doc, getDoc, getDocFromCache, getFirestore } from '@react-native-firebase/firestore';

import type { Book, Edition, NewsItem, Progress } from '@/content/types';

export type Content = { books: Book[]; progress: Progress; news: NewsItem[] };
export type Loaded = { content: Content; offline: boolean };

export type ContentSource = {
  load: () => Promise<Loaded>;
  editions: (bookId: string) => Promise<Edition[]>;
};

// How long to wait for Firestore before showing what the phone saved earlier.
const PATIENCE = 4000;

// The published content. The job in tools/content writes these documents, and Firestore keeps a copy on the phone.
export const source: ContentSource = {
  load: async () => {
    const [books, progress, news] = await Promise.all([
      read<{ books: Book[] }>('content/books'),
      read<Progress>('content/progress'),
      read<{ items: NewsItem[] }>('content/news'),
    ]);
    if (!books.data || !progress.data || !news.data) throw new Error('Nothing is published yet');
    return {
      content: { books: books.data.books, progress: progress.data, news: news.data.items },
      offline: books.offline || progress.offline || news.offline,
    };
  },

  editions: async (bookId) => {
    const { data, offline } = await read<{ editions: Edition[] }>(`editions/${bookId}`);
    // Offline, a missing document may only mean that this phone never loaded it.
    if (!data && offline) throw new Error('The editions were never loaded on this phone');
    return data?.editions ?? [];
  },
};

// The first answer wins: the server's, or after a while the copy on the phone.
async function read<Data>(path: string): Promise<{ data: Data | undefined; offline: boolean }> {
  const reference = doc(getFirestore(), path);
  const saved = new Promise((resolve) => setTimeout(resolve, PATIENCE)).then(() =>
    getDocFromCache(reference),
  );
  const snapshot = await Promise.any([getDoc(reference), saved]);
  return { data: snapshot.data() as Data | undefined, offline: snapshot.metadata.fromCache };
}
