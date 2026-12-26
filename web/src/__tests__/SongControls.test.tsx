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
  it('starts at 0 semitones, 0% scroll and flats', () => {
    renderControls();
    expect(screen.getByRole('group', { name: 'Transpose, auto-scroll and accidentals' })).toBeInTheDocument();
    expect(value('0')).toBeInTheDocument();
    expect(value('0%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show sharps (♯)' })).toHaveTextContent('♭');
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

  it('moves the scroll speed in steps of 10% and stops at 0 and 100', async () => {
    const user = userEvent.setup();
    renderControls();
    const faster = screen.getByRole('button', { name: 'Faster scroll' });
    const slower = screen.getByRole('button', { name: 'Slower scroll' });

    await user.click(faster);
    expect(value('10%')).toBeInTheDocument();
    await user.click(faster);
    expect(value('20%')).toBeInTheDocument();

    for (let i = 0; i < 10; i++) await user.click(faster);
    expect(value('100%')).toBeInTheDocument();
    expect(faster).toBeDisabled();

    for (let i = 0; i < 12; i++) await user.click(slower);
    expect(value('0%')).toBeInTheDocument();
    expect(slower).toBeDisabled();
  });

  it('switches between flat and sharp notation', async () => {
    const user = userEvent.setup();
    renderControls();

    const flat = screen.getByRole('button', { name: 'Show sharps (♯)' });
    await user.click(flat);
    expect(screen.getByRole('button', { name: 'Show flats (♭)' })).toHaveTextContent('♯');
  });
});
