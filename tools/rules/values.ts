import { z } from 'zod';

import type { RulesWorld, RuleValue, ValuePart } from '../../src/rules/types.ts';
import { labelOf } from '../../src/rules/words.ts';
import type { FindEntry } from './find.ts';
import type { BookRecord } from './records.ts';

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
  find: FindEntry,
): RuleValue[] {
  const { id, kind, fields } = record;
  // Every value of a starting kit is a line of its text, and those of a character are on its sheet.
  if (kind === 'starting-kit' || kind === 'hero') return [];
  const left = [...APART, ...(IN_TEXT[kind] ?? [])];
  // The trees the record speaks of.
  const { tree = record.name, specialties } = fields;
  const trees = [tree, ...(Array.isArray(specialties) ? specialties : [])];

  const linked = (names: string[], between: string) =>
    join(
      names.map((name) => {
        const to = find({ world, kinds: ['talent'], name, trees });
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
