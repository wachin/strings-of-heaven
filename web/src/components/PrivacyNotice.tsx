import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n';

/** Set once the visitor closes the notice so it is not shown on every visit. */
export const NOTICE_STORAGE_KEY = 'soh.notice-accepted';

/**
 * Informational first-visit notice. This site sets no cookies of its own and
 * only keeps what the visitor itself asks for (language choice, local songs,
 * session). Song pages with YouTube videos load Google's player, which may set
 * its own cookies — the notice says so. The panel informs and can be
 * dismissed; it does not gate the site.
 *
 * The panel deliberately follows MDHoriZon's cookie consent panel — a large
 * card up to 72rem wide with generous padding, its own light/dark background
 * and a thick black (white in dark mode) border and title rule — so both of the
 * author's sites present the same notice. The wording and the single "Got it"
 * button are this site's own; the styles are `.privacy-notice*` in index.css.
 */
export function PrivacyNotice() {
  const { t } = useI18n();
  const location = useLocation();
  const [open, setOpen] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(NOTICE_STORAGE_KEY) !== '1';
    } catch {
      return true;
    }
  });

  // Reading the privacy page is answering the notice already.
  if (!open || location.pathname === '/privacy') return null;

  function dismiss() {
    try {
      window.localStorage.setItem(NOTICE_STORAGE_KEY, '1');
    } catch {
      // Storage unavailable — the notice will simply show again next visit.
    }
    setOpen(false);
  }

  return (
    <div role="region" aria-label={t('notice.label')} className="privacy-notice">
      <h2 className="privacy-notice-title">{t('privacy.title')}</h2>
      <div className="privacy-notice-body">
        <p className="privacy-notice-text">
          {t('notice.text')}{' '}
          <Link to="/privacy" className="privacy-notice-link">
            {t('notice.more')}
          </Link>
        </p>
        <button type="button" onClick={dismiss} className="privacy-notice-ok">
          {t('notice.ok')}
        </button>
      </div>
    </div>
  );
}
