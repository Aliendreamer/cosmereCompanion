import type { Book, Release } from '../../src/content/types.ts';
import { type Alert, alertId, alertsFor, isCurrent, previewAlerts, toMessage } from './alerts.ts';

const MORNING = new Date('2026-12-25T13:59:00Z');
const AFTERNOON = new Date('2026-12-25T14:00:00Z');
const source = 'https://example.com';
const confirmed = (date: string): Release => ({ status: 'confirmed', date, source });
const expected = (date: string): Release => ({ status: 'expected', date, source });
const book = (release: Release, changes: Partial<Book> = {}): Book => ({
  id: 'songrise',
  title: 'Songrise',
  translations: { bg: { title: 'Песен' } },
  universe: 'cytoverse',
  readingOrder: 1,
  world: 'stars',
  release,
  ...changes,
});
const kinds = (before: Book[] | undefined, after: Book[], now = MORNING) =>
  alertsFor(before, after, now).map(({ kind, date, language }) => `${kind} ${date} ${language}`);

describe('alertsFor', () => {
  test.each([
    ['confirmed', expected('2027'), confirmed('2027-03-02'), '2027-03-02'],
    ['moved', confirmed('2027-03-02'), confirmed('2027-04-06'), '2027-04-06'],
    ['unconfirmed', confirmed('2027-03-02'), expected('2027'), '2027-03-02'],
  ])('a date that is %s causes one alert per language', (kind, before, after, date) => {
    expect(kinds([book(before)], [book(after)])).toEqual([
      `${kind} ${date} en`,
      `${kind} ${date} bg`,
    ]);
  });

  test('a new book with a confirmed date causes an alert', () => {
    expect(kinds([], [book(confirmed('2027-03-02'))])).toHaveLength(2);
  });

  test('a book comes out on its date from 14:00 UTC', () => {
    const books = [book(confirmed('2026-12-25'))];

    expect(kinds(books, books, MORNING)).toEqual([]);
    expect(kinds(books, books, AFTERNOON)).toEqual([
      'released 2026-12-25 en',
      'released 2026-12-25 bg',
    ]);
  });

  test.each([
    ['an expected date that arrives', expected('2026-12-25'), expected('2026-12-25')],
    ['another expected date', expected('2027'), expected('2028')],
    ['a corrected date of a book that is out', confirmed('2006-07-17'), confirmed('2006-07-18')],
    ['a day after the release', confirmed('2026-12-24'), confirmed('2026-12-24')],
  ])('%s causes none', (_, before, after) => {
    expect(kinds([book(before)], [book(after)], AFTERNOON)).toEqual([]);
  });

  test('another title causes none', () => {
    const release = confirmed('2027-03-02');

    expect(kinds([book(release)], [book(release, { title: 'New title' })])).toEqual([]);
  });

  test('the first publication causes none', () => {
    const books = [book(confirmed('2026-12-25')), book(confirmed('2027-03-02'), { id: 'other' })];

    expect(kinds(undefined, books, AFTERNOON)).toEqual([]);
  });
});

describe('isCurrent', () => {
  const alert: Alert = { bookId: 'songrise', kind: 'moved', date: '2026-12-25', language: 'en' };

  test('an alert holds until two days after its date', () => {
    const books = [book(confirmed('2026-12-25'))];

    expect(isCurrent(alert, books, new Date('2026-12-27T23:59:00Z'))).toBe(true);
    expect(isCurrent(alert, books, new Date('2026-12-28T00:00:00Z'))).toBe(false);
  });

  test('an alert no longer holds when the date changed again', () => {
    expect(isCurrent(alert, [book(confirmed('2027-01-05'))], MORNING)).toBe(false);
    expect(isCurrent(alert, [book(expected('2027'))], MORNING)).toBe(false);
    expect(isCurrent(alert, [], MORNING)).toBe(false);
  });

  test('a date that is no longer confirmed holds until it is confirmed again', () => {
    const unconfirmed: Alert = { ...alert, kind: 'unconfirmed' };

    expect(isCurrent(unconfirmed, [book(expected('2027'))], MORNING)).toBe(true);
    expect(isCurrent(unconfirmed, [book(confirmed('2026-12-25'))], MORNING)).toBe(false);
  });
});

describe('toMessage', () => {
  test('goes once to phones that follow the book, all books or both', () => {
    const release = confirmed('2027-04-06');
    const alert: Alert = { bookId: 'songrise', kind: 'moved', date: '2027-04-06', language: 'en' };

    expect(toMessage(alert, book(release))).toMatchObject({
      condition: "'releases-en' in topics || 'book-songrise-en' in topics",
      notification: { title: 'Songrise', body: 'New release date: 6 April 2027' },
      data: { bookId: 'songrise' },
      android: { notification: { tag: alertId(alert) } },
    });
  });

  test.each([
    ['released', confirmed('2026-12-25'), 'This book is out now.'],
    ['confirmed', confirmed('2027-03-02'), 'Confirmed for 2 March 2027'],
    ['unconfirmed', expected('2027'), 'The date is no longer confirmed. Expected 2027'],
  ] as const)('says that a book is %s', (kind, release, body) => {
    const alert: Alert = { bookId: 'songrise', kind, date: '2027-03-02', language: 'en' };

    expect(toMessage(alert, book(release)).notification?.body).toBe(body);
  });

  test('speaks the language of the phone', () => {
    const alert: Alert = {
      bookId: 'songrise',
      kind: 'released',
      date: '2026-12-25',
      language: 'bg',
    };

    expect(toMessage(alert, book(confirmed('2026-12-25')))).toMatchObject({
      condition: "'releases-bg' in topics || 'book-songrise-bg' in topics",
      notification: { title: 'Песен', body: 'Книгата вече излезе.' },
    });
  });
});

describe('previewAlerts', () => {
  test('names the book, both dates and the alert', () => {
    expect(
      previewAlerts([book(confirmed('2027-03-02'))], [book(confirmed('2027-04-06'))], MORNING),
    ).toEqual(['Songrise: 2027-03-02 -> 2027-04-06, alert: "New release date: 6 April 2027"']);
  });
});
