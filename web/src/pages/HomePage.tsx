/**
 * HomePage — the songbook: the published songs and the artists behind them.
 *
 * The chord explorer that used to be the index now lives at /chords, linked
 * from the footer ("Every chord. Three instruments.").
 */

import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { usePublishedCatalog } from '../hooks/usePublishedCatalog';
import { usePageTitle } from '../hooks/usePageTitle';

/** How many songs to preview on the index before "All songs". */
const SONG_PREVIEW = 24;

const CARD =
  'block h-full rounded-xl border border-slate-200 bg-white p-4 transition hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-400';
const CARD_TITLE = 'font-semibold text-indigo-700 dark:text-indigo-300';
const MUTED = 'text-sm text-slate-600 dark:text-slate-300';
const FAINT = 'text-xs text-slate-500 dark:text-slate-400';

export function HomePage() {
  const { t } = useI18n();
  usePageTitle(t('home.songsTitle'));

  const { songs } = usePublishedCatalog();

  // Artists, alphabetically, with how many songs each one has.
  const artists = useMemo(() => {
    const counts = new Map<string, number>();
    for (const song of songs) {
      const name = song.artist.trim() || t('home.unknownArtist');
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) =>
      a[0].localeCompare(b[0], undefined, { sensitivity: 'base' }),
    );
  }, [songs, t]);

  const preview = songs.slice(0, SONG_PREVIEW);

  return (
    <section className="space-y-10">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight">{t('home.title')}</h1>
        <p className="mx-auto mt-3 max-w-xl text-slate-600 dark:text-slate-300">
          {t(songs.length === 1 ? 'home.subtitle.one' : 'home.subtitle.other', {
            count: songs.length,
          })}
        </p>
      </div>

      {/* Songs */}
      <div>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-xl font-bold">{t('home.songs')}</h2>
          <Link
            to="/songs"
            className="text-sm font-medium text-indigo-700 hover:underline dark:text-indigo-300"
          >
            {t('home.allSongs', { count: songs.length })}
          </Link>
        </div>

        {songs.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-500 dark:border-slate-700 dark:text-slate-400">
            {t('home.noSongs')}
          </div>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {preview.map((song) => (
              <li key={song.id}>
                <Link to={`/song/${encodeURIComponent(song.id)}`} className={CARD}>
                  <p className={CARD_TITLE}>{song.title}</p>
                  <p className={`mt-0.5 ${MUTED}`}>{song.artist}</p>
                  {song.key && <p className={`mt-2 ${FAINT}`}>{t('home.key', { key: song.key })}</p>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Artists */}
      <div>
        <h2 className="text-xl font-bold">{t('home.artists')}</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {t(artists.length === 1 ? 'home.artistCount.one' : 'home.artistCount.other', {
            count: artists.length,
          })}
        </p>

        {artists.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-500 dark:border-slate-700 dark:text-slate-400">
            {t('home.noArtists')}
          </div>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-2">
            {artists.map(([name, count]) => (
              <li key={name}>
                <Link
                  to={`/songs?q=${encodeURIComponent(name)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1 text-sm text-slate-800 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-indigo-400"
                >
                  {name}
                  <span className="text-xs text-slate-500 dark:text-slate-400">{count}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default HomePage;
