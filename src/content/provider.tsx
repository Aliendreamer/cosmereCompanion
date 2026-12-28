import { createContext, type ReactNode, use, useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { source, type Loaded } from '@/content/source';

type State = { status: 'loading' } | { status: 'failed' } | ({ status: 'ready' } & Loaded);
type ContentState = { state: State; reload: () => Promise<void> };

const ContentContext = createContext<ContentState | null>(null);

// Holds the content for every screen: loaded at the start and again each time the app comes back to the front.
export function ContentProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ status: 'loading' });

  const load = useCallback(
    () =>
      source.load().then(
        (loaded) => setState({ status: 'ready', ...loaded }),
        // Keep what is already on the screen.
        () => setState((current) => (current.status === 'ready' ? current : { status: 'failed' })),
      ),
    [],
  );

  const reload = useCallback(() => {
    setState((current) => (current.status === 'failed' ? { status: 'loading' } : current));
    return load();
  }, [load]);

  useEffect(() => {
    void load();
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') void load();
    });
    return () => subscription.remove();
  }, [load]);

  return <ContentContext value={{ state, reload }}>{children}</ContentContext>;
}

export function useContent(): ContentState {
  const content = use(ContentContext);
  if (!content) throw new Error('useContent needs a ContentProvider above it');
  return content;
}
