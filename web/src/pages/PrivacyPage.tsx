import { usePageTitle } from '../hooks/usePageTitle';
import { useI18n } from '../i18n';

/**
 * Privacy & cookies page. The site itself sets no cookies and uses no
 * analytics — this page explains what is stored in the browser (language,
 * local songs, session and this notice's flag) and what goes to Supabase when
 * someone signs in or submits a song, so visitors from the EU (and anywhere
 * else) can read it in their language.
 */
export function PrivacyPage() {
  const { t } = useI18n();
  usePageTitle(t('privacy.title'));

  const stored = [
    { title: t('privacy.storageLangTitle'), text: t('privacy.storageLangText') },
    { title: t('privacy.storageSongsTitle'), text: t('privacy.storageSongsText') },
    { title: t('privacy.storageSessionTitle'), text: t('privacy.storageSessionText') },
    { title: t('privacy.storageNoticeTitle'), text: t('privacy.storageNoticeText') },
  ];

  return (
    <section className="mx-auto max-w-3xl space-y-8">
      <header>
        <h1 className="text-2xl font-bold">{t('privacy.title')}</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">{t('privacy.intro')}</p>
      </header>

      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-lg font-semibold">{t('privacy.cookiesTitle')}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t('privacy.cookiesText')}
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold">{t('privacy.storageTitle')}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t('privacy.storageIntro')}
          </p>
          <ul className="mt-3 space-y-3">
            {stored.map((item) => (
              <li key={item.title}>
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{item.text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            {t('privacy.storageDelete')}
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold">{t('privacy.serverTitle')}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t('privacy.serverText')}
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold">{t('privacy.noTrackTitle')}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t('privacy.noTrackText')}
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold">{t('privacy.contactTitle')}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t('privacy.contactText')}
          </p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <a
              href="mailto:linuxfrontier@proton.me"
              className="font-medium text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300"
            >
              linuxfrontier@proton.me
            </a>
            <a
              href="https://github.com/wachin/strings-of-heaven"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300"
            >
              github.com/wachin/strings-of-heaven
            </a>
          </p>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">{t('privacy.updated')}</p>
      </div>
    </section>
  );
}
