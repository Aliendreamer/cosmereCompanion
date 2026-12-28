import type { Language } from '../i18n/language.ts';
import { TEXTS } from '../i18n/texts.ts';
import type { Book, Release } from './types.ts';

const LOCALES: Record<Language, string> = { en: 'en-GB', bg: 'bg-BG' };

// Today on this phone, as YYYY-MM-DD.
export function today(now = new Date()): string {
  const two = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

export function isOut(release: Release, day: string): boolean {
  return release.status === 'confirmed' && release.date <= day;
}

// Undated books sort after every dated one.
export function sortDate(release: Release): string {
  return release.status === 'unknown' ? '9999' : release.date;
}

export function nextRelease(books: Book[], day: string): Book | undefined {
  const coming = books
    .filter(({ release }) => !isOut(release, day))
    .sort((a, b) => sortDate(a.release).localeCompare(sortDate(b.release)));
  return (
    coming.find(({ release }) => release.status === 'confirmed') ??
    coming.find(({ release }) => release.status === 'expected')
  );
}

// "1 December 2028", "December 2028" or "2028": only the parts the date has.
export function formatDate(date: string, language: Language): string {
  const [year, month, day] = date.slice(0, 10).split('-').map(Number);
  if (!year || !month) return date;
  return new Intl.DateTimeFormat(LOCALES[language], {
    day: day ? 'numeric' : undefined,
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(Date.UTC(year, month - 1, day || 1));
}

export function formatRelease(release: Release, language: Language, day = today()): string {
  const texts = TEXTS[language].release;
  if (release.status === 'unknown') return texts.noDate;
  const date = formatDate(release.date, language);
  if (release.status === 'expected') return texts.expected(date);
  return isOut(release, day) ? date : texts.confirmed(date);
}
