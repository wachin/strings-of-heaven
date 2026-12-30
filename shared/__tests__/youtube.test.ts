import { youtubeEmbedUrl, youtubeVideoId, youtubeVideoIds, youtubeWatchUrl } from '../song/youtube';
import { emptySongDraft, validateSongDraft } from '../song/authoring';

describe('youtubeVideoId', () => {
  const id = 'dQw4w9WgXcQ';

  it('reads every usual YouTube link form', () => {
    for (const link of [
      `https://www.youtube.com/watch?v=${id}`,
      `https://youtube.com/watch?v=${id}&t=42s`,
      `https://m.youtube.com/watch?v=${id}`,
      `https://music.youtube.com/watch?v=${id}`,
      `https://youtu.be/${id}?si=abc`,
      `https://www.youtube.com/shorts/${id}`,
      `https://www.youtube.com/embed/${id}`,
      `https://www.youtube.com/live/${id}`,
      `youtube.com/watch?v=${id}`,
      id,
    ]) {
      expect(youtubeVideoId(link)).toBe(id);
    }
  });

  it('rejects anything that is not a YouTube video', () => {
    for (const value of [
      '',
      '   ',
      'not a link',
      'https://vimeo.com/123456789',
      'https://www.youtube.com/',
      'https://www.youtube.com/watch?v=short',
      'https://www.youtube.com/channel/UC1234567890',
      '12345678901', // 11 chars but not a real link id? still ids are allowed — see next test
    ].slice(0, 7)) {
      expect(youtubeVideoId(value)).toBeNull();
    }
  });
});

describe('youtubeVideoIds', () => {
  it('keeps the order, drops invalid links and duplicates, and caps at 3', () => {
    expect(
      youtubeVideoIds([
        'https://youtu.be/dQw4w9WgXcQ',
        'https://vimeo.com/1',
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        'https://www.youtube.com/shorts/9bZkp7q19f0',
        'https://www.youtube.com/watch?v=aaaaaaaaaaa',
        'https://www.youtube.com/watch?v=bbbbbbbbbbb',
      ]),
    ).toEqual(['dQw4w9WgXcQ', '9bZkp7q19f0', 'aaaaaaaaaaa']);
    expect(youtubeVideoIds(undefined)).toEqual([]);
  });

  it('builds the embed and watch URLs', () => {
    expect(youtubeEmbedUrl('dQw4w9WgXcQ')).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0');
    expect(youtubeWatchUrl('dQw4w9WgXcQ')).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  });
});

describe('validateSongDraft — videos', () => {
  const base = () => ({ ...emptySongDraft(), title: 'Como el ciervo', artist: 'Marcos Witt', body: 'G\nLetra' });

  it('accepts up to three YouTube links', () => {
    const links = [
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://youtu.be/9bZkp7q19f0',
      'https://www.youtube.com/shorts/aaaaaaaaaaa',
    ];
    expect(validateSongDraft({ ...base(), videos: links })).toEqual({});
    expect(validateSongDraft({ ...base(), videos: [] })).toEqual({});
  });

  it('rejects more than three links', () => {
    const links = ['aaaaaaaaaaa', 'bbbbbbbbbbb', 'ccccccccccc', 'ddddddddddd'];
    expect(validateSongDraft({ ...base(), videos: links }).videos).toMatch(/at most 3/i);
  });

  it('rejects links that are not YouTube videos', () => {
    expect(validateSongDraft({ ...base(), videos: ['https://vimeo.com/1'] }).videos).toMatch(/YouTube/i);
  });
});
