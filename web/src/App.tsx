import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { loadChordDatabases } from '@shared/engine/chord_engine';
import { bumpDataEpoch, selectInstrument, selectTheme, toggleTheme } from '@shared/store';
import { useAppDispatch, useAppSelector } from './hooks';
import { useI18n } from './i18n';
import { HomePage } from './pages/HomePage';
import { ChordsPage } from './pages/ChordsPage';
import { ExplorePage } from './pages/ExplorePage';
import { ChordPage } from './pages/ChordPage';
import { ScalesPage } from './pages/ScalesPage';
import { TheoryPage } from './pages/TheoryPage';
import { SongsPage } from './pages/SongsPage';
import { SongViewPage } from './pages/SongViewPage';
import { SubmitSongPage } from './pages/SubmitSongPage';
import { LoginPage } from './pages/LoginPage';
import { MySubmissionsPage } from './pages/MySubmissionsPage';
import { ReviewPage } from './pages/ReviewPage';
import { AuthMenu } from './components/AuthMenu';

const NAV = [
  { to: '/', key: 'nav.home' },
  { to: '/explore', key: 'nav.explore' },
  { to: '/songs', key: 'nav.songs' },
  { to: '/submit', key: 'nav.submit' },
  { to: '/scales', key: 'nav.scales' },
  { to: '/theory', key: 'nav.theory' },
] as const;

const NAV_ACTIVE =
  'rounded-md bg-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-900 dark:bg-slate-800 dark:text-white';
const NAV_IDLE =
  'rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800';

const FOOTER_LINK = 'text-indigo-700 hover:underline dark:text-indigo-300';

export default function App() {
  const theme = useAppSelector(selectTheme);
  const instrument = useAppSelector(selectInstrument);
  const dispatch = useAppDispatch();
  const [loadingInstrument, setLoadingInstrument] = useState(true);
  const { lang, setLang, t } = useI18n();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    let active = true;
    setLoadingInstrument(true);
    loadChordDatabases(instrument).then(() => {
      if (!active) return;
      dispatch(bumpDataEpoch());
      setLoadingInstrument(false);
    });
    return () => {
      active = false;
    };
  }, [instrument, dispatch]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div
        role="progressbar"
        aria-label={t('nav.loadingChords')}
        aria-hidden={!loadingInstrument}
        className={`pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-transparent transition-opacity duration-200 ${
          loadingInstrument ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="h-full w-1/3 animate-[loading-bar_1.1s_ease-in-out_infinite] bg-indigo-500 dark:bg-indigo-400" />
      </div>
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <NavLink to="/" className="text-lg font-bold tracking-tight">
            Strings of Heaven
          </NavLink>
          <nav aria-label={t('nav.main')} className="flex flex-wrap items-center gap-1">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => (isActive ? NAV_ACTIVE : NAV_IDLE)}
              >
                {t(item.key)}
              </NavLink>
            ))}
            <AuthMenu />
            <button
              type="button"
              onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
              aria-label={t('nav.language')}
              title={t('nav.language')}
              className="rounded-md border border-slate-300 px-2.5 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              {lang === 'es' ? 'ES' : 'EN'}
            </button>
            <button
              type="button"
              onClick={() => dispatch(toggleTheme())}
              aria-label={t('nav.toggleTheme')}
              className="ml-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? t('nav.themeLight') : t('nav.themeDark')}
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/chords" element={<ChordsPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/chord/:key/:suffix" element={<ChordPage />} />
          <Route path="/scales" element={<ScalesPage />} />
          <Route path="/theory" element={<TheoryPage />} />
          <Route path="/songs" element={<SongsPage />} />
          <Route path="/song/:id" element={<SongViewPage />} />
          <Route path="/submit" element={<SubmitSongPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/submissions" element={<MySubmissionsPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="border-t border-slate-200 bg-white/60 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 sm:grid-cols-2">
          <div>
            <p className="text-lg font-bold">Strings of Heaven</p>
            <p className="mt-2 max-w-xs text-sm text-slate-600 dark:text-slate-400">
              {t('footer.tagline')}
            </p>
          </div>

          <nav aria-label={t('footer.discover')}>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('footer.discover')}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/chords" className={FOOTER_LINK}>
                  {t('footer.everyChord')}
                </Link>
              </li>
              <li>
                <Link to="/explore" className={FOOTER_LINK}>
                  {t('footer.explore')}
                </Link>
              </li>
              <li>
                <Link to="/scales" className={FOOTER_LINK}>
                  {t('footer.scales')}
                </Link>
              </li>
              <li>
                <Link to="/theory" className={FOOTER_LINK}>
                  {t('footer.theory')}
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800">
          <div className="mx-auto max-w-5xl px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
            {t('footer.license')}
          </div>
        </div>
      </footer>
    </div>
  );
}
