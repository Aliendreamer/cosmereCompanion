import { File, Paths } from 'expo-file-system';

import { parseRules } from '@/rules/file';
import { published } from '@/rules/published';
import { RULES_VERSION, type RulesFile } from '@/rules/types';

export type RulesSummary = { madeOn: string; count: number };
type Downloaded = RulesSummary & { id: string };

// The published rules, as this phone downloaded them. The summary names the file that holds them, and the start of the
// app and Settings need no more than the summary.
const summary = () => new File(Paths.document, 'rules-summary.json');
const rules = (id: string) => new File(Paths.document, `rules-${id}.json`);
// The next summary while it is being written.
const part = () => new File(Paths.document, 'rules.part.json');
// Only in the owner's own build of the app, and used while no rules are published; see tools/rules/run-apk.ts.
const builtIn = () => new File(Paths.bundle, 'rules.json');
const builtInSummary = () => new File(Paths.bundle, 'rules-summary.json');

// Published rules that this phone cannot read or save. They are not downloaded again until the next start of the app.
let useless: string | undefined;

export const rulesStore = {
  summary(): RulesSummary | null {
    return downloaded() ?? readSummary<RulesSummary>(builtInSummary());
  },

  async load(): Promise<RulesFile> {
    const saved = downloaded();
    const file = saved ? rules(saved.id) : builtIn();
    const result = parseRules(await file.text());
    if ('file' in result) return result.file;
    // Without them the next update downloads them again.
    if (saved) deleteIfThere(file);
    throw new Error(`The saved rules cannot be read: ${result.problem}`);
  },

  // Brings the rules on the phone in line with the published ones, and gives the new ones. When it fails, the rules on
  // the phone are as they were.
  async update(): Promise<RulesFile | 'withdrawn' | 'same'> {
    const index = await published.index();
    const saved = downloaded();
    if (!index) {
      useless = undefined;
      deleteAllBut();
      return saved ? 'withdrawn' : 'same';
    }
    if (index.version > RULES_VERSION || [saved?.id, useless].includes(index.id)) return 'same';

    const raw = await published.text(index);
    try {
      return await save(index.id, raw);
    } catch (error) {
      useless = index.id;
      throw error;
    }
  },
};

async function save(id: string, raw: string): Promise<RulesFile> {
  const result = parseRules(raw);
  if ('problem' in result) {
    throw new Error(`The published rules cannot be read: ${result.problem}`);
  }
  const { madeOn, entries } = result.file;
  const about: Downloaded = { id, madeOn, count: entries.length };
  try {
    await rules(id).write(raw);
    // The old rules count until this summary is in its place.
    await part().write(JSON.stringify(about));
    await part().move(summary(), { overwrite: true });
  } catch (error) {
    deleteIfThere(part());
    deleteIfThere(rules(id));
    throw error;
  }
  deleteAllBut(rules(id), summary());
  return result.file;
}

function downloaded(): Downloaded | null {
  const saved = readSummary<Downloaded>(summary());
  return saved && rules(saved.id).exists ? saved : null;
}

function readSummary<Summary>(file: File): Summary | null {
  try {
    return JSON.parse(file.textSync()) as Summary;
  } catch {
    return null;
  }
}

// Also removes what a download that was stopped halfway left behind.
function deleteAllBut(...keep: File[]): void {
  const names = keep.map(({ name }) => name);
  for (const item of Paths.document.list()) {
    if (/^rules[-.].*json$/.test(item.name) && !names.includes(item.name)) item.delete();
  }
}

function deleteIfThere(file: File): void {
  if (file.exists) file.delete();
}
