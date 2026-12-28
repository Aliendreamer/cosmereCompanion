import type { Book, Release } from '@/content/types';
import { formatRelease, isOut, nextRelease } from '@/content/release';

const confirmed = (date: string): Release => ({ status: 'confirmed', date });
const expected = (date: string): Release => ({ status: 'expected', date });
const unknown: Release = { status: 'unknown' };
const book = (id: string, release: Release): Book => ({
  id,
  title: id,
  universe: 'cosmere',
  readingOrder: 1,
  world: 'plain',
  release,
});

describe('isOut', () => {
  test('a confirmed book is out from its release day on', () => {
    expect(isOut(confirmed('2028-12-01'), '2028-11-30')).toBe(false);
    expect(isOut(confirmed('2028-12-01'), '2028-12-01')).toBe(true);
    expect(isOut(confirmed('2006-07-17'), '2028-12-01')).toBe(true);
  });

  test('a book without a confirmed date is not out, even after the expected date', () => {
    expect(isOut(expected('2027'), '2029-01-01')).toBe(false);
    expect(isOut(unknown, '2029-01-01')).toBe(false);
  });
});

describe('nextRelease', () => {
  const today = '2026-12-25';

  test('is the coming book with the earliest confirmed date', () => {
    const books = [
      book('out', confirmed('2026-12-08')),
      book('expected first', expected('2027')),
      book('later', confirmed('2027-10-01')),
      book('sooner', confirmed('2027-06-15')),
    ];

    expect(nextRelease(books, today)?.id).toBe('sooner');
  });

  test('is the earliest expected book when no coming book is confirmed', () => {
    const books = [
      book('no date', unknown),
      book('2028', expected('2028-12')),
      book('2027', expected('2027')),
    ];

    expect(nextRelease(books, today)?.id).toBe('2027');
  });

  test('is nothing when no coming book has a date', () => {
    expect(nextRelease([book('no date', unknown)], today)).toBeUndefined();
  });
});

describe('formatRelease', () => {
  test('shows the date of a book that is out in full', () => {
    expect(formatRelease(confirmed('2006-07-17'), 'en', '2026-12-25')).toBe('17 July 2006');
    expect(formatRelease(confirmed('2006-07-17'), 'bg', '2026-12-25')).toBe('17 юли 2006 г.');
  });

  test('marks a coming date as confirmed until the book is out', () => {
    const release = confirmed('2028-12-01');

    expect(formatRelease(release, 'en', '2028-11-30')).toBe('Confirmed for 1 December 2028');
    expect(formatRelease(release, 'bg', '2028-11-30')).toBe('Потвърдено за 1 декември 2028 г.');
    expect(formatRelease(release, 'en', '2028-12-01')).toBe('1 December 2028');
  });

  test('shows an expected date only as precisely as it is known', () => {
    expect(formatRelease(expected('2028-12'), 'en')).toBe('Expected December 2028');
    expect(formatRelease(expected('2027'), 'en')).toBe('Expected 2027');
    expect(formatRelease(expected('2028-12'), 'bg')).toMatch(/^Очаква се декември 2028/);
  });

  test('says when there is no date', () => {
    expect(formatRelease(unknown, 'en')).toBe('No date yet');
    expect(formatRelease(unknown, 'bg')).toBe('Още няма дата');
  });
});
