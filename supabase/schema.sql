-- ============================================================================
-- Strings of Heaven — moderation schema
-- ============================================================================
-- Run this ONCE in the Supabase SQL Editor:
--   Dashboard → SQL Editor → New query → paste → Run
--
-- It is safe to run more than once (idempotent).
--
-- What it creates:
--   public.profiles     — who is a moderator
--   public.submissions  — songs / edits waiting for review, and the approved ones
--
-- Security model (Row Level Security):
--   * A signed-in collaborator can only INSERT a submission as `pending`, in
--     their own name. The database itself refuses `approved`, so nobody can
--     publish by tampering with the browser.
--   * Only a moderator can change a submission's status.
--   * Anyone (even without an account) can read `approved` submissions: those
--     are the published songs.
--   * A user can read their own submissions in any state.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Who is a moderator
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  role       text not null default 'contributor'
             check (role in ('contributor', 'moderator')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own"
  on public.profiles for select
  using (user_id = auth.uid());

-- Someone reading their own profile needs to know whether they moderate.
create or replace function public.is_moderator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where user_id = auth.uid() and role = 'moderator'
  );
$$;

-- Every new account gets a contributor profile automatically.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id) values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. Submissions (new songs and edit suggestions)
-- ----------------------------------------------------------------------------
create table if not exists public.submissions (
  id             uuid primary key default gen_random_uuid(),
  kind           text not null check (kind in ('new', 'edit')),
  target_song_id text,                       -- catalog song id when kind = 'edit'
  payload        jsonb not null,             -- the SongDraft being submitted
  status         text not null default 'pending'
                 check (status in ('pending', 'approved', 'rejected')),
  submitted_by   uuid not null default auth.uid()
                 references auth.users (id) on delete cascade,
  created_at     timestamptz not null default now(),
  reviewed_by    uuid references auth.users (id),
  reviewed_at    timestamptz,
  review_note    text,
  constraint edit_has_target check (kind <> 'edit' or target_song_id is not null)
);

create index if not exists submissions_status_idx
  on public.submissions (status, created_at);

alter table public.submissions enable row level security;

-- Anyone can read the approved ones: they are the published songs.
drop policy if exists "submissions: read approved" on public.submissions;
create policy "submissions: read approved"
  on public.submissions for select
  using (status = 'approved');

-- A user can read their own submissions, whatever their status.
drop policy if exists "submissions: read own" on public.submissions;
create policy "submissions: read own"
  on public.submissions for select
  using (submitted_by = auth.uid());

-- A moderator can read everything.
drop policy if exists "submissions: moderator read all" on public.submissions;
create policy "submissions: moderator read all"
  on public.submissions for select
  using (public.is_moderator());

-- A signed-in user can only create a PENDING submission in their own name,
-- and cannot pre-fill the review fields.
drop policy if exists "submissions: insert pending" on public.submissions;
create policy "submissions: insert pending"
  on public.submissions for insert
  to authenticated
  with check (
    submitted_by = auth.uid()
    and status = 'pending'
    and reviewed_by is null
    and reviewed_at is null
    and payload ? 'title'
    and payload ? 'artist'
    and payload ? 'body'
  );

-- Only a moderator can approve, reject or otherwise touch a submission.
drop policy if exists "submissions: moderator update" on public.submissions;
create policy "submissions: moderator update"
  on public.submissions for update
  using (public.is_moderator())
  with check (public.is_moderator());

drop policy if exists "submissions: moderator delete" on public.submissions;
create policy "submissions: moderator delete"
  on public.submissions for delete
  using (public.is_moderator());

-- ----------------------------------------------------------------------------
-- 3. API grants (harmless if "grant API access automatically" is enabled)
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on public.submissions to anon, authenticated;
grant insert, update, delete on public.submissions to authenticated;

grant select on public.profiles to authenticated;

-- ----------------------------------------------------------------------------
-- 4. Make yourself a moderator
-- ----------------------------------------------------------------------------
-- After creating your account (Authentication → Users), run this with YOUR email:
--
--   update public.profiles
--      set role = 'moderator'
--    where user_id in (
--      select id from auth.users where email = 'tu-correo@ejemplo.com'
--    );
--
-- To check who moderates:
--
--   select u.email, p.role
--     from public.profiles p
--     join auth.users u on u.id = p.user_id;
-- ============================================================================
