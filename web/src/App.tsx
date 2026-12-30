import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { loadChordDatabases } from '@shared/engine/chord_engine';
import { bumpDataEpoch, selectInstrument, selectSongControls, selectTheme, toggleTheme } from '@shared/store';
import { useAppDispatch, useAppSelector } from './hooks';
import { useI18n } from './i18n';
import { HomePage } from './pages/HomePage';
import { ChordsPage } from './pages/ChordsPage';
import { ExplorePage } from './pages/ExplorePage';
import { ChordPage } from './pages/ChordPage';
import { ScalesPage } from './pages/ScalesPage';
import { TheoryPage } from './pages/TheoryPage';
import { TutorialPage } from './pages/TutorialPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { SongsPage } from './pages/SongsPage';
import { SongViewPage } from './pages/SongViewPage';
import { SubmitSongPage } from './pages/SubmitSongPage';
import { LoginPage } from './pages/LoginPage';
import { MySubmissionsPage } from './pages/MySubmissionsPage';
import { ReviewPage } from './pages/ReviewPage';
import { AuthMenu } from './components/AuthMenu';
import { SocialLinks } from './components/SocialLinks';
import { PrivacyNotice } from './components/PrivacyNotice';
import { SongControls } from './components/SongControls';
import { scrollToTop } from './lib/scrollToTop';

// Explore is not repeated here: it lives in the music-tools menu (an icon
// left of Home on desktop, a right-hand column in the phone menu) and in the
// footer, under its name "Chord library".
const NAV = [
  { to: '/', key: 'nav.home' },
  { to: '/songs', key: 'nav.songs' },
  { to: '/submit', key: 'nav.submit' },
  { to: '/scales', key: 'nav.scales' },
  { to: '/theory', key: 'nav.theory' },
] as const;

/** Desktop header: Scales and Theory live in the footer and the phone menu. */
const DESKTOP_NAV = [
  { to: '/', key: 'nav.home' },
  { to: '/songs', key: 'nav.songs' },
  { to: '/submit', key: 'nav.submit' },
] as const;

const NAV_ACTIVE =
  'rounded-md bg-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-900 dark:bg-slate-800 dark:text-white';
const NAV_IDLE =
  'rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800';

const MENU_ACTIVE =
  'rounded-md bg-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 dark:bg-slate-800 dark:text-white';
const MENU_IDLE =
  'rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800';

const ICON_BUTTON =
  'rounded-md border border-slate-300 p-1.5 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800';

const FOOTER_LINK = 'text-indigo-700 hover:underline dark:text-indigo-300';

function SunIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

/** Tools for musicians: a toolbox with a music note. */
function MusicToolsIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="9" width="18" height="11" rx="2.5" />
      <path d="M8 9V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M11.5 17.5v-5l3-1" />
      <circle cx="10.3" cy="17.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * The music-tools menu (desktop): one icon button to the left of "Home" that
 * opens the chord library and the chord explorer. Closes on a route change, on
 * a click outside and with Escape.
 */
function ToolsMenu() {
  const { t } = useI18n();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (container.current && !container.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={container} className="relative">
      <button
        type="button"
        aria-label={t('nav.musicTools')}
        title={t('nav.musicTools')}
        aria-expanded={open}
        aria-controls="music-tools-menu"
        onClick={() => setOpen((current) => !current)}
        className={`${ICON_BUTTON} flex items-center justify-center`}
      >
        <MusicToolsIcon />
      </button>

      {open && (
        <div
          id="music-tools-menu"
          className="absolute left-0 top-full z-30 mt-2 w-64 rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-800 dark:bg-slate-900"
        >
          <Link
            to="/explore"
            onClick={() => setOpen(false)}
            className={`block ${MENU_IDLE}`}
          >
            {t('explore.title')}
          </Link>
          <Link
            to="/chords"
            onClick={() => setOpen(false)}
            className={`block ${MENU_IDLE}`}
          >
            {t('chords.heading')}
          </Link>
          <Link
            to="/tutorial"
            onClick={() => setOpen(false)}
            className={`block ${MENU_IDLE}`}
          >
            {t('footer.pianoTutorial')}
          </Link>
        </div>
      )}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

/**
 * Brand icon. The name is no longer shown next to the icon — it appears on
 * hover (title) and, on a touch screen, briefly when the icon is tapped (the
 * link still goes home).
 */
function BrandLink({ iconSrc }: { iconSrc: string }) {
  const [showName, setShowName] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  function handleClick() {
    const coarse =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;
    if (!coarse) return;
    setShowName(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setShowName(false), 2500);
  }

  return (
    <Link
      to="/"
      title="Strings of Heaven"
      aria-label="Strings of Heaven"
      onClick={handleClick}
      className="relative flex shrink-0 items-center"
    >
      <img src={iconSrc} alt="" width={28} height={28} className="h-7 w-7 rounded-md" />
      {showName && (
        <span
          role="tooltip"
          className="absolute left-0 top-full z-50 mt-2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white shadow-lg dark:bg-slate-800"
        >
          Strings of Heaven
        </span>
      )}
    </Link>
  );
}

export default function App() {
  const theme = useAppSelector(selectTheme);
  const instrument = useAppSelector(selectInstrument);
  const dispatch = useAppDispatch();
  const [loadingInstrument, setLoadingInstrument] = useState(true);
  const { lang, setLang, t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');

  const appBase = import.meta.env.BASE_URL;
  const themeLabel = theme === 'dark' ? t('nav.switchToLight') : t('nav.switchToDark');
  // The song view stretches to the window edges so the chords panel gets all
  // the room it can; every other page keeps the centred max-w-5xl width.
  const isSongView = location.pathname.startsWith('/song/');
  const stuck = useAppSelector(selectSongControls).stuck;
  const containerWidth = isSongView ? 'max-w-none' : 'max-w-5xl';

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

  // Close the phone menu whenever the route changes.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  // Every page starts at the top. Without this, opening /privacy from the
  // cookie notice while scrolled down (very common on a phone) left the
  // visitor at the bottom of the privacy page. Only the pathname is used, so
  // typing in the song search (which changes ?q=) does not jump the list.
  useEffect(() => {
    scrollToTop();
  }, [location.pathname]);

  function handleSearch(event: React.FormEvent) {
    event.preventDefault();
    const q = search.trim();
    navigate(q ? `/songs?q=${encodeURIComponent(q)}` : '/songs');
    setMenuOpen(false);
  }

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
      <header id="site-header" className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div
          className={`mx-auto flex items-center gap-2 px-2.5 py-2.5 md:px-4 ${containerWidth} ${
            // Song pages: align the brand + search box with the centred 928px
            // content column (the nav stays at the right edge, like the mock-up).
            isSongView ? 'md:pl-[max(16px,calc((100%_-_928px)/2))]' : ''
          }`}
        >
          {/* Brand: icon only; the name shows on hover / tap */}
          <BrandLink iconSrc={`${appBase}favicon.svg`} />

          {/* Search box (phones and desktop). While scrolling a song past the
              controls bar, the bar takes this slot in the header instead. */}
          {stuck ? (
            <SongControls variant="header" />
          ) : (
            <form onSubmit={handleSearch} role="search" className="flex min-w-0 flex-1 md:max-w-xs">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('nav.searchPlaceholder')}
                aria-label={t('nav.searchAria')}
                className="min-w-0 flex-1 rounded-l-lg border border-r-0 border-slate-300 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900"
              />
              <button
                type="submit"
                aria-label={t('nav.searchButton')}
                className="rounded-r-lg border border-slate-300 bg-slate-100 px-2.5 text-slate-600 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <SearchIcon />
              </button>
            </form>
          )}

          {/* Phone menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={t('nav.menu')}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className={`ml-auto md:hidden ${ICON_BUTTON}`}
          >
            <MenuIcon />
          </button>

          {/* Desktop navigation: only the sections that are not in the footer */}
          <nav aria-label={t('nav.main')} className="ml-auto hidden flex-wrap items-center gap-1 md:flex">
            <ToolsMenu />
            {DESKTOP_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => (isActive ? NAV_ACTIVE : NAV_IDLE)}
              >
                {t(item.key)}
              </NavLink>
            ))}
            <span className="flex items-center gap-1">
              <AuthMenu />
            </span>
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
              aria-label={themeLabel}
              title={themeLabel}
              className={`ml-1 ${ICON_BUTTON}`}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
          </nav>
        </div>

        {/* Phone: the theme toggle sits directly under the ≡ button, outside
            the menu, so it is always there without opening the dropdown. */}
        <div
          id="mobile-theme"
          className={`mx-auto flex justify-end px-2.5 pb-2.5 md:hidden ${containerWidth}`}
        >
          <button
            type="button"
            onClick={() => dispatch(toggleTheme())}
            aria-label={themeLabel}
            title={themeLabel}
            className={ICON_BUTTON}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>

        {/* Phone menu: every section, the account and the language */}
        {menuOpen && (
          <div
            id="mobile-menu"
            className="border-t border-slate-200 bg-slate-50 px-4 pb-4 pt-2 md:hidden dark:border-slate-800 dark:bg-slate-950"
          >
            {/* Phone menu: the sections on the left, the music tools in a
                right-hand column at the top (short labels: the full "Every
                chord. Three instruments." does not fit on a phone). */}
            <div className="flex gap-3">
              <nav aria-label={t('nav.menu')} className="flex min-w-0 flex-1 flex-col gap-1">
                {NAV.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) => (isActive ? MENU_ACTIVE : MENU_IDLE)}
                  >
                    {t(item.key)}
                  </NavLink>
                ))}
              </nav>

              <nav
                aria-label={t('nav.musicTools')}
                className="flex w-[52%] shrink-0 flex-col gap-1 border-l border-slate-200 pl-3 dark:border-slate-800"
              >
                <Link
                  to="/explore"
                  className="block rounded-md px-2 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {t('explore.title')}
                </Link>
                <Link
                  to="/chords"
                  className="block rounded-md px-2 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {t('nav.chordsShort')}
                </Link>
                <Link
                  to="/tutorial"
                  className="block rounded-md px-2 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {t('footer.pianoTutorial')}
                </Link>
              </nav>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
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
            </div>
          </div>
        )}
      </header>

      <main className={`mx-auto w-full flex-1 px-4 py-6 ${containerWidth}`}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/chords" element={<ChordsPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/chord/:key/:suffix" element={<ChordPage />} />
          <Route path="/scales" element={<ScalesPage />} />
          <Route path="/theory" element={<TheoryPage />} />
          <Route path="/tutorial" element={<TutorialPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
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
        <div className={`mx-auto grid gap-8 px-4 py-8 sm:grid-cols-2 ${containerWidth}`}>
          <div>
            <p className="text-lg font-bold">Strings of Heaven</p>
            <p className="mt-2 max-w-xs text-sm text-slate-600 dark:text-slate-400">
              {t('footer.tagline')}
            </p>
            <SocialLinks />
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
              <li>
                <Link to="/tutorial" className={FOOTER_LINK}>
                  {t('footer.pianoTutorial')}
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800">
          <div className={`mx-auto px-4 py-4 text-sm text-slate-500 dark:text-slate-400 ${containerWidth}`}>
            {t('footer.copyright')} {t('footer.chordData')}{' '}
            <a
              href="https://github.com/tombatossals/chords-db"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300"
            >
              chords-db
            </a>{' '}
            (MIT) ·{' '}
            <a
              href="https://github.com/wachin/strings-of-heaven"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300"
            >
              {t('footer.source')}
            </a>{' '}
            ·{' '}
            <Link
              to="/privacy"
              className="font-medium text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300"
            >
              {t('footer.privacy')}
            </Link>
          </div>
        </div>
      </footer>

      <PrivacyNotice />
    </div>
  );
}
