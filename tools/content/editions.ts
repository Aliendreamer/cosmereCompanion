import { z } from 'zod';

import type { Edition } from '../../src/content/types.ts';

// The fields we read from an Open Library record: https://openlibrary.org/works/<id>/editions.json
const record = z.object({
  key: z.string(),
  title: z.string().optional(),
  physical_format: z.string().optional(),
  publishers: z.array(z.string()).optional(),
  publish_date: z.string().optional(),
  languages: z.array(z.object({ key: z.string() })).optional(),
  isbn_10: z.array(z.string()).optional(),
  isbn_13: z.array(z.string()).optional(),
});

export const editionsPage = z.object({ entries: z.array(record) });

// The first match wins, so the order matters: an "MP3 CD in a hardcover box" is an audiobook.
const FORMATS: [RegExp, Edition['format']][] = [
  [/audio|sound|\bcd\b|mp3/i, 'audiobook'],
  [/e-?book|kindle|epub|electronic/i, 'ebook'],
  [/hard|library binding|leather|cloth|tapa dura|gebunden|relié/i, 'hardcover'],
  [
    /paper|soft|mass market|tapa blanda|rústica|taschenbuch|broch|pocket|poche|karton kapak/i,
    'paperback',
  ],
];

// Open Library uses the three-letter codes of libraries.
const LANGUAGES: Record<string, string> = {
  eng: 'en',
  bul: 'bg',
  spa: 'es',
  ger: 'de',
  fre: 'fr',
  ita: 'it',
  por: 'pt',
  dut: 'nl',
  pol: 'pl',
  cze: 'cs',
  slo: 'sk',
  hun: 'hu',
  rum: 'ro',
  rus: 'ru',
  ukr: 'uk',
  srp: 'sr',
  hrv: 'hr',
  slv: 'sl',
  gre: 'el',
  tur: 'tr',
  heb: 'he',
  cat: 'ca',
  swe: 'sv',
  dan: 'da',
  fin: 'fi',
  est: 'et',
  lav: 'lv',
  lit: 'lt',
  geo: 'ka',
  chi: 'zh',
  jpn: 'ja',
  kor: 'ko',
  vie: 'vi',
};

// Placeholders from before a book had a name, and sets of several books.
const NOT_ONE_BOOK = /untitled|box(ed)? set|collection set|books? set/i;

// Undefined for a record with nothing to tell a reader. "firstYear" is when the book first came out.
export function toEdition(raw: z.infer<typeof record>, firstYear: number): Edition | undefined {
  if (NOT_ONE_BOOK.test(raw.title ?? '')) return undefined;

  const year = Number(raw.publish_date?.match(/\b20\d{2}\b/)?.[0]);
  const edition: Omit<Edition, 'id'> = {
    format: FORMATS.find(([pattern]) => pattern.test(raw.physical_format ?? ''))?.[1],
    publisher: raw.publishers?.[0]?.trim() || undefined,
    year: year >= firstYear ? year : undefined,
    language: LANGUAGES[raw.languages?.[0]?.key.split('/').pop() ?? ''],
    isbn: [...(raw.isbn_13 ?? []), ...(raw.isbn_10 ?? [])]
      .map((isbn) => isbn.replace(/[^\dx]/gi, '').toUpperCase())
      .find((isbn) => /^(\d{9}[\dX]|\d{13})$/.test(isbn)),
  };
  const known = Object.fromEntries(
    Object.entries(edition).filter(([, value]) => value !== undefined),
  );
  if (Object.keys(known).length === 0) return undefined;
  return { id: raw.key.split('/').pop() ?? raw.key, ...known };
}

// What is already in the file wins, so corrections made by hand survive another import.
export function mergeEditions(existing: Edition[], imported: Edition[]): Edition[] {
  const merged = [...existing];
  for (const edition of imported) {
    const isKnown = merged.some(
      ({ id, isbn }) => id === edition.id || (isbn !== undefined && isbn === edition.isbn),
    );
    if (!isKnown) merged.push(edition);
  }
  return merged.sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999) || a.id.localeCompare(b.id));
}
