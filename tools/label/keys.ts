import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Label } from './label.ts';

// Reads a key of a label. Ours can also be a secret of the GitHub job. Another label never gets one of those: it would
// publish to our project.
export function readKey(
  root: string,
  { firebase, own }: Pick<Label, 'firebase' | 'own'>,
  file: string,
  secret: string,
): string {
  const fromJob = own && process.env[secret];
  if (fromJob) return fromJob;

  const path = join(firebase, file);
  if (!existsSync(join(root, path))) {
    throw new Error(`No key: ${path} is missing${own ? `, and ${secret} is not set` : ''}`);
  }
  return readFileSync(join(root, path), 'utf8').trim();
}
