import type { Book, Edition } from '../../src/content/types.ts';
import { editionsPage, mergeEditions, toEdition } from './editions.ts';
import { readContentFiles, readEditions, writeEditions } from './files.ts';
import works from './open-library-works.json' with { type: 'json' };

// Imports the editions of the books named on the command line, or of every book.
const worksByBook: Record<string, string[]> = works;
const named = process.argv.slice(2);
const bookIds = named.length > 0 ? named : Object.keys(worksByBook);

const books = readContentFiles().books as Book[];

for (const bookId of bookIds) {
  const workIds = worksByBook[bookId];
  if (!workIds) {
    throw new Error(`${bookId} has no Open Library work in tools/content/open-library-works.json`);
  }

  const release = books.find(({ id }) => id === bookId)?.release;
  if (!release || release.status === 'unknown') {
    throw new Error(`${bookId} has no release date in data/books.json`);
  }
  const firstYear = Number(release.date.slice(0, 4));

  const before = readEditions(bookId) as Edition[];
  const imported: Edition[] = [];
  for (const workId of workIds) {
    imported.push(...(await fetchEditions(workId, firstYear)));
    // Open Library asks for at most one request a second.
    await new Promise((resolve) => setTimeout(resolve, 1100));
  }
  const after = mergeEditions(before, imported);
  writeEditions(bookId, after);
  console.log(`${bookId}: ${after.length - before.length} new, ${after.length} in all`);
}

async function fetchEditions(workId: string, firstYear: number): Promise<Edition[]> {
  const response = await fetch(`https://openlibrary.org/works/${workId}/editions.json?limit=500`);
  if (!response.ok) throw new Error(`Open Library answered ${response.status} for ${workId}`);
  return editionsPage
    .parse(await response.json())
    .entries.flatMap((raw) => toEdition(raw, firstYear) ?? []);
}
