/**
 * Title and channel of a YouTube video, as YouTube's public oEmbed endpoint
 * reports them. The embedded player only exposes the title (and only once it
 * is ready), so this is what lets the thumbnail facade name the video and its
 * channel, as the player's own interface used to do.
 */
export interface YouTubeInfo {
  title: string;
  author: string;
}

/** The oEmbed endpoint, which answers with CORS for browser requests. */
export function youtubeOEmbedUrl(id: string): string {
  const watch = `https://www.youtube.com/watch?v=${id}`;
  return `https://www.youtube.com/oembed?url=${encodeURIComponent(watch)}&format=json`;
}

/** Resolves with null when YouTube does not answer or the response is not usable. */
export async function fetchYouTubeInfo(id: string): Promise<YouTubeInfo | null> {
  try {
    const response = await fetch(youtubeOEmbedUrl(id));
    if (!response.ok) return null;

    const data = (await response.json()) as { title?: unknown; author_name?: unknown };
    if (typeof data.title !== 'string') return null;

    return {
      title: data.title,
      author: typeof data.author_name === 'string' ? data.author_name : '',
    };
  } catch {
    return null;
  }
}
