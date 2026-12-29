import { doc, getDocFromServer, getFirestore } from '@react-native-firebase/firestore';

import type { PublishedRules } from '@/rules/types';

// The rules the content job published; see tools/content/rules.ts. Always asks the server: a saved copy would not tell
// whether the rules are still published.
export const published = {
  // Gives null when no rules are published.
  async index(): Promise<PublishedRules | null> {
    return (await read<PublishedRules>('index')) ?? null;
  },

  async text({ id, parts }: PublishedRules): Promise<string> {
    const documents = await Promise.all(
      Array.from({ length: parts }, (_, part) => read<{ text: string }>(`${id}-${part}`)),
    );
    return documents
      .map((document) => {
        if (!document) throw new Error('A part of the rules is gone: newer ones were published');
        return document.text;
      })
      .join('');
  },
};

async function read<Data>(name: string): Promise<Data | undefined> {
  const snapshot = await getDocFromServer(doc(getFirestore(), `rules/${name}`));
  return snapshot.data() as Data | undefined;
}
