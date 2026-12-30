/**
 * Moderation: what a collaborator sends for review, and how approved
 * submissions become part of the published catalogue.
 *
 * Pure types and helpers so the web app (today) and the future mobile app can
 * share them. The matching database schema is `supabase/schema.sql`.
 */

import type { SongDraft, SongEntry } from '../types/song';
import { songSlug } from './authoring';
import { sortCatalogSongs } from './catalog';

export type SubmissionKind = 'new' | 'edit';
export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export const SUBMISSION_KIND_LABELS: Record<SubmissionKind, string> = {
  new: 'New song',
  edit: 'Edit suggestion',
};

export const SUBMISSION_STATUS_LABELS: Record<SubmissionStatus, string> = {
  pending: 'Pending review',
  approved: 'Approved',
  rejected: 'Rejected',
};

/** A row of the `submissions` table, exactly as Supabase returns it. */
export interface SubmissionRow {
  id: string;
  kind: SubmissionKind;
  /** Catalog song id when kind = 'edit'. */
  target_song_id: string | null;
  payload: SongDraft;
  status: SubmissionStatus;
  submitted_by: string;
  created_at: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_note: string | null;
}

/** A row with the snake_case fields translated to the app's camelCase. */
export interface Submission {
  id: string;
  kind: SubmissionKind;
  targetSongId: string | null;
  payload: SongDraft;
  status: SubmissionStatus;
  submittedBy: string;
  createdAt: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewNote: string | null;
}

export function rowToSubmission(row: SubmissionRow): Submission {
  return {
    id: row.id,
    kind: row.kind,
    targetSongId: row.target_song_id,
    payload: row.payload,
    status: row.status,
    submittedBy: row.submitted_by,
    createdAt: row.created_at,
    reviewedBy: row.reviewed_by,
    reviewedAt: row.reviewed_at,
    reviewNote: row.review_note,
  };
}

/** The draft fields of an existing song (drops id/timestamps/version). */
export function draftFromSong(song: SongEntry): SongDraft {
  const { id: _id, createdAt: _c, updatedAt: _u, version: _v, ...draft } = song;
  return draft;
}

/** Fields compared when showing what a suggestion changed. */
export const COMPARED_FIELDS: (keyof SongDraft)[] = [
  'title',
  'artist',
  'type',
  'capo',
  'tuning',
  'key',
  'bpm',
  'timeSignature',
  'difficulty',
  'description',
  'body',
  'videos',
];

/** Human-readable names of the fields that differ between two drafts. */
export function describeChanges(before: SongDraft, after: SongDraft): string[] {
  return COMPARED_FIELDS.filter(
    (field) => String(before[field] ?? '') !== String(after[field] ?? ''),
  );
}

/** The part of a submission that publish matters for. */
export type PublishedSubmission = Pick<
  Submission,
  'kind' | 'targetSongId' | 'payload' | 'status' | 'createdAt' | 'reviewedAt'
>;

/**
 * The published catalogue = the bundled `shared/data/catalog/*.json` songs plus
 * every **approved** submission in Supabase.
 *
 * - an approved `edit` replaces the fields of the song named by `targetSongId`
 *   (its id and version history are kept; version goes up by one);
 * - an approved `new` adds a song whose id is the title+artist slug; if that id
 *   is already taken, `-2`, `-3`, … is appended.
 *
 * Pending and rejected submissions are ignored: only a moderator's approval
 * publishes anything.
 */
export function mergePublishedSongs(
  bundled: SongEntry[],
  submissions: PublishedSubmission[],
): SongEntry[] {
  const byId = new Map<string, SongEntry>();
  for (const song of bundled) byId.set(song.id, song);

  const taken = new Set(byId.keys());

  const approved = [...submissions]
    .filter((sub) => sub.status === 'approved')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  for (const sub of approved) {
    if (sub.kind === 'edit') {
      if (!sub.targetSongId) continue;
      const current = byId.get(sub.targetSongId);
      if (!current) continue;
      byId.set(current.id, {
        ...current,
        ...sub.payload,
        id: current.id,
        version: current.version + 1,
        updatedAt: sub.reviewedAt ?? sub.createdAt,
      });
      continue;
    }

    const base = songSlug(sub.payload);
    let id = base;
    let suffix = 1;
    while (taken.has(id)) {
      suffix += 1;
      id = `${base}-${suffix}`;
    }
    taken.add(id);
    byId.set(id, {
      id,
      ...sub.payload,
      createdAt: sub.createdAt,
      updatedAt: sub.reviewedAt ?? sub.createdAt,
      version: 1,
    });
  }

  return sortCatalogSongs([...byId.values()]);
}
