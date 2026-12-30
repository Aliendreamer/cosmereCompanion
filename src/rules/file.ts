import { RULES_FORMAT, RULES_VERSION, type RulesFile } from './types.ts';

export type RulesProblem = 'notRules' | 'damaged' | 'newer';

// Reads a rules file, or says why it cannot be one. This is what the screens rely on; tools/content/check.ts checks a
// file further before it is published.
export function parseRules(raw: string): { file: RulesFile } | { problem: RulesProblem } {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    // The format stands at the very start, so a file cut off on its way still has it.
    return { problem: raw.slice(0, 200).includes(RULES_FORMAT) ? 'damaged' : 'notRules' };
  }
  if (!isObject(data) || data.format !== RULES_FORMAT) return { problem: 'notRules' };
  if (typeof data.version === 'number' && data.version > RULES_VERSION) return { problem: 'newer' };
  return isRulesFile(data) ? { file: data } : { problem: 'damaged' };
}

function isRulesFile(data: Record<string, unknown>): data is RulesFile {
  const { version, madeOn, books, entries } = data;
  if (typeof version !== 'number' || typeof madeOn !== 'string') return false;
  if (!Array.isArray(books) || !Array.isArray(entries)) return false;
  if (!books.every((book) => isObject(book) && isText(book.id) && isText(book.title))) return false;

  const known = new Set(books.map(({ id }) => id));
  return entries.every((entry) => isObject(entry) && known.has(entry.book) && isEntry(entry));
}

function isEntry(entry: Record<string, unknown>): boolean {
  const { id, kind, name, about, text, page, place, era, tree, flavour } = entry;
  const { values, asides, sheet } = entry;
  return (
    [id, kind, name, text].every(isText) &&
    typeof page === 'number' &&
    [about, era, tree, flavour].every(isTextOrNone) &&
    isList(place, isText) &&
    isListOrNone(asides, isText) &&
    isListOrNone(values, isValue) &&
    isListOrNone(sheet, isSection)
  );
}

function isSection(section: unknown): boolean {
  return (
    isObject(section) &&
    isTextOrNone(section.title) &&
    isListOrNone(section.tiles, isTile) &&
    isListOrNone(section.values, isValue) &&
    isListOrNone(section.notes, isNote)
  );
}

function isTile(tile: unknown): boolean {
  return (
    isObject(tile) &&
    [tile.label, tile.text].every(isText) &&
    [tile.note, tile.to].every(isTextOrNone)
  );
}

function isNote(note: unknown): boolean {
  return isObject(note) && [note.name, note.to, note.activation, note.text].every(isTextOrNone);
}

function isValue(value: unknown): boolean {
  return (
    isObject(value) &&
    isText(value.label) &&
    isList(value.parts, (part) => isObject(part) && isText(part.text))
  );
}

function isList(value: unknown, isGood: (item: unknown) => boolean): boolean {
  return Array.isArray(value) && value.every(isGood);
}

function isListOrNone(value: unknown, isGood: (item: unknown) => boolean): boolean {
  return value === undefined || isList(value, isGood);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isText(value: unknown): value is string {
  return typeof value === 'string';
}

function isTextOrNone(value: unknown): boolean {
  return value === undefined || isText(value);
}
