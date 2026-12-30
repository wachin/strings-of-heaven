import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { createAppStore } from '@shared/store';
import { SongControls } from '../components/SongControls';

function renderControls() {
  return render(
    <Provider store={createAppStore()}>
      <SongControls />
    </Provider>,
  );
}

const value = (label: string) => screen.getByText(label);

describe('SongControls', () => {
  it('starts at 0 semitones, 0% scroll and sharps', () => {
    renderControls();
    expect(screen.getByRole('group', { name: 'Transpose, auto-scroll and accidentals' })).toBeInTheDocument();
    expect(value('0')).toBeInTheDocument();
    expect(value('0%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show flats (♭)' })).toHaveTextContent('♯');
    expect(screen.getByRole('button', { name: 'Down one semitone' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Slower scroll' })).toBeDisabled();
  });

  it('moves the transposition in semitones and stops at ±7', async () => {
    const user = userEvent.setup();
    renderControls();
    const up = screen.getByRole('button', { name: 'Up one semitone' });
    const down = screen.getByRole('button', { name: 'Down one semitone' });

    await user.click(up);
    await user.click(up);
    expect(value('+2')).toBeInTheDocument();

    for (let i = 0; i < 8; i++) await user.click(up);
    expect(value('+7')).toBeInTheDocument();
    expect(up).toBeDisabled();

    for (let i = 0; i < 14; i++) await user.click(down);
    expect(value('-7')).toBeInTheDocument();
    expect(down).toBeDisabled();
  });

  it('moves the scroll speed in steps of 1% and stops at 0 and 99', async () => {
    const user = userEvent.setup();
    renderControls();
    const faster = screen.getByRole('button', { name: 'Faster scroll' });
    const slower = screen.getByRole('button', { name: 'Slower scroll' });

    // The first click is 1% — a slow scroll to read and play along.
    await user.click(faster);
    expect(value('1%')).toBeInTheDocument();
    await user.click(faster);
    expect(value('2%')).toBeInTheDocument();

    for (let i = 0; i < 100; i++) await user.click(faster);
    expect(value('99%')).toBeInTheDocument();
    expect(faster).toBeDisabled();

    for (let i = 0; i < 105; i++) await user.click(slower);
    expect(value('0%')).toBeInTheDocument();
    expect(slower).toBeDisabled();
  });

  it('switches between flat and sharp notation', async () => {
    const user = userEvent.setup();
    renderControls();

    // Default: sharps; clicking switches to flats.
    const sharp = screen.getByRole('button', { name: 'Show flats (♭)' });
    await user.click(sharp);
    expect(screen.getByRole('button', { name: 'Show sharps (♯)' })).toHaveTextContent('♭');
  });
});

describe('SongControls — pause / resume', () => {
  it('pauses and resumes with the chevron button, keeping the speed', async () => {
    const user = userEvent.setup();
    renderControls();

    // At 0% there is nothing to pause.
    expect(screen.getByRole('button', { name: 'Pause scrolling' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Faster scroll' }));
    expect(value('1%')).toBeInTheDocument();
    const pause = screen.getByRole('button', { name: 'Pause scrolling' });
    expect(pause).toBeEnabled();

    await user.click(pause);
    const resume = screen.getByRole('button', { name: 'Resume scrolling' });
    expect(resume).toHaveAttribute('aria-pressed', 'true');
    expect(value('1%')).toBeInTheDocument();

    await user.click(resume);
    expect(screen.getByRole('button', { name: 'Pause scrolling' })).toHaveAttribute('aria-pressed', 'false');
    expect(value('1%')).toBeInTheDocument();
  });

  it('clears the pause when the speed drops to 0%', async () => {
    const user = userEvent.setup();
    renderControls();
    await user.click(screen.getByRole('button', { name: 'Faster scroll' }));
    await user.click(screen.getByRole('button', { name: 'Pause scrolling' }));
    expect(screen.getByRole('button', { name: 'Resume scrolling' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Slower scroll' }));
    expect(value('0%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pause scrolling' })).toBeDisabled();
  });
});
