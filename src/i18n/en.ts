// Every text of the app in English: the source the other languages are typed against, so a missing text fails
// `pnpm typecheck`. Texts with values are functions. The content tools read these files too, so they use relative imports.
export const en = {
  tabs: { home: 'Home', news: 'News', books: 'Books', settings: 'Settings' },
  back: 'Back',
  close: 'Close',
  release: {
    expected: (date: string) => `Expected ${date}`,
    confirmed: (date: string) => `Confirmed for ${date}`,
    noDate: 'No date yet',
  },
  // The texts of the alerts, sent by the content job.
  alerts: {
    released: 'This book is out now.',
    moved: (date: string) => `New release date: ${date}`,
    unconfirmed: (release: string) => `The date is no longer confirmed. ${release}`,
  },
  remind: {
    book: 'Remind me',
    all: 'Release alerts for all books',
    when: 'On release day, and if the date changes',
    refused:
      'Notifications are off for this app. Allow them in the phone settings, then try again.',
    failed: 'This could not be changed. Check your connection and try again.',
    openSettings: 'Open settings',
  },
  content: {
    offline: 'You are offline. This may be out of date.',
    failed: 'The first opening needs a connection. Connect to the internet and try again.',
    retry: 'Try again',
    loading: 'Loading',
  },
  home: {
    next: 'Next release',
    progress: "Brandon's progress",
    checked: (date: string) => `Checked ${date}`,
    live: 'Live page',
    latest: 'Latest news',
    all: 'All news',
  },
  news: {
    sources: { youtube: 'YouTube', blog: 'Blog post' },
    empty: 'No news yet.',
  },
  books: {
    universes: {
      all: 'All',
      cosmere: 'Cosmere',
      cytoverse: 'Cytoverse',
      other: 'Other books',
    },
    out: 'Out now',
    coming: 'Coming',
    order: { reading: 'Reading order', published: 'By date' },
    standalone: 'Standalone',
    none: 'No books here yet.',
  },
  book: {
    missing: 'This book is not in the list.',
    source: 'Where this date comes from',
    editions: 'Editions',
    edition: 'Edition',
    noEditions: 'No editions listed yet.',
    editionsFailed:
      'The editions could not be loaded. Connect to the internet and open the book again.',
    allLanguages: 'All languages',
    formats: {
      hardcover: 'Hardcover',
      paperback: 'Paperback',
      ebook: 'Ebook',
      audiobook: 'Audiobook',
    },
  },
  settings: {
    language: 'Language',
    about: 'About',
    notice:
      'This is an unofficial fan app. It is not affiliated with or reviewed by Dragonsteel Entertainment.',
  },
  // Names of the languages editions come in, by code.
  languages: {
    en: 'English',
    bg: 'Bulgarian',
    es: 'Spanish',
    de: 'German',
    fr: 'French',
    it: 'Italian',
    pt: 'Portuguese',
    nl: 'Dutch',
    pl: 'Polish',
    cs: 'Czech',
    sk: 'Slovak',
    hu: 'Hungarian',
    ro: 'Romanian',
    ru: 'Russian',
    uk: 'Ukrainian',
    sr: 'Serbian',
    hr: 'Croatian',
    sl: 'Slovenian',
    el: 'Greek',
    tr: 'Turkish',
    he: 'Hebrew',
    ca: 'Catalan',
    sv: 'Swedish',
    da: 'Danish',
    fi: 'Finnish',
    et: 'Estonian',
    lv: 'Latvian',
    lt: 'Lithuanian',
    ka: 'Georgian',
    zh: 'Chinese',
    ja: 'Japanese',
    ko: 'Korean',
    vi: 'Vietnamese',
  },
};

export type Strings = typeof en;
