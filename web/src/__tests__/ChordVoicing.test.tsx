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

  it('moves the marked keys when changing inversion', async () => {
    const user = userEvent.setup();
    renderPiano();

    const dots = () =>
      Array.from(document.querySelectorAll('svg circle')).map((c) => c.getAttribute('cx')).sort();
    const before = dots();
    expect(before).toHaveLength(3);

    await user.click(screen.getByRole('button', { name: 'Next inversion' }));
    const after = dots();
    expect(after).toHaveLength(3);
    expect(after).not.toEqual(before);
  });

  it('cycles the fingering positions for guitar', async () => {
    const user = userEvent.setup();
    render(
      <Provider store={createAppStore()}>
        <ChordVoicing chordKey="E" suffix="major" instrument="guitar" label="E" />
      </Provider>,
    );

    expect(screen.getByText(/^1 of \d+$/)).toBeInTheDocument();
    const first = screen.getByRole('img', { name: /E Major chord on guitar/ }).getAttribute('aria-label');

    await user.click(screen.getByRole('button', { name: 'Next position' }));

    expect(screen.getByText(/^2 of \d+$/)).toBeInTheDocument();
    const second = screen.getByRole('img', { name: /E Major chord on guitar/ }).getAttribute('aria-label');
    expect(second).not.toBe(first);
  });

  it('draws the guitar diagram in plain black and white', () => {
    render(
      <Provider store={createAppStore()}>
        <ChordVoicing chordKey="E" suffix="major" instrument="guitar" label="E" />
      </Provider>,
    );

    const svg = screen.getByRole('img', { name: /E Major chord on guitar/ });
    expect(svg.innerHTML).not.toMatch(/indigo/);
    expect(svg.querySelector('rect')?.getAttribute('class')).toContain('fill-white');
  });
});
