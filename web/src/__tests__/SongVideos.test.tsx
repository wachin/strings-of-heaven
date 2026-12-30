import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from '../i18n';
import { SongVideos } from '../components/SongVideos';

// A stand-in for https://www.youtube.com/iframe_api: creates the iframe the
// real API creates and remembers the error callback so a test can fire it.
const mocks = vi.hoisted(() => ({
  players: [] as {
    videoId: string;
    onError?: (event: { data: number }) => void;
    onReady?: () => void;
  }[],
  played: [] as string[],
  info: { title: 'Renuévame', author: 'Marcos Witt', authorUrl: 'https://www.youtube.com/@MarcosWitt' } as {
    title: string;
    author: string;
    authorUrl: string;
  } | null,
}));

vi.mock('../lib/youtubeInfo', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/youtubeInfo')>();
  return { ...actual, fetchYouTubeInfo: async () => mocks.info };
});

vi.mock('../lib/youtubeApi', () => ({
  loadYouTubeApi: async () => ({
    Player: class {
      private readonly videoId: string;
      constructor(
        element: HTMLElement,
        options: {
          videoId: string;
          events?: {
            onError?: (event: { data: number }) => void;
            onReady?: () => void;
          };
        },
      ) {
        this.videoId = options.videoId;
        mocks.players.push({
          videoId: options.videoId,
          onError: options.events?.onError,
          onReady: options.events?.onReady,
        });
        const frame = document.createElement('iframe');
        frame.src = `https://www.youtube.com/embed/${options.videoId}?rel=0`;
        frame.title = 'YouTube video player';
        element.appendChild(frame);
      }
      playVideo() {
        mocks.played.push(this.videoId);
      }
      getVideoData() {
        // Like the real embed: the title is there, the channel is not.
        return { video_id: this.videoId, title: 'Título del reproductor', author: '' };
      }
      destroy() {}
    },
  }),
}));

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

  it('embeds one player per video, in order, with the watch link', async () => {
    renderVideos([
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://youtu.be/9bZkp7q19f0',
    ]);

    const frames = await screen.findAllByTitle(/YouTube video/);
    expect(frames).toHaveLength(2);
    expect(frames[0]).toHaveAttribute('src', 'https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0');
    expect(frames[1]).toHaveAttribute('src', 'https://www.youtube.com/embed/9bZkp7q19f0?rel=0');

    const links = screen.getAllByRole('link', { name: /Watch on YouTube/ });
    expect(links[0]).toHaveAttribute('href', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(links[0]).toHaveAttribute('target', '_blank');
    expect(screen.getByText('Videos')).toBeInTheDocument();
  });

  it('uses the singular heading for one video and caps at three', async () => {
    const { unmount } = renderVideos(['https://www.youtube.com/shorts/aaaaaaaaaaa']);
    expect(screen.getByText('Video')).toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByTitle(/YouTube video/)).toHaveLength(1));
    unmount();

    renderVideos(['aaaaaaaaaaa', 'bbbbbbbbbbb', 'ccccccccccc', 'ddddddddddd']);
    await waitFor(() => expect(screen.getAllByTitle(/YouTube video/)).toHaveLength(3));
  });

  it('shows the video thumbnail and plays it when the play button is pressed', async () => {
    mocks.players.length = 0;
    mocks.played.length = 0;
    const user = userEvent.setup();
    renderVideos(['https://www.youtube.com/watch?v=dQw4w9WgXcQ']);
    await screen.findByTitle(/YouTube video/);

    const play = screen.getByRole('button', { name: 'Play video' });
    expect(play.querySelector('img')).toHaveAttribute(
      'src',
      'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    );

    // The player is not ready yet: the press is remembered for its onReady.
    await user.click(play);
    expect(mocks.played).toEqual([]);

    act(() => {
      mocks.players[0].onReady?.();
    });

    expect(mocks.played).toEqual(['dQw4w9WgXcQ']);
    // The thumbnail is gone and the player is on show.
    expect(screen.queryByRole('button', { name: 'Play video' })).not.toBeInTheDocument();
  });

  it('shows the video title, channel and channel avatar from YouTube\'s oEmbed data', async () => {
    mocks.info = {
      title: 'Renuévame',
      author: 'Marcos Witt',
      authorUrl: 'https://www.youtube.com/@MarcosWitt',
    };
    renderVideos(['https://www.youtube.com/watch?v=dQw4w9WgXcQ']);
    await screen.findByTitle(/YouTube video/);

    expect(await screen.findByText('Renuévame')).toBeInTheDocument();
    expect(screen.getByText('Marcos Witt')).toBeInTheDocument();
    const avatar = screen.getByText('Marcos Witt').parentElement!.querySelector('img');
    expect(avatar).toHaveAttribute('src', 'https://unavatar.io/youtube/@MarcosWitt');
    // Still behind the play button: the player has not been started.
    expect(screen.getByRole('button', { name: 'Play video' })).toBeInTheDocument();
  });

  it('hides the channel avatar when it fails to load, keeping the channel name', async () => {
    mocks.info = {
      title: 'Renuévame',
      author: 'Marcos Witt',
      authorUrl: 'https://www.youtube.com/@MarcosWitt',
    };
    renderVideos(['https://www.youtube.com/watch?v=dQw4w9WgXcQ']);
    const author = await screen.findByText('Marcos Witt');
    const avatar = author.parentElement!.querySelector('img')!;

    fireEvent.error(avatar);

    expect(screen.getByText('Marcos Witt')).toBeInTheDocument();
    expect(author.parentElement!.querySelector('img')).toBeNull();
  });

  it('falls back to the player\'s own title when oEmbed does not answer', async () => {
    mocks.players.length = 0;
    mocks.info = null;
    renderVideos(['https://www.youtube.com/watch?v=dQw4w9WgXcQ']);
    await screen.findByTitle(/YouTube video/);

    act(() => {
      mocks.players[0].onReady?.();
    });

    expect(await screen.findByText('Título del reproductor')).toBeInTheDocument();
    mocks.info = {
      title: 'Renuévame',
      author: 'Marcos Witt',
      authorUrl: 'https://www.youtube.com/@MarcosWitt',
    };
  });

  it('plays at once when the player is already ready', async () => {
    mocks.players.length = 0;
    mocks.played.length = 0;
    const user = userEvent.setup();
    renderVideos(['https://www.youtube.com/watch?v=dQw4w9WgXcQ']);
    await screen.findByTitle(/YouTube video/);

    act(() => {
      mocks.players[0].onReady?.();
    });
    await user.click(screen.getByRole('button', { name: 'Play video' }));

    expect(mocks.played).toEqual(['dQw4w9WgXcQ']);
    expect(screen.queryByRole('button', { name: 'Play video' })).not.toBeInTheDocument();
  });

  it('shows a clean card when YouTube refuses to embed the video', async () => {
    mocks.players.length = 0;
    renderVideos(['https://www.youtube.com/watch?v=dQw4w9WgXcQ']);
    await screen.findByTitle(/YouTube video/);

    // The player reports an error (e.g. code 150 — the owner blocked embedding).
    act(() => {
      mocks.players[0].onError?.({ data: 150 });
    });

    expect(
      await screen.findByText('This video can only be played on YouTube or in the app'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Its owner does not allow it to be shown on other websites.'),
    ).toBeInTheDocument();
    // The player (and its iframe) is gone; the card's button opens YouTube.
    expect(screen.queryByTitle(/YouTube video/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Watch on YouTube/ })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    );
  });

  it('expands YouTube\'s own message with the error code', async () => {
    mocks.players.length = 0;
    const user = userEvent.setup();
    renderVideos(['https://www.youtube.com/watch?v=dQw4w9WgXcQ']);
    await screen.findByTitle(/YouTube video/);

    act(() => {
      mocks.players[0].onError?.({ data: 150 });
    });

    const toggle = await screen.findByRole('button', { name: /Show YouTube's message/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(/Playback on other websites has been disabled/)).not.toBeInTheDocument();

    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('YouTube error 150')).toBeInTheDocument();
    expect(
      screen.getByText('Playback on other websites has been disabled by the video owner.'),
    ).toBeInTheDocument();

    await user.click(toggle);
    expect(screen.queryByText('YouTube error 150')).not.toBeInTheDocument();
  });

  it('speaks Spanish in the Spanish UI, including the fallback card', async () => {
    const user = userEvent.setup();
    localStorage.setItem('soh.language', 'es');
    renderVideos(['https://www.youtube.com/watch?v=dQw4w9WgXcQ']);
    await screen.findByTitle(/YouTube video/);
    expect(screen.getByText('Video')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ver en YouTube/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reproducir video' })).toBeInTheDocument();

    act(() => {
      mocks.players[mocks.players.length - 1].onError?.({ data: 150 });
    });
    expect(
      await screen.findByText('Este video solo se puede reproducir en YouTube o en la app'),
    ).toBeInTheDocument();
    expect(screen.getByText('Su dueño no permite mostrarlo en otras páginas web.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Ver el mensaje de YouTube/ }));
    expect(screen.getByText('Error de YouTube 150')).toBeInTheDocument();
    expect(
      screen.getByText('La reproducción en otros sitios web ha sido deshabilitada por el propietario del video.'),
    ).toBeInTheDocument();
    localStorage.removeItem('soh.language');
  });
});
