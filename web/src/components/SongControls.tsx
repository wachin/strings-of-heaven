import {
  MAX_SEMITONES,
  MAX_SPEED_PERCENT,
  MIN_SEMITONES,
  SPEED_STEP,
  selectSongControls,
  speedBy,
  toggleAccidentals,
  togglePaused,
  transposeBy,
} from '@shared/store';
import { useAppDispatch, useAppSelector } from '../hooks';
import { useI18n } from '../i18n';
import {
  DoubleChevronDownIcon,
  EighthNoteIcon,
  MinusCircleIcon,
  PlayIcon,
  PlusCircleIcon,
} from './ControlIcons';

const GROUP = 'flex items-center gap-0.5';
const STEP =
  'inline-flex items-center justify-center rounded-lg p-0.5 text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent dark:text-slate-200 dark:hover:bg-slate-800';
const VALUE = 'text-center font-bold tabular-nums text-slate-900 dark:text-slate-50';
const DIVIDER = 'w-1 shrink-0 rounded-full bg-slate-300 dark:bg-slate-600';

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
  const { semitones, useSharps, speed, paused } = useAppSelector(selectSongControls);
  const header = variant === 'header';
  const accidentalLabel = useSharps ? t('controls.useFlat') : t('controls.useSharp');

  const container = header
    ? 'flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900 md:max-w-xs'
    : // In the page flow: full-width bar on phones; from md up it becomes the
      // same compact 320px box as the header copy, so scrolling swaps them in
      // place (the page also offsets it under the search box).
      'flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 dark:border-slate-800 dark:bg-slate-900 md:max-w-xs md:flex-nowrap md:justify-center md:gap-1.5 md:rounded-lg md:border-slate-300 md:px-2 md:py-1.5 md:dark:border-slate-700';

  const icon = 'h-[22px] w-[22px]';
  const valueWidth = 'min-w-[1.5rem]';
  const valueSize = 'text-lg';
  const divider = `${DIVIDER} h-6`;
  const accidentalSize = 'text-2xl';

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
          <MinusCircleIcon className={icon} />
        </button>
        <span aria-hidden="true" className="inline-flex">
          <EighthNoteIcon className={icon} />
        </span>
        <span className={`${VALUE} ${valueWidth} ${valueSize}`} aria-live="polite">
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
          <PlusCircleIcon className={icon} />
        </button>
      </span>

      <span aria-hidden="true" className={divider} />

      <span className={GROUP}>
        <button
          type="button"
          aria-label={t('controls.slower')}
          title={t('controls.slower')}
          disabled={speed <= 0}
          onClick={() => dispatch(speedBy(-SPEED_STEP))}
          className={STEP}
        >
          <MinusCircleIcon className={icon} />
        </button>
        <button
          type="button"
          aria-label={paused ? t('controls.resume') : t('controls.pause')}
          title={paused ? t('controls.resume') : t('controls.pause')}
          aria-pressed={paused}
          disabled={speed <= 0}
          onClick={() => dispatch(togglePaused())}
          className={`${STEP} ${paused ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300' : ''}`}
        >
          {paused ? <PlayIcon className={icon} /> : <DoubleChevronDownIcon className={icon} />}
        </button>
        <span className={`${VALUE} ${valueWidth} ${valueSize}`} aria-live="polite">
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
          <PlusCircleIcon className={icon} />
        </button>
      </span>

      <span aria-hidden="true" className={divider} />

      <button
        type="button"
        aria-label={accidentalLabel}
        title={accidentalLabel}
        onClick={() => dispatch(toggleAccidentals())}
        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg leading-none hover:bg-slate-100 dark:hover:bg-slate-800 ${accidentalSize} text-slate-800 dark:text-slate-100`}
      >
        {useSharps ? '♯' : '♭'}
      </button>
    </div>
  );
}
