import type { Book } from '@/content/types';

const SITE = 'https://coppermind.net';

// The Coppermind's page for some words: the article of that name, or its search results when there is none.
export function wikiPage(words: string): string {
  return `${SITE}/wiki/Special:Search?search=${encodeURIComponent(words)}`;
}

export function isWiki(url: string): boolean {
  return /^https:\/\/([\w-]+\.)*coppermind\.net(:\d+)?([/?#]|$)/i.test(url);
}

// Places to start, by what the wiki calls them.
export const STARTS = [
  { name: 'roshar', words: 'Roshar' },
  { name: 'scadrial', words: 'Scadrial' },
  { name: 'nalthis', words: 'Nalthis' },
  { name: 'sel', words: 'Sel' },
  { name: 'characters', words: 'Category:Characters' },
  { name: 'magic', words: 'Investiture' },
] as const;

// Books that have another name in the wiki, by their ID.
const NAMES: Record<string, string> = {
  elantris: 'Elantris (book)',
  'elsecaller-king-lopen': 'King Lopen the First of Alethkar',
  'ghostbloods-1': 'Mistborn: Ghostbloods',
  'ghostbloods-2': 'Mistborn: Ghostbloods',
  'ghostbloods-3': 'Mistborn: Ghostbloods',
  'stormlight-6': 'Stormlight 6',
  'white-sand-1': 'White Sand Volume 1',
  'white-sand-2': 'White Sand Volume 2',
  'white-sand-3': 'White Sand Volume 3',
  'white-sand-omnibus': 'White Sand (series)',
};

// The words that lead to the article of a Cosmere book.
export function wordsFor({ id, title, universe }: Book): string | undefined {
  if (universe !== 'cosmere') return undefined;
  return NAMES[id] ?? title.replaceAll('’', "'");
}
