import { createContext, type ReactNode, use, useState } from 'react';

type WikiState = {
  // The user knows that the wiki tells how the books end. Asked again after each start of the app.
  warned: boolean;
  agree: () => void;
};

const WikiContext = createContext<WikiState | null>(null);

export function WikiProvider({ children }: { children: ReactNode }) {
  const [warned, setWarned] = useState(false);

  return <WikiContext value={{ warned, agree: () => setWarned(true) }}>{children}</WikiContext>;
}

export function useWiki(): WikiState {
  const wiki = use(WikiContext);
  if (!wiki) throw new Error('useWiki needs a WikiProvider above it');
  return wiki;
}
