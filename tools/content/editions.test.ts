import { mergeEditions, toEdition } from './editions.ts';

// Trimmed records from https://openlibrary.org/works/OL5738148W/editions.json
const hardcover = {
  key: '/books/OL9820526M',
  physical_format: 'Hardcover',
  publishers: ['Tor Books'],
  publish_date: 'July 25, 2006',
  languages: [{ key: '/languages/eng' }],
  isbn_10: ['076531178X'],
  isbn_13: ['9780765311788'],
};

describe('toEdition', () => {
  test('keeps what a reader needs, in our own words', () => {
    expect(toEdition(hardcover, 2006)).toEqual({
      id: 'OL9820526M',
      format: 'hardcover',
      publisher: 'Tor Books',
      year: 2006,
      language: 'en',
      isbn: '9780765311788',
    });
  });

  test.each([
    ['Hardcover', 'hardcover'],
    ['hardback', 'hardcover'],
    ['Library Binding', 'hardcover'],
    ['Mass Market Paperback', 'paperback'],
    ['Trade paperback', 'paperback'],
    ['Tapa blanda', 'paperback'],
    ['Kindle Edition', 'ebook'],
    ['E-book', 'ebook'],
    ['Audio CD', 'audiobook'],
    ['MP3 CD', 'audiobook'],
    ['pocket book', 'paperback'],
    ['Karton Kapak', 'paperback'],
    ['[sound recording] :', 'audiobook'],
    ['Card Book', undefined],
  ])('reads the format %s as %s', (physical_format, format) => {
    expect(toEdition({ ...hardcover, physical_format }, 2006)?.format).toBe(format);
  });

  test('leaves out what is not known or makes no sense', () => {
    expect(
      toEdition(
        {
          key: '/books/OL1M',
          publishers: [' Tor '],
          publish_date: 'soon',
          languages: [{ key: '/languages/und' }],
          isbn_13: ['123'],
        },
        2006,
      ),
    ).toEqual({ id: 'OL1M', publisher: 'Tor' });
  });

  test('takes the short ISBN when there is no long one', () => {
    expect(toEdition({ ...hardcover, isbn_13: [], isbn_10: ['0-7653-1178-x'] }, 2006)?.isbn).toBe(
      '076531178X',
    );
  });

  test('drops a year from before the book came out', () => {
    expect(toEdition({ ...hardcover, publish_date: '2001' }, 2006)?.year).toBeUndefined();
  });

  test.each(['Untitled Sanderson 2 of 3', 'The Reckoners Series Boxed Set'])(
    'skips %s, which is not an edition of one book',
    (title) => {
      expect(toEdition({ ...hardcover, title }, 2006)).toBeUndefined();
    },
  );

  test('skips a record that says nothing about the edition', () => {
    expect(toEdition({ key: '/books/OL1M' }, 2006)).toBeUndefined();
  });
});

describe('mergeEditions', () => {
  test('keeps corrections made by hand and adds only new editions, oldest first', () => {
    const corrected = { id: 'OL2M', publisher: 'Gollancz', year: 2009 };
    const imported = [
      { id: 'OL3M', year: 2016 },
      { id: 'OL2M', publisher: 'Gollanz', year: 2010 },
      { id: 'OL4M' },
      { id: 'OL1M', year: 2006 },
    ];

    expect(mergeEditions([corrected], imported)).toEqual([
      { id: 'OL1M', year: 2006 },
      corrected,
      { id: 'OL3M', year: 2016 },
      { id: 'OL4M' },
    ]);
  });

  test('lists an edition once when two records have the same ISBN', () => {
    const first = { id: 'OL1M', isbn: '9780765311788' };

    expect(mergeEditions([], [first, { ...first, id: 'OL2M' }])).toEqual([first]);
  });
});
