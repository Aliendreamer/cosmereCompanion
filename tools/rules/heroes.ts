import { z } from 'zod';

import type {
  RulesWorld,
  RuleValue,
  SheetNote,
  SheetSection,
  SheetTile,
  ValuePart,
} from '../../src/rules/types.ts';
import { labelOf } from '../../src/rules/words.ts';
import type { FindEntry } from './find.ts';
import { type BookRecord, mistakesOf } from './records.ts';

const SKILL = /^(.+?) (\d+)(?: \((\d+ ranks?)\))?$/;

const numbersSchema = z.record(z.string(), z.int());
const noteSchema = z.strictObject({ name: z.string().optional(), text: z.string().optional() });
// Strict, so nothing a sheet says is lost without a word.
const heroSchema = z.strictObject({
  level: z.int(),
  paths: z.string(),
  ancestry: z.string(),
  attributes: numbersSchema,
  defenses: numbersSchema,
  health: z.int(),
  focus: z.int(),
  investiture: z.int(),
  deflect: z.int(),
  skills: z.array(z.string().regex(SKILL, 'must be a name and a number')),
  movement: z.string(),
  sensesRange: z.string(),
  recoveryDie: z.string(),
  liftingCapacity: z.string(),
  expertises: z.array(noteSchema),
  weapons: z.array(noteSchema),
  talents: z.array(noteSchema.extend({ activation: z.string().transform(inOne).optional() })),
  equipment: z.array(z.string()),
  marks: z.int().optional(),
  purpose: z.string(),
  obstacle: z.string(),
  goals: z.array(z.string()),
  connections: z.string().optional(),
});

// The sheet of a ready character: first what a player asks for most during a game.
export function heroOf(
  { id, fields }: BookRecord,
  world: RulesWorld | undefined,
  find: FindEntry,
): { about: string; sheet: SheetSection[] } {
  const { success, data: hero, error } = heroSchema.safeParse(fields);
  if (!success) {
    throw new Error(`${id}: the character has an unknown shape:\n${mistakesOf(error)}`);
  }

  // The words of the paths are also the talent trees of the character.
  const paths = hero.paths.split(/(\p{Lu}\p{L}+)/u).filter((text) => text !== '');
  const linkTo = (name: string, kinds: string[]): { to?: string } => {
    const to = find({ world, kinds, name, trees: paths });
    return to ? { to } : {};
  };
  const part = (text: string, kinds: string[]): ValuePart => ({ text, ...linkTo(text, kinds) });
  const notes = (list: SheetNote[], kinds: string[]): SheetNote[] =>
    list.map(({ name, ...rest }) => ({ ...(name && { name, ...linkTo(name, kinds) }), ...rest }));

  const { health, focus, investiture, deflect, marks } = hero;
  const { movement, sensesRange, recoveryDie, liftingCapacity } = hero;
  const sections: SheetSection[] = [
    {
      tiles: [
        ...tiles({ health, focus, investiture }),
        ...tiles(hero.defenses).map((tile) => ({ ...tile, label: `${tile.label} defense` })),
        ...tiles({ deflect }),
      ],
      values: [
        { label: 'Path', parts: paths.map((text) => part(text, ['path', 'specialty', 'order'])) },
        { label: 'Ancestry', parts: [part(hero.ancestry, ['ancestry'])] },
        ...values({ movement, sensesRange, recoveryDie, liftingCapacity }),
      ],
    },
    { title: 'Attributes', tiles: tiles(hero.attributes) },
    {
      title: 'Skills',
      tiles: hero.skills.map((skill) => {
        const [, label = '', text = '', note] = SKILL.exec(skill) ?? [];
        return { label, text, ...(note && { note }), ...linkTo(label, ['skill', 'surge']) };
      }),
    },
    { title: 'Weapons', notes: notes(hero.weapons, ['weapon', 'fabrial']) },
    { title: 'Talents', notes: notes(hero.talents, ['talent', 'action', 'surge']) },
    { title: 'Expertises', notes: notes(hero.expertises, ['expertise', 'weapon', 'armor']) },
    {
      title: 'Equipment',
      notes: [
        ...notes(
          hero.equipment.map((name) => ({ name })),
          ['weapon', 'armor', 'equipment', 'fabrial'],
        ),
        ...(marks === undefined ? [] : [{ name: `${marks} marks` }]),
      ],
    },
    {
      title: 'Purpose and goals',
      notes: [
        { name: 'Purpose', text: hero.purpose },
        { name: 'Obstacle', text: hero.obstacle },
        { name: 'Goals', text: hero.goals.join('\n') },
        { name: 'Connections', text: hero.connections },
      ].filter(({ text }) => text),
    },
  ];

  return {
    about: `Level ${hero.level} · ${hero.ancestry} · ${hero.paths}`,
    sheet: sections.filter((section) => section.tiles?.length || section.notes?.length),
  };
}

function tiles(numbers: Record<string, number>): SheetTile[] {
  return Object.entries(numbers).map(([key, value]) => ({
    label: labelOf(key),
    text: String(value),
  }));
}

function values(texts: Record<string, string>): RuleValue[] {
  return Object.entries(texts).map(([key, text]) => ({ label: labelOf(key), parts: [{ text }] }));
}

// Some sheets print the sign of one action three times, others the sign of three actions.
function inOne(activation: string): string {
  const count = activation.split('[1 action]').length - 1;
  return count > 1 && /^(\[1 action\]\s*)+$/.test(activation) ? `[${count} actions]` : activation;
}
