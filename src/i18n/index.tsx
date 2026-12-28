import { createContext, type ReactNode, use, useMemo, useState } from 'react';

import type { Strings } from '@/i18n/en';
import type { Language } from '@/i18n/language';
import { TEXTS } from '@/i18n/texts';
import { saveLanguage } from '@/storage/prefs';

export type { Strings } from '@/i18n/en';

type LanguageState = { language: Language; setLanguage: (language: Language) => void };

const LanguageContext = createContext<LanguageState>({ language: 'en', setLanguage: () => {} });

type Props = { initial: Language; children: ReactNode };

export function LanguageProvider({ initial, children }: Props) {
  const [language, setState] = useState(initial);
  const value = useMemo(
    () => ({
      language,
      setLanguage: (next: Language) => {
        setState(next);
        // If saving fails, the next launch opens in the old language; nothing else is lost.
        saveLanguage(next).catch(() => {});
      },
    }),
    [language],
  );

  return <LanguageContext value={value}>{children}</LanguageContext>;
}

export function useLanguage(): LanguageState {
  return use(LanguageContext);
}

export function useT(): Strings {
  return TEXTS[useLanguage().language];
}
