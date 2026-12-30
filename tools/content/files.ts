import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { readJson } from '../json.ts';
import { label, ROOT } from '../label/current.ts';
import type { ContentFiles } from './check.ts';

const DATA = join(ROOT, 'data');
const EDITIONS = join(DATA, 'editions');
const RULES = join(ROOT, label.folder, 'rules.json');

export function readContentFiles(): ContentFiles {
  return {
    books: readJson(join(DATA, 'books.json')),
    progress: readJson(join(DATA, 'progress.json')),
    news: readJson(join(DATA, 'news.json')),
    editions: Object.fromEntries(
      readdirSync(EDITIONS)
        .filter((name) => name.endsWith('.json'))
        .map((name) => [name.replace(/\.json$/, ''), readJson(join(EDITIONS, name))]),
    ),
    ...(existsSync(RULES) && { rules: readFileSync(RULES, 'utf8') }),
  };
}

export function readEditions(bookId: string): unknown {
  const path = join(EDITIONS, `${bookId}.json`);
  return existsSync(path) ? readJson(path) : [];
}

export function writeEditions(bookId: string, editions: unknown): void {
  writeFileSync(join(EDITIONS, `${bookId}.json`), `${JSON.stringify(editions, null, 2)}\n`);
}
