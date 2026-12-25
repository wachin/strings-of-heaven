/**
 * Language support (English / Spanish).
 *
 * The language is detected from the operating system / browser
 * (`navigator.languages`): Spanish when the preferred language starts with
 * "es", English otherwise. The visitor can switch it in the header; the choice
 * is remembered in localStorage.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  CHORD_TYPE_INFO,
  SCALE_NAMES,
  SUFFIX_TO_CANONICAL,
} from '@shared/constants/theory';
import { chordDisplayName } from '@shared/engine/chord_engine';
import { messages, type Lang, type MessageKey } from './messages';

export type { Lang, MessageKey };

const STORAGE_KEY = 'soh.language';

const ES_NOTES: Record<string, string> = {
  C: 'Do',
  'C#': 'Do#',
  Db: 'Reb',
  D: 'Re',
  'D#': 'Re#',
  Eb: 'Mib',
  E: 'Mi',
  F: 'Fa',
  'F#': 'Fa#',
  Gb: 'Solb',
  G: 'Sol',
  'G#': 'Sol#',
  Ab: 'Lab',
  A: 'La',
  'A#': 'La#',
  Bb: 'Sib',
  B: 'Si',
};

const ES_CHORD_TYPES: Record<string, string> = {
  Major: 'Mayor',
  Minor: 'Menor',
  Augmented: 'Aumentado',
  Diminished: 'Disminuido',
  'Dominant 7th': 'Séptima dominante',
  'Minor 7th': 'Menor séptima',
  'Major 7th': 'Mayor séptima',
  'Augmented 7th': 'Aumentado séptima',
  'Diminished 7th': 'Disminuido séptima',
  'Half-Diminished': 'Semidisminuido',
  'Suspended 2nd': 'Suspendido segunda',
  'Suspended 4th': 'Suspendido cuarta',
  'Power Chord': 'Quinta',
  'Dominant 9th': 'Novena dominante',
  'Minor 9th': 'Menor novena',
  'Major 9th': 'Mayor novena',
  'Augmented 9th': 'Aumentado novena',
  'Diminished 9th': 'Disminuido novena',
  'Major 6th': 'Mayor sexta',
  'Minor 6th': 'Menor sexta',
  'Add 9': 'Añadida 9',
  'Minor Add 9': 'Menor añadida 9',
  'Dominant 11th': 'Undécima dominante',
  'Minor 11th': 'Menor undécima',
  'Major 11th': 'Mayor undécima',
  'Dominant 13th': 'Treceava dominante',
  'Minor 13th': 'Menor treceava',
  'Major 13th': 'Mayor treceava',
};

const ES_SCALE_NAMES: Record<string, string> = {
  major: 'Mayor',
  natural_minor: 'Menor natural',
  harmonic_minor: 'Menor armónica',
  melodic_minor: 'Menor melódica',
  major_pentatonic: 'Pentatónica mayor',
  minor_pentatonic: 'Pentatónica menor',
  ionian: 'Jónico (Mayor)',
  dorian: 'Dórico',
  phrygian: 'Frigio',
  lydian: 'Lidio',
  mixolydian: 'Mixolidio',
  aeolian: 'Eólio (Menor natural)',
  locrian: 'Locrio',
};

/**
 * Read the preferred language from the operating system / browser.
 * The first language in the list that is Spanish or English decides.
 */
export function detectLanguage(): Lang {
  if (typeof navigator === 'undefined') return 'en';
  const list: readonly string[] =
    navigator.languages && navigator.languages.length > 0
      ? navigator.languages
      : navigator.language
        ? [navigator.language]
        : [];
  for (const entry of list) {
    const tag = String(entry).toLowerCase();
    if (tag.startsWith('es')) return 'es';
    if (tag.startsWith('en')) return 'en';
  }
  return 'en';
}

/** Chord display name in the current language: "C Major" / "Do Mayor". */
export function localizeChordName(note: string, suffix: string, lang: Lang): string {
  if (lang === 'en') return chordDisplayName(note, suffix);
  const info = CHORD_TYPE_INFO[SUFFIX_TO_CANONICAL[suffix] ?? ''];
  if (!info) return chordDisplayName(note, suffix);
  return `${ES_NOTES[note] ?? note} ${ES_CHORD_TYPES[info.name] ?? info.name}`;
}

/** Scale name in the current language. */
export function localizeScaleName(id: string, lang: Lang): string {
  if (lang === 'es') return ES_SCALE_NAMES[id] ?? SCALE_NAMES[id] ?? id;
  return SCALE_NAMES[id] ?? id;
}

/** Chord type name (canonical type, e.g. "maj") in the current language. */
export function localizeChordType(canonicalType: string, lang: Lang): string {
  const english = CHORD_TYPE_INFO[canonicalType]?.name ?? canonicalType;
  if (lang === 'es') return ES_CHORD_TYPES[english] ?? english;
  return english;
}

export type Translate = (
  key: MessageKey,
  vars?: Record<string, string | number>,
) => string;

function translate(lang: Lang, key: MessageKey, vars?: Record<string, string | number>): string {
  let text = messages[lang][key] ?? messages.en[key] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replace(new RegExp(`\\{${name}\\}`, 'g'), String(value));
    }
  }
  return text;
}

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Translate;
  chordName: (note: string, suffix: string) => string;
  scaleName: (id: string) => string;
  chordType: (canonicalType: string) => string;
}

const I18nContext = createContext<I18nValue>({
  lang: 'en',
  setLang: () => {},
  t: (key, vars) => translate('en', key, vars),
  chordName: (note, suffix) => localizeChordName(note, suffix, 'en'),
  scaleName: (id) => localizeScaleName(id, 'en'),
  chordType: (type) => localizeChordType(type, 'en'),
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'es' || saved === 'en') return saved;
    } catch {
      // localStorage unavailable — fall back to the detected language
    }
    return detectLanguage();
  });

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Only a manual choice is remembered: the language detected from the system
  // is used for the visit without writing anything to the browser.
  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const t = useCallback<Translate>((key, vars) => translate(lang, key, vars), [lang]);
  const chordName = useCallback(
    (note: string, suffix: string) => localizeChordName(note, suffix, lang),
    [lang],
  );
  const scaleName = useCallback((id: string) => localizeScaleName(id, lang), [lang]);
  const chordType = useCallback((type: string) => localizeChordType(type, lang), [lang]);

  const value = useMemo<I18nValue>(
    () => ({ lang, setLang, t, chordName, scaleName, chordType }),
    [lang, t, chordName, scaleName, chordType],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}
