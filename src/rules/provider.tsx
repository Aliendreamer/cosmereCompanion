import { createContext, type ReactNode, use, useCallback, useState } from 'react';

import type { RulesProblem } from '@/rules/file';
import { createLibrary, type Library, type WorldChoice } from '@/rules/library';
import { rulesStore, type RulesSummary } from '@/rules/store';
import { saveRulesWorld } from '@/storage/prefs';

type RulesState = {
  // What is known of the rules on this phone without reading them; null when there are none.
  summary: RulesSummary | null;
  library: Library | 'unread' | 'failed';
  world: WorldChoice;
  setWorld: (world: WorldChoice) => void;
  load: () => Promise<void>;
  // Lets the user pick a file, and gives what is wrong with it.
  open: () => Promise<RulesProblem | null>;
  remove: () => void;
};

const RulesContext = createContext<RulesState | null>(null);

type Props = { initialWorld: WorldChoice; children: ReactNode };

// Holds the rules for every screen. They are read when a screen first needs them, so the app starts as fast without.
export function RulesProvider({ initialWorld, children }: Props) {
  const [summary, setSummary] = useState(() => rulesStore.summary());
  const [library, setLibrary] = useState<RulesState['library']>('unread');
  const [world, setWorld] = useState(initialWorld);

  const load = useCallback(async () => {
    const loaded = await rulesStore
      .load()
      .then(createLibrary)
      .catch(() => 'failed' as const);
    // A file opened in the meantime is newer.
    setLibrary((current) => (current === 'unread' ? loaded : current));
  }, []);

  const open = async () => {
    const opened = await rulesStore.open();
    if ('problem' in opened) return opened.problem;
    if ('file' in opened) {
      setLibrary(createLibrary(opened.file));
      setSummary(rulesStore.summary());
    }
    return null;
  };

  const remove = () => {
    rulesStore.remove();
    setSummary(rulesStore.summary());
    setLibrary('unread');
  };

  const chooseWorld = (next: WorldChoice) => {
    setWorld(next);
    saveRulesWorld(next).catch(() => {});
  };

  return (
    <RulesContext value={{ summary, library, world, setWorld: chooseWorld, load, open, remove }}>
      {children}
    </RulesContext>
  );
}

export function useRules(): RulesState {
  const rules = use(RulesContext);
  if (!rules) throw new Error('useRules needs a RulesProvider above it');
  return rules;
}
