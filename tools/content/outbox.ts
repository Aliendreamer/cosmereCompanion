import type { Message } from 'firebase-admin/messaging';

import type { Book } from '../../src/content/types.ts';
import { type Alert, alertId, isCurrent, toMessage } from './alerts.ts';

// An alert is claimed before it is sent. A run that dies in between leaves it as "sending", so that alert is lost
// rather than sent twice.
export type AlertState = 'waiting' | 'sending' | 'sent' | 'dropped';

export type Outbox = {
  waiting: () => Promise<Alert[]>;
  // Moves a waiting alert to "sending". False when another run took it.
  claim: (id: string) => Promise<boolean>;
  mark: (id: string, state: AlertState) => Promise<void>;
};

export async function sendAlerts(
  books: Book[],
  outbox: Outbox,
  send: (message: Message) => Promise<unknown>,
  now: Date,
): Promise<{ sent: string[]; failed: string[] }> {
  const sent: string[] = [];
  const failed: string[] = [];
  for (const alert of await outbox.waiting()) {
    const id = alertId(alert);
    const book = books.find((candidate) => candidate.id === alert.bookId);
    if (!book || !isCurrent(alert, books, now)) {
      await outbox.mark(id, 'dropped');
      continue;
    }
    if (!(await outbox.claim(id))) continue;
    try {
      await send(toMessage(alert, book));
    } catch (error) {
      await outbox.mark(id, 'waiting');
      failed.push(`${id}: ${error instanceof Error ? error.message : error}`);
      continue;
    }
    await outbox.mark(id, 'sent');
    sent.push(id);
  }
  return { sent, failed };
}
