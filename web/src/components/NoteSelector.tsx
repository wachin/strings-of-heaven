import { ALL_KEYS } from '@shared/engine/chord_engine';

import { useI18n } from '../i18n';

interface NoteSelectorProps {
  selected: string;
  onSelect: (key: string) => void;
  title?: string;
}

/**
 * The enharmonic pairs — A# and Bb are the same key on a piano, and the same
 * chord in the databases. The button value stays the database key (e.g. "Bb");
 * only the label shows both spellings.
 */
const KEY_LABELS: Record<string, string> = {
  'C#': 'C# / Db',
  Eb: 'D# / Eb',
  'F#': 'F# / Gb',
  Ab: 'G# / Ab',
  Bb: 'A# / Bb',
};

const ACTIVE =
  'rounded-md bg-indigo-600 px-2.5 py-1 text-sm font-semibold text-white dark:bg-indigo-500';
const IDLE =
  'rounded-md border border-slate-200 bg-white px-2.5 py-1 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400 dark:hover:text-indigo-300';

export function NoteSelector({ selected, onSelect, title }: NoteSelectorProps) {
  const { t } = useI18n();
  return (
    <div role="group" aria-label={title ?? t('explore.rootNote')} className="flex flex-wrap justify-center gap-1">
      {ALL_KEYS.map((key) => (
        <button
          key={key}
          type="button"
          aria-pressed={key === selected}
          onClick={() => onSelect(key)}
          className={key === selected ? ACTIVE : IDLE}
        >
          {KEY_LABELS[key] ?? key}
        </button>
      ))}
    </div>
  );
}