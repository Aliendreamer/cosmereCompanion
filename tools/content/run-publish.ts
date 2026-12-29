import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { getMessaging } from 'firebase-admin/messaging';

import type { Book } from '../../src/content/types.ts';
import { readContentFiles } from './files.ts';
import { connect, firestoreOutbox, firestoreStore } from './firebase.ts';
import { sendAlerts } from './outbox.ts';
import { publishContent } from './publish.ts';
import { publishRules } from './rules.ts';
import { fetchVideos } from './youtube.ts';

// A secret of the GitHub job, or a file in the encrypted config folder.
const KEY_FILE = join(import.meta.dirname, '../../config/youtube-key.txt');
const youtubeKey =
  process.env.YOUTUBE_API_KEY || (existsSync(KEY_FILE) && readFileSync(KEY_FILE, 'utf8').trim());
if (!youtubeKey) throw new Error('No YouTube key: set YOUTUBE_API_KEY or unlock config/');

// Without YouTube the rest is still published, but the run counts as failed.
const videos = await fetchVideos(youtubeKey).catch((error: Error) => {
  console.error(`No new videos: ${error.message}`);
  process.exitCode = 1;
  return undefined;
});

const app = connect();
const files = readContentFiles();
const store = firestoreStore(app);
const now = new Date();

const paths = await publishContent(files, store, now, videos);
console.log(paths.length > 0 ? `Published:\n${paths.join('\n')}` : 'Nothing changed.');

const { sent, failed } = await sendAlerts(
  files.books as Book[],
  firestoreOutbox(app),
  (message) => getMessaging(app).send(message),
  now,
);
if (sent.length > 0) console.log(`Alerts sent:\n${sent.join('\n')}`);
if (failed.length > 0) {
  console.error(`Alerts to try again on the next run:\n${failed.join('\n')}`);
  process.exitCode = 1;
}

// Last, so that a failure here holds up neither the books and news nor the alerts. publishContent checked the file.
const rules = await publishRules(files.rules, store);
if (rules.length > 0) console.log(`Rules brought up to date:\n${rules.join('\n')}`);
