/**
 * ChordsPanel — the chords used in a song, with diagrams, like the chord panel
 * on chord sites.
 *
 * Three tabs: Guitar / Ukulele / Piano. The instrument is controlled by the
 * page so the hover preview in the song body shows the same instrument.
 */

import { useEffect, useMemo, useState } from 'react';
import {
  isChordDatabaseLoaded,
  loadChordDatabases,
  resolveChordsFromBody,
} from '@shared/engine/chord_engine';
import { bumpDataEpoch, selectDataEpoch } from '@shared/store';
import type { Instrument } from '@shared/types';
import { useAppDispatch, useAppSelector } from '../hooks';
import { useI18n } from '../i18n';
import { ChordVoicing } from './ChordVoicing';

const TABS: { id: Instrument; key: 'instrument.guitar' | 'instrument.ukulele' | 'instrument.piano' }[] = [
  { id: 'guitar', key: 'instrument.guitar' },
  { id: 'ukulele', key: 'instrument.ukulele' },
  { id: 'piano', key: 'instrument.piano' },
];

const TAB_ACTIVE =
  'border-b-2 border-indigo-600 px-2 pb-1.5 text-sm font-semibold text-indigo-700 dark:border-indigo-400 dark:text-indigo-300';
const TAB_IDLE =
  'border-b-2 border-transparent px-2 pb-1.5 text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200';

interface ChordsPanelProps {
  /** Raw song body text — the chords are extracted from it. */
  body: string;
  instrument: Instrument;
  onInstrumentChange: (instrument: Instrument) => void;
}

export function ChordsPanel({ body, instrument, onInstrumentChange }: ChordsPanelProps) {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const dataEpoch = useAppSelector(selectDataEpoch);
  // Which instrument's database has finished loading; avoids flashing
  // "not available" while the lazily fetched chunk is still on its way.
  const [readyInstrument, setReadyInstrument] = useState<Instrument | null>(() =>
    isChordDatabaseLoaded(instrument) ? instrument : null,
  );
  const ready = readyInstrument === instrument;

  // Each instrument's chord database is a lazily fetched chunk; load it when
  // the tab selects it, then bump the epoch so the diagrams re-render.
  useEffect(() => {
    let active = true;
    void loadChordDatabases(instrument).then(() => {
      if (!active) return;
      dispatch(bumpDataEpoch());
      setReadyInstrument(instrument);
    });
    return () => {
      active = false;
    };
  }, [instrument, dispatch]);

  const chords = useMemo(
    // dataEpoch is in the dependencies: the suffix resolution depends on the
    // loaded database (equivalent suffixes differ per instrument).
    () => resolveChordsFromBody(body, instrument),
    [body, instrument, dataEpoch],
  );

  return (
    <aside
      aria-label={t('panel.chords')}
      className="-mx-4 rounded-none px-1.5 py-2 lg:mx-0 lg:rounded-xl lg:border lg:border-slate-200 lg:bg-white lg:p-4 lg:dark:border-slate-800 lg:dark:bg-slate-900"
    >
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {t('panel.chords')}
      </h2>

      <div
        role="tablist"
        aria-label={t('panel.instrument')}
        className="mt-2 flex gap-1 border-b border-slate-200 dark:border-slate-800"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={instrument === tab.id}
            onClick={() => onInstrumentChange(tab.id)}
            className={instrument === tab.id ? TAB_ACTIVE : TAB_IDLE}
          >
            {t(tab.key)}
          </button>
        ))}
      </div>

      {!ready ? (
        <p className="py-6 text-center text-sm text-slate-400 dark:text-slate-500">
          {t('panel.loading')}
        </p>
      ) : chords.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400 dark:text-slate-500">
          {t('panel.noChords')}
        </p>
      ) : (
        <ul
          className={
            instrument === 'piano'
              ? 'mt-3 grid grid-cols-2 gap-3'
              : 'mt-3 grid grid-cols-4 gap-2'
          }
        >
          {chords.map((chord) => (
            <li
              key={chord.raw}
              className="rounded-lg border border-slate-200 p-2 dark:border-slate-800"
            >
              <ChordVoicing
                chordKey={chord.note}
                suffix={chord.suffix}
                instrument={instrument}
                label={chord.raw}
              />
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
