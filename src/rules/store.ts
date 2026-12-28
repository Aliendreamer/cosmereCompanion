import { File, Paths } from 'expo-file-system';

import { parseRules, type RulesProblem } from '@/rules/file';
import type { RulesFile } from '@/rules/types';

// Built-in rules came inside the owner's own build of the app; see tools/rules/run-apk.ts.
export type RulesSummary = { madeOn: string; count: number; builtIn?: true };
export type Opened = { file: RulesFile } | { problem: RulesProblem } | { cancelled: true };

// The app's own copy of the rules file. The summary has a small file of its own, so the start of the app and Settings
// need not read all the rules.
const rules = () => new File(Paths.document, 'rules.json');
const summary = () => new File(Paths.document, 'rules-summary.json');
// Only in the owner's own build. A file opened by hand goes before them.
const builtIn = () => new File(Paths.bundle, 'rules.json');
const builtInSummary = () => new File(Paths.bundle, 'rules-summary.json');
// The next rules while they are being written.
const part = () => new File(Paths.document, 'rules.part.json');

export const rulesStore = {
  summary(): RulesSummary | null {
    if (!rules().exists) {
      if (!builtInSummary().exists) return null;
      return { ...(JSON.parse(builtInSummary().textSync()) as RulesSummary), builtIn: true };
    }
    try {
      return JSON.parse(summary().textSync()) as RulesSummary;
    } catch {
      // It could not be saved with the rules, which know the same.
      const result = parseRules(rules().textSync());
      return 'file' in result ? summaryOf(result.file) : null;
    }
  },

  async load(): Promise<RulesFile> {
    const result = parseRules(await (rules().exists ? rules() : builtIn()).text());
    if ('problem' in result) throw new Error(`The saved rules cannot be read: ${result.problem}`);
    return result.file;
  },

  // Lets the user pick a file, and keeps a copy when it is a good one. The picked file itself is never deleted: on
  // Android it is the user's own and not a copy.
  async open(): Promise<Opened> {
    try {
      const picked = await File.pickFileAsync();
      if (picked.canceled) return { cancelled: true };
      const raw = await picked.result.text();
      const result = parseRules(raw);
      if ('problem' in result) return result;

      // Written beside the old rules first, so these stay whole when the phone runs out of space.
      await part().write(raw);
      // From here on it would not fit the rules.
      deleteIfThere(summary());
      await part().move(rules(), { overwrite: true });
      await summary()
        .write(JSON.stringify(summaryOf(result.file)))
        .catch(() => deleteIfThere(summary()));
      return result;
    } catch {
      deleteIfThere(part());
      return { problem: 'failed' };
    }
  },

  remove(): void {
    [part(), summary(), rules()].forEach(deleteIfThere);
  },
};

function summaryOf({ madeOn, entries }: RulesFile): RulesSummary {
  return { madeOn, count: entries.length };
}

function deleteIfThere(file: File): void {
  if (file.exists) file.delete();
}
