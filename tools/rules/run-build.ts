import { join, resolve } from 'node:path';

import { today } from '../../src/content/release.ts';
import { RULES_BOOKS } from './books.ts';
import { makeRulesFile } from './files.ts';

const ROOT = join(import.meta.dirname, '../..');
const RECORDS = join(ROOT, '../DndMcpAICsharpFun/books/canonical/cosmere');

const target = join(ROOT, 'private/rules.json');

try {
  const { counts, gone } = makeRulesFile({
    books: RULES_BOOKS,
    folder: resolve(process.argv[2] ?? RECORDS),
    target,
    madeOn: today(),
  });
  for (const [title, count] of counts) console.log(`${String(count).padStart(6)}  ${title}`);
  if (gone.length > 0) {
    console.log(`Skipped corrections whose entry is gone:\n${gone.join('\n')}`);
  }
  console.log(`Made ${target}. It holds text of your books: keep it to yourself.`);
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}
