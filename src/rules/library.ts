import { type GroupId, groupOf, GROUPS, kindOrder } from '@/rules/groups';
import type { RuleEntry, RulesBook, RulesFile, RulesWorld } from '@/rules/types';
import { plain } from '@/rules/words';

export type WorldChoice = RulesWorld | 'all';

// An entry with what the lists and the search need to know of it.
export type RuleItem = RuleEntry & {
  bookTitle: string;
  world?: RulesWorld;
  group: GroupId;
  plainName: string;
  // Everything it can be found by, the name included.
  plainText: string;
};

export type Library = {
  books: RulesBook[];
  items: RuleItem[];
  byId: Map<string, RuleItem>;
};

// The title is a name from the books, or there is a kind to name. In a list that needs no headings the title is empty.
export type RuleSection = { title: string; kind?: string; items: RuleItem[] };

export function createLibrary({ books, entries }: RulesFile): Library {
  const bookById = new Map(books.map((book) => [book.id, book]));
  const items = entries.map((entry): RuleItem => {
    const book = bookById.get(entry.book);
    return {
      ...entry,
      bookTitle: book?.title ?? entry.book,
      world: book?.world,
      group: groupOf(entry.kind),
      plainName: plain(entry.name),
      plainText: plain(wordsIn(entry).join('\n')),
    };
  });
  return { books, items, byId: new Map(items.map((item) => [item.id, item])) };
}

// The groups that have something in this world.
export function groupsIn({ items }: Library, world: WorldChoice): GroupId[] {
  const present = new Set(items.filter((item) => isIn(item, world)).map(({ group }) => group));
  return GROUPS.filter((group) => present.has(group));
}

// The books that have general rules in this world.
export function booksIn({ books, items }: Library, world: WorldChoice): RulesBook[] {
  const present = new Set(
    items.filter((item) => item.group === 'rules' && isIn(item, world)).map(({ book }) => book),
  );
  return books.filter(({ id }) => present.has(id));
}

// The entries of a group in sections: talents by tree, the rules of a book by chapter, characters by book, the rest by
// kind.
export function listGroup(
  { books, items }: Library,
  group: GroupId,
  world: WorldChoice,
  book?: string,
): RuleSection[] {
  const listed = items.filter(
    (item) => item.group === group && isIn(item, world) && (!book || item.book === book),
  );
  // An entry without headings opens a chapter of its own name.
  if (group === 'rules') return sectionsBy(listed, ({ place, name }) => place[0] ?? name);

  const byName = listed.sort((a, b) => compare(a.plainName, b.plainName));
  if (group === 'talents') {
    return sectionsBy(byName, ({ tree }) => tree ?? '').sort((a, b) => compare(a.title, b.title));
  }
  if (group === 'heroes') {
    return books
      .map(({ id, title }) => ({ title, items: byName.filter((item) => item.book === id) }))
      .filter((section) => section.items.length > 0);
  }
  const kinds = [...groupBy(byName, ({ kind }) => kind)].sort(
    ([a], [b]) => kindOrder(a) - kindOrder(b),
  );
  return kinds.map(([kind, inside]) => ({
    title: '',
    ...(kinds.length > 1 && { kind }),
    items: inside,
  }));
}

// The entries with all the words, the best first: by how well the name fits, then by what is looked up most.
export function searchRules({ items }: Library, query: string, world: WorldChoice): RuleItem[] {
  const wanted = plain(query).trim().replace(/\s+/g, ' ');
  if (!wanted) return [];
  const words = wanted.split(' ');

  return items
    .filter((item) => isIn(item, world) && words.every((word) => item.plainText.includes(word)))
    .map((item) => ({ item, rank: rankOf(item.plainName, wanted, words) }))
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        GROUPS.indexOf(a.item.group) - GROUPS.indexOf(b.item.group) ||
        compare(a.item.plainName, b.item.plainName),
    )
    .map(({ item }) => item);
}

function rankOf(name: string, wanted: string, words: string[]): number {
  if (name === wanted) return 0;
  if (name.startsWith(wanted)) return 1;
  if (words.every((word) => ` ${name}`.includes(` ${word}`))) return 2;
  if (words.every((word) => name.includes(word))) return 3;
  return 4;
}

function isIn(item: RuleItem, world: WorldChoice): boolean {
  return world === 'all' || !item.world || item.world === world;
}

function wordsIn(entry: RuleEntry): string[] {
  const { kind, name, about = '', text, values = [], flavour = '', asides = [] } = entry;
  // Every character has every skill, so a sheet would only be in the way.
  if (kind === 'hero') return [name, about];
  const shown = values.flatMap(({ parts }) => parts.map((part) => part.text));
  return [name, about, text, ...shown, flavour, ...asides];
}

// Sorting thousands of names by the rules of a language is slow on a phone, and these are all English.
function compare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function sectionsBy(items: RuleItem[], titleOf: (item: RuleItem) => string): RuleSection[] {
  return [...groupBy(items, titleOf)].map(([title, inside]) => ({ title, items: inside }));
}

function groupBy(items: RuleItem[], keyOf: (item: RuleItem) => string): Map<string, RuleItem[]> {
  const groups = new Map<string, RuleItem[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return groups;
}
