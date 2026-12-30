/**
 * ReviewPage — the moderator's queue.
 *
 * Lists pending submissions (new songs and edit suggestions). A moderator can
 * approve or reject each one, optionally leaving a note. The database enforces
 * the same rule with RLS, so this page is only the UI.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  describeChanges,
  draftFromSong,
  type Submission,
  type SubmissionStatus,
} from '@shared/song/moderation';
import { useI18n } from '../i18n';
import type { SongEntry } from '@shared/types/song';
import { usePageTitle } from '../hooks/usePageTitle';
import { useAuth } from '../hooks/useAuth';
import { usePublishedCatalog } from '../hooks/usePublishedCatalog';
import {
  fetchPendingSubmissions,
  fetchReviewedSubmissions,
  reviewSubmission,
} from '../supabase/moderation';

const STATUS_CLASS: Record<SubmissionStatus, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  approved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
};

export function ReviewPage() {
  const { t } = useI18n();
  usePageTitle(t('review.titlePage'));
  const { user, role, loading: authLoading } = useAuth();
  const { songs } = usePublishedCatalog();

  const [pending, setPending] = useState<Submission[]>([]);
  const [reviewed, setReviewed] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const byId = useMemo(() => new Map(songs.map((song) => [song.id, song])), [songs]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [pendingRows, reviewedRows] = await Promise.all([
        fetchPendingSubmissions(),
        fetchReviewedSubmissions(),
      ]);
      setPending(pendingRows);
      setReviewed(reviewedRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('review.errorQueue'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user || role !== 'moderator') {
      setLoading(false);
      return;
    }
    void load();
  }, [authLoading, user, role, load]);

  async function decide(id: string, status: 'approved' | 'rejected') {
    if (!user) return;
    setBusyId(id);
    setError(null);
    try {
      await reviewSubmission({
        id,
        status,
        note: notes[id]?.trim() || null,
        reviewerId: user.id,
      });
      setNotes((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('review.errorSave'));
    } finally {
      setBusyId(null);
    }
  }

  if (authLoading || (loading && role === 'moderator')) {
    return (
      <div className="flex items-center justify-center py-16" role="status" aria-label={t('review.loading')}>
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <section className="space-y-3">
        <h1 className="text-2xl font-bold">{t('review.heading')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          <Link to="/login" className="text-indigo-600 hover:underline dark:text-indigo-400">
            {t('review.signIn')}
          </Link>{' '}
          — {t('review.signInPrompt')}
        </p>
      </section>
    );
  }

  if (role !== 'moderator') {
    return (
      <section className="space-y-3">
        <h1 className="text-2xl font-bold">{t('review.heading')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t('review.onlyModerators')}
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('review.heading')}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {pending.length === 0
              ? t('review.nothingWaiting')
              : t(pending.length === 1 ? 'review.waiting.one' : 'review.waiting.other', { count: pending.length })}
          </p>
        </div>
        <Link
          to="/songs"
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          {t('review.allSongs')}
        </Link>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
          {error}
        </p>
      )}

      {/* Pending queue */}
      {pending.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
          <p className="text-slate-500 dark:text-slate-400">{t('review.nothingWaiting')}</p>
        </div>
      )}

      <ul className="space-y-4">
        {pending.map((submission) => {
          const target: SongEntry | undefined =
            submission.kind === 'edit' && submission.targetSongId
              ? byId.get(submission.targetSongId)
              : undefined;
          const changes =
            submission.kind === 'edit' && target
              ? describeChanges(draftFromSong(target), submission.payload)
              : [];

          return (
            <li
              key={submission.id}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                      {t(`submissions.kind.${submission.kind}` as const)}
                    </span>
                    <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${STATUS_CLASS[submission.status]}`}>
                      {t(`submissions.status.${submission.status}` as const)}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold">{submission.payload.title}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {submission.payload.artist}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {t('review.sentAt', { date: new Date(submission.createdAt).toLocaleString() })}
                  </p>
                </div>
                {submission.kind === 'edit' && submission.targetSongId && (
                  <Link
                    to={`/song/${encodeURIComponent(submission.targetSongId)}`}
                    className="shrink-0 text-sm text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    {t('review.openCurrent')}
                  </Link>
                )}
              </div>

              {submission.kind === 'edit' && target && (
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  {t('review.editing', { title: target.title })}{' '}
                  <span className="font-semibold">
                    {changes.length > 0 ? changes.join(', ') : t('review.nothingChanged')}
                  </span>
                </p>
              )}

              <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-950">
                {submission.payload.body}
              </pre>

              {submission.payload.videos?.length ? (
                <p className="mt-2 break-all text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold">{t('review.videos')}:</span>{' '}
                  {submission.payload.videos.join(' · ')}
                </p>
              ) : null}

              <div className="mt-3 space-y-2">
                <textarea
                  rows={2}
                  value={notes[submission.id] ?? ''}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [submission.id]: e.target.value }))
                  }
                  placeholder={t('review.notePlaceholder')}
                  aria-label={t('review.noteAria')}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === submission.id}
                    onClick={() => void decide(submission.id, 'approved')}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {t('review.approve')}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === submission.id}
                    onClick={() => void decide(submission.id, 'rejected')}
                    className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    {t('review.reject')}
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Recently reviewed */}
      {reviewed.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t('review.recentlyReviewed')}
          </h2>
          <ul className="space-y-2">
            {reviewed.map((submission) => (
              <li
                key={submission.id}
                className="rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${STATUS_CLASS[submission.status]}`}>
                    {t(`submissions.status.${submission.status}` as const)}
                  </span>
                  <span className="font-semibold">{submission.payload.title}</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    — {submission.payload.artist}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {t(`submissions.kind.${submission.kind}` as const)}
                  </span>
                </div>
                {submission.reviewNote && (
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {t('review.note', { note: submission.reviewNote })}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
