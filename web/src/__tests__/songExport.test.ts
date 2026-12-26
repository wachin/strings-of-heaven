import { describe, expect, it } from 'vitest';
import {
  DOCX_PAGE_HEIGHT_TWIPS,
  DOCX_PAGE_WIDTH_TWIPS,
  buildZip,
  songDocumentXml,
  songDocx,
  songFileName,
  songPlainText,
} from '../lib/songExport';

const SONG = {
  title: 'Al Que Está Sentado En El Trono',
  artist: 'Marcos Brunet',
  key: 'B',
  body: '[Intro]\nB\nE  G#m  B\n\n[Verso]\n   B\nQuiero conocerte\n',
};

describe('songPlainText', () => {
  it('writes title, artist, a blank line and the body (trailing blank lines trimmed)', () => {
    expect(songPlainText(SONG)).toBe(
      'Al Que Está Sentado En El Trono\nMarcos Brunet\n\n[Intro]\nB\nE  G#m  B\n\n[Verso]\n   B\nQuiero conocerte',
    );
  });

  it('skips an empty artist', () => {
    expect(songPlainText({ title: 'X', body: 'Y' })).toBe('X\n\nY');
  });
});

describe('songFileName', () => {
  it('matches the desktop pattern "Title - Artist (Key).docx"', () => {
    expect(songFileName(SONG, 'docx')).toBe(
      'Al Que Está Sentado En El Trono - Marcos Brunet (B).docx',
    );
  });

  it('replaces characters that cannot appear in a file name', () => {
    expect(songFileName({ title: 'A/B', artist: 'C:D', body: '' }, 'docx')).toBe(
      'A-B - C-D.docx',
    );
  });
});

describe('songDocumentXml', () => {
  const xml = songDocumentXml(SONG);

  it('uses the 63 × 110 mm page with 3 mm margins', () => {
    expect(DOCX_PAGE_WIDTH_TWIPS).toBe(3572);
    expect(DOCX_PAGE_HEIGHT_TWIPS).toBe(6236);
    expect(xml).toContain('<w:pgSz w:w="3572" w:h="6236"/>');
    expect(xml).toContain('w:left="170"');
    expect(xml).toContain('w:right="170"');
  });

  it('writes the title bold red 7.5pt and the artist red 6.5pt', () => {
    expect(xml).toContain(
      '<w:rPr><w:b/><w:bCs/><w:color w:val="FF0000"/><w:sz w:val="15"/><w:szCs w:val="15"/></w:rPr><w:t xml:space="preserve">Al Que Está Sentado En El Trono<',
    );
    expect(xml).toContain(
      '<w:rPr><w:color w:val="FF0000"/><w:sz w:val="13"/><w:szCs w:val="13"/></w:rPr><w:t xml:space="preserve">Marcos Brunet<',
    );
  });

  it('turns "[Intro]" into a blue bold "INTRO"', () => {
    expect(xml).toContain('w:color w:val="00A0FC"');
    expect(xml).toContain('>INTRO<');
    expect(xml).not.toContain('[Intro]');
  });

  it('keeps the body lines in Consolas 6.5pt black', () => {
    expect(xml).toContain(
      '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:color w:val="000000"/><w:sz w:val="13"/><w:szCs w:val="13"/></w:rPr><w:t xml:space="preserve">E  G#m  B<',
    );
  });

  it('escapes XML special characters', () => {
    const escaped = songDocumentXml({ title: 'A & B <c>', artist: '"x"', body: 'a < b & c' });
    expect(escaped).toContain('A &amp; B &lt;c&gt;');
    expect(escaped).toContain('&quot;x&quot;');
    expect(escaped).toContain('a &lt; b &amp; c');
  });

  it('bolds the leading "Nota:" like the desktop export', () => {
    const withNote = songDocumentXml({ title: 'X', body: 'Nota: something' });
    expect(withNote).toContain('>Nota:<');
    expect(withNote.indexOf('>Nota:<')).toBeLessThan(withNote.indexOf('> something<'));
  });
});

describe('songDocumentXml — A4', () => {
  it('uses A4 with the Normal margins (1 / 1.25 in) and larger type', () => {
    const xml = songDocumentXml(SONG, { paper: 'a4' });
    expect(xml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    // Normal: top/bottom 1 in = 1440 twips, left/right 1.25 in = 1800 twips.
    expect(xml).toContain('w:top="1440" w:right="1800" w:bottom="1440" w:left="1800"');
    expect(xml).toContain('<w:sz w:val="28"/>'); // title 14 pt
    expect(xml).not.toContain('<w:cols');
  });

  it('accepts the other margin presets and two columns', () => {
    const wide = songDocumentXml(SONG, {
      paper: 'a4',
      marginTopBottomMm: 25.4,
      marginLeftRightMm: 50.8,
    });
    expect(wide).toContain('w:top="1440" w:right="2880" w:bottom="1440" w:left="2880"');

    const two = songDocumentXml(SONG, { paper: 'a4', twoColumns: true });
    expect(two).toContain('<w:cols w:num="2" w:space="680"/>');
  });

  it('fits the A4 body font to the longest line (two columns)', () => {
    const long = songDocumentXml({ ...SONG, body: 'x'.repeat(80) }, { paper: 'a4', twoColumns: true });
    // Column width (Normal, 2 cols) = (210 - 63.5 - 12) / 2 = 67.25 mm → 6 pt (clamped).
    expect(long).toContain('<w:sz w:val="12"/>');
  });
});

describe('songDocx (ZIP)', () => {
  const bytes = songDocx(SONG);
  const text = new TextDecoder().decode(bytes);

  it('is a ZIP holding the docx parts', () => {
    expect(Array.from(bytes.slice(0, 2))).toEqual([0x50, 0x4b]);
    expect(text).toContain('[Content_Types].xml');
    expect(text).toContain('word/document.xml');
    expect(text).toContain('word/styles.xml');
    expect(text).toContain('_rels/.rels');
  });

  it('ends with the 22-byte end-of-central-directory record (5 entries, no comment)', () => {
    const tail = Array.from(bytes.slice(-22));
    expect(tail.slice(0, 4)).toEqual([0x50, 0x4b, 0x05, 0x06]);
    expect(tail[8] | (tail[9] << 8)).toBe(5); // entries on this disk
    expect(tail[10] | (tail[11] << 8)).toBe(5); // entries in total
    expect(tail[20] | (tail[21] << 8)).toBe(0); // comment length
  });

  it('stores entries without compression (data kept verbatim)', () => {
    const zip = buildZip([{ name: 'a.txt', data: 'hello' }]);
    expect(new TextDecoder().decode(zip)).toContain('hello');
  });
});
