import type { Content } from '@/content/source';
import type { Edition } from '@/content/types';

// Sample content for tests.
export const sampleContent: Content = {
  books: [
    {
      id: 'the-final-empire',
      title: 'The Final Empire',
      translations: { bg: { title: 'Последната империя', series: 'Мъглороден' } },
      universe: 'cosmere',
      series: 'Mistborn',
      position: 1,
      readingOrder: 1,
      world: 'ash',
      release: { status: 'confirmed', date: '2006-07-17' },
    },
    {
      id: 'elantris',
      title: 'Elantris',
      universe: 'cosmere',
      readingOrder: 2,
      world: 'walls',
      release: { status: 'confirmed', date: '2005-04-21' },
    },
    {
      id: 'ghostbloods-1',
      title: 'Ghostbloods 1',
      universe: 'cosmere',
      series: 'Ghostbloods',
      position: 1,
      readingOrder: 3,
      world: 'city',
      release: { status: 'expected', date: '2098-12', source: 'https://example.com/ghostbloods' },
    },
    {
      id: 'skyward',
      title: 'Skyward',
      universe: 'cytoverse',
      series: 'Skyward',
      position: 1,
      readingOrder: 1,
      world: 'debris',
      release: { status: 'confirmed', date: '2018-11-06' },
    },
  ],
  progress: { checkedOn: '2026-12-25', projects: [{ name: 'Riftwake 3', percent: 40 }] },
  news: [
    {
      title: 'Older post',
      url: 'https://example.com/post',
      date: '2026-06-04',
      source: 'blog',
    },
    {
      title: 'Weekly update',
      url: 'https://www.youtube.com/watch?v=abc',
      date: '2026-12-22T18:00:00Z',
      source: 'youtube',
      image: 'https://i.ytimg.com/vi/abc/mqdefault.jpg',
    },
  ],
};

export const sampleEditions: Edition[] = [
  { id: 'OL1M', format: 'hardcover', publisher: 'Tor Books', year: 2006, language: 'en' },
  { id: 'OL2M', format: 'paperback', publisher: 'Ediciones B', year: 2024, language: 'es' },
  { id: 'OL3M' },
];
