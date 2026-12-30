import {
  type RuleEntry,
  RULES_FORMAT,
  RULES_VERSION,
  type RulesFile,
  type RulesWorld,
} from '../../src/rules/types.ts';
import type { RulesBookSource } from './books.ts';
import { entryFinder, type FindEntry } from './find.ts';
import { heroOf } from './heroes.ts';
import type { BookRecord } from './records.ts';
import { valuesOf } from './values.ts';

type Source = { book: RulesBookSource; records: BookRecord[]; pageOffset: number };

export function buildRules(sources: Source[], madeOn: string): RulesFile {
  const useful = sources.map(({ book, records, pageOffset }) => ({
    book,
    pageOffset,
    records: records.filter((record) => isUseful(record) && !isHidden(record, book.hiddenPages)),
  }));
  const names = new Map(useful.map(({ book, records }) => [book.id, new Set(records.map(nameOf))]));
  const kept = useful.flatMap(({ book, records, pageOffset }) => {
    const full = book.shortOf ? names.get(book.shortOf) : undefined;
    return records
      .filter((record) => !full?.has(nameOf(record)))
      .map((record) => ({ record, book: book.id, world: book.world, pageOffset }));
  });
  const find = entryFinder(kept);

  return {
    format: RULES_FORMAT,
    version: RULES_VERSION,
    private: true,
    madeOn,
    books: sources.map(({ book: { id, title, world } }) => ({
      id,
      title,
      ...(world && { world }),
    })),
    entries: kept.map((source) => toEntry(source, find)),
  };
}

// A line of an index only says where to look.
function isUseful({ text, fields }: BookRecord): boolean {
  return text.trim() !== '' || Object.keys(fields).some((key) => key !== 'pages' && key !== 'see');
}

// A record that runs onto a hidden page holds what stands there.
function isHidden({ page, marks }: BookRecord, hidden: RulesBookSource['hiddenPages']): boolean {
  if (!hidden) return false;
  const [first, last] = hidden;
  return [page, ...marks.map((mark) => mark.page)].some((each) => each >= first && each <= last);
}

function nameOf({ kind, name }: BookRecord): string {
  return `${kind} ${name.toUpperCase()}`;
}

type Kept = { record: BookRecord; book: string; world?: RulesWorld; pageOffset: number };

function toEntry({ record, book, world, pageOffset }: Kept, find: FindEntry): RuleEntry {
  const { id, kind, name, place, page, text } = record;
  const { era, tree, flavour, asides } = record.fields;
  const values = valuesOf(record, world, find);
  return {
    id,
    kind,
    name,
    book,
    place,
    page: page - pageOffset,
    ...(era != null && { era: String(era) }),
    ...(typeof tree === 'string' && { tree }),
    text,
    ...(values.length > 0 && { values }),
    ...(kind === 'hero' && heroOf(record, world, find)),
    ...(typeof flavour === 'string' && { flavour }),
    ...(Array.isArray(asides) && { asides: asides.map(String) }),
  };
}
