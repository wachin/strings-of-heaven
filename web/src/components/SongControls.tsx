import {
  MAX_SEMITONES,
  MAX_SPEED_PERCENT,
  MIN_SEMITONES,
  SPEED_STEP,
  selectSongControls,
  speedBy,
  toggleAccidentals,
  transposeBy,
} from '@shared/store';
import { useAppDispatch, useAppSelector } from '../hooks';
import { useI18n } from '../i18n';

const GROUP = 'flex items-center gap-0.5';
const STEP =
  'rounded px-1 py-0.5 text-sm leading-none text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent dark:text-slate-200 dark:hover:bg-slate-800';
const VALUE = 'text-center text-xs font-semibold tabular-nums text-slate-800 dark:text-slate-100';

/**
 * Transpose / auto-scroll / accidentals bar shown before the song body.
 *
 * Two instances share the Redux state: the one in the page flow (before the
 * body) and, while scrolling down past it, the one rendered in the header in
 * place of the search box (`variant="header"`).
 */
export function SongControls({ variant = 'bar' }: { variant?: 'bar' | 'header' }) {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const { semitones, useSharps, speed } = useAppSelector(selectSongControls);
  const header = variant === 'header';
  const accidentalLabel = useSharps ? t('controls.useFlat') : t('controls.useSharp');

  const container = header
    ? 'flex min-w-0 flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-1.5 py-1 dark:border-slate-700 dark:bg-slate-900 md:max-w-xs'
    : 'flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-xl border border-slate-200 bg-white px-2 py-1.5 dark:border-slate-800 dark:bg-slate-900';

  const valueWidth = header ? 'min-w-[1.7rem]' : 'min-w-[2.4rem]';
  const emoji = header ? 'text-xs leading-none' : 'text-sm leading-none';

  return (
    <div role="group" aria-label={t('controls.label')} className={container}>
      <span className={GROUP}>
        <button
          type="button"
          aria-label={t('controls.transposeDown')}
          title={t('controls.transposeDown')}
          disabled={semitones <= MIN_SEMITONES}
          onClick={() => dispatch(transposeBy(-1))}
          className={STEP}
        >
          ⊖
        </button>
        <span aria-hidden="true" className={emoji}>
          🎵
        </span>
        <span className={`${VALUE} ${valueWidth}`} aria-live="polite">
          {semitones > 0 ? `+${semitones}` : semitones}
        </span>
        <button
          type="button"
          aria-label={t('controls.transposeUp')}
          title={t('controls.transposeUp')}
          disabled={semitones >= MAX_SEMITONES}
          onClick={() => dispatch(transposeBy(1))}
          className={STEP}
        >
          ⊕
        </button>
      </span>

      <span
        aria-hidden="true"
        className="h-4 w-px shrink-0 bg-slate-300 dark:bg-slate-700"
      />

      <span className={GROUP}>
        <button
          type="button"
          aria-label={t('controls.slower')}
          title={t('controls.slower')}
          disabled={speed <= 0}
          onClick={() => dispatch(speedBy(-SPEED_STEP))}
          className={STEP}
        >
          ⊖
        </button>
        <span aria-hidden="true" className={emoji}>
          ⏬
        </span>
        <span className={`${VALUE} ${valueWidth}`} aria-live="polite">
          {speed}%
        </span>
        <button
          type="button"
          aria-label={t('controls.faster')}
          title={t('controls.faster')}
          disabled={speed >= MAX_SPEED_PERCENT}
          onClick={() => dispatch(speedBy(SPEED_STEP))}
          className={STEP}
        >
          ⊕
        </button>
      </span>

      <span
        aria-hidden="true"
        className="h-4 w-px shrink-0 bg-slate-300 dark:bg-slate-700"
      />

      <button
        type="button"
        aria-label={accidentalLabel}
        title={accidentalLabel}
        onClick={() => dispatch(toggleAccidentals())}
        className={`rounded px-1.5 py-0.5 leading-none hover:bg-slate-100 dark:hover:bg-slate-800 ${
          header ? 'text-base' : 'text-lg'
        } text-slate-700 dark:text-slate-200`}
      >
        {useSharps ? '♯' : '♭'}
      </button>
    </div>
  );
}
