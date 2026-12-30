import { youtubeEmbedUrl, youtubeVideoIds, youtubeWatchUrl } from '@shared/song/youtube';
import { useI18n } from '../i18n';

/**
 * The song's YouTube videos, shown under the body (only when the catalog entry
 * has links). YouTube's own player does the work — a responsive 16:9 frame —
 * and the "Watch on YouTube" link opens the video in the YouTube app on
 * phones, which also covers videos whose embedding is disabled.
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
        {ids.map((id, index) => (
          <figure key={id} className="min-w-0">
            <div className="overflow-hidden rounded-xl bg-black shadow-lg ring-1 ring-slate-900/10 dark:ring-white/10">
              <div className="relative aspect-video">
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src={youtubeEmbedUrl(id)}
                  title={t('songVideos.player', { n: index + 1 })}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </div>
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
          </figure>
        ))}
      </div>
    </section>
  );
}
