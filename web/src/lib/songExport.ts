/**
 * Song export helpers — plain text, Word (.docx) and download utilities.
 *
 * The .docx mirrors the owner's desktop export (63 × 110 mm page, the size
 * used to read a song on a phone):
 *   - page 63 × 110 mm, margins 3 mm
 *   - title: bold red (FF0000), 7.5 pt
 *   - artist: red, 6.5 pt
 *   - section headers ("[Coro x2]") → "CORO X2" in bold blue (00A0FC)
 *   - body: Consolas 6.5 pt, black
 *
 * No library is used: a .docx is a ZIP holding a few XML parts, so a
 * store-only ZIP writer + the document XML is enough. All pure functions here
 * are easy to unit-test; the DOM bits live at the bottom.
 */

export interface SongExportInput {
  title: string;
  artist?: string;
  /** Body exactly as displayed (transposed chords if the visitor transposed). */
  body: string;
  /** Optional key shown in the file name, like the desktop app ("(B)"). */
  key?: string;
}

const encoder = new TextEncoder();

const xmlEscape = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** The whole song as plain text: title, artist, blank line, body. */
export function songPlainText(song: SongExportInput): string {
  const head = [song.title.trim()];
  if (song.artist?.trim()) head.push(song.artist.trim());
  const body = song.body.replace(/\r\n?/g, '\n').replace(/\s+$/, '');
  return `${head.join('\n')}\n\n${body}`;
}

// ── Word (.docx) ───────────────────────────────────────────────────────────

/** 63 mm × 110 mm in twips (1 mm = 56.6929 twips), margins 3 mm. */
export const DOCX_PAGE_WIDTH_TWIPS = 3572;
export const DOCX_PAGE_HEIGHT_TWIPS = 6236;
export const DOCX_MARGIN_TWIPS = 170;

const FONT = '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>';

const RPR_TITLE =
  '<w:rPr><w:b/><w:bCs/><w:color w:val="FF0000"/><w:sz w:val="15"/><w:szCs w:val="15"/></w:rPr>';
const RPR_ARTIST =
  '<w:rPr><w:color w:val="FF0000"/><w:sz w:val="13"/><w:szCs w:val="13"/></w:rPr>';
const RPR_SECTION =
  `<w:rPr>${FONT}<w:b/><w:bCs/><w:color w:val="00A0FC"/><w:sz w:val="13"/><w:szCs w:val="13"/></w:rPr>`;
const RPR_BODY =
  `<w:rPr>${FONT}<w:color w:val="000000"/><w:sz w:val="13"/><w:szCs w:val="13"/></w:rPr>`;
const RPR_BODY_BOLD =
  `<w:rPr>${FONT}<w:b/><w:bCs/><w:color w:val="000000"/><w:sz w:val="13"/><w:szCs w:val="13"/></w:rPr>`;

const run = (text: string, rpr: string) =>
  `<w:r>${rpr}<w:t xml:space="preserve">${xmlEscape(text)}</w:t></w:r>`;

const paragraph = (runs: string) =>
  `<w:p><w:pPr><w:pStyle w:val="Normal"/></w:pPr>${runs}</w:p>`;

const SECTION_RE = /^\[(.+)\]$/;
const NOTE_RE = /^(Nota\s*:)/i;

/** One body line → the runs of its paragraph. */
function bodyLineRuns(line: string): string {
  const trimmed = line.trim();
  if (SECTION_RE.test(trimmed)) {
    return run(trimmed.slice(1, -1).trim().toUpperCase(), RPR_SECTION);
  }
  // "Nota:" at the start of a line is bold, like in the desktop export.
  const note = NOTE_RE.exec(trimmed);
  if (note && trimmed.startsWith(note[1])) {
    return run(note[1], RPR_BODY_BOLD) + run(trimmed.slice(note[1].length), RPR_BODY);
  }
  return line.trim() === '' ? '' : run(line, RPR_BODY);
}

/** word/document.xml for the song. */
export function songDocumentXml(song: SongExportInput): string {
  const paragraphs: string[] = [paragraph(run(song.title, RPR_TITLE))];
  if (song.artist?.trim()) paragraphs.push(paragraph(run(song.artist.trim(), RPR_ARTIST)));

  const body = song.body.replace(/\r\n?/g, '\n').replace(/\s+$/, '');
  for (const line of body.split('\n')) paragraphs.push(paragraph(bodyLineRuns(line)));

  const sectPr =
    `<w:sectPr><w:pgSz w:w="${DOCX_PAGE_WIDTH_TWIPS}" w:h="${DOCX_PAGE_HEIGHT_TWIPS}"/>` +
    `<w:pgMar w:top="${DOCX_MARGIN_TWIPS}" w:right="${DOCX_MARGIN_TWIPS}" w:bottom="${DOCX_MARGIN_TWIPS}" w:left="${DOCX_MARGIN_TWIPS}" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>`;

  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
    `<w:body>${paragraphs.join('')}${sectPr}</w:body></w:document>`
  );
}

const STYLES_XML =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
  '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>' +
  '<w:lang w:val="es-ES"/></w:rPr></w:rPrDefault>' +
  '<w:pPrDefault><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:pPrDefault></w:docDefaults>' +
  '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/>' +
  '<w:qFormat/><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:style>' +
  '</w:styles>';

const CONTENT_TYPES_XML =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
  '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
  '<Default Extension="xml" ContentType="application/xml"/>' +
  '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
  '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
  '</Types>';

const ROOT_RELS_XML =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
  '</Relationships>';

const DOC_RELS_XML =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
  '</Relationships>';

// ── store-only ZIP writer ──────────────────────────────────────────────────

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

const u16 = (value: number) => [value & 0xff, (value >>> 8) & 0xff];
const u32 = (value: number) => [
  value & 0xff,
  (value >>> 8) & 0xff,
  (value >>> 16) & 0xff,
  (value >>> 24) & 0xff,
];

/** Build a ZIP (store method, no compression) from named text entries. */
export function buildZip(entries: { name: string; data: string | Uint8Array }[]): Uint8Array {
  const chunks: number[] = [];
  const central: number[] = [];
  const push = (bytes: ArrayLike<number>) => {
    for (let i = 0; i < bytes.length; i += 1) chunks.push(bytes[i]);
  };

  for (const entry of entries) {
    const name = encoder.encode(entry.name);
    const data = typeof entry.data === 'string' ? encoder.encode(entry.data) : entry.data;
    const crc = crc32(data);
    const offset = chunks.length;
    // Local file header (version 20, UTF-8 flag 0x0800, method 0 = store).
    push(u32(0x04034b50));
    push(u16(20));
    push(u16(0x0800));
    push(u16(0));
    push(u16(0)); // time
    push(u16(0x0021)); // date 1980-01-01
    push(u32(crc));
    push(u32(data.length));
    push(u32(data.length));
    push(u16(name.length));
    push(u16(0)); // extra length
    push(name);
    push(data);
    // Central directory entry.
    const put = (bytes: ArrayLike<number>) => {
      for (let i = 0; i < bytes.length; i += 1) central.push(bytes[i]);
    };
    put(u32(0x02014b50));
    put(u16(20));
    put(u16(20));
    put(u16(0x0800));
    put(u16(0));
    put(u16(0)); // time
    put(u16(0x0021)); // date
    put(u32(crc));
    put(u32(data.length));
    put(u32(data.length));
    put(u16(name.length));
    put(u16(0)); // extra
    put(u16(0)); // comment
    put(u16(0)); // disk
    put(u16(0)); // internal attrs
    put(u32(0)); // external attrs
    put(u32(offset));
    put(name);
  }

  const centralOffset = chunks.length;
  for (const b of central) chunks.push(b);
  // End of central directory.
  push(u32(0x06054b50));
  push(u16(0));
  push(u16(0));
  push(u16(entries.length));
  push(u16(entries.length));
  push(u32(central.length));
  push(u32(centralOffset));
  push(u16(0));
  return Uint8Array.from(chunks);
}

/** The .docx bytes for the song. */
export function songDocx(song: SongExportInput): Uint8Array {
  return buildZip([
    { name: '[Content_Types].xml', data: CONTENT_TYPES_XML },
    { name: '_rels/.rels', data: ROOT_RELS_XML },
    { name: 'word/document.xml', data: songDocumentXml(song) },
    { name: 'word/styles.xml', data: STYLES_XML },
    { name: 'word/_rels/document.xml.rels', data: DOC_RELS_XML },
  ]);
}

export const DOCX_MIME =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export function songDocxBlob(song: SongExportInput): Blob {
  const bytes = songDocx(song);
  // songDocx returns a freshly built array, so its buffer is the whole file.
  return new Blob([bytes.buffer as ArrayBuffer], { type: DOCX_MIME });
}

/** File name like the desktop export: "Title - Artist (Key).docx". */
export function songFileName(song: SongExportInput, extension: string): string {
  const key = song.key?.trim() ? ` (${song.key.trim()})` : '';
  const artist = song.artist?.trim() ? ` - ${song.artist.trim()}` : '';
  const name = `${song.title.trim()}${artist}${key}.${extension}`;
  return name.replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim();
}

// ── DOM helpers ────────────────────────────────────────────────────────────

/** Copy text to the clipboard; falls back to execCommand on old/insecure pages. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy path.
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Save a blob through a temporary <a download>. */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
