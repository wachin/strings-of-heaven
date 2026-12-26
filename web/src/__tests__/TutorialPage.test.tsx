import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { I18nProvider } from '../i18n';
import { TutorialPage } from '../pages/TutorialPage';

// In CI GITHUB_REPOSITORY is set, so Vite's BASE_URL is /strings-of-heaven/.
const BASE = import.meta.env.BASE_URL;

beforeEach(() => {
  // jsdom does not implement scrolling and logs an error otherwise.
  window.scrollTo = vi.fn();
});

function renderTutorial() {
  return render(
    <I18nProvider>
      <TutorialPage />
    </I18nProvider>,
  );
}

describe('TutorialPage', () => {
  it('renders the English piano tutorial with the images under tutorial-piano/en/', () => {
    renderTutorial();

    expect(
      screen.getByRole('heading', { name: 'Piano tutorial for worship' }),
    ).toBeInTheDocument();
    const images = document.querySelectorAll('.tutorial img');
    expect(images.length).toBe(20);
    expect(images[0].getAttribute('src')).toBe(`${BASE}tutorial-piano/en/Dedos-mano-derecha.png`);
    // The three chord charts keep their monospace layout.
    expect(document.querySelectorAll('.tutorial pre').length).toBe(3);
    expect(document.title).toBe('Piano tutorial — Strings Of Heaven');
  });

  it('renders the Spanish tutorial and its images when the page is in Spanish', () => {
    localStorage.setItem('soh.language', 'es');
    renderTutorial();

    expect(
      screen.getByRole('heading', { name: 'Tutorial de piano para alabanzas' }),
    ).toBeInTheDocument();
    expect(document.querySelector('.tutorial img')?.getAttribute('src')).toBe(
      `${BASE}tutorial-piano/Dedos-mano-derecha.png`,
    );
    expect(document.title).toBe('Tutorial de piano — Strings Of Heaven');
    localStorage.removeItem('soh.language');
  });
});
