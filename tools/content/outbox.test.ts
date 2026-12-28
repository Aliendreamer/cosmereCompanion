import type { Message } from 'firebase-admin/messaging';

import type { Book } from '../../src/content/types.ts';
import { type Alert, alertId } from './alerts.ts';
import { type AlertState, type Outbox, sendAlerts } from './outbox.ts';

const NOW = new Date('2026-12-25T14:00:00Z');
const book: Book = {
  id: 'songrise',
  title: 'Songrise',
  universe: 'cytoverse',
  readingOrder: 1,
  world: 'stars',
  release: { status: 'confirmed', date: '2026-12-25' },
};
const alert: Alert = { bookId: 'songrise', kind: 'released', date: '2026-12-25', language: 'en' };
const other: Alert = { ...alert, language: 'bg' };

function fakeOutbox(...alerts: Alert[]) {
  const states = new Map<string, AlertState>(alerts.map((item) => [alertId(item), 'waiting']));
  const outbox: Outbox = {
    waiting: async () => alerts.filter((item) => states.get(alertId(item)) === 'waiting'),
    claim: async (id) => {
      if (states.get(id) !== 'waiting') return false;
      states.set(id, 'sending');
      return true;
    },
    mark: async (id, state) => {
      states.set(id, state);
    },
  };
  return { outbox, states };
}

describe('sendAlerts', () => {
  test('sends each waiting alert once', async () => {
    const { outbox, states } = fakeOutbox(alert, other);
    const send = jest.fn(async (_message: Message) => {});

    expect(await sendAlerts([book], outbox, send, NOW)).toEqual({
      sent: [alertId(alert), alertId(other)],
      failed: [],
    });
    await sendAlerts([book], outbox, send, NOW);

    expect(send).toHaveBeenCalledTimes(2);
    expect([...states.values()]).toEqual(['sent', 'sent']);
  });

  test('tries a failed one again on the next run, and still sends the others', async () => {
    const { outbox } = fakeOutbox(alert, other);
    const send = jest.fn(async (_message: Message) => {});
    send.mockRejectedValueOnce(new Error('busy'));

    expect(await sendAlerts([book], outbox, send, NOW)).toEqual({
      sent: [alertId(other)],
      failed: [`${alertId(alert)}: busy`],
    });
    expect(await sendAlerts([book], outbox, send, NOW)).toEqual({
      sent: [alertId(alert)],
      failed: [],
    });
  });

  test('drops one that is too old or no longer true', async () => {
    const { outbox, states } = fakeOutbox(alert);
    const send = jest.fn(async (_message: Message) => {});

    await sendAlerts([book], outbox, send, new Date('2026-12-28T00:00:00Z'));

    expect(send).not.toHaveBeenCalled();
    expect(states.get(alertId(alert))).toBe('dropped');
  });

  test('leaves alone what another run is sending', async () => {
    const { outbox } = fakeOutbox(alert);
    const send = jest.fn(async (_message: Message) => {});
    const claimed: Outbox = { ...outbox, claim: async () => false };

    expect(await sendAlerts([book], claimed, send, NOW)).toEqual({ sent: [], failed: [] });
    expect(send).not.toHaveBeenCalled();
  });
});
