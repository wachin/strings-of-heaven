import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createAppStore } from '@shared/store';
import App from '../App';
import { I18nProvider } from '../i18n';
import { NOTICE_STORAGE_KEY } from '../components/PrivacyNotice';

vi.mock('../supabase/moderation', () => ({
  fetchApprovedSubmissions: async () => [],
  fetchMyRole: async () => 'contributor',
  signInWithEmail: async () => {},
  signOutNow: async () => {},
}));

function renderApp(path = '/') {
  return render(
    <Provider store={createAppStore()}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </Provider>,
  );
}

function renderAppInLanguage(lang: 'en' | 'es', path = '/') {
  window.localStorage.setItem('soh.language', lang);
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

describe('Privacy notice', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('appears on a first visit with the explanation, the link and the OK button', () => {
    renderApp();

    const notice = screen.getByRole('region', { name: 'Cookie and local storage notice' });
    expect(notice).toHaveTextContent(/no tracking cookies or analytics/i);
    // Same heading as MDHoriZon's panel: the box, title and thick rule are shared.
    expect(screen.getByRole('heading', { level: 2, name: 'Privacy and cookies' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'More information' })).toHaveAttribute('href', '/privacy');
    expect(screen.getByRole('button', { name: 'Got it' })).toBeInTheDocument();
  });

  it('disappears for good once dismissed', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole('button', { name: 'Got it' }));

    expect(screen.queryByRole('region', { name: 'Cookie and local storage notice' })).not.toBeInTheDocument();
    expect(window.localStorage.getItem(NOTICE_STORAGE_KEY)).toBe('1');

    // A second visit: the flag is stored, so it is not shown again.
    renderApp();
    expect(screen.queryByRole('region', { name: 'Cookie and local storage notice' })).not.toBeInTheDocument();
  });

  it('speaks the detected language (Spanish when the site is in Spanish)', () => {
    renderAppInLanguage('es');

    expect(screen.getByRole('region', { name: 'Aviso de cookies y almacenamiento local' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Privacidad y cookies' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Entendido' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Más información' })).toHaveAttribute('href', '/privacy');
  });

  it('starts the privacy page at the top when opened from the notice', async () => {
    const user = userEvent.setup();
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    renderApp();

    await user.click(screen.getByRole('link', { name: 'More information' }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Privacy and cookies' }),
    ).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalled();
    scrollTo.mockRestore();
  });

  it('does not cover the privacy page itself', () => {
    renderApp('/privacy');

    expect(screen.getByRole('heading', { level: 1, name: 'Privacy and cookies' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Cookie and local storage notice' })).not.toBeInTheDocument();
  });
});

describe('Privacy page', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('explains cookies, local storage and the community data in English', () => {
    renderApp('/privacy');

    expect(screen.getByRole('heading', { level: 1, name: 'Privacy and cookies' })).toBeInTheDocument();
    expect(screen.getByText(/sets no cookies of its own/i)).toBeInTheDocument();
    expect(screen.getByText(/block third-party content or cookies/i)).toBeInTheDocument();
    expect(screen.getByText(/What is stored on your device/i)).toBeInTheDocument();
    expect(screen.getByText(/What is sent when you sign in or submit a song/i)).toBeInTheDocument();
    expect(screen.getByText(/No analytics, no advertising/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'linuxfrontier@proton.me' })).toHaveAttribute(
      'href',
      'mailto:linuxfrontier@proton.me',
    );
  });

  it('is translated to Spanish', () => {
    renderAppInLanguage('es', '/privacy');

    expect(screen.getByRole('heading', { level: 1, name: 'Privacidad y cookies' })).toBeInTheDocument();
    expect(screen.getByText(/no usa cookies propias/i)).toBeInTheDocument();
    expect(screen.getByText(/bloquea el contenido o las cookies de terceros/i)).toBeInTheDocument();
    expect(screen.getByText(/Qué se guarda en tu dispositivo/i)).toBeInTheDocument();
  });
});
