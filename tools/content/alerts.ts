import type { Message } from 'firebase-admin/messaging';

import { allBooksTopic, bookTopic } from '../../src/alerts/topics.ts';
import { bookTitle } from '../../src/content/catalog.ts';
import { formatDate, formatRelease, isOut } from '../../src/content/release.ts';
import type { Book } from '../../src/content/types.ts';
import { type Language, LANGUAGES } from '../../src/i18n/language.ts';
import { TEXTS } from '../../src/i18n/texts.ts';

// "date" is the release date the alert is about; for "unconfirmed" it is the date that no longer holds.
export type Alert = {
  bookId: string;
  kind: 'released' | 'confirmed' | 'moved' | 'unconfirmed';
  date: string;
  language: Language;
};

// Release day alerts go out from this hour, in UTC.
const RELEASE_HOUR = 14;
// How long after its date an alert that could not be sent is still worth sending.
const DAYS_TO_RETRY = 2;

export function alertId({ bookId, kind, date, language }: Alert): string {
  return [bookId, kind, date, language].join('_');
}

// The alerts for the books as they are now, compared with the published ones. The first publication causes none.
export function alertsFor(before: Book[] | undefined, after: Book[], now: Date): Alert[] {
  if (!before) return [];
  const published = new Map(before.map((book) => [book.id, book]));
  return after.flatMap((book) => {
    const changes = [dateChange(published.get(book.id), book, now), releaseDay(book, now)];
    return changes.flatMap((change) =>
      change ? LANGUAGES.map((language) => ({ bookId: book.id, ...change, language })) : [],
    );
  });
}

type Change = Pick<Alert, 'kind' | 'date'>;

function dateChange(before: Book | undefined, after: Book, now: Date): Change | undefined {
  const old = before?.release.status === 'confirmed' ? before.release.date : undefined;
  if (after.release.status !== 'confirmed') {
    return old && old >= dayOf(now) ? { kind: 'unconfirmed', date: old } : undefined;
  }
  const { date } = after.release;
  if (date === old || isOut(after.release, dayOf(now))) return undefined;
  return { kind: old ? 'moved' : 'confirmed', date };
}

function releaseDay({ release }: Book, now: Date): Change | undefined {
  return release.status === 'confirmed' &&
    release.date === dayOf(now) &&
    now.getUTCHours() >= RELEASE_HOUR
    ? { kind: 'released', date: release.date }
    : undefined;
}

// Whether a waiting alert is still true and recent enough to send.
export function isCurrent({ bookId, kind, date }: Alert, books: Book[], now: Date): boolean {
  const release = books.find(({ id }) => id === bookId)?.release;
  const holds =
    kind === 'unconfirmed'
      ? release && release.status !== 'confirmed'
      : release?.status === 'confirmed' && release.date === date;
  const lastDay = new Date(date);
  lastDay.setUTCDate(lastDay.getUTCDate() + DAYS_TO_RETRY);
  return Boolean(holds) && dayOf(now) <= dayOf(lastDay);
}

// One message for "either topic", so a phone that follows both gets it once.
export function toMessage(alert: Alert, book: Book): Message {
  const { bookId, language } = alert;
  const topics = [allBooksTopic(language), bookTopic(bookId, language)];
  return {
    condition: topics.map((topic) => `'${topic}' in topics`).join(' || '),
    notification: { title: bookTitle(book, language), body: alertText(alert, book) },
    data: { bookId },
    // On Android, the same alert replaces itself should it ever arrive twice.
    android: { priority: 'high', notification: { tag: alertId(alert) } },
  };
}

function alertText({ kind, date, language }: Alert, { release }: Book): string {
  const texts = TEXTS[language];
  switch (kind) {
    case 'released':
      return texts.alerts.released;
    case 'confirmed':
      return texts.release.confirmed(formatDate(date, language));
    case 'moved':
      return texts.alerts.moved(formatDate(date, language));
    case 'unconfirmed':
      return texts.alerts.unconfirmed(formatRelease(release, language));
  }
}

// What publishing these books would send, in English, for the owner to read before pushing.
export function previewAlerts(before: Book[] | undefined, after: Book[], now: Date): string[] {
  return alertsFor(before, after, now)
    .filter(({ language }) => language === 'en')
    .flatMap((alert) => {
      const book = after.find(({ id }) => id === alert.bookId);
      if (!book) return [];
      const old = before?.find(({ id }) => id === alert.bookId);
      const dates = `${dateOf(old)} -> ${dateOf(book)}`;
      return `${book.title}: ${dates}, alert: "${alertText(alert, book)}"`;
    });
}

function dateOf(book: Book | undefined): string {
  return book && book.release.status !== 'unknown' ? book.release.date : 'no date';
}

function dayOf(moment: Date): string {
  return moment.toISOString().slice(0, 10);
}
