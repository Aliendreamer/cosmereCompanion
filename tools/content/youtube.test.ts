import { mergeNews, toNews } from './youtube.ts';

// Trimmed from the answer of the YouTube Data API.
const video = (videoId: string, title: string, privacyStatus = 'public') => ({
  snippet: {
    title,
    thumbnails: { medium: { url: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg` } },
  },
  contentDetails: { videoId, videoPublishedAt: '2026-12-22T18:03:44Z' },
  status: { privacyStatus },
});
const news = (videoId: string, title: string) => ({
  title,
  url: `https://www.youtube.com/watch?v=${videoId}`,
  date: '2026-12-22T18:03:44Z',
  source: 'youtube' as const,
  image: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
});
const post = {
  title: 'State of the Sanderson',
  url: 'https://example.com/post',
  date: '2026-12-20',
  source: 'blog' as const,
};

describe('toNews', () => {
  test('keeps the title, date, picture and link of a video', () => {
    expect(toNews({ items: [video('abc', 'Weekly update')] })).toEqual([
      news('abc', 'Weekly update'),
    ]);
  });

  test('leaves out videos that cannot be watched', () => {
    const items = [
      video('abc', 'Private video', 'private'),
      { snippet: { title: 'Deleted video', thumbnails: {} }, contentDetails: { videoId: 'def' } },
    ];

    expect(toNews({ items })).toEqual([]);
  });

  test('refuses an answer it does not understand', () => {
    expect(() => toNews({ error: 'quota' })).toThrow();
  });
});

describe('mergeNews', () => {
  test('puts new videos next to the links added by hand', () => {
    expect(mergeNews([post], [news('abc', 'Weekly update')], undefined)).toEqual([
      post,
      news('abc', 'Weekly update'),
    ]);
  });

  test('follows a renamed and a removed video', () => {
    const saved = [news('abc', 'Old title'), news('gone', 'Removed')];

    expect(mergeNews([post], [news('abc', 'New title')], [post, ...saved])).toEqual([
      post,
      news('abc', 'New title'),
    ]);
  });

  test('keeps the saved videos when YouTube gave no answer', () => {
    const saved = [
      { ...post, title: 'Removed by hand', url: 'https://example.com/old' },
      news('abc', 'Saved'),
    ];

    expect(mergeNews([post], undefined, saved)).toEqual([post, news('abc', 'Saved')]);
  });

  test('lists a video once when it was also added by hand', () => {
    const byHand = { ...news('abc', 'My title'), image: undefined };

    expect(mergeNews([byHand], [news('abc', 'Weekly update')], undefined)).toEqual([
      news('abc', 'Weekly update'),
    ]);
  });
});
