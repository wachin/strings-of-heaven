import { afterEach, describe, expect, it } from 'vitest';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { bumpDataEpoch, createAppStore } from '@shared/store';
import { setChordDatabases } from '@shared/engine/chord_engine';
import guitarChords from '@shared/data/guitar_chords.json';
import pianoChords from '@shared/data/piano_chords.json';
import ukuleleChords from '@shared/data/ukulele_chords.json';
import { SongBody } from '../components/SongBody';

const BODY = `[Verse 1]
G               Em
Como el ciervo busca por las aguas,
      C      G         C    D
así clama mi alma por ti Señor.`;

function renderBody(body: string) {
  return render(
    <Provider store={createAppStore()}>
      <MemoryRouter>
        <SongBody body={body} />
      </MemoryRouter>
    </Provider>,
  );
}

/** Text content of every chord line, in document order. */
function chordLineTexts(): string[] {
  return Array.from(document.querySelectorAll('.whitespace-pre')).map((el) => el.textContent ?? '');
}

describe('SongBody', () => {
  it('renders section headers and lyrics', () => {
    renderBody(BODY);
    expect(screen.getByText('[Verse 1]')).toBeInTheDocument();
    expect(screen.getByText('Como el ciervo busca por las aguas,')).toBeInTheDocument();
  });

  it('renders every chord as a link to its diagram', () => {
    renderBody(BODY);

    expect(screen.getByRole('link', { name: 'Em' })).toHaveAttribute('href', '/chord/E/minor');
    expect(screen.getAllByRole('link', { name: 'G' })[0]).toHaveAttribute('href', '/chord/G/major');
    expect(screen.getAllByRole('link', { name: 'C' })[0]).toHaveAttribute('href', '/chord/C/major');
    expect(screen.getByRole('link', { name: 'D' })).toHaveAttribute('href', '/chord/D/major');
  });

  it('preserves the original spacing so chords stay above their syllables', () => {
    renderBody(BODY);
    expect(chordLineTexts()).toContain('G               Em');
    expect(chordLineTexts()).toContain('      C      G         C    D');
  });

  it('maps shorthand suffixes to the chord-database spelling', () => {
    renderBody('Am   G/B');
    expect(screen.getByRole('link', { name: 'Am' })).toHaveAttribute('href', '/chord/A/minor');
    // Slash chords keep their bass: G/B → suffix "/B".
    expect(screen.getByRole('link', { name: 'G/B' })).toHaveAttribute('href', '/chord/G/%2FB');
  });

  it('keeps the bass of a slash chord and resolves its enharmonic spelling', () => {
    renderBody('E/G#');
    expect(screen.getByRole('link', { name: 'E/G#' })).toHaveAttribute('href', '/chord/E/%2FG%23');
  });

  it('shows a chord diagram preview while hovering a chord', async () => {
    const user = userEvent.setup();
    renderBody(BODY);

    const link = screen.getByRole('link', { name: 'Em' });
    await user.hover(link);

    const tip = await screen.findByRole('tooltip');
    expect(tip).toHaveTextContent('Em');
    expect(
      within(tip).getByRole('img', { name: /E Minor chord on guitar/ }),
    ).toBeInTheDocument();

    await user.unhover(link);
    // The popover waits ~200 ms before closing so the pointer can move into it
    // (its piano inversions are clickable).
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('accepts CRLF bodies without misaligning chords', () => {
    renderBody('G   Em\r\nHello\r\n');
    expect(screen.getByRole('link', { name: 'Em' })).toHaveAttribute('href', '/chord/E/minor');
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('shows a placeholder when the body is empty', () => {
    renderBody('   ');
    expect(screen.getByText('This song has no body yet.')).toBeInTheDocument();
  });
});

describe('SongBody — tapping a chord on a touch screen', () => {
  const originalMatchMedia = window.matchMedia;

  function mockPointer(coarse: boolean) {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: (query: string) => ({
        matches: coarse && query.includes('coarse'),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });
  }

  function renderWithRoute() {
    return render(
      <Provider store={createAppStore()}>
        <MemoryRouter initialEntries={['/song/x']}>
          <Routes>
            <Route path="/song/x" element={<SongBody body={BODY} />} />
            <Route path="/chord/:key/:suffix" element={<p>chord page</p>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );
  }

  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: originalMatchMedia,
    });
  });

  it('shows the diagram in place and does NOT leave the song', async () => {
    mockPointer(true);
    const user = userEvent.setup();
    renderWithRoute();

    await user.click(screen.getByRole('link', { name: 'Em' }));

    const tip = await screen.findByRole('tooltip');
    expect(within(tip).getByRole('img', { name: /E Minor chord on guitar/ })).toBeInTheDocument();
    expect(screen.queryByText('chord page')).not.toBeInTheDocument();
    expect(screen.getByText('Como el ciervo busca por las aguas,')).toBeInTheDocument();
  });

  it('a mouse click on a desktop still opens the chord page', async () => {
    mockPointer(false);
    const user = userEvent.setup();
    renderWithRoute();

    await user.click(screen.getByRole('link', { name: 'Em' }));

    expect(await screen.findByText('chord page')).toBeInTheDocument();
  });
});

describe('SongBody — chord databases still loading', () => {
  it('re-resolves the suffixes when the databases finish loading', () => {
    // App boot: the chord databases are not loaded when the body first renders.
    setChordDatabases({
      guitar: {} as never,
      piano: {} as never,
      ukulele: {} as never,
    });
    const store = createAppStore();
    try {
      render(
        <Provider store={store}>
          <MemoryRouter>
            <SongBody body={'Am   G\nletra'} />
          </MemoryRouter>
        </Provider>,
      );
      // With no database every suffix falls back to "major" — which is what
      // left "Am" opening the A major diagram in the body popover.
      expect(screen.getByRole('link', { name: 'Am' })).toHaveAttribute('href', '/chord/A/major');

      // loadChordDatabases() finishes and dispatches bumpDataEpoch().
      setChordDatabases({
        guitar: guitarChords as never,
        piano: pianoChords as never,
        ukulele: ukuleleChords as never,
      });
      act(() => {
        store.dispatch(bumpDataEpoch());
      });

      expect(screen.getByRole('link', { name: 'Am' })).toHaveAttribute('href', '/chord/A/minor');
      expect(screen.getByRole('link', { name: 'G' })).toHaveAttribute('href', '/chord/G/major');
    } finally {
      setChordDatabases({
        guitar: guitarChords as never,
        piano: pianoChords as never,
        ukulele: ukuleleChords as never,
      });
    }
  });
});
