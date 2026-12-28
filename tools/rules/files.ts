import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import type { RulesBookSource } from './books.ts';
import { buildRules } from './build.ts';
import { readRecords } from './records.ts';

type Options = { books: RulesBookSource[]; folder: string; target: string; madeOn: string };
// How many entries each book gave, by title, and the corrections that no longer have a record.
type Made = { counts: [string, number][]; gone: string[] };

export function makeRulesFile({ books, folder, target, madeOn }: Options): Made {
  const sources = books.map((book) => {
    const records = join(folder, `${book.id}.records.json`);
    const overrides = join(folder, `${book.id}.overrides.json`);
    if (!existsSync(records)) throw new Error(`${book.id}: there are no records in ${folder}`);
    return {
      book,
      ...readRecords(
        book.id,
        readFileSync(records, 'utf8'),
        existsSync(overrides) ? readFileSync(overrides, 'utf8') : undefined,
      ),
    };
  });
  const file = buildRules(sources, madeOn);

  // Renamed only when it is complete, so a file made before is never left half written.
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(`${target}.part`, JSON.stringify(file));
  renameSync(`${target}.part`, target);

  return {
    counts: books.map(({ id, title }) => [
      title,
      file.entries.filter((entry) => entry.book === id).length,
    ]),
    gone: sources.flatMap((source) => source.gone),
  };
}
