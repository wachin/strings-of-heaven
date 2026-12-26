import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SongActions } from '../components/SongActions';
import { I18nProvider } from '../i18n';

const SONG = {
  title: 'Al Que Está Sentado En El Trono',
  artist: 'Marcos Brunet',
  body: 'B\nQuiero conocerte',
};

afterEach(() => {
  vi.restoreAllMocks();
  document.body.classList.remove('song-print-twocols');
});

describe('SongActions', () => {
  it('copies the song as plain text and confirms for a moment', async () => {
    // userEvent.setup() installs its own clipboard stub, so read from it.
    const user = userEvent.setup();
    render(<SongActions {...SONG} />);

    await user.click(screen.getByRole('button', { name: 'Copy the whole song as plain text' }));
    await waitFor(async () =>
      expect(await navigator.clipboard.readText()).toBe(
        'Al Que Está Sentado En El Trono\nMarcos Brunet\n\nB\nQuiero conocerte',
      ),
    );
    expect(await screen.findByText('Copied')).toBeInTheDocument();
  });

  it('downloads a .docx named like the desktop export', async () => {
    const createObjectURL = vi.fn().mockReturnValue('blob:docx');
    Object.defineProperty(URL, 'createObjectURL', { value: createObjectURL, configurable: true });
    Object.defineProperty(URL, 'revokeObjectURL', { value: vi.fn(), configurable: true });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const user = userEvent.setup();
    render(<SongActions {...SONG} songKey="B" />);

    await user.click(screen.getByRole('button', { name: 'Export the song to a Word document (.docx)' }));

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    const blob = createObjectURL.mock.calls[0][0] as Blob;
    expect(blob.type).toBe(
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    );
    expect(click).toHaveBeenCalledTimes(1);
    const anchor = click.mock.contexts[0] as HTMLAnchorElement;
    expect(anchor.download).toBe(
      'Al Que Está Sentado En El Trono - Marcos Brunet (B).docx',
    );
  });

  it('exports the Word document for the chosen paper, margins and columns', async () => {
    const createObjectURL = vi.fn().mockReturnValue('blob:docx');
    Object.defineProperty(URL, 'createObjectURL', { value: createObjectURL, configurable: true });
    Object.defineProperty(URL, 'revokeObjectURL', { value: vi.fn(), configurable: true });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const user = userEvent.setup();
    render(<SongActions {...SONG} songKey="B" />);
    const word = screen.getByRole('button', {
      name: 'Export the song to a Word document (.docx)',
    });
    // jsdom's Blob has no .text(), so read it with FileReader.
    const lastDocx = () =>
      new Promise<string>((resolve, reject) => {
        const calls = createObjectURL.mock.calls;
        const blob = calls[calls.length - 1][0] as Blob;
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsText(blob);
      });

    // Default: A4 + Normal margins + one column.
    await user.click(word);
    let text = await lastDocx();
    expect(text).toContain('w:w="11906" w:h="16838"');
    expect(text).toContain('w:right="1800"');
    expect(text).not.toContain('<w:cols');

    // Wide margins + two columns.
    await user.selectOptions(screen.getByRole('combobox', { name: 'Print margin size' }), 'wide');
    await user.click(screen.getByRole('checkbox', { name: 'Print on A4 in two columns' }));
    await user.click(word);
    text = await lastDocx();
    expect(text).toContain('w:left="2880"');
    expect(text).toContain('<w:cols w:num="2" w:space="680"/>');

    // 6.30 x 11.0 cm phone page.
    await user.selectOptions(screen.getByRole('combobox', { name: 'Paper size' }), 'small');
    await user.click(word);
    text = await lastDocx();
    expect(text).toContain('w:w="3572" w:h="6236"');
  });

  it('sets the two-column class on <body> only while printing', async () => {
    let seen: string[] = [];
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
      seen = [...document.body.classList];
    });
    const user = userEvent.setup();
    render(<SongActions {...SONG} />);

    await user.click(screen.getByRole('checkbox', { name: 'Print on A4 in two columns' }));
    await user.click(screen.getByRole('button', { name: 'Print on A4 (one column)' }));

    expect(print).toHaveBeenCalledTimes(1);
    expect(seen).toContain('song-print-twocols');
    expect(document.body.classList.contains('song-print-twocols')).toBe(false);
  });

  it('prints with the chosen margin preset and cleans the @page override', async () => {
    let styleDuring: string | null = null;
    let colFontDuring = '';
    let colsFontDuring = '';
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
      styleDuring = document.getElementById('song-print-margin')?.textContent ?? null;
      colFontDuring = document.documentElement.style.getPropertyValue('--song-print-col-font');
      colsFontDuring = document.documentElement.style.getPropertyValue('--song-print-cols-font');
    });
    const user = userEvent.setup();
    render(<SongActions {...SONG} />);

    // The selector offers the browser's presets and starts at Normal.
    const select = screen.getByRole('combobox', { name: 'Print margin size' });
    expect(select).toHaveValue('normal');
    expect(Array.from((select as HTMLSelectElement).options).map((o) => o.textContent)).toEqual([
      'Normal · 1 / 1.25 in',
      'Narrow · 0.5 / 0.5 in',
      'Moderate · 1 / 0.75 in',
      'Wide · 1 / 2 in',
    ]);

    await user.selectOptions(select, 'wide');
    await user.click(screen.getByRole('button', { name: 'Print on A4 (one column)' }));

    expect(print).toHaveBeenCalledTimes(1);
    // Wide: 2 in left/right, 1 in top/bottom — minus the 5 mm sheet padding.
    expect(styleDuring).toBe('@page { size: A4 portrait; margin: 20.4mm 45.8mm; }');
    // The font size is fitted to the longest line (capped at 10 pt here).
    expect(colFontDuring).toBe('10.0pt');
    expect(colsFontDuring).toBe('10.0pt');
    // The overrides only live while printing.
    expect(document.getElementById('song-print-margin')).toBeNull();
    expect(document.documentElement.style.getPropertyValue('--song-print-cols-font')).toBe('');
  });

  it('shows the margin units in cm when the page is in Spanish', async () => {
    localStorage.setItem('soh.language', 'es');
    render(
      <I18nProvider>
        <SongActions {...SONG} />
      </I18nProvider>,
    );

    const select = screen.getByRole('combobox', {
      name: 'Tamaño de los márgenes de impresión',
    });
    expect(Array.from((select as HTMLSelectElement).options).map((o) => o.textContent)).toEqual([
      'Normal · 2,54 / 3,18 cm',
      'Estrecho · 1,27 / 1,27 cm',
      'Moderado · 2,54 / 1,91 cm',
      'Ancho · 2,54 / 5,08 cm',
    ]);
    localStorage.removeItem('soh.language');
  });

  it('prints the 6.30 × 11.0 cm page with 0.30 cm margins', async () => {
    let styleDuring: string | null = null;
    let classesDuring: string[] = [];
    let fontDuring = '';
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
      styleDuring = document.getElementById('song-print-margin')?.textContent ?? null;
      classesDuring = [...document.body.classList];
      fontDuring = document.documentElement.style.getPropertyValue('--song-print-col-font');
    });
    const user = userEvent.setup();
    render(<SongActions {...SONG} />);

    const paper = screen.getByRole('combobox', { name: 'Paper size' });
    expect(paper).toHaveValue('a4');
    expect(Array.from((paper as HTMLSelectElement).options).map((o) => o.textContent)).toEqual([
      'A4',
      '6.30 × 11.0 cm (mobile)',
    ]);

    await user.selectOptions(paper, 'small');
    // One column only, and the margin presets do not apply to the small page.
    expect(screen.getByRole('combobox', { name: 'Print margin size' })).toBeDisabled();
    expect(screen.getByRole('checkbox', { name: 'Print on A4 in two columns' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Print on A4 (one column)' }));

    expect(print).toHaveBeenCalledTimes(1);
    expect(styleDuring).toBe('@page { size: 63mm 110mm; margin: 3mm; }');
    expect(classesDuring).toContain('song-print-small');
    expect(classesDuring).not.toContain('song-print-twocols');
    // Fitted to the longest line (16), capped at 8 pt for the small page.
    expect(fontDuring).toBe('8.0pt');
    // Everything is removed after printing.
    expect(document.body.classList.contains('song-print-small')).toBe(false);
    expect(document.getElementById('song-print-margin')).toBeNull();
  });

  it('prints one column when the checkbox is off', async () => {
    let seen: string[] = [];
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
      seen = [...document.body.classList];
    });
    const user = userEvent.setup();
    render(<SongActions {...SONG} />);

    await user.click(screen.getByRole('button', { name: 'Print on A4 (one column)' }));

    expect(print).toHaveBeenCalledTimes(1);
    expect(seen).not.toContain('song-print-twocols');
  });
});
