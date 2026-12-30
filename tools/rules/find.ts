import type { RulesWorld } from '../../src/rules/types.ts';
import { plain } from '../../src/rules/words.ts';
import type { BookRecord } from './records.ts';

type Wanted = {
  world: RulesWorld | undefined;
  // The first kind that has it counts.
  kinds: string[];
  name: string;
  // The talent trees that are spoken of.
  trees?: unknown[];
};
// The id of the entry that is meant by a name, if that is clear.
export type FindEntry = (wanted: Wanted) => string | undefined;

export function entryFinder(records: { world?: RulesWorld; record: BookRecord }[]): FindEntry {
  const keyOf = (world: RulesWorld | undefined, kind: string, name: string) =>
    `${world ?? ''} ${kind} ${plain(name)}`;
  // By full name, and by the name without a note such as "(Agent Key)", which others leave out.
  const byName = new Map<string, BookRecord[]>();
  const byShortName = new Map<string, BookRecord[]>();
  const add = (entries: typeof byName, key: string, record: BookRecord) => {
    const same = entries.get(key);
    if (same) same.push(record);
    else entries.set(key, [record]);
  };
  for (const { world, record } of records) {
    add(byName, keyOf(world, record.kind, record.name), record);
    add(byShortName, keyOf(world, record.kind, withoutNote(record.name)), record);
  }

  return ({ world, kinds, name, trees = [] }) => {
    // The name may have a note that the entry leaves out, or another one.
    for (const [kind, each] of kinds.flatMap((kind) => [
      [kind, name] as const,
      [kind, withoutNote(name)] as const,
    ])) {
      const key = keyOf(world, kind, each);
      const named = byName.get(key) ?? byShortName.get(key) ?? [];
      // Several trees may have a talent of one name.
      const meant =
        named.length > 1 ? named.filter(({ fields }) => trees.includes(fields.tree)) : named;
      if (meant.length === 1) return meant[0]?.id;
    }
    return undefined;
  };
}

function withoutNote(name: string): string {
  return name.replace(/ \([^)]*\)$/, '');
}
