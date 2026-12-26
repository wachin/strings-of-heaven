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
 * Print margins — the same presets the browser's print dialog offers (inches):
 *
 *   Normal    1 in top/bottom    1.25 in left/right
 *   Narrow    0.5 in everywhere
 *   Moderate  1 in top/bottom    0.75 in left/right
 *   Wide      1 in top/bottom    2 in left/right
 *
 * A fixed 5 mm padding on the print sheet (index.css) is part of these
 * totals: the @page rule gets the remainder. The padding is the safety net —
 * if the browser's print dialog is set to "Minimum"/"None", the CSS @page
 * margin is ignored, but the text still keeps 5 mm off the paper edge.
 */
const MM_PER_INCH = 25.4;
/** Inch values, exactly like the browser's margin presets. */
const PRINT_MARGINS = {
  normal: { topBottom: 1, leftRight: 1.25, label: 'songActions.marginNormal' },
  narrow: { topBottom: 0.5, leftRight: 0.5, label: 'songActions.marginNarrow' },
  moderate: { topBottom: 1, leftRight: 0.75, label: 'songActions.marginModerate' },
  wide: { topBottom: 1, leftRight: 2, label: 'songActions.marginWide' },
} as const;
type PrintMargin = keyof typeof PRINT_MARGINS;

const A4_WIDTH_MM = 210;
/**
 * The small "phone" page (same size as the Word export): 6.30 × 11.0 cm with
 * 0.30 cm margins on every side.
 */
const SMALL_PAGE_WIDTH_MM = 63;
const SMALL_PAGE_HEIGHT_MM = 110;
const SMALL_PAGE_MARGIN_MM = 3;
const PAPER_SIZES = {
  a4: { widthMm: A4_WIDTH_MM, label: 'songActions.paperA4' },
  small: { widthMm: SMALL_PAGE_WIDTH_MM, label: 'songActions.paperSmall' },
} as const;
type PaperSize = keyof typeof PAPER_SIZES;
const PRINT_PADDING_MM = 5;
const PRINT_COLUMN_GAP_MM = 12;
/** Monospace advance ≈ 0.6 em; 1 pt = 0.3528 mm. */
const PT_TO_MM = 0.3528;
const CHAR_EM = 0.6;

/**
 * Font size so that the longest body line fits in `widthMm`, clamped to a
 * readable range (6–10 pt). Longer margins narrow the columns, so the type has
 * to shrink a little to avoid broken chord lines.
 */
function fitFontPt(widthMm: number, longestLine: number, maxPt = 10): number {
  const size = widthMm / (Math.max(1, longestLine) * CHAR_EM * PT_TO_MM);
  return Math.min(maxPt, Math.max(6, size));
}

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
  const [margin, setMargin] = useState<PrintMargin>('normal');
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
    downloadBlob(songDocxBlob(song), songFileName(song, 'docx'));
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
        onChange={(event) => setMargin(event.target.value as PrintMargin)}
        className="rounded-md border border-slate-300 bg-white px-1 py-0.5 text-[11px] leading-tight text-slate-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
      >
        {(Object.keys(PRINT_MARGINS) as PrintMargin[]).map((id) => {
          const preset = PRINT_MARGINS[id];
          return (
            <option key={id} value={id}>
              {t(preset.label)} · {formatMeasure(preset.topBottom, preset.leftRight, lang)}
            </option>
          );
        })}
      </select>
    </div>
  );
}

export default SongActions;
