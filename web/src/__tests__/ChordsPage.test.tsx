import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { getChord } from '@shared/engine/chord_engine';
import { createAppStore, setKey, setSuffix, switchInstrument } from '@shared/store';
import { ChordsPage } from '../pages/ChordsPage';

function renderPage() {
  return render(
    <Provider store={createAppStore()}>
      <MemoryRouter>
        <ChordsPage />
      </MemoryRouter>
    </Provider>,
  );
}

describe('ChordsPage', () => {
  it('shows every position once, with no repeated main diagram or link', () => {
    const { container } = renderPage();

    // C Major on guitar has four fingerings: four diagrams, no duplicate.
    const diagrams = screen.getAllByRole('img', { name: /C Major chord on guitar/ });
    expect(diagrams).toHaveLength(4);
    expect(new Set(diagrams.map((diagram) => diagram.getAttribute('aria-label'))).size).toBe(4);

    expect(screen.getByText('All positions of C Major')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /All positions of C Major/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Show voicing/ })).toBeNull();
    // Two columns of half-width cards, and no full-size main diagram.
    expect(container.querySelector('.grid-cols-2')).not.toBeNull();
    expect(container.querySelector('.w-1\\/2')).toBeNull();
  });

  it('shows G major once per diagram, not the duplicated 320003 entry', () => {
    const store = createAppStore();
    store.dispatch(setKey('G'));
    render(
      <Provider store={store}>
        <MemoryRouter>
          <ChordsPage />
        </MemoryRouter>
      </Provider>,
    );

    const diagrams = screen.getAllByRole('img', { name: /G Major chord on guitar/ });
    expect(diagrams).toHaveLength(4);
    expect(new Set(diagrams.map((diagram) => diagram.getAttribute('aria-label'))).size).toBe(4);
  });

  it('renders every position the data has, whatever the count', () => {
    // Guitar has chords with 2–7 positions and ukulele with 1–4; the grid is
    // not capped at the four fingerings of C Major.
    const cases = [
      ['F', 'm7', 'guitar'],
      ['C', 'm9/D#', 'guitar'],
      ['A', 'alt', 'ukulele'],
    ] as const;

    for (const [key, suffix, instrument] of cases) {
      const store = createAppStore();
      store.dispatch(switchInstrument(instrument));
      store.dispatch(setKey(key));
      store.dispatch(setSuffix(suffix));
      const expected = getChord(key, suffix, instrument)?.positions.length ?? 0;
      expect(expected).not.toBe(4);

      const { unmount } = render(
        <Provider store={store}>
          <MemoryRouter>
            <ChordsPage />
          </MemoryRouter>
        </Provider>,
      );

      expect(screen.getAllByRole('img', { name: /chord on (guitar|ukulele)/ })).toHaveLength(
        expected,
      );
      unmount();
    }
  });

  it('shows a single ukulele fingering once, at half width', () => {
    const store = createAppStore();
    store.dispatch(switchInstrument('ukulele'));
    store.dispatch(setSuffix('11'));
    const { container } = render(
      <Provider store={store}>
        <MemoryRouter>
          <ChordsPage />
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getAllByRole('img', { name: /chord on ukulele/ })).toHaveLength(1);
    expect(container.querySelector('.w-1\\/2')).not.toBeNull();
    expect(screen.queryByText(/All positions of/)).toBeNull();
    expect(container.querySelector('.grid-cols-2')).toBeNull();
  });

  it('shows every inversion of a piano chord on full-width keyboards', () => {
    const store = createAppStore();
    store.dispatch(switchInstrument('piano'));
    const { container } = render(
      <Provider store={store}>
        <MemoryRouter>
          <ChordsPage />
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByText('All inversions of C Major')).toBeInTheDocument();
    const diagrams = screen.getAllByRole('img', { name: /chord on piano/ });
    expect(diagrams).toHaveLength(3);
    expect(diagrams[0]).toHaveAccessibleName(/press C, E, G/);
    expect(diagrams[1]).toHaveAccessibleName(/press E, G, C/);
    expect(diagrams[2]).toHaveAccessibleName(/press G, C, E/);
    expect(screen.getByText('Root')).toBeInTheDocument();
    expect(screen.getByText('Inversion #1')).toBeInTheDocument();
    expect(screen.getByText('Inversion #2')).toBeInTheDocument();
    // Full width, not inside the half-size guitar/ukulele wrapper.
    expect(container.querySelector('.w-1\\/2')).toBeNull();
  });

  it('shows all seven inversions of a seventh-note piano chord', () => {
    const store = createAppStore();
    store.dispatch(switchInstrument('piano'));
    store.dispatch(setSuffix('13'));
    render(
      <Provider store={store}>
        <MemoryRouter>
          <ChordsPage />
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getAllByRole('img', { name: /chord on piano/ })).toHaveLength(7);
    expect(screen.getByText('Inversion #6')).toBeInTheDocument();
  });
});
