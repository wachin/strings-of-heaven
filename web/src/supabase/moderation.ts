/**
 * Supabase calls for the moderation workflow.
 *
 * Every call goes through the public (`anon` / publishable) key; what a user is
 * allowed to read or write is enforced by the RLS policies in
 * `supabase/schema.sql`, not by this file.
 */

import { supabase } from './client';
import type {
  SubmissionKind,
  SubmissionRow,
  SubmissionStatus,
} from '@shared/song/moderation';
import { rowToSubmission, type Submission } from '@shared/song/moderation';
import type { SongDraft } from '@shared/types/song';

export type Role = 'contributor' | 'moderator';

/** Turn Postgres/RLS errors into something a collaborator can understand. */
export function friendlyError(message: string): string {
  if (/row-level security/i.test(message)) {
    return 'You are not allowed to do that. Are you signed in?';
  }
  if (/duplicate key/i.test(message)) {
    return 'That already exists.';
  }
  if (/Failed to fetch|NetworkError|fetch failed/i.test(message)) {
    return 'Could not reach the server. Check your connection and try again.';
  }
  return message;
}

function unwrap<T>(
  result: { data: T | null; error: { message: string } | null },
  fallback: string,
): T {
  if (result.error) throw new Error(friendlyError(result.error.message));
  if (result.data === null) throw new Error(fallback);
  return result.data;
}

// ── Auth ─────────────────────────────────────────────────────────────────────

export async function signInWithEmail(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(friendlyError(error.message));
}

export async function signOutNow(): Promise<void> {
  await supabase.auth.signOut();
}

export async function fetchMyRole(userId: string): Promise<Role> {
  const { data, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw new Error(friendlyError(error.message));
  return data?.role === 'moderator' ? 'moderator' : 'contributor';
}

// ── Submissions ──────────────────────────────────────────────────────────────

/** Send a new song or an edit suggestion. Always lands as `pending`. */
export async function submitForReview(input: {
  kind: SubmissionKind;
  targetSongId?: string | null;
  payload: SongDraft;
}): Promise<Submission> {
  const { data, error } = await supabase
    .from('submissions')
    .insert({
      kind: input.kind,
      target_song_id: input.targetSongId ?? null,
      payload: input.payload,
    })
    .select()
    .single();
  if (error) throw new Error(friendlyError(error.message));
  return rowToSubmission(data as SubmissionRow);
}

/** Approved submissions are public; they join the published catalogue. */
export async function fetchApprovedSubmissions(): Promise<Submission[]> {
  const { data, error } = await supabase
    .from('submissions')
    .select('*')
    .eq('status', 'approved')
    .order('created_at', { ascending: true });
  if (error) throw new Error(friendlyError(error.message));
  return ((data ?? []) as SubmissionRow[]).map(rowToSubmission);
}

/** Everything this user sent, newest first. */
export async function fetchMySubmissions(userId: string): Promise<Submission[]> {
  const { data, error } = await supabase
    .from('submissions')
    .select('*')
    .eq('submitted_by', userId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(friendlyError(error.message));
  return ((data ?? []) as SubmissionRow[]).map(rowToSubmission);
}

/** The moderator's queue: pending first, then the latest reviewed ones. */
export async function fetchPendingSubmissions(): Promise<Submission[]> {
  const { data, error } = await supabase
    .from('submissions')
    .select('*')
    .eq('status', 'pending')
    .order('created_at', { ascending: true });
  if (error) throw new Error(friendlyError(error.message));
  return ((data ?? []) as SubmissionRow[]).map(rowToSubmission);
}

export async function fetchReviewedSubmissions(limit = 30): Promise<Submission[]> {
  const { data, error } = await supabase
    .from('submissions')
    .select('*')
    .neq('status', 'pending')
    .order('reviewed_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(friendlyError(error.message));
  return ((data ?? []) as SubmissionRow[]).map(rowToSubmission);
}

/** Approve or reject. Only a moderator passes the RLS policy. */
export async function reviewSubmission(input: {
  id: string;
  status: Exclude<SubmissionStatus, 'pending'>;
  note: string | null;
  reviewerId: string;
}): Promise<void> {
  const { error } = await supabase
    .from('submissions')
    .update({
      status: input.status,
      review_note: input.note,
      reviewed_by: input.reviewerId,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', input.id);
  if (error) throw new Error(friendlyError(error.message));
}

export { unwrap };
