/**
 * MySubmissionsPage — what this collaborator has sent, and what happened to it.
 *
 * Shows every submission of the signed-in user with its status (pending,
 * approved, rejected) and the moderator's note when there is one.
 */

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Submission, SubmissionStatus } from '@shared/song/moderation';
import { useI18n } from '../i18n';
import { usePageTitle } from '../hooks/usePageTitle';
import { useAuth } from '../hooks/useAuth';
import { fetchMySubmissions } from '../supabase/moderation';

const STATUS_CLASS: Record<SubmissionStatus, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  approved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
};

export function MySubmissionsPage() {
  const { t } = useI18n();
  usePageTitle(t('submissions.titlePage'));
  const { user, loading: authLoading } = useAuth();

  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      setSubmissions(await fetchMySubmissions(userId));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('submissions.errorLoad'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    void load(user.id);
  }, [authLoading, user, load]);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center py-16" role="status" aria-label={t('submissions.loading')}>
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">{t('submissions.heading')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          <Link to="/login" className="text-indigo-600 hover:underline dark:text-indigo-400">
            {t('submissions.signIn')}
          </Link>{' '}
          — {t('submissions.signInPrefix')}
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('submissions.heading')}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {submissions.length === 0
              ? t('submissions.empty')
              : t(submissions.length === 1 ? 'submissions.count.one' : 'submissions.count.other', { count: submissions.length })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {t('submissions.newSong')}
          </Link>
          <Link
            to="/songs"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            {t('submissions.allSongs')}
          </Link>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
          {error}
        </p>
      )}

      {!error && submissions.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
          <p className="text-slate-500 dark:text-slate-400">{t('submissions.nothingSent')}</p>
          <p className="mt-2 text-sm text-slate-400 dark:text-slate-500">
            {t('submissions.hint')}
          </p>
        </div>
      )}

      {submissions.length > 0 && (
        <ul className="space-y-3">
          {submissions.map((submission) => (
            <li
              key={submission.id}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{submission.payload.title}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {submission.payload.artist}
                  </p>
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-xs font-medium ${STATUS_CLASS[submission.status]}`}
                >
                  {t(`submissions.status.${submission.status}` as const)}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">
                  {t(`submissions.kind.${submission.kind}` as const)}
                </span>
                <span>{t('submissions.sent', { date: new Date(submission.createdAt).toLocaleDateString() })}</span>
                {submission.kind === 'edit' && submission.targetSongId && (
                  <Link
                    to={`/song/${encodeURIComponent(submission.targetSongId)}`}
                    className="text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    {t('submissions.openPublished')}
                  </Link>
                )}
              </div>

              {submission.reviewNote && (
                <p className="mt-2 rounded-lg bg-slate-50 p-2 text-sm text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                  <span className="font-semibold">{t('submissions.reviewerNote')}</span>{' '}
                  {submission.reviewNote}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
