import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';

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
};

const RulesContext = createContext<RulesState | null>(null);

type Props = { initialWorld: WorldChoice; children: ReactNode };

// Holds the rules for every screen. They are read when a screen first needs them, so the app starts as fast without.
// At the start and each time the app comes back to the front, it looks for newer published ones in the background.
export function RulesProvider({ initialWorld, children }: Props) {
  const [summary, setSummary] = useState(() => rulesStore.summary());
  const [library, setLibrary] = useState<RulesState['library']>('unread');
  const [world, setWorld] = useState(initialWorld);
  // Counts the changes of the rules on the phone.
  const changes = useRef(0);

  const load = useCallback(async () => {
    let before: number;
    let loaded: Library | 'failed';
    do {
      before = changes.current;
      loaded = await rulesStore
        .load()
        .then(createLibrary)
        .catch(() => 'failed' as const);
      // Rules that changed in the meantime have to be read again.
    } while (before !== changes.current);
    setLibrary(loaded);
  }, []);

  useEffect(() => {
    let looking = false;
    const look = async () => {
      if (looking) return;
      looking = true;
      try {
        const found = await rulesStore.update();
        if (found === 'same') return;
        changes.current += 1;
        setSummary(rulesStore.summary());
        setLibrary((current) => {
          // Rules that no screen needed yet can wait until one does.
          if (found === 'withdrawn' || current === 'unread') return 'unread';
          return createLibrary(found);
        });
      } catch {
        // The rules on the phone are still there, and the next look tries again.
      } finally {
        looking = false;
      }
    };

    void look();
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') void look();
    });
    return () => subscription.remove();
  }, []);

  const chooseWorld = (next: WorldChoice) => {
    setWorld(next);
    saveRulesWorld(next).catch(() => {});
  };

  return (
    <RulesContext value={{ summary, library, world, setWorld: chooseWorld, load }}>
      {children}
    </RulesContext>
  );
}

export function useRules(): RulesState {
  const rules = use(RulesContext);
  if (!rules) throw new Error('useRules needs a RulesProvider above it');
  return rules;
}
