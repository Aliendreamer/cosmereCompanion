import { z } from 'zod';

import type { NewsItem } from '../../src/content/types.ts';

// The list of everything uploaded to Brandon Sanderson's channel, newest first.
const UPLOADS = 'UU3g-w83Cb5pEAu5UmRrge-A';
const NEWEST = 20;

const page = z.object({
  items: z.array(
    z.object({
      snippet: z.object({
        title: z.string(),
        thumbnails: z.object({ medium: z.object({ url: z.url() }).optional() }).optional(),
      }),
      contentDetails: z.object({ videoId: z.string(), videoPublishedAt: z.string().optional() }),
      status: z.object({ privacyStatus: z.string() }).optional(),
    }),
  ),
});

export async function fetchVideos(key: string): Promise<NewsItem[]> {
  const address = new URL('https://www.googleapis.com/youtube/v3/playlistItems');
  address.search = new URLSearchParams({
    part: 'snippet,contentDetails,status',
    playlistId: UPLOADS,
    maxResults: String(NEWEST),
  }).toString();
  // The key travels in a header, so no error message can print it as part of the address.
  const response = await fetch(address, {
    headers: { 'X-goog-api-key': key },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`YouTube answered ${response.status}`);
  return toNews(await response.json());
}

// A private or deleted video stays in the list, but nobody can watch it.
export function toNews(answer: unknown): NewsItem[] {
  return page.parse(answer).items.flatMap(({ snippet, contentDetails, status }) => {
    const { videoId, videoPublishedAt } = contentDetails;
    if (status?.privacyStatus !== 'public' || !videoPublishedAt) return [];
    const image = snippet.thumbnails?.medium?.url;
    return {
      title: snippet.title,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      date: videoPublishedAt,
      source: 'youtube' as const,
      ...(image && { image }),
    };
  });
}

// The links added by hand and the videos. Without an answer from YouTube, the videos saved earlier stay.
export function mergeNews(
  byHand: NewsItem[],
  videos: NewsItem[] | undefined,
  saved: NewsItem[] = [],
): NewsItem[] {
  const shown = videos ?? saved.filter(({ source }) => source === 'youtube');
  const urls = new Set(shown.map(({ url }) => url));
  return [...byHand.filter(({ url }) => !urls.has(url)), ...shown];
}
