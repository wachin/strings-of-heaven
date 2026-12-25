import { Link } from 'react-router-dom';
import {
  selectAllSuffixes,
  selectChordKey,
  selectSelectedChord,
  selectSelectedKey,
  selectSelectedSuffix,
  selectSuffix,
} from '@shared/store';
import { useAppDispatch, useAppSelector } from '../hooks';
import { useI18n } from '../i18n';
import { usePageTitle } from '../hooks/usePageTitle';
import { ChordDiagram } from '../components/ChordDiagram';
import { ChordTypeSelector } from '../components/ChordTypeSelector';
import { InstrumentToggle } from '../components/InstrumentToggle';
import { NoteSelector } from '../components/NoteSelector';

/**
 * ChordsPage — the chord explorer ("Every chord. Three instruments.").
 *
 * This is what the index used to be; the index now opens on the songbook and
 * the footer's "Every chord. Three instruments." link brings you here.
 */
export function ChordsPage() {
  const { t, chordName } = useI18n();
  usePageTitle(t('chords.titlePage'));
  const dispatch = useAppDispatch();
  const selectedKey = useAppSelector(selectSelectedKey);
  const selectedSuffix = useAppSelector(selectSelectedSuffix);
  const suffixes = useAppSelector(selectAllSuffixes);
  const chord = useAppSelector(selectSelectedChord);

  const cards = [
    { to: '/explore', title: t('chords.cardExploreTitle'), text: t('chords.cardExploreText') },
    { to: '/scales', title: t('chords.cardScalesTitle'), text: t('chords.cardScalesText') },
    { to: '/theory', title: t('chords.cardTheoryTitle'), text: t('chords.cardTheoryText') },
  ];

  return (
    <section className="space-y-10">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight">{t('chords.heading')}</h1>
        <p className="mx-auto mt-3 max-w-xl text-slate-600 dark:text-slate-300">
          {t('chords.subtitle')}
        </p>
      </div>

      <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <InstrumentToggle />
        <NoteSelector selected={selectedKey} onSelect={(key) => dispatch(selectChordKey(key))} />
        <ChordTypeSelector
          suffixes={suffixes}
          selected={selectedSuffix}
          onSelect={(suffix) => dispatch(selectSuffix(suffix))}
        />
        {chord && <ChordDiagram chordKey={chord.key} suffix={chord.suffix} />}
        {chord && (
          <div className="text-center">
            <Link
              to={`/chord/${encodeURIComponent(chord.key)}/${encodeURIComponent(chord.suffix)}`}
              className="text-sm font-medium text-indigo-700 hover:underline dark:text-indigo-300"
            >
              {t('chords.allPositions', { name: chordName(chord.key, chord.suffix) })}
            </Link>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-400"
          >
            <h2 className="font-semibold">{card.title}</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{card.text}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default ChordsPage;
