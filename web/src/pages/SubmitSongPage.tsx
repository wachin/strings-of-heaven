/**
 * SubmitSongPage — form to add or edit a song in the local catalogue.
 *
 * Features:
 *  - All fields from SongEntry: title, artist, type, capo, tuning, key,
 *    BPM, time signature, difficulty, description, and body.
 *  - Live preview of the body: chord lines are highlighted in amber,
 *    section headers ([Verse], [Chorus]…) in indigo, lyrics in default text.
 *  - Unique chord list extracted from the body shown as badges.
 *  - Save to localStorage (swappable for a REST API — see useSongStorage.ts).
 *  - Edit existing song when ?id=<songId> is in the URL.
 */

import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  DIFFICULTY_LABELS,
  SONG_TYPE_LABELS,
  TIME_SIGNATURE_LABELS,
  emptySongEntry,
  type Difficulty,
  type SongEntry,
  type SongType,
  type TimeSignature,
} from '@shared/types/song';
import { getUniqueChordsFromBody, parseSongBody } from '@shared/engine/chord_engine';
import { validateSongDraft } from '@shared/song/authoring';
import { draftFromSong } from '@shared/song/moderation';
import { usePageTitle } from '../hooks/usePageTitle';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n';
import { useSongStorage } from '../hooks/useSongStorage';
import { useAuth } from '../hooks/useAuth';
import { usePublishedCatalog } from '../hooks/usePublishedCatalog';
import { submitForReview } from '../supabase/moderation';

// ── Small reusable field wrapper ─────────────────────────────────────────────

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  );
}

// ── Shared input / select class strings ──────────────────────────────────────

const INPUT =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm ' +
  'focus:outline-none focus:ring-2 focus:ring-indigo-500 ' +
  'dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

const SELECT = INPUT;

// ── Live body preview ────────────────────────────────────────────────────────

function BodyPreview({ body }: { body: string }) {
  const { t } = useI18n();
  if (!body.trim()) {
    return (
      <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
        {t('submit.previewEmpty')}
      </p>
    );
  }

  const lines = parseSongBody(body);

  return (
    <div className="font-mono text-sm leading-relaxed">
      {lines.map((line, i) => {
        if (line.type === 'blank') {
          return <div key={i} className="h-3" />;
        }
        if (line.type === 'header') {
          return (
            <div key={i} className="mt-3 font-semibold text-indigo-600 dark:text-indigo-400">
              {line.raw}
            </div>
          );
        }
        if (line.type === 'chord') {
          return (
            <div key={i} className="whitespace-pre text-amber-600 dark:text-amber-400">
              {line.raw}
            </div>
          );
        }
        // lyric
        return (
          <div key={i} className="whitespace-pre text-slate-800 dark:text-slate-200">
            {line.raw}
          </div>
        );
      })}
    </div>
  );
}

// ── Chord badges extracted from the body ─────────────────────────────────────

function ChordBadges({ body }: { body: string }) {
  const { t } = useI18n();
  const chords = getUniqueChordsFromBody(body);
  if (chords.length === 0) return null;
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
        {t('submit.chordsFound', { count: chords.length })}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {chords.map((chord) => (
          <span
            key={chord}
            className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
          >
            {chord}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────

export function SubmitSongPage() {
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('id');
  const suggestId = searchParams.get('suggest');
  const isEditing = Boolean(editId);
  const isSuggesting = Boolean(suggestId);

  const { t } = useI18n();
  usePageTitle(
    isSuggesting
      ? t('submit.titlePageSuggest')
      : isEditing
        ? t('submit.titlePageEdit')
        : t('submit.titlePageNew'),
  );

  const navigate = useNavigate();
  const { saveSong, updateSong, getSong, loading, error } = useSongStorage();
  const { user } = useAuth();
  const { songs: publishedSongs } = usePublishedCatalog();

  const [form, setForm] = useState<SongEntry>(emptySongEntry);
  // The video textarea keeps its own text so typing line breaks works; the
  // array in `form.videos` is what validates and is saved.
  const [videosText, setVideosText] = useState('');
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof SongEntry, string>>>({});
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  // Review flow (sending to the moderation queue in Supabase).
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  // Load existing entry when editing
  useEffect(() => {
    if (editId) {
      getSong(editId).then(entry => {
        if (entry) {
          setForm(entry);
          setVideosText((entry.videos ?? []).join('\n'));
        }
      });
    }
  }, [editId, getSong]);

  // Prefill the form with a published song when suggesting a change.
  const suggestionLoaded = useRef(false);
  useEffect(() => {
    if (!suggestId || suggestionLoaded.current) return;
    const found = publishedSongs.find((s) => s.id === suggestId);
    if (found) {
      setForm(found);
      setVideosText((found.videos ?? []).join('\n'));
      suggestionLoaded.current = true;
    }
  }, [suggestId, publishedSongs]);

  // ── Field helpers ──────────────────────────────────────────────────────────

  function set<K extends keyof SongEntry>(key: K, value: SongEntry[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  // ── Validation ─────────────────────────────────────────────────────────────

  function validate(): boolean {
    // Shared with the desktop catalog editor (tools/song-editor) so both apply
    // exactly the same rules — see shared/song/authoring.ts.
    const next = validateSongDraft(form);
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  // ── Submit ─────────────────────────────────────────────────────────────────

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!validate()) return;
    
    setSaving(true);
    try {
      const songData = {
        title: form.title,
        artist: form.artist,
        type: form.type,
        capo: form.capo,
        tuning: form.tuning,
        key: form.key,
        bpm: form.bpm,
        timeSignature: form.timeSignature,
        difficulty: form.difficulty,
        description: form.description,
        body: form.body,
        videos: form.videos && form.videos.length > 0 ? form.videos : undefined,
      };
      
      // Editing updates the existing entry in place; submitting creates a new one.
      const savedId = editId
        ? await updateSong(editId, songData)
        : await saveSong(songData);
      setSaved(true);

      // Open the saved song after a short delay so the confirmation is visible.
      setTimeout(() => navigate(`/song/${encodeURIComponent(savedId)}`), 900);
    } catch (err) {
      console.error(t('submit.errorSave'), err);
      // Error is handled by the useSongStorage hook and shown in the UI
    } finally {
      setSaving(false);
    }
  }

  async function handleSendForReview(event?: React.FormEvent) {
    event?.preventDefault();
    if (!validate()) return;
    setSending(true);
    setReviewError(null);
    setSent(false);
    try {
      await submitForReview({
        kind: isSuggesting ? 'edit' : 'new',
        targetSongId: isSuggesting ? suggestId : null,
        payload: draftFromSong(form),
      });
      setSent(true);
      // Give the confirmation a moment, then open "My submissions".
      setTimeout(() => navigate('/submissions'), 900);
    } catch (err) {
      setReviewError(
        err instanceof Error ? err.message : t('submit.errorSend'),
      );
    } finally {
      setSending(false);
    }
  }

  // ── Layout ─────────────────────────────────────────────────────────────────

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            {isSuggesting ? t('submit.titleSuggest') : isEditing ? t('submit.titleEdit') : t('submit.titleNew')}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isSuggesting
              ? t('submit.subSuggest')
              : isEditing
                ? t('submit.subEdit')
                : t('submit.subNew')}
          </p>
        </div>
        <Link
          to={isSuggesting && suggestId ? `/song/${encodeURIComponent(suggestId)}` : '/songs'}
          className="shrink-0 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          ← My songs
        </Link>
      </div>

      <form onSubmit={isSuggesting ? handleSendForReview : handleSubmit} noValidate className="space-y-8">

        {/* ── Section 1: Identity ─────────────────────────────────────────── */}
        <fieldset className="space-y-4 rounded-xl border border-slate-200 p-5 dark:border-slate-800">
          <legend className="px-1 text-sm font-semibold text-slate-700 dark:text-slate-300">
            Song info
          </legend>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('submit.title')} htmlFor="title">
              <input
                id="title"
                type="text"
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                placeholder={t('submit.titlePlaceholder')}
                className={INPUT}
                aria-required="true"
                aria-describedby={errors.title ? 'title-error' : undefined}
              />
              {errors.title && (
                <p id="title-error" className="text-xs text-red-600 dark:text-red-400">
                  {errors.title}
                </p>
              )}
            </Field>

            <Field label={t('submit.artist')} htmlFor="artist">
              <input
                id="artist"
                type="text"
                value={form.artist}
                onChange={(e) => set('artist', e.target.value)}
                placeholder={t('submit.artistPlaceholder')}
                className={INPUT}
                aria-required="true"
                aria-describedby={errors.artist ? 'artist-error' : undefined}
              />
              {errors.artist && (
                <p id="artist-error" className="text-xs text-red-600 dark:text-red-400">
                  {errors.artist}
                </p>
              )}
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('submit.contentType')} htmlFor="type">
              <select
                id="type"
                value={form.type}
                onChange={(e) => set('type', e.target.value as SongType)}
                className={SELECT}
              >
                {(Object.keys(SONG_TYPE_LABELS) as SongType[]).map((type) => (
                  <option key={type} value={type}>
                    {t(`type.${type}` as MessageKey)}
                  </option>
                ))}
              </select>
            </Field>

            <Field label={t('submit.difficulty')} htmlFor="difficulty">
              <select
                id="difficulty"
                value={form.difficulty}
                onChange={(e) => set('difficulty', e.target.value as Difficulty)}
                className={SELECT}
              >
                {(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((d) => (
                  <option key={d} value={d}>
                    {t(`difficulty.${d}` as MessageKey)}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </fieldset>

        {/* ── Section 2: Musical settings ─────────────────────────────────── */}
        <fieldset className="space-y-4 rounded-xl border border-slate-200 p-5 dark:border-slate-800">
          <legend className="px-1 text-sm font-semibold text-slate-700 dark:text-slate-300">
            Musical settings
          </legend>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field
              label={t('submit.capo')}
              htmlFor="capo"
              hint={t('submit.capoHint')}
            >
              <input
                id="capo"
                type="number"
                min={0}
                max={12}
                value={form.capo}
                onChange={(e) => set('capo', Number(e.target.value))}
                className={INPUT}
                aria-describedby={errors.capo ? 'capo-error' : undefined}
              />
              {errors.capo && (
                <p id="capo-error" className="text-xs text-red-600 dark:text-red-400">
                  {errors.capo}
                </p>
              )}
            </Field>

            <Field
              label={t('submit.key')}
              htmlFor="key"
              hint={t('submit.keyHint')}
            >
              <input
                id="key"
                type="text"
                value={form.key}
                onChange={(e) => set('key', e.target.value)}
                placeholder={t('submit.keyPlaceholder')}
                className={INPUT}
              />
            </Field>

            <Field label={t('submit.tuning')} htmlFor="tuning" hint={t('submit.tuningHint')}>
              <input
                id="tuning"
                type="text"
                value={form.tuning}
                onChange={(e) => set('tuning', e.target.value)}
                placeholder="Standard"
                className={INPUT}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={t('submit.bpm')}
              htmlFor="bpm"
              hint={t('submit.bpmHint')}
            >
              <input
                id="bpm"
                type="number"
                min={0}
                max={400}
                value={form.bpm === 0 ? '' : form.bpm}
                onChange={(e) =>
                  set('bpm', e.target.value === '' ? 0 : Number(e.target.value))
                }
                placeholder={t('submit.bpmPlaceholder')}
                className={INPUT}
                aria-describedby={errors.bpm ? 'bpm-error' : undefined}
              />
              {errors.bpm && (
                <p id="bpm-error" className="text-xs text-red-600 dark:text-red-400">
                  {errors.bpm}
                </p>
              )}
            </Field>

            <Field label={t('submit.timeSignature')} htmlFor="timeSignature">
              <select
                id="timeSignature"
                value={form.timeSignature}
                onChange={(e) => set('timeSignature', e.target.value as TimeSignature)}
                className={SELECT}
              >
                {(Object.keys(TIME_SIGNATURE_LABELS) as TimeSignature[]).map((ts) => (
                  <option key={ts} value={ts}>
                    {t(`ts.${ts}` as MessageKey)}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </fieldset>

        {/* ── Section 3: Description ──────────────────────────────────────── */}
        <fieldset className="space-y-4 rounded-xl border border-slate-200 p-5 dark:border-slate-800">
          <legend className="px-1 text-sm font-semibold text-slate-700 dark:text-slate-300">
            {t('submit.notesOptional')}
          </legend>
          <Field
            label={t('submit.performanceNotes')}
            htmlFor="description"
            hint={t('submit.performanceHint')}
          >
            <textarea
              id="description"
              rows={3}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder={t('submit.performancePlaceholder')}
              className={`${INPUT} resize-y`}
            />
          </Field>
        </fieldset>

        {/* ── Section 4: Body ─────────────────────────────────────────────── */}
        <fieldset className="space-y-4 rounded-xl border border-slate-200 p-5 dark:border-slate-800">
          <legend className="px-1 text-sm font-semibold text-slate-700 dark:text-slate-300">
            Song body *
          </legend>

          {/* Format reminder */}
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-400">
            <p className="font-semibold">{t('submit.formatGuide')}</p>
            <ul className="mt-1 list-inside list-disc space-y-0.5">
              <li>{t('submit.format1')} <code>[Verse 1]</code>, <code>[Chorus]</code></li>
              <li>{t('submit.format2')}</li>
              <li>{t('submit.format3')}</li>
              <li>{t('submit.format4')}</li>
            </ul>
            <pre className="mt-2 overflow-x-auto rounded bg-white p-2 text-xs dark:bg-slate-900">
{`[Verse 1]
G               Em
Como el ciervo busca por las aguas,
      C      G         C    D
así clama mi alma por ti Señor.`}
            </pre>
          </div>

          <Field label={t('submit.lyricsAndChords')} htmlFor="body">
            <textarea
              id="body"
              rows={20}
              value={form.body}
              onChange={(e) => set('body', e.target.value)}
              placeholder={`[Verse 1]\nG               Em\nComo el ciervo busca por las aguas,\n      C      G         C    D\nasí clama mi alma por ti Señor.`}
              className={`${INPUT} resize-y font-mono text-xs leading-relaxed`}
              spellCheck={false}
              aria-required="true"
              aria-describedby={errors.body ? 'body-error' : undefined}
            />
            {errors.body && (
              <p id="body-error" className="text-xs text-red-600 dark:text-red-400">
                {errors.body}
              </p>
            )}
          </Field>

          {/* Chord badges */}
          <ChordBadges body={form.body} />

          {/* Preview toggle */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              {showPreview ? t('submit.previewToggleHide') : t('submit.previewToggleShow')}
            </button>

            {showPreview && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {t('submit.preview')}
                </p>
                <BodyPreview body={form.body} />
              </div>
            )}
          </div>
        </fieldset>

        {/* ── Section 5: YouTube videos ───────────────────────────────────── */}
        <fieldset className="space-y-2 rounded-xl border border-slate-200 p-5 dark:border-slate-800">
          <legend className="px-1 text-sm font-semibold text-slate-700 dark:text-slate-300">
            {t('submit.youtubeVideos')}
          </legend>
          <textarea
            id="videos"
            rows={3}
            value={videosText}
            onChange={(e) => {
              const text = e.target.value;
              setVideosText(text);
              set(
                'videos',
                text
                  .split('\n')
                  .map((line) => line.trim())
                  .filter(Boolean),
              );
            }}
            placeholder="https://www.youtube.com/watch?v=…"
            aria-label={t('submit.youtubeVideos')}
            aria-describedby={errors.videos ? 'videos-error' : undefined}
            className={`${INPUT} resize-y font-mono text-xs leading-relaxed`}
            spellCheck={false}
          />
          <p className="text-xs text-slate-500 dark:text-slate-400">{t('submit.youtubeHint')}</p>
          {errors.videos && (
            <p id="videos-error" className="text-xs text-red-600 dark:text-red-400">
              {errors.videos}
            </p>
          )}
        </fieldset>

        {/* ── Actions ─────────────────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to={isSuggesting && suggestId ? `/song/${encodeURIComponent(suggestId)}` : '/songs'}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            {t('submit.cancel')}
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            {error && (
              <span className="text-sm text-red-600 dark:text-red-400">
                {t('submit.error', { message: error })}
              </span>
            )}
            {saved && !error && (
              <span className="text-sm font-medium text-green-600 dark:text-green-400">
                {t('submit.saved')}
              </span>
            )}
            {sent && (
              <span className="text-sm font-medium text-green-600 dark:text-green-400">
                {t('submit.sent')}
              </span>
            )}
            {reviewError && (
              <span role="alert" className="text-sm text-red-600 dark:text-red-400">
                {reviewError}
              </span>
            )}

            {isSuggesting ? (
              <button
                type="submit"
                disabled={sending}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {sending ? t('submit.sending') : t('submit.sendSuggestion')}
              </button>
            ) : (
              <>
                {!isEditing && (
                  <button
                    type="submit"
                    disabled={saving || loading}
                    className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 dark:focus:ring-offset-slate-950"
                  >
                    {saving || loading ? t('submit.saving') : t('submit.saveInBrowser')}
                  </button>
                )}

                {isEditing && (
                  <button
                    type="submit"
                    disabled={saving || loading}
                    className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 dark:focus:ring-offset-slate-950"
                  >
                    {saving || loading ? t('submit.saving') : t('submit.saveChanges')}
                  </button>
                )}

                {!isEditing &&
                  (user ? (
                    <button
                      type="button"
                      onClick={() => void handleSendForReview()}
                      disabled={sending}
                      className="rounded-lg border border-indigo-300 px-5 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50 dark:border-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-900/20"
                    >
                      {sending ? t('submit.sending') : t('submit.sendForReview')}
                    </button>
                  ) : (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      <Link to="/login" className="text-indigo-600 hover:underline dark:text-indigo-400">
                        {t('submit.signIn')}
                      </Link>{' '}
                      {t('submit.signInToSend')}
                    </span>
                  ))}
              </>
            )}
          </div>
        </div>
      </form>
    </section>
  );
}
