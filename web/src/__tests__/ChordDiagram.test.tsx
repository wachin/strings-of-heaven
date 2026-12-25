import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { createAppStore } from '@shared/store';
import { ChordDiagram } from '../components/ChordDiagram';
import { InstrumentToggle } from '../components/InstrumentToggle';
import { GuitarChordDiagram } from '../components/GuitarChordDiagram';

describe('ChordDiagram', () => {
  it('renders a guitar diagram with a descriptive aria-label', () => {
    render(
      <Provider store={createAppStore()}>
        <ChordDiagram chordKey="C" suffix="major" />
      </Provider>,
    );
    expect(screen.getByRole('img', { name: /C Major chord on guitar.*x32010/ })).toBeInTheDocument();
  });

  it('renders a piano diagram after switching instrument', async () => {
    const user = userEvent.setup();
    render(
      <Provider store={createAppStore()}>
        <InstrumentToggle />
        <ChordDiagram chordKey="C" suffix="major" />
      </Provider>,
    );
    await user.click(screen.getByRole('button', { name: 'Piano' }));
    expect(
      screen.getByRole('img', { name: /C Major chord on piano: press C, E, G/ }),
    ).toBeInTheDocument();
  });

  it('renders a ukulele diagram with 4 strings data', async () => {
    const user = userEvent.setup();
    render(
      <Provider store={createAppStore()}>
        <InstrumentToggle />
        <ChordDiagram chordKey="C" suffix="major" />
      </Provider>,
    );
    await user.click(screen.getByRole('button', { name: 'Ukulele' }));
    expect(
      screen.getByRole('img', { name: /C Major chord on ukulele.*0003/ }),
    ).toBeInTheDocument();
  });
});

describe('InstrumentToggle', () => {
  it('switches instruments and maps equivalent suffixes', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    render(
      <Provider store={store}>
        <InstrumentToggle />
      </Provider>,
    );
    const pianoButton = screen.getByRole('button', { name: 'Piano' });
    expect(pianoButton).toHaveAttribute('aria-pressed', 'false');
    await user.click(pianoButton);
    expect(store.getState().ui.instrument).toBe('piano');
    expect(store.getState().chords.selectedSuffix).toBe('major');
  });
});
describe('GuitarChordDiagram — fret position marker', () => {
  it('shows only the fret number when the chord starts above the first fret', () => {
    const { container } = render(
      <GuitarChordDiagram
        position={{ frets: [4, 6, 6, 4, 4, 4], fingers: [1, 3, 3, 1, 1, 1], baseFret: 4, barres: [4] }}
        label="G#m"
      />,
    );
    expect(container.querySelector('text[font-size="16"]')?.textContent).toBe('4');
    // No "4fr" and no localized words — just the number, like Ultimate Guitar.
    expect(container.textContent).not.toContain('fr');
    expect(container.textContent).not.toMatch(/traste/i);
  });

  it('shows no marker on an open-position chord', () => {
    const { container } = render(
      <GuitarChordDiagram
        position={{ frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0], baseFret: 1, barres: [] }}
        label="C"
      />,
    );
    expect(container.querySelector('text[font-size="16"]')).toBeNull();
  });
});
