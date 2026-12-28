import type { Language } from '../i18n/language.ts';
import { sortDate } from './release.ts';
import type { Book, NewsItem, Universe } from './types.ts';

export type BookOrder = 'reading' | 'published';
export type BookSection = { series?: string; books: Book[] };
export type BookGroup = { universe: Universe; sections: BookSection[] };

const UNIVERSES: Universe[] = ['cosmere', 'cytoverse', 'other'];

export function bookTitle(book: Book, language: Language): string {
  return (language === 'bg' && book.translations?.bg?.title) || book.title;
}

export function seriesTitle(book: Book, language: Language): string | undefined {
  return (language === 'bg' && book.translations?.bg?.series) || book.series;
}

export function newestFirst(news: NewsItem[]): NewsItem[] {
  return [...news].sort((a, b) => b.date.localeCompare(a.date));
}

// The books of each universe: by series in reading order, or in one list from the oldest to the newest.
export function groupBooks(books: Book[], order: BookOrder): BookGroup[] {
  return UNIVERSES.map((universe) => {
    const own = books.filter((book) => book.universe === universe);
    return { universe, sections: order === 'reading' ? bySeries(own) : byDate(own) };
  }).filter(({ sections }) => sections.length > 0);
}

function byDate(books: Book[]): BookSection[] {
  if (books.length === 0) return [];
  return [
    {
      books: [...books].sort((a, b) => sortDate(a.release).localeCompare(sortDate(b.release))),
    },
  ];
}

// Series in the order their first books are read; standalone books come last.
function bySeries(books: Book[]): BookSection[] {
  const sorted = [...books].sort((a, b) => a.readingOrder - b.readingOrder);
  const sections = new Map<string | undefined, BookSection>();
  for (const book of sorted) {
    const section = sections.get(book.series) ?? { series: book.series, books: [] };
    section.books.push(book);
    sections.set(book.series, section);
  }
  return [...sections.values()].sort((a, b) => Number(!a.series) - Number(!b.series));
}

// How far a book is into its series, for the sun or moon on its cover: 1 on the last book and on standalone ones.
// A side story has no position, and takes that of the book read before it.
export function seriesFullness(book: Book, books: Book[]): number {
  const series = books.filter((other) => book.series && other.series === book.series);
  const last = highestPosition(series);
  const reached =
    book.position ??
    highestPosition(series.filter((other) => other.readingOrder < book.readingOrder));
  return reached && last ? reached / last : 1;
}

function highestPosition(books: Book[]): number {
  return Math.max(0, ...books.map(({ position }) => position ?? 0));
}
