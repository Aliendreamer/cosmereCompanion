import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { readKey } from './keys.ts';

const FILE = 'service-account.json';
const SECRET = 'FIREBASE_SERVICE_ACCOUNT';

let root: string;
beforeEach(() => {
  delete process.env.FIREBASE_SERVICE_ACCOUNT;
  root = mkdtempSync(join(tmpdir(), 'keys-'));
  mkdirSync(join(root, 'config'));
  mkdirSync(join(root, 'story'));
});
afterEach(() => rmSync(root, { recursive: true }));

const ours = { firebase: 'config', own: true };
const story = { firebase: 'story', own: false };

test('our own key is the secret of the GitHub job, or else the file', () => {
  writeFileSync(join(root, 'config', FILE), 'from the file\n');
  expect(readKey(root, ours, FILE, SECRET)).toBe('from the file');

  process.env.FIREBASE_SERVICE_ACCOUNT = 'from the job';
  expect(readKey(root, ours, FILE, SECRET)).toBe('from the job');
});

test('another label uses only the key in its own folder', () => {
  process.env.FIREBASE_SERVICE_ACCOUNT = 'ours';
  writeFileSync(join(root, 'config', FILE), 'ours');
  expect(() => readKey(root, story, FILE, SECRET)).toThrow(
    'No key: story/service-account.json is missing',
  );

  writeFileSync(join(root, 'story', FILE), 'theirs');
  expect(readKey(root, story, FILE, SECRET)).toBe('theirs');
});

test('says where our own key may be', () => {
  expect(() => readKey(root, ours, FILE, SECRET)).toThrow(
    'No key: config/service-account.json is missing, and FIREBASE_SERVICE_ACCOUNT is not set',
  );
});
