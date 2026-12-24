import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HomePage } from '../pages/HomePage';

const mocks = vi.hoisted(() => ({ songs: [] as any[] }));

vi.mock('../hooks/usePublishedCatalog', () => ({
  usePublishedCatalog: () => ({ songs: mocks.songs, loading: false }),
}));

function song(id: string, title: string, artist: string, key = '') {
  return { id, title, artist, key };
}

function renderPage() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );
}

describe('HomePage — the songbook', () => {
  beforeEach(() => {
    mocks.songs = [
      song('a-quien-ire', 'A quién iré', 'Luis Enrrique Espinosa', 'D'),
      song('alfa', 'Alfa', 'Marcos Witt', 'G'),
      song('beta', 'Beta', 'Marcos Witt'),
    ];
  });

  it('shows the Songs and Artists sections', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Songs', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Songs', level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Artists', level: 2 })).toBeInTheDocument();
  });

  it('links each song to its page and offers all songs', () => {
    renderPage();

    expect(screen.getByRole('link', { name: /A quién iré/ })).toHaveAttribute(
      'href',
      '/song/a-quien-ire',
    );
    expect(screen.getByRole('link', { name: 'All 3 songs →' })).toHaveAttribute('href', '/songs');
  });

  it('lists the artists alphabetically with their song counts', () => {
    renderPage();

    // Artist chips are the only links to /songs?q=… (song cards also mention
    // the artist, so query the hrefs rather than the accessible names).
    const chips = [...document.querySelectorAll('a[href^="/songs?q="]')].map((a) =>
      a.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(chips).toEqual(['Luis Enrrique Espinosa1', 'Marcos Witt2']);
  });

  it('links an artist to the songs filtered by that artist', () => {
    renderPage();

    const chip = document.querySelector('a[href="/songs?q=Marcos%20Witt"]');
    expect(chip).toBeTruthy();
    expect(chip).toHaveTextContent('Marcos Witt');
  });

  it('shows empty states with no songs', () => {
    mocks.songs = [];
    renderPage();

    expect(screen.getByText('No songs yet.')).toBeInTheDocument();
    expect(screen.getByText('No artists yet.')).toBeInTheDocument();
  });
});
