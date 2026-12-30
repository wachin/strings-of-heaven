/**
 * Loads YouTube's IFrame Player API once, so the video cards can hear the
 * player's events — in particular `onError`, which fires when a video cannot
 * be embedded (its rights holder blocked it for other sites).
 */

export interface YouTubePlayerOptions {
  videoId: string;
  /** Size of the iframe the API creates (it defaults to a fixed 640×360). */
  width?: string | number;
  height?: string | number;
  playerVars?: Record<string, string | number>;
  events?: {
    onReady?: () => void;
    onError?: (event: { data: number }) => void;
  };
}

export interface YouTubeVideoData {
  video_id?: string;
  title?: string;
  author?: string;
}

export interface YouTubePlayer {
  playVideo?: () => void;
  /** The loaded video's title and channel, as the player itself knows them. */
  getVideoData?: () => YouTubeVideoData | undefined;
  destroy: () => void;
}

export interface YouTubeApi {
  Player: new (element: HTMLElement, options: YouTubePlayerOptions) => YouTubePlayer;
}

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let pending: Promise<YouTubeApi> | null = null;

/** Resolves with `window.YT` once the IFrame API script is ready. */
export function loadYouTubeApi(): Promise<YouTubeApi> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (pending) return pending;

  pending = new Promise<YouTubeApi>((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error('The YouTube API did not load'));
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => reject(new Error('The YouTube API script failed'));
    document.head.appendChild(script);
  }).catch((error: unknown) => {
    // Let a later page view try again.
    pending = null;
    throw error;
  });

  return pending;
}
