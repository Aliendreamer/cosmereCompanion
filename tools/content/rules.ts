import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

import type { PublishedRules, RulesFile } from '../../src/rules/types.ts';
import type { Store } from './publish.ts';

const RULES = 'rules';
const INDEX = `${RULES}/index`;
// In bytes. A Firestore document holds at most 1 MiB, with its names.
export const PART_SIZE = 900_000;

// Publishes a rules file that was checked before, or withdraws the rules when there is none. Returns the paths of the
// documents that changed.
export async function publishRules(raw: string | undefined, store: Store): Promise<string[]> {
  const { index, parts } = raw === undefined ? { parts: {} } : toDocuments(raw);
  const existing = await store.list(RULES);
  const { [INDEX]: published } = await store.read([INDEX]);
  const written: string[] = [];

  if (index && !isDeepStrictEqual(index, published)) {
    // One at a time, as Firestore limits the size of a write. The index is last, so a phone never finds half a file.
    for (const [path, document] of [...Object.entries(parts), [INDEX, index] as const]) {
      await store.write({ [path]: document });
      written.push(path);
    }
  }

  const old = existing.filter((path) => !(path in parts) && !(index && path === INDEX));
  if (old.length > 0) await store.remove(old);
  return [...written, ...old];
}

function toDocuments(raw: string) {
  const file = JSON.parse(raw) as RulesFile;
  // Without the spaces and line breaks between the words of the file.
  const text = JSON.stringify(file);
  const id = createHash('sha256').update(text).digest('hex').slice(0, 16);
  const parts = Object.fromEntries(
    cut(text).map((part, number) => [`${RULES}/${id}-${number}`, { text: part }]),
  );
  const index: PublishedRules = {
    id,
    version: file.version,
    madeOn: file.madeOn,
    count: file.entries.length,
    parts: Object.keys(parts).length,
  };
  return { index, parts };
}

function cut(text: string): string[] {
  const bytes = Buffer.from(text);
  const parts: string[] = [];
  for (let start = 0; start < bytes.length;) {
    let end = Math.min(start + PART_SIZE, bytes.length);
    // Back to where a letter begins: its other bytes all start with the bits 10.
    while (end < bytes.length && (bytes[end]! & 0b1100_0000) === 0b1000_0000) end -= 1;
    parts.push(bytes.toString('utf8', start, end));
    start = end;
  }
  return parts;
}
