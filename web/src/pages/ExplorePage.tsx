import { useMemo, useState } from 'react';
import { chordShorthand, getChordsForKey } from '@shared/engine/chord_engine';
import { filterChordsByQuery, rootFromQuery } from '@shared/engine/chord_search';
import type { ProcessedChord } from '@shared/types';
import {
  selectChordKey,
  selectDataEpoch,
  selectInstrument,
  selectSelectedKey,
} from '@shared/store';
import { useAppDispatch, useAppSelector } from '../hooks';
import { usePageTitle } from '../hooks/usePageTitle';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n';
import { ChordCard } from '../components/ChordCard';
import { ChordTypeSelector } from '../components/ChordTypeSelector';
import { InstrumentToggle } from '../components/InstrumentToggle';
import { NoteSelector } from '../components/NoteSelector';

export function ExplorePage() {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const selectedKey = useAppSelector(selectSelectedKey);
  const instrument = useAppSelector(selectInstrument);
  const instrumentLabel = t(`instrument.${instrument}` as MessageKey);
  const dataEpoch = useAppSelector(selectDataEpoch);
  usePageTitle(t('explore.titlePage'));
  const [query, setQuery] = useState('');
  /**
   * Chord-type filter, local to this page. It starts as `null` so no chip is
   * highlighted on arrival and every chord is listed; clicking a chip narrows
   * the list, clicking it again clears the filter.
   */
  const [typeFilter, setTypeFilter] = useState<string | null>(null);

  // Chords of the note chosen with the buttons above.
  const selectedChords = useMemo(
    () => getChordsForKey(selectedKey, instrument),
    [selectedKey, instrument, dataEpoch],
  );

  /**
   * The search may name a different root note — typing `Ebm` while C is open.
   * It only takes over when the current note has nothing to offer, so `add9`
   * is never mistaken for "the note A".
   */
  const matchesCurrentNote = useMemo(() => {
    const list = typeFilter
      ? selectedChords.filter((chord) => chord.suffix === typeFilter)
      : selectedChords;
    return filterChordsByQuery(list, query);
  }, [selectedChords, typeFilter, query]);

  const searchedKey = useMemo(() => {
    if (matchesCurrentNote.length > 0) return null;
    const root = rootFromQuery(query);
    return root && root !== selectedKey ? root : null;
  }, [matchesCurrentNote.length, query, selectedKey]);

  // When the search named another note, list that note's chords instead.
  const chords: ProcessedChord[] = searchedKey
    ? getChordsForKey(searchedKey, instrument)
    : selectedChords;
  const effectiveKey = searchedKey ?? selectedKey;

  // A suffix can be missing for some root notes, so drop the filter when the
  // note in view has no such chord.
  const activeType =
    typeFilter && chords.some((chord) => chord.suffix === typeFilter) ? typeFilter : null;

  const filtered = searchedKey
    ? filterChordsByQuery(
        activeType ? chords.filter((chord) => chord.suffix === activeType) : chords,
        query,
      )
    : matchesCurrentNote;

  const hasFilters = activeType !== null || query.trim() !== '';

  function clearFilters() {
    setTypeFilter(null);
    setQuery('');
  }

  function selectNote(key: string) {
    // Picking a note by hand overrides whatever the search was pointing at.
    dispatch(selectChordKey(key));
    setQuery('');
  }

  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-bold">{t('explore.title')}</h1>

      <div className="space-y-3">
        <div className="flex justify-center">
          <InstrumentToggle />
        </div>
        <NoteSelector selected={effectiveKey} onSelect={selectNote} title={t('explore.rootNote')} />
        <ChordTypeSelector
          suffixes={chords.map((chord) => chord.suffix)}
          selected={activeType ?? undefined}
          onSelect={(suffix) =>
            setTypeFilter((current) => (current === suffix ? null : suffix))
          }
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('explore.searchPlaceholder')}
          aria-label={t('explore.searchAria')}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p
          role="status"
          className="text-sm text-slate-500 dark:text-slate-400"
        >
          {t(filtered.length === 1 ? 'explore.count.one' : 'explore.count.other', {
            count: filtered.length,
            key: effectiveKey,
            instrument: instrumentLabel,
          })}
          {activeType && (
            <>
              {' · '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {chordShorthand(effectiveKey, activeType)}
              </span>{' '}
              {t('explore.only')}
            </>
          )}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            {t('explore.clearFilters')}
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
          <p className="text-slate-500 dark:text-slate-400">
            {t('explore.noMatch', { query: query.trim(), instrument: instrumentLabel })}
          </p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {t('explore.tryExamples')}
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t('explore.notEveryChord', { instrument: instrumentLabel })}
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            {t('explore.clearFilters')}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((chord) => (
              <ChordCard key={chord.suffix} chordKey={chord.key} suffix={chord.suffix} />
            ))}
          </div>

          {/* Clicking a card opens the chord page with every voicing, which is
              not obvious from the card alone. */}
          <p className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-center text-sm text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-300">
            {filtered.length === 1 ? t('explore.hintOne') : t('explore.hintMany')}
          </p>
        </>
      )}
    </section>
  );
}
