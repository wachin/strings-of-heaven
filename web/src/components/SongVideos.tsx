import { useEffect, useRef, useState } from 'react';
import { youtubeVideoIds, youtubeWatchUrl } from '@shared/song/youtube';
import { loadYouTubeApi, type YouTubePlayer } from '../lib/youtubeApi';
import { useI18n } from '../i18n';

/**
 * A YouTube player built with the IFrame Player API.
 *
 * The API replaces the element it is given, so the target is a child created
 * here (React never manages it). When the player reports an error — a video
 * whose rights holder blocks embedding, for instance — the player is replaced
 * by a clean card: the video can only be watched on YouTube or in its app.
 */
function YouTubeCard({ id }: { id: string }) {
  const { t } = useI18n();
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<YouTubePlayer | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    const element = host.current;
    if (!element) return;
    const target = document.createElement('div');
    element.appendChild(target);

    loadYouTubeApi()
      .then((api) => {
        if (cancelled) return;
        player.current = new api.Player(target, {
          videoId: id,
          playerVars: { rel: 0 },
          events: {
            onError: () => {
              if (!cancelled) setFailed(true);
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      try {
        player.current?.destroy();
      } catch {
        // The player may already be gone.
      }
      player.current = null;
      element.replaceChildren();
    };
  }, [id]);

  return (
    <figure className="min-w-0">
      <div className="overflow-hidden rounded-xl bg-black shadow-lg ring-1 ring-slate-900/10 dark:ring-white/10">
        <div className="relative aspect-video">
          {failed ? (
            <BlockedCard id={id} />
          ) : (
            <div ref={host} className="absolute inset-0 h-full w-full" />
          )}
        </div>
      </div>
      {!failed && (
        <figcaption className="mt-1.5 text-xs">
          <a
            href={youtubeWatchUrl(id)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300"
          >
            ▶ {t('songVideos.watch')}
          </a>
        </figcaption>
      )}
    </figure>
  );
}

/** Clean replacement for a video that cannot be played outside YouTube. */
function BlockedCard({ id }: { id: string }) {
  const { t } = useI18n();
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-900 via-slate-950 to-black px-4 text-center sm:gap-3">
      <svg aria-hidden="true" viewBox="0 0 40 28" className="h-7 w-10 drop-shadow">
        <rect x="0" y="0" width="40" height="28" rx="7" fill="#ff0033" />
        <path d="M16 8.5v11l9.5-5.5z" fill="#fff" />
      </svg>
      <p className="max-w-sm text-sm font-semibold leading-snug text-white sm:text-base">
        {t('songVideos.blockedTitle')}
      </p>
      <p className="max-w-sm text-xs leading-snug text-slate-300">
        {t('songVideos.blockedText')}
      </p>
      <a
        href={youtubeWatchUrl(id)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-slate-900 shadow hover:bg-slate-200 sm:text-sm"
      >
        ▶ {t('songVideos.watch')}
      </a>
    </div>
  );
}

/**
 * The song's YouTube videos, shown under the body (only when the catalog entry
 * has links). Each video plays right there in YouTube's own player; a video
 * that cannot be embedded falls back to a card that opens it on YouTube.
 */
export function SongVideos({ videos }: { videos?: string[] }) {
  const { t } = useI18n();
  const ids = youtubeVideoIds(videos);
  if (ids.length === 0) return null;

  return (
    <section
      aria-label={t('songVideos.label')}
      className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800"
    >
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {ids.length === 1 ? t('songVideos.headingOne') : t('songVideos.heading')}
      </h2>
      <div className={`grid gap-4 ${ids.length > 1 ? 'sm:grid-cols-2' : ''}`}>
        {ids.map((id) => (
          <YouTubeCard key={id} id={id} />
        ))}
      </div>
    </section>
  );
}
