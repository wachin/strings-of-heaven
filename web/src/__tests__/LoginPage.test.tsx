import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { LoginPage } from '../pages/LoginPage';

const state = vi.hoisted(() => ({
  auth: {
    user: null as { id: string; email: string } | null,
    role: null as 'moderator' | 'contributor' | null,
    loading: false,
    signOut: async () => {},
  },
  signIn: vi.fn(async (_email: string, _password: string) => {}),
}));

vi.mock('../hooks/useAuth', () => ({ useAuth: () => state.auth }));
vi.mock('../supabase/moderation', () => ({
  signInWithEmail: (email: string, password: string) => state.signIn(email, password),
}));

function renderAt() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/submissions" element={<p>submissions page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    state.auth = { user: null, role: null, loading: false, signOut: async () => {} };
    state.signIn.mockClear();
    state.signIn.mockImplementation(async () => {});
  });

  it('shows the email and password form', () => {
    renderAt();

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
  });

  it('signs in and opens My submissions', async () => {
    const user = userEvent.setup();
    renderAt();

    await user.type(screen.getByLabelText('Email'), 'persona@ejemplo.com');
    await user.type(screen.getByLabelText('Password'), 'secreto');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(state.signIn).toHaveBeenCalledWith('persona@ejemplo.com', 'secreto');
    expect(await screen.findByText('submissions page')).toBeInTheDocument();
  });

  it('shows the error when the sign-in fails', async () => {
    const user = userEvent.setup();
    state.signIn.mockRejectedValueOnce(new Error('Invalid login credentials'));
    renderAt();

    await user.type(screen.getByLabelText('Email'), 'persona@ejemplo.com');
    await user.type(screen.getByLabelText('Password'), 'mal');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid login credentials');
  });

  it('shows who is signed in and offers sign out', async () => {
    state.auth = { user: { id: 'u-1', email: 'mod@example.com' }, role: 'moderator', loading: false, signOut: async () => {} };
    renderAt();

    expect(screen.getByText(/mod@example.com · Moderator/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Review queue' })).toBeInTheDocument();
  });
});
