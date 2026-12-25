import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n';

/** Set once the visitor closes the notice so it is not shown on every visit. */
export const NOTICE_STORAGE_KEY = 'soh.notice-accepted';

/**
 * Informational first-visit notice, in the style most sites use: a small card
 * fixed at the bottom with the explanation and a button. It asks for no
 * consent — the site sets no cookies and only keeps what the visitor itself
 * asks for (language choice, local songs, session) — so there is no "reject"
 * option to offer; it just informs and can be dismissed.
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
    <div
      role="region"
      aria-label={t('notice.label')}
      className="fixed bottom-3 left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-3xl -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-700 dark:text-slate-200">
          {t('notice.text')}{' '}
          <Link
            to="/privacy"
            className="font-medium text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300"
          >
            {t('notice.more')}
          </Link>
        </p>
        <button
          type="button"
          onClick={dismiss}
          className="shrink-0 self-end rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-indigo-500 sm:self-auto"
        >
          {t('notice.ok')}
        </button>
      </div>
    </div>
  );
}
