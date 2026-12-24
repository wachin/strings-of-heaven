import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { createAppStore } from '@shared/store';
import type { Instrument } from '@shared/types';
import { ChordsPanel } from '../components/ChordsPanel';

function Harness({ body }: { body: string }) {
  const [instrument, setInstrument] = useState<Instrument>('guitar');
  return (
    <Provider store={createAppStore()}>
      <ChordsPanel body={body} instrument={instrument} onInstrumentChange={setInstrument} />
    </Provider>
  );
}

const BODY = `[Verse 1]
G               Em
Como el ciervo busca por las aguas,
      C      G         C    D
así clama mi alma por ti Señor.`;

describe('ChordsPanel', () => {
  it('lists every unique chord of the body with its diagram', () => {
    render(<Harness body={BODY} />);

    // G, Em, C and D — G and C appear twice in the body but once in the panel.
    const diagrams = screen.getAllByRole('img');
    expect(diagrams).toHaveLength(4);
    expect(diagrams[0]).toHaveAttribute('aria-label', expect.stringContaining('G Major chord on guitar'));
    // The labels carry the full chord name in their title; "G" alone also
    // appears in the fretboard drawing (string names), so query the title.
    expect(screen.getByTitle('G Major')).toBeInTheDocument();
    expect(screen.getByTitle('E Minor')).toBeInTheDocument();
    expect(screen.getByTitle('C Major')).toBeInTheDocument();
    expect(screen.getByTitle('D Major')).toBeInTheDocument();
  });

  it('has Guitar selected first and three instrument tabs', () => {
    render(<Harness body={BODY} />);

    expect(screen.getByRole('tab', { name: 'Guitar' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Ukulele' })).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('tab', { name: 'Piano' })).toHaveAttribute('aria-selected', 'false');
  });

  it('switches to ukulele diagrams', async () => {
    const user = userEvent.setup();
    render(<Harness body={BODY} />);

    await user.click(screen.getByRole('tab', { name: 'Ukulele' }));

    expect(screen.getByRole('tab', { name: 'Ukulele' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('img', { name: /G Major chord on ukulele/ })).toBeInTheDocument();
  });

  it('switches to piano diagrams', async () => {
    const user = userEvent.setup();
    render(<Harness body={BODY} />);

    await user.click(screen.getByRole('tab', { name: 'Piano' }));

    expect(screen.getByRole('tab', { name: 'Piano' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('img', { name: /G Major chord on piano/ })).toBeInTheDocument();
  });

  it('says so when the body has no chords', () => {
    render(<Harness body="[Verse]\nJust lyrics, no chords" />);
    expect(screen.getByText('No chords found in this song.')).toBeInTheDocument();
  });
});
