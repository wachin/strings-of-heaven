import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createAppStore, switchInstrument } from '@shared/store';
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
  it('shows every position inline instead of the chord-page link', () => {
    const { container } = renderPage();

    // C Major on guitar has four fingerings; the main diagram is the first.
    const buttons = screen.getAllByRole('button', { name: /Show voicing/ });
    expect(buttons).toHaveLength(4);
    expect(screen.getAllByRole('img', { name: /C Major chord on guitar/ })).toHaveLength(5);

    expect(screen.getByText('All positions of C Major')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /All positions of C Major/ })).toBeNull();
    // Guitar and ukulele diagrams are half the card's width.
    expect(container.querySelector('.w-1\\/2')).not.toBeNull();
  });

  it('switches the main diagram to the position chosen in the grid', () => {
    renderPage();

    const buttons = screen.getAllByRole('button', { name: /Show voicing/ });
    expect(buttons[0]).toHaveAttribute('aria-pressed', 'true');
    const main = () => screen.getAllByRole('img', { name: /C Major chord on guitar/ })[0];
    const secondLabel = buttons[1].querySelector('svg')!.getAttribute('aria-label')!;

    fireEvent.click(buttons[1]);

    expect(buttons[1]).toHaveAttribute('aria-pressed', 'true');
    expect(buttons[0]).toHaveAttribute('aria-pressed', 'false');
    expect(main()).toHaveAttribute('aria-label', secondLabel);
  });

  it('keeps piano at its original size and shows no position grid', () => {
    const store = createAppStore();
    store.dispatch(switchInstrument('piano'));
    const { container } = render(
      <Provider store={store}>
        <MemoryRouter>
          <ChordsPage />
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getAllByRole('img', { name: /C Major chord on piano/ })).toHaveLength(1);
    expect(screen.queryByRole('button', { name: /Show voicing/ })).toBeNull();
    expect(container.querySelector('.w-1\\/2')).toBeNull();
  });
});
