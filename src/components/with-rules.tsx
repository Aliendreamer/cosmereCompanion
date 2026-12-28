import { type ReactNode, useEffect } from 'react';

import { Waiting } from '@/components/waiting';
import { useT } from '@/i18n';
import type { Library } from '@/rules/library';
import { useRules } from '@/rules/provider';

// Reads the rules when they are first needed, and shows its children once they are there.
export function WithRules({ children }: { children: (library: Library) => ReactNode }) {
  const { summary, library, load } = useRules();
  const t = useT().rules;
  const unread = summary !== null && library === 'unread';

  // Reads the rules from the phone's storage.
  useEffect(() => {
    if (unread) void load();
  }, [unread, load]);

  if (!summary) return <Waiting message={t.none} />;
  if (library === 'unread') return <Waiting />;
  if (library === 'failed') return <Waiting message={t.unreadable} />;
  return children(library);
}
