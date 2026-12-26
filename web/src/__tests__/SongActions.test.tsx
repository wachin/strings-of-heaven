import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SongActions } from '../components/SongActions';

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

  it('prints with the chosen margin size and cleans the @page override', async () => {
    let styleDuring: string | null = null;
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
      styleDuring = document.getElementById('song-print-margin')?.textContent ?? null;
    });
    const user = userEvent.setup();
    render(<SongActions {...SONG} />);

    // The selector shows the three totals and starts at "Normal · 15 mm".
    const select = screen.getByRole('combobox', { name: 'Print margin size' });
    expect(select).toHaveValue('normal');
    expect(Array.from((select as HTMLSelectElement).options).map((o) => o.textContent)).toEqual([
      'Narrow · 10 mm',
      'Normal · 15 mm',
      'Wide · 20 mm',
    ]);

    await user.selectOptions(select, 'wide');
    await user.click(screen.getByRole('button', { name: 'Print on A4 (one column)' }));

    expect(print).toHaveBeenCalledTimes(1);
    expect(styleDuring).toBe('@page { size: A4 portrait; margin: 15mm; }');
    // The override only lives while printing.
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
