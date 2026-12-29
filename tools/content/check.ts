import { z } from 'zod';

import type { Book, Edition, NewsItem, Progress } from '../../src/content/types.ts';
import { parseRules, type RulesProblem } from '../../src/rules/file.ts';
import { WORLDS } from '../../src/worlds/scene.ts';

// The parsed content files, not checked yet. Editions are by book id, as each book has its own file.
export type ContentFiles = {
  books: unknown;
  progress: unknown;
  news: unknown;
  editions: Record<string, unknown>;
  // The text of the rules file. Not every app has one.
  rules?: string;
};

const day = z.iso.date('must be a real day, like 2028-12-01');
const partialDate = z.string().refine(isDate, 'must be a real day, month or year');
const url = z.url({
  protocol: /^https$/,
  error: 'must be a web address that starts with https://',
});
const text = z.string().trim().min(1);

const bookSchema: z.ZodType<Book> = z
  .strictObject({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'may only have a-z, 0-9 and dashes'),
    title: text,
    translations: z
      .strictObject({
        bg: z.strictObject({ title: text.optional(), series: text.optional() }).optional(),
      })
      .optional(),
    universe: z.enum(['cosmere', 'cytoverse', 'other']),
    series: text.optional(),
    position: z.int().positive().optional(),
    readingOrder: z.int().positive(),
    world: z.enum(WORLDS),
    release: z.discriminatedUnion('status', [
      z.strictObject({
        status: z.literal('confirmed'),
        date: partialDate,
        source: url.optional(),
      }),
      z.strictObject({ status: z.literal('expected'), date: partialDate, source: url }),
      z.strictObject({ status: z.literal('unknown') }),
    ]),
  })
  .refine(({ series, position }) => !position || series, 'has a position but no series');

const progressSchema: z.ZodType<Progress> = z.strictObject({
  checkedOn: day,
  projects: z.array(z.strictObject({ name: text, percent: z.int().min(0).max(100) })),
});

const newsSchema: z.ZodType<NewsItem> = z.strictObject({
  title: text,
  url,
  date: day,
  source: z.enum(['youtube', 'blog']),
  image: url.optional(),
});

const editionSchema: z.ZodType<Edition> = z.strictObject({
  id: text,
  format: z.enum(['hardcover', 'paperback', 'ebook', 'audiobook']).optional(),
  publisher: text.optional(),
  year: z.int().min(2000).max(2100).optional(),
  language: z
    .string()
    .regex(/^[a-z]{2}$/, 'must be a two-letter code')
    .optional(),
  isbn: z
    .string()
    .regex(/^(\d{9}[\dX]|\d{13})$/, 'must have 10 or 13 digits')
    .optional(),
});

// Every mistake in the files, each naming its file and place. An empty list means they can be published.
export function checkContent(files: ContentFiles, today: string): string[] {
  const books = checkList('data/books.json', files.books, bookSchema);
  const bookIds = new Set(books.good.map(({ id }) => id));

  return [
    ...books.mistakes,
    ...repeats(books.good).map((id) => `data/books.json: ${id}: is in the list more than once`),
    ...sharedPlaces(books.good),
    ...books.good.flatMap((book) => checkRelease(book, today)),
    ...mistakesIn('data/progress.json', progressSchema.safeParse(files.progress)),
    ...checkList('data/news.json', files.news, newsSchema).mistakes,
    ...Object.entries(files.editions).flatMap(([bookId, editions]) => {
      const path = `data/editions/${bookId}.json`;
      const { good, mistakes } = checkList(path, editions, editionSchema);
      return [
        // A book with a mistake is missing from the good ones, and is named already.
        ...(books.mistakes.length > 0 || bookIds.has(bookId)
          ? []
          : [`${path}: no book in data/books.json has this name`]),
        ...mistakes,
        ...repeats(good).map((id) => `${path}: ${id}: is in the list more than once`),
      ];
    }),
    ...(files.rules === undefined ? [] : checkRules(files.rules)),
  ];
}

const RULES_PROBLEMS: Record<RulesProblem, string> = {
  notRules: 'is not a rules file',
  damaged: 'is damaged, or has an entry of the wrong shape',
  newer: 'needs a newer version of the app',
};

function checkRules(raw: string): string[] {
  const path = 'data/rules.json';
  const result = parseRules(raw);
  if ('problem' in result) return [`${path}: ${RULES_PROBLEMS[result.problem]}`];
  if (result.file.private !== false) {
    return [
      `${path}: may be private, as it does not say "private": false. Never publish text you hold no rights to`,
    ];
  }
  return repeats(result.file.entries).map((id) => `${path}: ${id}: is in the file more than once`);
}

function isDate(value: string): boolean {
  if (!/^\d{4}(-\d{2}){0,2}$/.test(value)) return false;
  return day.safeParse((value + '-01-01').slice(0, 10)).success;
}

function checkList<Item>(path: string, list: unknown, schema: z.ZodType<Item>) {
  if (!Array.isArray(list)) return { good: [], mistakes: [`${path}: must be a list`] };

  const good: Item[] = [];
  const mistakes: string[] = [];
  list.forEach((item, index) => {
    const result = schema.safeParse(item);
    if (result.success) good.push(result.data);
    else
      mistakes.push(...mistakesIn(`${path}: ${item?.id ?? index}`, result, item?.id ? ': ' : '.'));
  });
  return { good, mistakes };
}

function mistakesIn(place: string, result: z.ZodSafeParseResult<unknown>, separator = ': ') {
  return (result.error?.issues ?? []).map(({ path, message }) =>
    path.length > 0 ? `${place}${separator}${path.join('.')}: ${message}` : `${place}: ${message}`,
  );
}

function repeats(items: { id: string }[]): string[] {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const { id } of items) (seen.has(id) ? repeated : seen).add(id);
  return [...repeated];
}

function sharedPlaces(books: Book[]): string[] {
  const places = new Map<string, string>();
  return books.flatMap(({ id, universe, readingOrder }) => {
    const place = `${universe} ${readingOrder}`;
    const other = places.get(place);
    places.set(place, id);
    return other && other !== id
      ? [`data/books.json: ${id}: shares reading order ${readingOrder} with ${other}`]
      : [];
  });
}

function checkRelease({ id, release }: Book, today: string): string[] {
  if (release.status !== 'confirmed') return [];
  const { date, source } = release;
  const place = `data/books.json: ${id}: release`;
  const isFullDay = date.length === 10;

  // Only a year or month that is over says for sure that the book is out.
  if (!isFullDay && date >= today.slice(0, date.length)) {
    return [`${place}.date: a confirmed date needs the full day`];
  }
  return date > today && !source ? [`${place}.source: a coming date needs a source`] : [];
}
