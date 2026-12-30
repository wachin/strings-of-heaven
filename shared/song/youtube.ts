/**
 * YouTube links of a song — parsing shared by the web app and the desktop
 * editor (through the engine bridge).
 *
 * The catalog stores the URLs as written by the editor (one per line, up to
 * three). From any usual form — watch URL, youtu.be short link, shorts, embed,
 * live, music.youtube.com or a bare 11-character id — we extract the video id
 * that the embedded player needs.
 */

export const MAX_SONG_VIDEOS = 3;

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

/** The 11-character video id of a YouTube link (or the id itself), or null. */
export function youtubeVideoId(value: string): string | null {
  const text = String(value ?? '').trim();
  if (!text) return null;
  if (VIDEO_ID.test(text)) return text;

  let url: URL;
  try {
    url = new URL(text.includes('://') ? text : `https://${text}`);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, '');
  if (host !== 'youtube.com' && host !== 'youtu.be' && host !== 'youtube-nocookie.com') {
    return null;
  }

  let id = '';
  if (host === 'youtu.be') {
    id = url.pathname.split('/')[1] ?? '';
  } else if (url.pathname === '/watch' || url.pathname === '/watch/') {
    id = url.searchParams.get('v') ?? '';
  } else {
    const match = /^\/(?:embed|shorts|live|v)\/([^/?#]+)/.exec(url.pathname);
    id = match?.[1] ?? '';
  }
  return VIDEO_ID.test(id) ? id : null;
}

/** The video ids of a song's video list, in order, skipping invalid links. */
export function youtubeVideoIds(videos: readonly string[] | undefined): string[] {
  const ids: string[] = [];
  for (const value of videos ?? []) {
    const id = youtubeVideoId(value);
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids.slice(0, MAX_SONG_VIDEOS);
}

/** The URL for the embedded player (standard YouTube player). */
export function youtubeEmbedUrl(id: string): string {
  return `https://www.youtube.com/embed/${id}?rel=0`;
}

/** The video's preview image (YouTube's own thumbnail, always available). */
export function youtubeThumbnailUrl(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

/** The watch URL: opens the YouTube app on phones. */
export function youtubeWatchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}
