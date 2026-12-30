import { describe, expect, it, vi } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createAppStore, setStuck } from '@shared/store';
import { I18nProvider } from '../i18n';
import App from '../App';

// Keep tests offline (the published-catalog hook queries Supabase).
vi.mock('../supabase/moderation', () => ({
  fetchApprovedSubmissions: async () => [],
  fetchMyRole: async () => 'contributor',
  signInWithEmail: async () => {},
  signOutNow: async () => {},
}));

function renderApp(path = '/') {
  return render(
    <Provider store={createAppStore()}>
      <I18nProvider>
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>
      </I18nProvider>
    </Provider>,
  );
}

describe('Header', () => {
  it('keeps only Home, Songs and Submit in the desktop navigation', () => {
    renderApp();
    const nav = screen.getByRole('navigation', { name: 'Main' });

    expect(within(nav).getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Songs' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Submit' })).toBeInTheDocument();
    // Explore, Scales and Theory moved to the footer and the phone menu.
    expect(within(nav).queryByRole('link', { name: 'Explore' })).not.toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: 'Scales' })).not.toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: 'Theory' })).not.toBeInTheDocument();
  });

  it('links the piano tutorial from the Discover footer', () => {
    renderApp();
    const nav = screen.getByRole('navigation', { name: 'Discover' });
    expect(within(nav).getByRole('link', { name: 'Piano tutorial' })).toHaveAttribute(
      'href',
      '/tutorial',
    );
  });

  it('names the Explore link "Chord library" in the footer', () => {
    renderApp();
    const nav = screen.getByRole('navigation', { name: 'Discover' });
    expect(within(nav).getByRole('link', { name: 'Chord library' })).toHaveAttribute(
      'href',
      '/explore',
    );
  });

  it('opens the music tools menu with the chord library and the chord explorer', async () => {
    const user = userEvent.setup();
    renderApp();
    const nav = screen.getByRole('navigation', { name: 'Main' });
    const tools = within(nav).getByRole('button', { name: 'Music tools' });
    expect(tools).toHaveAttribute('aria-expanded', 'false');

    await user.click(tools);

    const menu = document.getElementById('music-tools-menu') as HTMLElement;
    expect(tools).toHaveAttribute('aria-expanded', 'true');
    expect(within(menu).getByRole('link', { name: 'Chord library' })).toHaveAttribute(
      'href',
      '/explore',
    );
    expect(
      within(menu).getByRole('link', { name: 'Every chord. Three instruments.' }),
    ).toHaveAttribute('href', '/chords');
    expect(within(menu).getByRole('link', { name: 'Piano tutorial' })).toHaveAttribute(
      'href',
      '/tutorial',
    );

    await user.keyboard('{Escape}');
    expect(tools).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById('music-tools-menu')).toBeNull();
  });

  it('closes the music tools menu after opening the chord library', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: 'Music tools' }));
    const menu = document.getElementById('music-tools-menu') as HTMLElement;

    await user.click(within(menu).getByRole('link', { name: 'Chord library' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Chord library' })).toBeInTheDocument();
    expect(document.getElementById('music-tools-menu')).toBeNull();
  });

  it('shows the brand favicon in the header', () => {
    renderApp();
    const icon = document.querySelector('header img');
    expect(icon?.getAttribute('src')).toMatch(/favicon\.svg$/);
  });

  it('opens the phone menu with every section, the account, the language and the theme', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole('button', { name: 'Menu' }));

    const menu = document.getElementById('mobile-menu') as HTMLElement;
    for (const label of ['Home', 'Songs', 'Submit', 'Scales', 'Theory']) {
      expect(within(menu).getByRole('link', { name: label })).toBeInTheDocument();
    }
    // Explore is not repeated: the right-hand tools column has the library.
    expect(within(menu).queryByRole('link', { name: 'Explore' })).not.toBeInTheDocument();
    expect(within(menu).getByRole('link', { name: 'Chord library' })).toHaveAttribute(
      'href',
      '/explore',
    );
    expect(within(menu).getByRole('link', { name: 'Every chord' })).toHaveAttribute(
      'href',
      '/chords',
    );
    expect(within(menu).getByRole('link', { name: 'Piano tutorial' })).toHaveAttribute(
      'href',
      '/tutorial',
    );
    expect(within(menu).getByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    expect(within(menu).getByRole('button', { name: 'Change language' })).toBeInTheDocument();
    // The theme toggle is not in the menu: it lives under the ≡ button.
    expect(within(menu).queryByRole('button', { name: /Switch to dark mode/ })).toBeNull();
    const mobileTheme = document.getElementById('mobile-theme') as HTMLElement;
    expect(mobileTheme).not.toBeNull();
    expect(menu.contains(mobileTheme)).toBe(false);
    // It floats in the content's top padding, outside the header row.
    expect(mobileTheme.closest('header')).toBeNull();
    expect(mobileTheme.closest('main')).not.toBeNull();
    expect(
      within(mobileTheme).getByRole('button', { name: 'Switch to dark mode' }),
    ).toBeInTheDocument();
  });

  it('changes the theme from the mobile button under the ≡ too', async () => {
    const user = userEvent.setup();
    renderApp();
    const mobileTheme = document.getElementById('mobile-theme') as HTMLElement;
    const moon = within(mobileTheme).getByRole('button', { name: 'Switch to dark mode' });

    await user.click(moon);

    expect(
      within(mobileTheme).getByRole('button', { name: 'Switch to light mode' }),
    ).toBeInTheDocument();
  });

  it('translates the tools menu, its phone column and the footer into Spanish', async () => {
    localStorage.setItem('soh.language', 'es');
    try {
      const user = userEvent.setup();
      renderApp();

      const nav = screen.getByRole('navigation', { name: 'Principal' });
      const tools = within(nav).getByRole('button', { name: 'Herramientas para músicos' });
      await user.click(tools);
      const menu = document.getElementById('music-tools-menu') as HTMLElement;
      expect(within(menu).getByRole('link', { name: 'Biblioteca de acordes' })).toHaveAttribute(
        'href',
        '/explore',
      );
      expect(
        within(menu).getByRole('link', { name: 'Cada acorde. Tres instrumentos.' }),
      ).toHaveAttribute('href', '/chords');
      expect(within(menu).getByRole('link', { name: 'Tutorial de piano' })).toHaveAttribute(
        'href',
        '/tutorial',
      );

      const footer = screen.getByRole('navigation', { name: 'Descubre' });
      expect(within(footer).getByRole('link', { name: 'Biblioteca de acordes' })).toHaveAttribute(
        'href',
        '/explore',
      );

      await user.keyboard('{Escape}');
      await user.click(screen.getByRole('button', { name: 'Menú' }));
      const mobile = document.getElementById('mobile-menu') as HTMLElement;
      expect(within(mobile).getByRole('link', { name: 'Biblioteca de acordes' })).toHaveAttribute(
        'href',
        '/explore',
      );
      expect(within(mobile).getByRole('link', { name: 'Cada acorde' })).toHaveAttribute(
        'href',
        '/chords',
      );
      expect(within(mobile).getByRole('link', { name: 'Tutorial de piano' })).toHaveAttribute(
        'href',
        '/tutorial',
      );
    } finally {
      localStorage.removeItem('soh.language');
    }
  });

  it('switches the theme between the sun and the moon icons', async () => {
    const user = userEvent.setup();
    renderApp();

    // The store starts in light mode, so the button offers to switch to dark.
    const nav = screen.getByRole('navigation', { name: 'Main' });
    const moon = within(nav).getByRole('button', { name: 'Switch to dark mode' });
    await user.click(moon);

    expect(within(nav).getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument();
  });

  it('searches songs from the header box', async () => {
    const user = userEvent.setup();
    renderApp();

    const box = screen.getByRole('searchbox', { name: 'Search songs' });
    await user.type(box, 'zombie');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    const boxes = screen.getAllByRole('searchbox', { name: 'Search songs' });
    expect(boxes.some((el) => (el as HTMLInputElement).value === 'zombie')).toBe(true);
    expect(screen.getByRole('heading', { level: 1, name: 'Songs' })).toBeInTheDocument();
  });
});

describe('Footer credit', () => {
  it('names the author, the year and links chords-db to its GitHub repo', () => {
    renderApp();

    const link = screen.getByRole('link', { name: 'chords-db' });
    expect(link).toHaveAttribute('href', 'https://github.com/tombatossals/chords-db');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');

    const repo = screen.getByRole('link', { name: 'Source code on GitHub' });
    expect(repo).toHaveAttribute('href', 'https://github.com/wachin/strings-of-heaven');
    expect(repo).toHaveAttribute('target', '_blank');
    expect(repo).toHaveAttribute('rel', 'noopener noreferrer');

    const bar = link.parentElement;
    expect(bar?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      '© 2027 Washington Indacochea Delgado · GPL-3.0 · Chord data from chords-db (MIT) · Source code on GitHub · Privacy & cookies',
    );
    expect(screen.getByRole('link', { name: 'Privacy & cookies' })).toHaveAttribute('href', '/privacy');
  });
});

describe('Footer social links', () => {
  it('links to the four profiles and the email address', () => {
    renderApp();

    const profiles: Record<string, string> = {
      X: 'https://x.com/wachin_id',
      Facebook: 'https://www.facebook.com/wachin.id',
      Instagram: 'https://www.instagram.com/washington_indacochea/',
      YouTube: 'https://www.youtube.com/@WashingtonIndacocheaDeldago',
    };
    for (const [name, href] of Object.entries(profiles)) {
      const link = screen.getByRole('link', { name });
      expect(link).toHaveAttribute('href', href);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }

    const email = screen.getByRole('link', { name: 'Email' });
    expect(email).toHaveAttribute('href', 'mailto:linuxfrontier@proton.me');
    expect(screen.getByRole('navigation', { name: 'Follow me' })).toBeInTheDocument();
  });
});

describe('Header — brand and song controls slot', () => {
  it('shows the icon without the name, with the name as a tooltip', () => {
    renderApp();
    const brand = screen.getByRole('link', { name: 'Strings of Heaven' });
    expect(brand).toHaveAttribute('title', 'Strings of Heaven');
    expect(brand.textContent).toBe('');
  });

  it('shows the search box on desktop as well', () => {
    renderApp();
    expect(screen.getByRole('searchbox', { name: 'Search songs' })).toBeInTheDocument();
  });

  it('replaces the search box with the song controls while they are stuck', () => {
    const store = createAppStore();
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByRole('searchbox', { name: 'Search songs' })).toBeInTheDocument();

    act(() => {
      store.dispatch(setStuck(true));
    });

    expect(screen.queryByRole('searchbox', { name: 'Search songs' })).not.toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: 'Transpose, auto-scroll and accidentals' }),
    ).toBeInTheDocument();
  });
});
