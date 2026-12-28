// The content the app shows. The files in `data/` are checked against these shapes before they are published.

export type Universe = 'cosmere' | 'cytoverse' | 'other';

// A date is a full day (2028-12-01), a month (2028-12) or a year (2028), as precise as it is known.
export type Release =
  | { status: 'confirmed'; date: string; source?: string }
  | { status: 'expected'; date: string; source?: string }
  | { status: 'unknown' };

export type Book = {
  id: string;
  title: string;
  // The names a translated book has in another language of the app.
  translations?: { bg?: { title?: string; series?: string } };
  universe: Universe;
  series?: string;
  position?: number;
  // The place of the book in the reading order of its universe.
  readingOrder: number;
  // The world its cover is drawn in; see src/worlds.
  world: string;
  release: Release;
};

export type Edition = {
  id: string;
  format?: 'hardcover' | 'paperback' | 'ebook' | 'audiobook';
  publisher?: string;
  year?: number;
  // A two-letter language code.
  language?: string;
  isbn?: string;
};

export type Progress = {
  checkedOn: string;
  projects: { name: string; percent: number }[];
};

export type NewsItem = {
  title: string;
  url: string;
  date: string;
  source: 'youtube' | 'blog';
  image?: string;
};
