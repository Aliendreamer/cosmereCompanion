import { join } from 'node:path';

import { readLabel } from './label.ts';

export const ROOT = join(import.meta.dirname, '../..');

// The label the tools are run for.
export const label = readLabel(ROOT);
