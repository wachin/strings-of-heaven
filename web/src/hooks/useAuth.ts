/**
 * Session and role of the signed-in collaborator.
 *
 * `user` is null when signed out. `role` is 'moderator' only for the accounts
 * marked in public.profiles — the database enforces the same rule with RLS, so
 * this is only used to decide what to *show*.
 */

import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../supabase/client';
import { fetchMyRole, type Role } from '../supabase/moderation';

export interface AuthState {
  user: User | null;
  role: Role | null;
  loading: boolean;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({ user: null, role: null, loading: true });

  useEffect(() => {
    let active = true;

    async function load(user: User | null) {
      if (!user) {
        if (active) setState({ user: null, role: null, loading: false });
        return;
      }
      try {
        const role = await fetchMyRole(user.id);
        if (active) setState({ user, role, loading: false });
      } catch {
        // Unknown role is treated as a plain contributor (least privilege).
        if (active) setState({ user, role: 'contributor', loading: false });
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      if (active) void load(data.session?.user ?? null);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer: calling other Supabase helpers synchronously inside the
      // callback can deadlock the auth lock.
      void Promise.resolve().then(() => load(session?.user ?? null));
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  return { ...state, signOut };
}
