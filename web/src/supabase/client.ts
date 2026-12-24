import { createClient } from '@supabase/supabase-js';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@shared/supabase';

/**
 * The Supabase project that holds the moderation queue.
 *
 * The URL and publishable key are public by design (see shared/supabase.ts);
 * what a user may read or write is enforced by the RLS policies in
 * `supabase/schema.sql`.
 */
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
