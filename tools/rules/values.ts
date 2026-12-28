import { z } from 'zod';

import type { RulesWorld, RuleValue, ValuePart } from '../../src/rules/types.ts';
import { labelOf, plain } from '../../src/rules/words.ts';
import type { BookRecord } from './records.ts';

// The id of the talent that a record means by a name, if that is clear.
export type FindTalent = (
  from: BookRecord,
  world: RulesWorld | undefined,
  name: string,
) => string | undefined;

// Shown apart from the values.
const APART = ['era', 'flavour', 'asides'];

// The values the text of a kind has already.
const IN_TEXT: Record<string, string[]> = {
  ancestry: ['benefits'],
  culture: ['expertise', 'names'],
  'level-table': ['levels'],
  order: ['ideals', 'spren', 'surges'],
  path: ['keyTalent', 'specialties', 'startingSkill'],
  reward: ['tiers'],
  'stat-block': [
    'actions',
    'deflect',
    'features',
    'focus',
    'health',
    'immunities',
    'investiture',
    'languages',
    'metallicArtSkills',
    'movement',
    'opportunities',
    'role',
    'senses',
    'size',
    'skills',
    'surgeSkills',
    'tier',
    'type',
  ],
  table: ['rows'],
};

const skillSchema = z.object({ skill: z.string(), rank: z.int() });
const prerequisitesSchema = z.object({
  skills: z.array(z.union([skillSchema, z.object({ anyOf: z.array(skillSchema) })])).default([]),
  // Of each list, one talent is enough.
  talents: z.array(z.array(z.string())).default([]),
  other: z.array(z.string()).default([]),
});

// The values of a record in words, ready to be shown.
export function valuesOf(
  record: BookRecord,
  world: RulesWorld | undefined,
  findTalent: FindTalent,
): RuleValue[] {
  const { id, kind, fields } = record;
  // Every value of a starting kit is a line of its text.
  if (kind === 'starting-kit') return [];
  const left = [...APART, ...(IN_TEXT[kind] ?? [])];

  const linked = (names: string[], between: string) =>
    join(
      names.map((name) => {
        const to = findTalent(record, world, name);
        return [{ text: name, ...(to && { to }) }];
      }),
      between,
    );

  const partsOf = (key: string, value: unknown): ValuePart[] => {
    if (key === 'talents' && Array.isArray(value)) return linked(value.map(String), ', ');
    if (key !== 'prerequisites') return [{ text: inWords(value) }];

    const { success, data } = prerequisitesSchema.safeParse(value);
    if (!success) throw new Error(`${id}: the prerequisites have an unknown shape`);
    return join(
      [
        ...data.skills.map((needed) => {
          const skills = 'anyOf' in needed ? needed.anyOf : [needed];
          return [{ text: skills.map(({ skill, rank }) => `${skill} ${rank}+`).join(' or ') }];
        }),
        ...data.talents.map((names) => linked(names, ' or ')),
        ...data.other.map((text) => [{ text }]),
      ],
      '; ',
    );
  };

  return Object.entries(fields)
    .filter(([key, value]) => !left.includes(key) && !(key === 'keyTalent' && value === 'no'))
    .map(([key, value]) => ({ label: labelOf(key), parts: partsOf(key, value) }))
    .filter(({ parts }) => parts.some(({ text }) => text !== ''));
}

export function talentFinder(records: { world?: RulesWorld; record: BookRecord }[]): FindTalent {
  const keyOf = (world: RulesWorld | undefined, name: string) => `${world ?? ''} ${plain(name)}`;
  // By full name, and by the name without a note such as "(Agent Key)", which others leave out.
  const byName = new Map<string, BookRecord[]>();
  const byShortName = new Map<string, BookRecord[]>();
  const add = (talents: typeof byName, key: string, record: BookRecord) =>
    talents.set(key, [...(talents.get(key) ?? []), record]);
  for (const { world, record } of records) {
    if (record.kind !== 'talent') continue;
    add(byName, keyOf(world, record.name), record);
    add(byShortName, keyOf(world, record.name.replace(/ \([^)]*\)$/, '')), record);
  }

  return (from, world, name) => {
    const key = keyOf(world, name);
    const named = byName.get(key) ?? byShortName.get(key) ?? [];
    // Several trees may have a talent of one name: the one meant is in a tree the record speaks of.
    const { tree = from.name, specialties } = from.fields;
    const trees = [tree, ...(Array.isArray(specialties) ? specialties : [])];
    const meant =
      named.length > 1 ? named.filter(({ fields }) => trees.includes(fields.tree)) : named;
    return meant.length === 1 ? meant[0]?.id : undefined;
  };
}

function join(lists: ValuePart[][], between: string): ValuePart[] {
  return lists.flatMap((parts, index) => (index === 0 ? parts : [{ text: between }, ...parts]));
}

// Lists and objects in words.
function inWords(value: unknown): string {
  if (Array.isArray(value)) {
    return value.map(inWords).join(value.some((each) => typeof each === 'object') ? '; ' : ', ');
  }
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value)
      .map(([key, each]) => `${labelOf(key)} ${inWords(each)}`)
      .join(', ');
  }
  return String(value ?? '');
}
