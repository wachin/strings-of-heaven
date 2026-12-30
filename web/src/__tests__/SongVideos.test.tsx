import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { I18nProvider } from '../i18n';
import { SongVideos } from '../components/SongVideos';

function renderVideos(videos: string[]) {
  return render(
    <I18nProvider>
      <SongVideos videos={videos} />
    </I18nProvider>,
  );
}

describe('SongVideos', () => {
  it('renders nothing without videos or with only invalid links', () => {
    const { container } = renderVideos([]);
    expect(container).toBeEmptyDOMElement();

    const bad = renderVideos(['https://vimeo.com/1', 'not a link']);
    expect(bad.container).toBeEmptyDOMElement();
  });

  it('embeds one player per video, in order, with the watch link', () => {
    renderVideos([
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://youtu.be/9bZkp7q19f0',
    ]);

    const frames = screen.getAllByTitle(/YouTube video/);
    expect(frames).toHaveLength(2);
    expect(frames[0]).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0',
    );
    expect(frames[1]).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/9bZkp7q19f0?rel=0',
    );

    const links = screen.getAllByRole('link', { name: /Watch on YouTube/ });
    expect(links[0]).toHaveAttribute('href', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(links[0]).toHaveAttribute('target', '_blank');
    expect(screen.getByText('Videos')).toBeInTheDocument();
  });

  it('uses the singular heading for one video and caps at three', () => {
    const { unmount } = renderVideos(['https://www.youtube.com/shorts/aaaaaaaaaaa']);
    expect(screen.getByText('Video')).toBeInTheDocument();
    expect(screen.getAllByTitle(/YouTube video/)).toHaveLength(1);
    unmount();

    renderVideos([
      'aaaaaaaaaaa',
      'bbbbbbbbbbb',
      'ccccccccccc',
      'ddddddddddd',
    ]);
    expect(screen.getAllByTitle(/YouTube video/)).toHaveLength(3);
  });

  it('speaks Spanish in the Spanish UI', () => {
    localStorage.setItem('soh.language', 'es');
    renderVideos(['https://www.youtube.com/watch?v=dQw4w9WgXcQ']);
    expect(screen.getByText('Video')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ver en YouTube/ })).toBeInTheDocument();
    expect(screen.getByTitle('Reproductor de YouTube 1')).toBeInTheDocument();
    localStorage.removeItem('soh.language');
  });
});
