import type { BookRecord } from './records.ts';

// A made-up record for tests. Never copy a line from a book into a test: this repo is public.
export const record = (over: Partial<BookRecord>): BookRecord => ({
  id: 'record',
  kind: 'weapon',
  name: 'Heavy Spoon',
  place: [],
  page: 1,
  marks: [],
  fields: {},
  text: '',
  ...over,
});
