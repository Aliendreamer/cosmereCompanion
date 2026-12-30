import type { Book } from '../../src/content/types.ts';
import { label } from '../label/current.ts';
import { previewAlerts } from './alerts.ts';
import { checkContent } from './check.ts';
import { readContentFiles } from './files.ts';
import { connect, firestoreStore } from './firebase.ts';

// How long to wait for the published books before giving up on the preview.
const PATIENCE = 10_000;

const files = readContentFiles();
const now = new Date();
const mistakes = checkContent(files, now.toISOString().slice(0, 10));

if (mistakes.length > 0) {
  console.error(
    `The content of ${label.name} has ${mistakes.length} mistake(s):\n${mistakes.join('\n')}`,
  );
  process.exit(1);
}
console.log('The content is fine.');

// The preview needs the admin key and a connection. The check itself passes without them.
try {
  const alerts = previewAlerts(await publishedBooks(), files.books as Book[], now);
  console.log(
    alerts.length > 0
      ? `Pushing this sends these alerts:\n${alerts.join('\n')}`
      : 'Pushing this sends no alerts.',
  );
} catch {
  console.log(
    `No preview of alerts: it needs the admin key in ${label.firebase}/ and a connection.`,
  );
}
// Firestore would keep the process open.
process.exit(0);

async function publishedBooks(): Promise<Book[] | undefined> {
  const late = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('Firestore did not answer')), PATIENCE);
  });
  const read = firestoreStore(connect()).read(['content/books']);
  const documents = await Promise.race([read, late]);
  return (documents['content/books'] as { books: Book[] } | undefined)?.books;
}
