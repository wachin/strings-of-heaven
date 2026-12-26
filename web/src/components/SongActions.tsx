/**
 * SongActions — the small toolbar at the top of the song body:
 *
 *   [Copiar] [Word] [Imprimir] [ ] 2 columnas
 *
 * - Copiar: copies the song as plain text (title, artist and the body as
 *   displayed — transposition included).
 * - Word: downloads a .docx with the 63 × 110 mm page used on phones, like the
 *   owner's desktop export.
 * - Imprimir: prints the song on A4; the checkbox switches it to two columns.
 *   The print layout lives in index.css (body.song-print / .song-print-twocols).
 */

import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import {
  copyText,
  downloadBlob,
  songDocxBlob,
  songFileName,
  songPlainText,
  type SongExportInput,
} from '../lib/songExport';

const BUTTON =
  'inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-1.5 py-1 text-[11px] font-medium leading-none text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800';

const ICON = 'h-3.5 w-3.5 shrink-0';

function CopyIcon({ className = ICON }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </svg>
  );
}

function CheckIcon({ className = ICON }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4.5 12.5 10 18l9.5-11" />
    </svg>
  );
}

function FileIcon({ className = ICON }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </svg>
  );
}

function PrinterIcon({ className = ICON }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M7 8V3h10v5" />
      <rect x="4" y="8" width="16" height="8" rx="2" />
      <path d="M7 14h10v7H7z" />
    </svg>
  );
}

/**
 * Print margins: the CSS @page margin plus a fixed 5 mm padding on the print
 * sheet (index.css). The padding is deliberate: if the browser's print dialog
 * is set to "Minimum"/"None", the CSS @page margin is ignored — the inner
 * padding still keeps the text off the paper edge.
 */
const PRINT_MARGIN_MM = { narrow: 5, normal: 10, wide: 15 } as const;
/** Total margin shown in the selector (@page + the 5 mm padding). */
const PRINT_MARGIN_TOTAL_MM = { narrow: 10, normal: 15, wide: 20 } as const;
type PrintMargin = keyof typeof PRINT_MARGIN_MM;

interface SongActionsProps {
  title: string;
  artist?: string;
  /** The body as displayed (already transposed). */
  body: string;
  songKey?: string;
}

export function SongActions({ title, artist, body, songKey }: SongActionsProps) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const [twoColumns, setTwoColumns] = useState(false);
  const [margin, setMargin] = useState<PrintMargin>('normal');
  const timer = useRef<number | null>(null);
  const song: SongExportInput = { title, artist, body, key: songKey };

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
      document.body.classList.remove('song-print-twocols');
    },
    [],
  );

  async function handleCopy() {
    const ok = await copyText(songPlainText(song));
    if (!ok) return;
    setCopied(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  }

  function handleWord() {
    downloadBlob(songDocxBlob(song), songFileName(song, 'docx'));
  }

  function handlePrint() {
    document.body.classList.toggle('song-print-twocols', twoColumns);
    // Override the CSS @page margin with the chosen size for this print.
    const pageStyle = document.createElement('style');
    pageStyle.id = 'song-print-margin';
    pageStyle.textContent = `@page { size: A4 portrait; margin: ${PRINT_MARGIN_MM[margin]}mm; }`;
    document.head.appendChild(pageStyle);
    const cleanup = () => {
      document.body.classList.remove('song-print-twocols');
      pageStyle.remove();
    };
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
    // Some browsers return after the dialog; make sure the class goes away.
    cleanup();
  }

  return (
    <div
      role="group"
      aria-label={t('songActions.group')}
      className="mb-2 flex flex-wrap items-center justify-end gap-1.5"
    >
      <button
        type="button"
        className={BUTTON}
        onClick={handleCopy}
        aria-label={t('songActions.copyAria')}
        title={t('songActions.copyAria')}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
        {copied ? t('songActions.copied') : t('songActions.copy')}
      </button>
      <button
        type="button"
        className={BUTTON}
        onClick={handleWord}
        aria-label={t('songActions.wordAria')}
        title={t('songActions.wordAria')}
      >
        <FileIcon />
        {t('songActions.word')}
      </button>
      <button
        type="button"
        className={BUTTON}
        onClick={handlePrint}
        aria-label={t('songActions.printAria')}
        title={t('songActions.printAria')}
      >
        <PrinterIcon />
        {t('songActions.print')}
      </button>
      <label
        className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300"
        title={t('songActions.twoColumnsAria')}
      >
        <input
          type="checkbox"
          checked={twoColumns}
          onChange={(event) => setTwoColumns(event.target.checked)}
          aria-label={t('songActions.twoColumnsAria')}
          className="h-3.5 w-3.5"
        />
        {t('songActions.twoColumns')}
      </label>
      <select
        aria-label={t('songActions.marginAria')}
        title={t('songActions.marginAria')}
        value={margin}
        onChange={(event) => setMargin(event.target.value as PrintMargin)}
        className="rounded-md border border-slate-300 bg-white px-1 py-0.5 text-[11px] leading-tight text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
      >
        <option value="narrow">
          {t('songActions.marginNarrow')} · {PRINT_MARGIN_TOTAL_MM.narrow} mm
        </option>
        <option value="normal">
          {t('songActions.marginNormal')} · {PRINT_MARGIN_TOTAL_MM.normal} mm
        </option>
        <option value="wide">
          {t('songActions.marginWide')} · {PRINT_MARGIN_TOTAL_MM.wide} mm
        </option>
      </select>
    </div>
  );
}

export default SongActions;
