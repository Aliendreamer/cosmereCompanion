import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  type AlertChoices,
  type Choice,
  isChosen,
  moveTopics,
  setChoice,
} from '@/alerts/following';
import { messaging } from '@/alerts/messaging';
import { useLanguage } from '@/i18n';
import { saveAlertChoices } from '@/storage/prefs';

export type AlertProblem = 'refused' | 'failed';
type Alerts = {
  isOn: (choice: Choice) => boolean;
  // Resolves to what went wrong, if anything did.
  turn: (choice: Choice, on: boolean) => Promise<AlertProblem | undefined>;
};

const AlertsContext = createContext<Alerts | null>(null);

type Props = { initial: AlertChoices; children: ReactNode };

export function AlertsProvider({ initial, children }: Props) {
  const { language } = useLanguage();
  const [choices, setChoices] = useState(initial);
  const latest = useRef(initial);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  // One change at a time, each starting from the result of the one before.
  const change = useCallback((work: (current: AlertChoices) => Promise<AlertChoices>) => {
    const result = queue.current.then(async () => {
      const next = await work(latest.current);
      latest.current = next;
      setChoices(next);
      // If saving fails, the next launch shows the old choice; nothing else is lost.
      await saveAlertChoices(next).catch(() => {});
    });
    queue.current = result.catch(() => {});
    return result;
  }, []);

  // Moves the alerts to the language of the app. After a failure, the next launch tries again.
  useEffect(() => {
    if (latest.current.language === language) return;
    change((current) => moveTopics(current, language)).catch(() => {});
  }, [change, language]);

  const value = useMemo<Alerts>(
    () => ({
      isOn: (choice) => isChosen(choices, choice),
      turn: async (choice, on) => {
        try {
          if (on && !(await messaging.askPermission())) return 'refused';
          await change((current) => setChoice(current, choice, on, language));
          return undefined;
        } catch {
          return 'failed';
        }
      },
    }),
    [change, choices, language],
  );

  return <AlertsContext value={value}>{children}</AlertsContext>;
}

export function useAlerts(): Alerts {
  const alerts = use(AlertsContext);
  if (!alerts) throw new Error('useAlerts needs an AlertsProvider above it');
  return alerts;
}
