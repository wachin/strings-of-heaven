import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { createAppStore } from '@shared/store';
import { ChordVoicing } from '../components/ChordVoicing';

function renderPiano() {
  return render(
    <Provider store={createAppStore()}>
      <ChordVoicing chordKey="E" suffix="major" instrument="piano" label="E" />
    </Provider>,
  );
}

describe('ChordVoicing — piano inversions', () => {
  it('starts on the root position with the chord-site label', () => {
    renderPiano();

    expect(screen.getByTitle('E Major')).toHaveTextContent('E');
    expect(screen.getByRole('img', { name: 'E chord on piano: press E, G#, B' })).toBeInTheDocument();
    expect(screen.getByText('Root')).toBeInTheDocument();
  });

  it('walks through the inversions and shows the bass in the name', async () => {
    const user = userEvent.setup();
    renderPiano();

    await user.click(screen.getByRole('button', { name: 'Next inversion' }));
    expect(screen.getByText('E/G#')).toBeInTheDocument();
    expect(screen.getByText('Inversion #1')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'E/G# chord on piano: press G#, B, E' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next inversion' }));
    expect(screen.getByText('E/B')).toBeInTheDocument();
    expect(screen.getByText('Inversion #2')).toBeInTheDocument();

    // Cycles back to the root
    await user.click(screen.getByRole('button', { name: 'Next inversion' }));
    expect(screen.getByText('Root')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'E chord on piano: press E, G#, B' })).toBeInTheDocument();
  });

  it('goes back with the previous button', async () => {
    const user = userEvent.setup();
    renderPiano();

    await user.click(screen.getByRole('button', { name: 'Previous inversion' }));
    expect(screen.getByText('Inversion #2')).toBeInTheDocument();
    expect(screen.getByText('E/B')).toBeInTheDocument();
  });

  it('does not show inversion controls for guitar', () => {
    render(
      <Provider store={createAppStore()}>
        <ChordVoicing chordKey="E" suffix="major" instrument="guitar" label="E" />
      </Provider>,
    );

    expect(screen.getByRole('img', { name: /E Major chord on guitar/ })).toBeInTheDocument();
    expect(screen.queryByText('Root')).not.toBeInTheDocument();
  });
});
