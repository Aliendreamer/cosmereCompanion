// The groups of the Rules tab, what is looked up most during a game first, and the kinds of entries in each.
const KINDS = {
  conditions: ['condition', 'injury', 'damage-type'],
  actions: ['action'],
  skills: ['attribute', 'skill', 'expertise'],
  origins: ['path', 'specialty', 'ancestry', 'culture', 'singer-form', 'starting-kit'],
  talents: ['talent'],
  radiants: ['order', 'surge'],
  weapons: ['weapon', 'armor', 'trait'],
  equipment: ['equipment', 'fabrial', 'vehicle', 'lodging', 'reward'],
  opponents: ['stat-block'],
  tables: ['table', 'level-table', 'chart-entry'],
  glossary: ['term'],
  rules: ['rule'],
  // Whatever a newer rules file has that this app does not know.
  other: [],
} as const satisfies Record<string, readonly string[]>;

export type GroupId = keyof typeof KINDS;
export type Kind = (typeof KINDS)[GroupId][number];

export const GROUPS = Object.keys(KINDS) as GroupId[];

const GROUP_OF = new Map(
  Object.entries(KINDS).flatMap(([group, kinds]) =>
    kinds.map((kind): [string, GroupId] => [kind, group as GroupId]),
  ),
);

export function groupOf(kind: string): GroupId {
  return GROUP_OF.get(kind) ?? 'other';
}

const ORDER: string[] = Object.values(KINDS).flat();

// The place of a kind among those of its group.
export function kindOrder(kind: string): number {
  return ORDER.indexOf(kind);
}
