import { useEffect, useRef, useState } from 'react';
import {
  youtubeThumbnailUrl,
  youtubeVideoIds,
  youtubeWatchUrl,
} from '@shared/song/youtube';
import { loadYouTubeApi, type YouTubePlayer } from '../lib/youtubeApi';
import { fetchYouTubeInfo, youtubeAvatarUrl, type YouTubeInfo } from '../lib/youtubeInfo';
import { useI18n } from '../i18n';

/**
 * A YouTube player built with the IFrame Player API.
 *
 * The API replaces the element it is given, so the target is a child created
 * here (React never manages it). When the player reports an error — a video
 * whose rights holder blocks embedding, for instance — the player is replaced
 * by a clean card: the video can only be watched on YouTube or in its app.
 */
/** Keeps the first title/author known: oEmbed and the player fill different gaps. */
function mergeVideoInfo(
  previous: YouTubeInfo | null,
  next: Partial<YouTubeInfo>,
): YouTubeInfo | null {
  const title = next.title || previous?.title || '';
  const author = next.author || previous?.author || '';
  const authorUrl = next.authorUrl || previous?.authorUrl || '';
  if (!title && !author) return previous;
  return { title, author, authorUrl };
}

function YouTubeCard({ id }: { id: string }) {
  const { t, lang } = useI18n();
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<YouTubePlayer | null>(null);
  const ready = useRef(false);
  const wantPlay = useRef(false);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [info, setInfo] = useState<YouTubeInfo | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [errorCode, setErrorCode] = useState<number | null>(null);
  const [showMessage, setShowMessage] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    setPlaying(false);
    setInfo(null);
    setAvatarFailed(false);
    setErrorCode(null);
    setShowMessage(false);
    ready.current = false;
    wantPlay.current = false;
    const element = host.current;
    if (!element) return;
    const target = document.createElement('div');
    element.appendChild(target);

    // The player only knows the title; oEmbed also names the channel.
    fetchYouTubeInfo(id).then((result) => {
      if (!cancelled && result) setInfo((current) => mergeVideoInfo(current, result));
    });

    loadYouTubeApi()
      .then((api) => {
        if (cancelled) return;
        player.current = new api.Player(target, {
          videoId: id,
          // The API creates its iframe at a fixed 640×360 unless told otherwise;
          // 100% makes the player lay itself out at the card's real width.
          width: '100%',
          height: '100%',
          playerVars: { rel: 0 },
          events: {
            onReady: () => {
              if (cancelled) return;
              ready.current = true;
              // The player knows the video's title and channel; the facade
              // shows them so the reader still sees what the video is.
              const data = player.current?.getVideoData?.();
              if (data?.title) {
                setInfo((current) =>
                  mergeVideoInfo(current, { title: data.title, author: data.author }),
                );
              }
              if (wantPlay.current) {
                wantPlay.current = false;
                player.current?.playVideo?.();
                setPlaying(true);
              }
            },
            onError: (event) => {
              if (cancelled) return;
              setErrorCode(typeof event?.data === 'number' ? event.data : null);
              setFailed(true);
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

  // YouTube's own poster does not always fit a small player (it is cropped on
  // phones), so until the reader presses play the card shows the video's
  // thumbnail fitted to the 16:9 frame. Play starts the player that is already
  // loaded behind it; the iframe is only revealed once it actually plays.
  function startPlayback() {
    if (failed) return;
    wantPlay.current = true;
    if (ready.current) {
      wantPlay.current = false;
      player.current?.playVideo?.();
      setPlaying(true);
    }
  }

  const avatar = info?.authorUrl && !avatarFailed ? youtubeAvatarUrl(info.authorUrl) : null;

  return (
    <figure className="min-w-0">
      <div className="overflow-hidden rounded-xl bg-black shadow-lg ring-1 ring-slate-900/10 dark:ring-white/10">
        <div className="relative aspect-video">
          {failed ? (
            <BlockedCard id={id} />
          ) : (
            <div ref={host} className="song-video-host absolute inset-0 h-full w-full" />
          )}
          {!failed && !playing && (
            <button
              type="button"
              onClick={startPlayback}
              aria-label={t('songVideos.play')}
              className="absolute inset-0 flex h-full w-full cursor-pointer items-center justify-center"
            >
              <img
                src={youtubeThumbnailUrl(id)}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-transform hover:scale-105">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
              {info && (
                <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-3 pb-2.5 pt-10 text-left text-white">
                  <span className="line-clamp-2 text-sm font-semibold leading-snug drop-shadow">
                    {info.title}
                  </span>
                  {info.author && (
                    <span className="mt-1 flex items-center gap-1.5">
                      {avatar && (
                        <img
                          src={avatar}
                          alt=""
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() => setAvatarFailed(true)}
                          className="h-6 w-6 shrink-0 rounded-full bg-white/20 object-cover ring-1 ring-white/40"
                        />
                      )}
                      <span className="truncate text-xs text-white/85">{info.author}</span>
                    </span>
                  )}
                </span>
              )}
            </button>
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
      {failed && errorCode !== null && (
        <figcaption className="mt-1.5 text-xs">
          <button
            type="button"
            aria-expanded={showMessage}
            onClick={() => setShowMessage((open) => !open)}
            className="font-medium text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300"
          >
            {showMessage ? '▾' : '▸'} {t('songVideos.showYouTubeMessage')}
          </button>
          {showMessage && (
            <div className="mt-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <p className="font-semibold">{t('songVideos.youtubeMessage', { code: errorCode })}</p>
              <p className="mt-0.5">{youtubeErrorMessage(errorCode, lang)}</p>
            </div>
          )}
        </figcaption>
      )}
    </figure>
  );
}

// YouTube's own messages for the player error codes it reports through onError.
// (The API only sends the number; the extra line naming the rights holder is
// shown by the player itself inside youtube.com.)
const YOUTUBE_MESSAGES: Record<number, { en: string; es: string }> = {
  2: {
    en: 'The request contains an invalid parameter value.',
    es: 'La solicitud contiene un valor de parámetro no válido.',
  },
  5: {
    en: 'The requested content cannot be played in an HTML5 player.',
    es: 'El contenido solicitado no se puede reproducir en un reproductor HTML5.',
  },
  100: {
    en: 'The video requested was not found.',
    es: 'No se encontró el video solicitado.',
  },
  101: {
    en: 'The owner of the requested video does not allow it to be played in embedded players.',
    es: 'El propietario del video no permite que se reproduzca en reproductores incrustados.',
  },
  150: {
    en: 'Playback on other websites has been disabled by the video owner.',
    es: 'La reproducción en otros sitios web ha sido deshabilitada por el propietario del video.',
  },
};

function youtubeErrorMessage(code: number, lang: string): string {
  const messages = YOUTUBE_MESSAGES[code];
  if (messages) return lang === 'es' ? messages.es : messages.en;
  return lang === 'es'
    ? `YouTube informó de un error al reproducir el video (código ${code}).`
    : `YouTube reported an error while playing the video (code ${code}).`;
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
