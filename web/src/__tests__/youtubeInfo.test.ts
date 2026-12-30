import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  fetchYouTubeInfo,
  youtubeAvatarUrl,
  youtubeOEmbedUrl,
} from '../lib/youtubeInfo';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('youtubeInfo', () => {
  it('builds the oEmbed URL for a video', () => {
    expect(youtubeOEmbedUrl('abc12345678')).toBe(
      'https://www.youtube.com/oembed?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3Dabc12345678&format=json',
    );
  });

  it('reads the title, the channel and its page', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            title: 'Renuévame',
            author_name: 'Marcos Witt',
            author_url: 'https://www.youtube.com/@MarcosWitt',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    await expect(fetchYouTubeInfo('abc12345678')).resolves.toEqual({
      title: 'Renuévame',
      author: 'Marcos Witt',
      authorUrl: 'https://www.youtube.com/@MarcosWitt',
    });
  });

  it('returns null when YouTube does not answer or the response is not usable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('nope', { status: 404 })));
    await expect(fetchYouTubeInfo('abc12345678')).resolves.toBeNull();

    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    await expect(fetchYouTubeInfo('abc12345678')).resolves.toBeNull();

    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 200 })));
    await expect(fetchYouTubeInfo('abc12345678')).resolves.toBeNull();
  });

  it('maps a YouTube channel page to unavatar and rejects anything else', () => {
    expect(youtubeAvatarUrl('https://www.youtube.com/@Bellissima893')).toBe(
      'https://unavatar.io/youtube/@Bellissima893',
    );
    expect(youtubeAvatarUrl('https://www.youtube.com/channel/UC123abcXYZ_')).toBe(
      'https://unavatar.io/youtube/UC123abcXYZ_',
    );
    expect(youtubeAvatarUrl('https://www.youtube.com/user/SomeName')).toBe(
      'https://unavatar.io/youtube/SomeName',
    );
    expect(youtubeAvatarUrl('https://www.youtube.com/c/SomeName')).toBe(
      'https://unavatar.io/youtube/SomeName',
    );

    expect(youtubeAvatarUrl('https://evil.example/@Bellissima893')).toBeNull();
    expect(youtubeAvatarUrl('https://www.youtube.com/embed/abc')).toBeNull();
    expect(youtubeAvatarUrl('')).toBeNull();
  });
});
