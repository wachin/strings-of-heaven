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
import { useI18n, type MessageKey } from '../i18n';
import {
  A4_WIDTH_MM,
  MM_PER_INCH,
  PRINT_COLUMN_GAP_MM,
  PRINT_MARGINS,
  SMALL_PAGE_HEIGHT_MM,
  SMALL_PAGE_MARGIN_MM,
  SMALL_PAGE_WIDTH_MM,
  copyText,
  downloadBlob,
  fitFontPt,
  songDocxBlob,
  songFileName,
  songPlainText,
  type PrintMarginId,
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

/** Labels for the margin presets (the numbers live in songExport). */
const MARGIN_LABELS: Record<PrintMarginId, MessageKey> = {
  normal: 'songActions.marginNormal',
  narrow: 'songActions.marginNarrow',
  moderate: 'songActions.marginModerate',
  wide: 'songActions.marginWide',
};
const PRINT_PADDING_MM = 5;
/** Paper sizes offered by the selector. */
const PAPER_SIZES: Record<'a4' | 'small', { label: MessageKey }> = {
  a4: { label: 'songActions.paperA4' },
  small: { label: 'songActions.paperSmall' },
};
type PaperSize = keyof typeof PAPER_SIZES;

/**
 * Margin measures are shown in the unit of the page language: centimetres when
 * the interface is Spanish, inches when it is English.
 */
function formatMeasure(topBottomIn: number, leftRightIn: number, lang: string): string {
  if (lang === 'es') {
    const cm = (inches: number) => {
      const value = Math.round(inches * 2.54 * 100) / 100;
      return String(value).replace('.', ',');
    };
    return `${cm(topBottomIn)} / ${cm(leftRightIn)} cm`;
  }
  const inch = (value: number) => String(value);
  return `${inch(topBottomIn)} / ${inch(leftRightIn)} in`;
}

interface SongActionsProps {
  title: string;
  artist?: string;
  /** The body as displayed (already transposed). */
  body: string;
  songKey?: string;
}

export function SongActions({ title, artist, body, songKey }: SongActionsProps) {
  const { t, lang } = useI18n();
  const [copied, setCopied] = useState(false);
  const [twoColumns, setTwoColumns] = useState(false);
  const [margin, setMargin] = useState<PrintMarginId>('normal');
  const [paper, setPaper] = useState<PaperSize>('a4');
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
    // The Word export follows the toolbar: paper size, margins (A4) and the
    // two-column checkbox (A4).
    const options =
      paper === 'small'
        ? { paper: 'small' as const }
        : {
            paper: 'a4' as const,
            marginTopBottomMm: PRINT_MARGINS[margin].topBottom * MM_PER_INCH,
            marginLeftRightMm: PRINT_MARGINS[margin].leftRight * MM_PER_INCH,
            twoColumns,
          };
    downloadBlob(songDocxBlob(song, options), songFileName(song, 'docx'));
  }

  function handlePrint() {
    const small = paper === 'small';
    // The small phone page is always one column (two columns would be ~22 mm).
    document.body.classList.toggle('song-print-twocols', twoColumns && !small);
    document.body.classList.toggle('song-print-small', small);

    const pageStyle = document.createElement('style');
    pageStyle.id = 'song-print-margin';
    let textWidth: number;
    if (small) {
      // 6.30 × 11.0 cm page with 0.30 cm margins on every side.
      pageStyle.textContent =
        `@page { size: ${SMALL_PAGE_WIDTH_MM}mm ${SMALL_PAGE_HEIGHT_MM}mm; ` +
        `margin: ${SMALL_PAGE_MARGIN_MM}mm; }`;
      textWidth = SMALL_PAGE_WIDTH_MM - 2 * SMALL_PAGE_MARGIN_MM;
    } else {
      const chosen = PRINT_MARGINS[margin];
      const topBottomMm = chosen.topBottom * MM_PER_INCH;
      const leftRightMm = chosen.leftRight * MM_PER_INCH;
      // The 5 mm sheet padding is already part of the preset total.
      const pageMargin = (mm: number) => Number((mm - PRINT_PADDING_MM).toFixed(2));
      // Override the CSS @page margin with the chosen preset for this print.
      pageStyle.textContent =
        `@page { size: A4 portrait; margin: ${pageMargin(topBottomMm)}mm ` +
        `${pageMargin(leftRightMm)}mm; }`;
      textWidth = A4_WIDTH_MM - 2 * leftRightMm - 2 * PRINT_PADDING_MM;
    }
    document.head.appendChild(pageStyle);

    // Fit the longest line: the wider the margins, the narrower the columns.
    const longestLine = Math.max(1, ...body.split('\n').map((line) => line.length));
    document.documentElement.style.setProperty(
      '--song-print-col-font',
      `${fitFontPt(textWidth, longestLine, small ? 8 : 10).toFixed(1)}pt`,
    );
    if (!small) {
      const columnWidth = (textWidth - PRINT_COLUMN_GAP_MM) / 2;
      document.documentElement.style.setProperty(
        '--song-print-cols-font',
        `${fitFontPt(columnWidth, longestLine).toFixed(1)}pt`,
      );
    }

    const cleanup = () => {
      document.body.classList.remove('song-print-twocols');
      document.body.classList.remove('song-print-small');
      pageStyle.remove();
      document.documentElement.style.removeProperty('--song-print-col-font');
      document.documentElement.style.removeProperty('--song-print-cols-font');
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
      className="mb-2 flex flex-wrap items-center justify-center gap-1.5"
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
        className={`inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 ${
          paper === 'small' ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
        }`}
        title={t('songActions.twoColumnsAria')}
      >
        <input
          type="checkbox"
          checked={twoColumns}
          onChange={(event) => setTwoColumns(event.target.checked)}
          aria-label={t('songActions.twoColumnsAria')}
          disabled={paper === 'small'}
          className="h-3.5 w-3.5"
        />
        {t('songActions.twoColumns')}
      </label>
      <select
        aria-label={t('songActions.paperAria')}
        title={t('songActions.paperAria')}
        value={paper}
        onChange={(event) => setPaper(event.target.value as PaperSize)}
        className="rounded-md border border-slate-300 bg-white px-1 py-0.5 text-[11px] leading-tight text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
      >
        {(Object.keys(PAPER_SIZES) as PaperSize[]).map((id) => (
          <option key={id} value={id}>
            {t(PAPER_SIZES[id].label)}
          </option>
        ))}
      </select>
      <select
        aria-label={t('songActions.marginAria')}
        title={t('songActions.marginAria')}
        value={margin}
        disabled={paper === 'small'}
        onChange={(event) => setMargin(event.target.value as PrintMarginId)}
        className="rounded-md border border-slate-300 bg-white px-1 py-0.5 text-[11px] leading-tight text-slate-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
      >
        {(Object.keys(PRINT_MARGINS) as PrintMarginId[]).map((id) => {
          const preset = PRINT_MARGINS[id];
          return (
            <option key={id} value={id}>
              {t(MARGIN_LABELS[id])} · {formatMeasure(preset.topBottom, preset.leftRight, lang)}
            </option>
          );
        })}
      </select>
    </div>
  );
}

export default SongActions;
