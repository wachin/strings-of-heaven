/**
 * Supabase project used for the song moderation queue.
 *
 * Both values are PUBLIC by design — they ship inside the browser bundle and
 * are safe to commit. Security comes from the Row Level Security policies in
 * `supabase/schema.sql`:
 *   - a signed-in collaborator can only insert a `pending` submission;
 *   - only a moderator account can approve or reject it;
 *   - the anon key alone cannot write anything.
 *
 * Never put the `service_role` / secret key anywhere in this repository.
 */
export const SUPABASE_URL = 'https://adtczybjtjgscpotpbam.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY =
  'sb_publishable_5PXmSNcrYg7wNrk82D3CXg_cy7xQJuc';
