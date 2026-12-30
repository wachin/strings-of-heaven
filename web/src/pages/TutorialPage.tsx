import { useEffect, useMemo } from 'react';
import { usePageTitle } from '../hooks/usePageTitle';
import { useI18n } from '../i18n';
import { scrollToTop } from '../lib/scrollToTop';
import tutorialEs from '../tutorial/tutorial.es.html?raw';
import tutorialEn from '../tutorial/tutorial.en.html?raw';

/**
 * Piano tutorial (beginner course, 17 lessons). The content is a static HTML
 * fragment converted from `tutorials/piano/tutorial-piano(.en).md` with
 * `tutorials/piano/convertir-html.py`; images live in
 * `web/public/tutorial-piano/` (Spanish) and `.../en/` (English).
 */
export function TutorialPage() {
  const { lang, t } = useI18n();
  usePageTitle(t('tutorial.titlePage'));

  // The footer link sits at the bottom of every page.
  useEffect(() => {
    scrollToTop();
  }, []);

  const html = useMemo(() => {
    const base = `${import.meta.env.BASE_URL}tutorial-piano/${lang === 'en' ? 'en/' : ''}`;
    return (lang === 'en' ? tutorialEn : tutorialEs).replace(/__TUTORIAL_IMG__/g, base);
  }, [lang]);

  return (
    <article
      className="tutorial mx-auto max-w-[820px]"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
