/**
 * Title, channel and channel URL of a YouTube video, as YouTube's public oEmbed
 * endpoint reports them. The embedded player only exposes the title (and only
 * once it is ready), so this is what lets the thumbnail facade name the video
 * and its channel, as the player's own interface used to do.
 */
export interface YouTubeInfo {
  title: string;
  author: string;
  /** The channel's page: https://www.youtube.com/@handle or /channel/UC… */
  authorUrl: string;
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

    const data = (await response.json()) as {
      title?: unknown;
      author_name?: unknown;
      author_url?: unknown;
    };
    if (typeof data.title !== 'string') return null;

    return {
      title: data.title,
      author: typeof data.author_name === 'string' ? data.author_name : '',
      authorUrl: typeof data.author_url === 'string' ? data.author_url : '',
    };
  } catch {
    return null;
  }
}

/**
 * The channel's avatar. YouTube does not expose it to other sites without an
 * API key; unavatar.io resolves it from the channel's public page and serves
 * it as an image. Returns null for anything that is not a YouTube channel URL;
 * a card whose avatar fails to load simply hides the image.
 */
export function youtubeAvatarUrl(authorUrl: string): string | null {
  let path: string;
  try {
    const url = new URL(authorUrl);
    if (url.protocol !== 'https:' || !/(^|\.)youtube\.com$/.test(url.hostname)) return null;
    path = url.pathname.replace(/^\/+|\/+$/g, '');
  } catch {
    return null;
  }

  const handle = path.match(/^@[\w.-]+$/);
  const channel = path.match(/^channel\/(UC[\w-]+)$/);
  const legacy = path.match(/^(?:user|c)\/([\w.-]+)$/);
  // unavatar takes the handle (@name), the channel id, or a legacy user name.
  const id = handle ? handle[0] : channel ? channel[1] : legacy ? legacy[1] : null;
  if (id === null) return null;
  return `https://unavatar.io/youtube/${id}`;
}
