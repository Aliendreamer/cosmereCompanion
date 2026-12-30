import { z } from 'zod';

const recordSchema = z.object({
  id: z.string().min(1),
  kind: z.string().min(1),
  name: z.string().min(1),
  place: z.array(z.string()),
  // The page of the PDF.
  page: z.int(),
  // Every place the record was read from.
  marks: z.array(z.object({ page: z.int() })),
  fields: z.record(z.string(), z.unknown()),
  text: z.string(),
});
export type BookRecord = z.infer<typeof recordSchema>;

const recordsSchema = z.object({
  // PDF page minus printed page; null when no page prints a number.
  pageOffset: z.int().nullable(),
  records: z.array(recordSchema),
});

const overridesSchema = z.object({
  corrections: z.array(
    z.object({
      recordId: z.string(),
      field: z.string().regex(/^(name|text|fields\..+)$/, {
        error: ({ input }) => `"${input}" cannot be corrected`,
      }),
      value: z.unknown(),
    }),
  ),
});

type Read = { records: BookRecord[]; pageOffset: number; gone: string[] };

// The records of a book with the owner's corrections laid over them, as RecordOverlay does it in DndMcpAICsharpFun.
// A correction whose record is gone is named and skipped.
export function readRecords(book: string, raw: string, rawOverrides?: string): Read {
  const { records, pageOffset } = parse(book, raw, recordsSchema);
  const corrections = rawOverrides ? parse(book, rawOverrides, overridesSchema).corrections : [];
  const byId = new Map(records.map((record) => [record.id, record]));
  const gone: string[] = [];

  for (const { recordId, field, value } of corrections) {
    const record = byId.get(recordId);
    if (!record) gone.push(`${recordId}: ${field}`);
    else if (field !== 'name' && field !== 'text')
      record.fields[field.slice('fields.'.length)] = value;
    else if (typeof value === 'string') record[field] = value;
    else throw new Error(`${book}: the corrected ${field} of ${recordId} must be text`);
  }
  return { records, pageOffset: pageOffset ?? 0, gone };
}

function parse<Shape>(book: string, raw: string, schema: z.ZodType<Shape>): Shape {
  if (raw.startsWith('\0GITCRYPT')) {
    throw new Error(`${book}: the records are still encrypted. Unlock DndMcpAICsharpFun first.`);
  }
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (error) {
    // The parser's own message would quote the book's text.
    throw new Error(`${book}: the records cannot be read: they are not JSON.`, { cause: error });
  }
  const result = schema.safeParse(json);
  if (result.success) return result.data;
  throw new Error(`${book}: the records have an unknown shape:\n${mistakesOf(result.error)}`);
}

// The first mistakes, a line each, without the words of the book.
export function mistakesOf({ issues }: z.ZodError): string {
  return issues
    .slice(0, 5)
    .map(({ path, message }) => `${path.join('.')}: ${message}`)
    .join('\n');
}
