import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useI18n } from '../i18n';

const LINK =
  'rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800';

/**
 * Header entry point for the moderation workflow: "Sign in" when signed out;
 * "My submissions" (and "Review" for moderators) plus "Sign out" when signed in.
 */
export function AuthMenu() {
  const { user, role, loading, signOut } = useAuth();
  const { t } = useI18n();

  if (loading) return null;

  if (!user) {
    return (
      <Link to="/login" className={LINK}>
        {t('auth.signIn')}
      </Link>
    );
  }

  return (
    <>
      <Link to="/submissions" className={LINK}>
        {t('auth.mySubmissions')}
      </Link>
      {role === 'moderator' && (
        <Link to="/review" className={LINK}>
          {t('auth.review')}
        </Link>
      )}
      <button
        type="button"
        onClick={() => void signOut()}
        title={user.email ?? undefined}
        aria-label={
          user.email ? t('auth.signOutEmail', { email: user.email }) : t('auth.signOut')
        }
        className={LINK}
      >
        {t('auth.signOut')}
      </button>
    </>
  );
}
