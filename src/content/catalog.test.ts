import { groupBooks, seriesFullness } from '@/content/catalog';
import type { Book } from '@/content/types';

const book = (id: string, fields: Partial<Book> & { date: string }): Book => {
  const { date, ...rest } = fields;
  return {
    id,
    title: id,
    universe: 'cosmere',
    readingOrder: 1,
    world: 'plain',
    release: { status: 'confirmed', date },
    ...rest,
  };
};

const steelheart = book('steelheart', {
  universe: 'other',
  series: 'The Reckoners',
  position: 1,
  readingOrder: 1,
  date: '2013-09-24',
});
const skyward = book('skyward', {
  universe: 'cytoverse',
  series: 'Skyward',
  position: 1,
  readingOrder: 1,
  date: '2018-11-06',
});
const wellOfAscension = book('well', {
  series: 'Mistborn',
  position: 2,
  readingOrder: 2,
  date: '2007-08-21',
});
const finalEmpire = book('empire', {
  series: 'Mistborn',
  position: 1,
  readingOrder: 1,
  date: '2006-07-17',
});
const elantris = book('elantris', { readingOrder: 9, date: '2005-04-21' });
const all = [steelheart, elantris, skyward, wellOfAscension, finalEmpire];
const ids = (books: Book[]) => books.map(({ id }) => id);

describe('groupBooks in reading order', () => {
  test('puts every book once under its universe and series, standalone books last', () => {
    const groups = groupBooks(all, 'reading');

    expect(
      groups.map(({ universe, sections }) => [
        universe,
        sections.map(({ series, books }) => [series, ids(books)]),
      ]),
    ).toEqual([
      [
        'cosmere',
        [
          ['Mistborn', ['empire', 'well']],
          [undefined, ['elantris']],
        ],
      ],
      ['cytoverse', [['Skyward', ['skyward']]]],
      ['other', [['The Reckoners', ['steelheart']]]],
    ]);
  });

  test('leaves out a universe without books', () => {
    expect(groupBooks([skyward], 'reading').map(({ universe }) => universe)).toEqual(['cytoverse']);
  });
});

describe('groupBooks by date', () => {
  test('lists the books of each universe from the oldest to the newest', () => {
    const [cosmere] = groupBooks(all, 'published');

    expect(cosmere?.sections).toHaveLength(1);
    expect(ids(cosmere?.sections[0]?.books ?? [])).toEqual(['elantris', 'empire', 'well']);
  });

  test('puts books without a date last', () => {
    const noDate: Book = { ...elantris, id: 'no date', release: { status: 'unknown' } };

    const [cosmere] = groupBooks([noDate, finalEmpire], 'published');

    expect(ids(cosmere?.sections[0]?.books ?? [])).toEqual(['empire', 'no date']);
  });
});

describe('seriesFullness', () => {
  test('grows through the series up to full on the last book', () => {
    expect(seriesFullness(finalEmpire, all)).toBe(0.5);
    expect(seriesFullness(wellOfAscension, all)).toBe(1);
  });

  test('stays as on the book before it for a side story of the series', () => {
    const sideStory = book('side', { series: 'Mistborn', readingOrder: 3, date: '2008-01-01' });
    const last = book('hero', {
      series: 'Mistborn',
      position: 4,
      readingOrder: 4,
      date: '2008-10-14',
    });

    expect(seriesFullness(sideStory, [...all, sideStory, last])).toBe(0.5);
  });

  test('is full for a standalone book', () => {
    expect(seriesFullness(elantris, all)).toBe(1);
  });
});
