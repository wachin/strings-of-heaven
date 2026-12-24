# Supabase tutorial — how the moderation queue works

This is a hands-on tour of **https://supabase.com/** using only what this
project actually did: the strings-of-heaven project, the tables we created, and
the screens we used. It is written so that a third person can follow it from
zero to a working moderation queue.

Supabase hosts a PostgreSQL database, an authentication service and a REST API
for us. Those three pieces are exactly what the moderation flow needs: accounts
for the collaborators, a place to store the songs they send for review, and a
way for the website to read the approved ones.

**Contents**

1. [What we built with Supabase](#1-what-we-built-with-supabase)
2. [Create the project](#2-create-the-project)
3. [Find the project URL and the publishable key](#3-find-the-project-url-and-the-publishable-key)
4. [The SQL Editor](#4-the-sql-editor)
5. [What the schema creates](#5-what-the-schema-creates)
6. [Create the accounts](#6-create-the-accounts)
7. [Make exactly one account a moderator](#7-make-exactly-one-account-a-moderator)
8. [Check the rules with curl](#8-check-the-rules-with-curl)
9. [The full moderation flow](#9-the-full-moderation-flow)
10. [How the website talks to Supabase](#10-how-the-website-talks-to-supabase)
11. [Maintenance and good practices](#11-maintenance-and-good-practices)
12. [Troubleshooting](#12-troubleshooting)

---

## 1. What we built with Supabase

The songbook has 282 published songs that live in the repository
(`shared/data/catalog/*.json`). Collaborators who do not use git can still send
a **new song** or **suggest a change** to a published one: their submission is
stored in Supabase as `pending`, and nothing appears on the site until a
moderator approves it.

```
collaborator  ──▶  web app  ──▶  Supabase (submissions table, status = pending)
                                          │
moderator     ──▶  /review page  ──▶  approve / reject (status changes)
                                          │
everyone      ◀──  website reads approved rows  ◀──┘
```

Two tables and one rule do all of it:

| Piece | What it is for |
|---|---|
| `profiles` | Who moderates (role `contributor` or `moderator`) |
| `submissions` | The queue: a new song or an edit suggestion, its state and who reviewed it |
| Row Level Security (RLS) | The database itself refuses anything a user should not do |

---

## 2. Create the project

Sign up at **https://supabase.com/**, then create an **organization** (we used
*Strings of Heaven*, plan **Free**) and inside it a **new project**. The form
has these fields:

| Field | What we put | Notes |
|---|---|---|
| **Organization** | `Strings of Heaven` (FREE) | The plan is Free; nothing in this tutorial needs a paid one |
| **GitHub (optional)** | skipped | Not needed: the schema is pasted into the SQL Editor |
| **Project name** | `strings-of-heaven` | Any name |
| **Database password** | generated and stored in a password manager | The PostgreSQL password. Nobody in the project has it in the repository; keep it safe |
| **Region** | Americas → East US (North Virginia) | Any region close to the people using the site |
| **Data access → Enable Data API** | checked | Exposes the database as a REST API — this is what the website calls |
| **Data access → Grant API access to new tables automatically** | checked | New tables are reachable through the API without extra grants |
| **Data access → Enable RLS on new tables automatically** | checked | Safety net: a new table starts *closed* until policies allow something |

Leave **Advanced configuration** untouched and press **Create new project**.
It takes a minute or two to finish provisioning.

### The parts of the dashboard we used

| Screen | Where | What we did there |
|---|---|---|
| **SQL Editor** | Left sidebar, terminal icon | Ran the schema and the moderator queries |
| **Table Editor** | Left sidebar, table icon | Looked at `profiles` and `submissions` |
| **Authentication → Users** | Left sidebar, people icon | Created the collaborator accounts |
| **Settings → API Keys** | Gear icon at the bottom left | Copied the **publishable** key |
| **Integrations → Data API** | Data API page | Saw the API URL (`https://…supabase.co/rest/v1/`) |
| **Connect** | Green button, top bar | Shows the URL + key snippet for client code |

---

## 3. Find the project URL and the publishable key

The website needs two values:

1. **Project URL** — shown as *API URL* on the **Data API** page, ending in
   `/rest/v1/`:

   ```
   https://<your-project-ref>.supabase.co/rest/v1/
   ```

   What the app needs is the part **without** `/rest/v1/`:
   `https://<your-project-ref>.supabase.co`. Ours is
   `https://adtczybjtjgscpotpbam.supabase.co`.

2. **Publishable key** — in **Settings → API Keys** (also shown by the **Connect**
   button → **App Frameworks**). It starts with `sb_publishable_…`. (Older
   projects call it `anon`.)

Both live in [`shared/supabase.ts`](../shared/supabase.ts):

```ts
export const SUPABASE_URL = 'https://adtczybjtjgscpotpbam.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_…';
```

**These two values are public on purpose.** They are downloaded by every browser
that opens the site, so they are committed to the repository. Security does
**not** come from hiding them: it comes from the RLS policies in section 5.

> ⚠️ **Never** copy the **Secret key** / `service_role` (`sb_secret_…`). That one
> bypasses every rule and must stay inside the Supabase dashboard. It is neither
> in the repository nor in the browser bundle.

---

## 4. The SQL Editor

Open **SQL Editor** in the left sidebar. The first time it offers three
options when you click **+ New**:

| Option | What it is |
|---|---|
| **Create a new snippet** | A saved SQL query — this is the one we used |
| **Create a new logs query** | Queries for logs, not for the database |
| **Create a new folder** | Just a folder to organise snippets |

Paste the whole content of [`supabase/schema.sql`](../supabase/schema.sql) (the
file itself, not its name) into the editor and press the green **Run** button.

### The "destructive operations" warning

The first time, Supabase shows:

> **Potential issue detected** — This query includes destructive operations…

That is normal here. The script contains:

```sql
drop policy if exists "…" on public.submissions;
drop trigger if exists on_auth_user_created on auth.users;
```

`drop … if exists` is what makes the script **safe to run more than once**: it
removes the policy/trigger if it is already there and creates it again. On the
first run they do not exist, so nothing is deleted, and the two tables are new
and empty. Confirm and run it.

The expected result is **«Success. No rows returned»**: the script creates
objects, it does not return rows.

---

## 5. What the schema creates

Open **Table Editor** in the left sidebar. After the script runs you will see
two new tables: `profiles` and `submissions`.

### `profiles` — who moderates

| Column | Meaning |
|---|---|
| `user_id` | The account (points to `auth.users`) |
| `role` | `contributor` (default) or `moderator` |
| `created_at` | When the profile row was created |

Every new account gets its profile automatically through a small trigger on
`auth.users` (`handle_new_user`). The helper function `is_moderator()` returns
true for the signed-in user only if their profile says `moderator`.

### `submissions` — the queue

| Column | Meaning |
|---|---|
| `id` | Submission id (uuid) |
| `kind` | `new` (a new song) or `edit` (a change to a published song) |
| `target_song_id` | The published song being edited (only for `edit`) |
| `payload` | The song fields as JSON: title, artist, body, key, capo, … |
| `status` | `pending` → `approved` or `rejected` |
| `submitted_by` | The account that sent it |
| `created_at` | When it was sent |
| `reviewed_by`, `reviewed_at`, `review_note` | Who reviewed it, when, and an optional note for the author |

### Row Level Security — the part that matters

RLS is enabled on both tables. A row is only visible or writable if a policy
allows it:

| Policy | Who | Effect |
|---|---|---|
| `profiles: read own` | signed-in | A user sees only their own profile |
| `submissions: read approved` | everyone | Approved songs are public |
| `submissions: read own` | signed-in | A user sees what they sent, in any state |
| `submissions: moderator read all` | moderators | The whole review queue |
| `submissions: insert pending` | signed-in | Can only create a `pending` row in their own name, with `reviewed_by`/`reviewed_at` empty |
| `submissions: moderator update` | moderators | Only a moderator can change the status |
| `submissions: moderator delete` | moderators | Only a moderator can delete a row |

Because the rule lives in the database, **tampering with the browser does not
help**: an ordinary account that sends `status: "approved"` gets a
`row-level security policy` error.

---

## 6. Create the accounts

The collaborators do not sign up themselves. Go to **Authentication → Users →
Add user** and create one account per person (email + password). Mark **Auto
Confirm User** so they can sign in immediately.

Why that mark: in this project *Authentication → Settings* has
`disable_signup = false` and `mailer_autoconfirm = false`, which means accounts
created through the API need an email confirmation instead of working at once.

---

## 7. Make exactly one account a moderator

Every account is `contributor` when created. In **SQL Editor**, replace the
query with this one, **replacing the email with the exact account email**
(lowercase; `=` is case-sensitive), and press **Run**:

```sql
-- Make sure every account has its profile row (needed if the account was
-- created before the schema was applied).
insert into public.profiles (user_id)
select id from auth.users
on conflict (user_id) do nothing;

-- Only this account becomes a moderator; everybody else stays contributor.
update public.profiles
   set role = case
     when user_id in (select id from auth.users where email = 'you@example.com')
       then 'moderator'
     else 'contributor'
   end;
```

Check the result with:

```sql
select u.email, p.role
  from public.profiles p
  join auth.users u on u.id = p.user_id
 order by p.role desc, u.email;
```

You should see **exactly one** `moderator` row. The same information is
visible in **Table Editor → profiles** (role column).

> If nobody shows as moderator, the email in the `update` did not match any
> account. Copy it straight from `select email from auth.users;`.

---

## 8. Check the rules with curl

The REST API can be called from a terminal. This is how we verified the
policies; use the **publishable** key as the `apikey` header:

```bash
BASE=https://adtczybjtjgscpotpbam.supabase.co
KEY=sb_publishable_…

# 1. Approved submissions are public (empty until something is approved)
curl -s "$BASE/rest/v1/submissions?select=*" \
  -H "apikey: $KEY"

# 2. An anonymous insert must be refused
curl -s -X POST "$BASE/rest/v1/submissions" \
  -H "apikey: $KEY" -H "Content-Type: application/json" \
  -d '{"kind":"new","payload":{"title":"x","artist":"y","body":"z"}}'
# → 401  "new row violates row-level security policy for table \"submissions\""

# 3. Nobody can read other profiles anonymously
curl -s "$BASE/rest/v1/profiles?select=*" -H "apikey: $KEY"
# → []
```

The API URL is the project URL plus `/rest/v1/`.

---

## 9. The full moderation flow

This is the sequence that was tested end to end:

1. A collaborator opens `https://wachin.github.io/strings-of-heaven/login`
   and signs in with the account created in section 6.
2. They open a published song and press **Suggest a change** (or open
   **Submit** to send a new song) and press **Send suggestion** /
   **Send for review**. The submission lands in Supabase as `pending`.
3. **My submissions** (`/submissions`) lists their own submissions with their
   state and any review note.
4. The moderator opens **Review** (`/review`), sees the queue, and presses
   **Approve** or **Reject** (optionally with a note for the author).
5. An approved new song appears in **Songs** under *Published catalog*; an
   approved edit changes the published song. Anyone visiting the site sees it.

Only the moderator account sees the **Review** link in the header. The
database enforces the same thing even if someone types `/review` by hand.

---

## 10. How the website talks to Supabase

| File | Role |
|---|---|
| [`shared/supabase.ts`](../shared/supabase.ts) | Project URL and publishable key (public) |
| [`web/src/supabase/client.ts`](../web/src/supabase/client.ts) | The Supabase client |
| [`web/src/supabase/moderation.ts`](../web/src/supabase/moderation.ts) | Auth and the `submissions` calls (submit, list, review) |
| [`web/src/hooks/useAuth.ts`](../web/src/hooks/useAuth.ts) | Session + role of the signed-in user |
| [`web/src/hooks/usePublishedCatalog.ts`](../web/src/hooks/usePublishedCatalog.ts) | Bundled catalogue + approved submissions |
| [`shared/song/moderation.ts`](../shared/song/moderation.ts) | Pure logic: merge approved submissions into the catalogue, describe what changed |
| [`supabase/schema.sql`](../supabase/schema.sql) | The schema you run in the SQL Editor |

If Supabase is unreachable — offline, or the free project asleep — the site
keeps working with the bundled catalogue; the approved submissions are simply
not shown until it responds again.

**Permanent copy in git.** `npm run export:approved` (dry run) and
`npm run export:approved -- --write` copy the approved submissions into
`shared/data/catalog/*.json`, so they also become bundled songs. It uses only
the publishable key, since approved submissions are public.

---

## 11. Maintenance and good practices

| Situation | What to do |
|---|---|
| Add a collaborator | Authentication → Users → Add user (Auto Confirm User); their role is `contributor` |
| Change who moderates | Run the `update public.profiles …` of section 7 again with the new email |
| Remove a moderator | Set their `role` back to `contributor` |
| Someone forgot their password | Authentication → Users → the account → reset |
| The free project is inactive for a week | Supabase can pause it; reopen it from the dashboard. The website falls back to the bundled catalogue meanwhile |
| You want to see the queue | Table Editor → `submissions`, filter `status = pending` |
| A rule seems wrong | SQL Editor: `select * from pg_policies where schemaname = 'public';` |

Never commit the **secret / `service_role`** key. Never edit a `pending`
submission into `approved` by hand unless you really mean to publish it.

---

## 12. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `/review` says «Only moderators can review submissions» | The account is still `contributor` | Section 7, with the exact email |
| All accounts show `contributor` after the `update` | The email did not match (typo or different case) | `select email from auth.users;` and copy it exactly |
| Submission fails with «You are not allowed to do that. Are you signed in?» | Not signed in, or the session expired | Sign in again |
| A new song is not published after approval | The browser was on an old page | Reload; the site fetches approved submissions when it loads |
| The SQL Editor shows `syntax error at or near "supabase"` | The *file path* was pasted instead of the file contents | Paste the whole content of `supabase/schema.sql` |
| A warning about «destructive operations» when running the schema | The script has `drop policy if exists` | Safe: confirm and run |
| `row-level security policy` when calling the REST API | Normal for anonymous writes | Writes need a signed-in account (or a moderator, for reviews) |

---

**See also:** the moderation section of the main [README](../README.md), the
project state in [AGENT-HANDOFF.md](../AGENT-HANDOFF.md) and, for the desktop
editor, [`docs/GUIA-PRINCIPIANTES.md`](./GUIA-PRINCIPIANTES.md) (in Spanish).
