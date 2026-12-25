import {
  CHORD_FORMULAS,
  CHORD_TYPE_INFO,
  GREEK_MODES,
  INTERVALS,
  SCALES,
} from '@shared/constants/theory';
import { buildChordNotes, buildScale } from '@shared/engine/music_theory';
import { usePageTitle } from '../hooks/usePageTitle';
import { useI18n } from '../i18n';

const SIMPLE_INTERVALS = Object.values(INTERVALS).filter((i) => i.number <= 8);

export function TheoryPage() {
  const { t, scaleName, chordType } = useI18n();
  usePageTitle(t('theory.titlePage'));

  const cMajor = buildScale('C', 'major').join(' – ');
  const harmonizedExample = ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim'];

  return (
    <section className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold">{t('theory.heading')}</h1>
        <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
          {t('theory.intro')}
        </p>
      </header>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold">{t('theory.intervals')}</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {t('theory.intervalsText')}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 text-sm sm:grid-cols-3 lg:grid-cols-4">
          {SIMPLE_INTERVALS.map((interval) => (
            <div key={interval.name} className="flex justify-between border-b border-slate-100 py-0.5 dark:border-slate-800">
              <span className="font-mono font-semibold">{interval.name}</span>
              <span className="text-slate-500 dark:text-slate-400">{t('theory.semitones', { n: interval.semitones })}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold">{t('theory.chordFormulas')}</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {t('theory.chordFormulasText')}
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 dark:text-slate-400">
                <th className="py-1 pr-4 font-medium">{t('theory.chord')}</th>
                <th className="py-1 pr-4 font-medium">{t('theory.formula')}</th>
                <th className="py-1 font-medium">{t('theory.exampleInC')}</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(CHORD_FORMULAS).map(([type, formula]) => (
                <tr key={type} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="py-1 pr-4 font-medium">
                    {CHORD_TYPE_INFO[type] ? chordType(type) : type}
                  </td>
                  <td className="py-1 pr-4 font-mono text-slate-600 dark:text-slate-300">
                    {formula.join(' ')}
                  </td>
                  <td className="py-1 font-mono">{buildChordNotes('C', type).join(' ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold">{t('theory.scalesAndModes')}</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {t('theory.scalesText', { cMajor })}
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 dark:text-slate-400">
                <th className="py-1 pr-4 font-medium">{t('theory.mode')}</th>
                <th className="py-1 pr-4 font-medium">{t('theory.degree')}</th>
                <th className="py-1 pr-4 font-medium">{t('theory.formula')}</th>
                <th className="py-1 font-medium">{t('theory.notesInC')}</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(GREEK_MODES).map(([degree, mode]) => (
                <tr key={mode} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="py-1 pr-4 font-medium">{scaleName(mode)}</td>
                  <td className="py-1 pr-4">{degree}</td>
                  <td className="py-1 pr-4 font-mono text-slate-600 dark:text-slate-300">
                    {SCALES[mode].join(' ')}
                  </td>
                  <td className="py-1 font-mono">{buildScale('C', mode).join(' ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold">{t('theory.harmonizing')}</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {t('theory.harmonizingText')}
        </p>
        <p className="mt-2 flex flex-wrap gap-2">
          {harmonizedExample.map((type, i) => (
            <span
              key={type}
              className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-sm dark:bg-slate-800"
            >
              {i + 1}. {buildChordNotes('C', type).join(' ')}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}