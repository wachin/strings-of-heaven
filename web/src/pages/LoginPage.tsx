/**
 * LoginPage — email + password sign-in for collaborators.
 *
 * Accounts are created by the administrator in Supabase (Authentication →
 * Users); there is no public sign-up form.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePageTitle } from '../hooks/usePageTitle';
import { useAuth } from '../hooks/useAuth';
import { signInWithEmail } from '../supabase/moderation';
import { useI18n } from '../i18n';

const INPUT =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm ' +
  'focus:outline-none focus:ring-2 focus:ring-indigo-500 ' +
  'dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

export function LoginPage() {
  const { t } = useI18n();
  usePageTitle(t('login.titlePage'));
  const navigate = useNavigate();
  const { user, role, loading, signOut } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await signInWithEmail(email.trim(), password);
      navigate('/submissions');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('login.error'));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16" role="status" aria-label={t('login.loading')}>
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (user) {
    return (
      <section className="mx-auto max-w-md space-y-4">
        <h1 className="text-2xl font-bold">{t('login.signedIn')}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {user.email} · {role === 'moderator' ? t('login.roleModerator') : t('login.roleContributor')}
        </p>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/submissions"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {t('auth.mySubmissions')}
          </Link>
          {role === 'moderator' && (
            <Link
              to="/review"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              {t('login.reviewQueue')}
            </Link>
          )}
          <button
            type="button"
            onClick={() => void signOut()}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            {t('auth.signOut')}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-md space-y-5">
      <div>
        <h1 className="text-2xl font-bold">{t('login.title')}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {t('login.intro')}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="email" className="block text-sm font-medium">
            {t('login.email')}
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
            className={INPUT}
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="password" className="block text-sm font-medium">
            {t('login.password')}
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            className={INPUT}
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitting ? t('login.submitting') : t('login.title')}
        </button>
      </form>

      <p className="text-sm text-slate-500 dark:text-slate-400">
        {t('login.noAccount')}
      </p>
    </section>
  );
}
