import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { ContentFiles } from './check.ts';

const DATA = join(import.meta.dirname, '../../data');
const EDITIONS = join(DATA, 'editions');
const RULES = join(DATA, 'rules.json');

function readJson(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    throw new Error(`${path} cannot be read: ${(error as Error).message}`, { cause: error });
  }
}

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
