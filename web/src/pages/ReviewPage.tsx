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
  SUBMISSION_KIND_LABELS,
  SUBMISSION_STATUS_LABELS,
  describeChanges,
  draftFromSong,
  type Submission,
  type SubmissionStatus,
} from '@shared/song/moderation';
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
  usePageTitle('Review — Strings Of Heaven');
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
      setError(err instanceof Error ? err.message : 'Could not load the review queue.');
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
      setError(err instanceof Error ? err.message : 'Could not save the review.');
    } finally {
      setBusyId(null);
    }
  }

  if (authLoading || (loading && role === 'moderator')) {
    return (
      <div className="flex items-center justify-center py-16" role="status" aria-label="Loading review queue">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <section className="space-y-3">
        <h1 className="text-2xl font-bold">Review</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          <Link to="/login" className="text-indigo-600 hover:underline dark:text-indigo-400">
            Sign in
          </Link>{' '}
          with a moderator account to review submissions.
        </p>
      </section>
    );
  }

  if (role !== 'moderator') {
    return (
      <section className="space-y-3">
        <h1 className="text-2xl font-bold">Review</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Only moderators can review submissions.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Review</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {pending.length === 0
              ? 'Nothing is waiting for review.'
              : `${pending.length} ${pending.length === 1 ? 'submission is' : 'submissions are'} waiting for review.`}
          </p>
        </div>
        <Link
          to="/songs"
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          All songs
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
          <p className="text-slate-500 dark:text-slate-400">Nothing waiting for review.</p>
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
                      {SUBMISSION_KIND_LABELS[submission.kind]}
                    </span>
                    <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${STATUS_CLASS[submission.status]}`}>
                      {SUBMISSION_STATUS_LABELS[submission.status]}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold">{submission.payload.title}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {submission.payload.artist}
                  </p>
                  <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                    Sent {new Date(submission.createdAt).toLocaleString()}
                  </p>
                </div>
                {submission.kind === 'edit' && submission.targetSongId && (
                  <Link
                    to={`/song/${encodeURIComponent(submission.targetSongId)}`}
                    className="shrink-0 text-sm text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Open the current song
                  </Link>
                )}
              </div>

              {submission.kind === 'edit' && target && (
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Editing <strong>{target.title}</strong> — changed:{' '}
                  <span className="font-semibold">
                    {changes.length > 0 ? changes.join(', ') : 'nothing'}
                  </span>
                </p>
              )}

              <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-950">
                {submission.payload.body}
              </pre>

              <div className="mt-3 space-y-2">
                <textarea
                  rows={2}
                  value={notes[submission.id] ?? ''}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [submission.id]: e.target.value }))
                  }
                  placeholder="Note for the author (optional)"
                  aria-label="Note for the author"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === submission.id}
                    onClick={() => void decide(submission.id, 'approved')}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === submission.id}
                    onClick={() => void decide(submission.id, 'rejected')}
                    className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    Reject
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
            Recently reviewed
          </h2>
          <ul className="space-y-2">
            {reviewed.map((submission) => (
              <li
                key={submission.id}
                className="rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${STATUS_CLASS[submission.status]}`}>
                    {SUBMISSION_STATUS_LABELS[submission.status]}
                  </span>
                  <span className="font-semibold">{submission.payload.title}</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    — {submission.payload.artist}
                  </span>
                  <span className="text-xs text-slate-400 dark:text-slate-500">
                    {SUBMISSION_KIND_LABELS[submission.kind]}
                  </span>
                </div>
                {submission.reviewNote && (
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Note: {submission.reviewNote}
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
