# 🎸 Strings Of Heaven

> An open-source guitar, piano, and ukulele chord reference app with your own song sheets — React + Redux on the web today, React Native planned.

Strings Of Heaven lets musicians look up chord diagrams, explore scales, learn music theory fundamentals, and **keep their own song sheets with chords**. The **web app** (React 18 + Redux Toolkit + Vite) is live; it shares its whole engine and store with a future **React Native** app.

| | |
|---|---|
| **Live site** | <https://wachin.github.io/strings-of-heaven/> |
| **Run it locally** | `cd web && npm run dev` → <http://127.0.0.1:5173/> |
| **Add songs to the catalog** | `python tools/song-editor/main.py` (or double-click `lanzar-editor-acordes.sh`) → see [Desktop catalog editor](#desktop-catalog-editor-pyqt6) |

---

## Features

### Chords, scales and theory

- **Chord library** — browse all chords for any root note across guitar, piano, and ukulele
- **Search by the name you already know** — type `Cm`, `Cdim7`, `C7/G`, `Csus4` or `Calt`, exactly as chord sites write them, as well as long names like `C Minor`
- **Search any note from one box** — type `Ebm` or `D#m` while C is open and the page follows the note you named; every enharmonic spelling works (`D#`=`Eb`, `G#`=`Ab`, `A#`=`Bb`, `Db`=`C#`, `Gb`=`F#`)
- **Filter by chord type** — click a type chip to show only that type; click it again to clear the filter
- **Instrument toggle** — switch between guitar, piano, and ukulele diagrams for the same chord in one tap
- **Guitar diagrams** — accurate fret-grid SVG diagrams with finger positions, barres, muted strings, and multiple voicings per chord
- **Piano diagrams** — keyboard SVG with highlighted keys and scale-degree labels per chord
- **Scale viewer** — visualize notes of any scale on the fretboard (major, natural minor, harmonic minor, pentatonic, and all 7 Greek modes)
- **Music theory** — reference for intervals, chord formulas, scale harmonization, and modes
- **YouTube videos** — up to three links per song, set in the desktop catalog editor or by signed-in users in the web form (they travel through moderation), shown under the body in YouTube's own player (built with YouTube's IFrame API, 16:9 rounded cards) with a «Watch on YouTube» link that opens the app on phones. Until the reader presses play the card shows the video's own YouTube thumbnail, fitted to the 16:9 frame (the player's own poster was cropped on phones), with the video's title and channel (from YouTube's oEmbed endpoint; the player's own title is the fallback) and the channel's avatar (resolved from the channel page by unavatar.io, since YouTube does not expose it to other sites; if the image fails the card shows just the title and channel), and the play button starts the player that is already loaded behind it. A video that cannot be embedded (its rights holder blocks it) is replaced by a card that says it can only be played on YouTube or in the app. Under that card, **Show YouTube's message** expands the error code and YouTube's own explanation. Pages with videos load Google's player and ask unavatar.io for the channel avatar — the privacy notice says so
- **Piano tutorial** — a 17-lesson beginner course for 8–15 year olds (posture, fingers, chords, scale, arpeggios, left hand, sharps/flats, two worship songs, practice routine) with illustrated keyboards; full text in Spanish and English. Linked from the footer's **Discover** section ("Tutorial de piano" / "Piano tutorial") at `/tutorial`
- **Dark / light mode**
- **Offline-first** — all chord data is bundled locally; no external API calls required

### Header

- **Both:** the brand **icon only** (the name "Strings of Heaven" shows on hover
  and, on a touch screen, briefly when the icon is tapped), the **song search
  box** (goes to `/songs?q=…`) and the sections/account links, the **ES / EN**
  language button and a **sun / moon** theme toggle.
- **Music tools:** a small **toolbox-with-a-note icon to the left of Home**
  opens a dropdown with **Chord library** (`/explore`), **Every chord. Three
  instruments.** (`/chords`) and **Piano tutorial** (`/tutorial`); it closes on
  navigation, on a click outside and with Escape.
- **Phone:** the **theme toggle floats at the top-right of the page content,
  directly under the ≡ button** (inside the main content's top padding, so it
  adds no header row and covers nothing); it scrolls with the page. The
  **≡ menu** has two columns: Home, Songs, Submit, Scales and Theory on the
  left, and the same music tools on the right (the chord explorer is shortened
  to **Every chord**); at the bottom are the account options (Sign in / My
  submissions / Review / Sign out) and ES / EN.
- **Desktop:** the sections **Home / Songs / Submit** are in the bar plus the
  music-tools icon; *Scales*, *Theory* and the *Piano tutorial* live in the
  footer ("Discover") and in the phone menu. The footer names the library link
  **Chord library** (it used to say "Explore").
- **On a song**, scrolling down past the controls bar **swaps the search box
  for that bar** (transpose / auto-scroll / ♭♯); it stays in the header while
  you keep scrolling down and gives the search box back when you scroll up.
  The icon and the ≡ menu stay in place.

### Languages

The interface is **bilingual English / Spanish**. On the first visit the app
reads the operating system / browser language (`navigator.languages`) and opens
in Spanish when it starts with `es`; otherwise English. A small **ES / EN**
button in the header switches it, and the choice is remembered in
`localStorage` (`soh.language`, written only when the ES/EN button is used, so a first visit stores nothing). Chord display names are localized too
(`C Major` → `Do Mayor`). The song content itself is whatever the catalog
contains (today: Spanish songs).

Implementation: [`web/src/i18n/`](./web/src/i18n) — `messages.ts` (the
dictionary) and `index.tsx` (provider, detection, `useI18n()`, localized chord
and scale names). Pages/components read text with `t('key')`; tests run in
English (the default context).

### Song sheets

- **Songbook first** — the index opens on the songs and their artists; the chord explorer moved to `/chords` and is linked from the footer («Discover»)
- **Song sheets with chords** — write lyrics with chord names aligned above the syllables
- **Chords stay aligned** — each chord keeps its original column, so it sits exactly above the syllable it belongs to
- **Clickable chords** — tap any chord in a song to open its diagram
- **Compact lyrics** — the song body uses a tight line height (1.25) and blank lines take exactly one line, so each chord sits right above its syllable, like a printed chord sheet
- **Hover preview** — hover (or keyboard-focus) a chord in the body to see its diagram in a small popover (for piano, its inversions are clickable there too). On a touch screen, **tapping** a chord shows the same popover without leaving the song; the chord page is still reachable from the Explore page
- **Chords panel** — a side panel with the song's chords and **Guitar / Ukulele / Piano** tabs; switching a tab changes the diagrams and the hover preview for the whole page
- **Voicing navigation** — every chord has `‹ ›` arrows: piano shows `Root` / `Inversion #1` / `Inversion #2`… (the notes move to different octaves, so the keyboard really changes), guitar and ukulele walk through their fingerings (`1 of 4`, `2 of 4`, … like chord sites)
- **Panel grid** — four guitar/ukulele diagrams per row (2 for the larger piano keyboards), like Ultimate Guitar
- **Black and white diagrams** — guitar, ukulele and piano diagrams are plain black on white, like chord sites, in both light and dark mode
- **Copy, Word and print** — a small toolbar at the top of the song body: **Copiar** copies the whole song as plain text (title, artist and the body as displayed, transposition included); **Word** downloads a `.docx` that follows the toolbar: the chosen paper size (A4 or the 63 × 110 mm phone page), the A4 margin preset and the «2 columnas» checkbox — red bold title, red artist, blue bold section headers, Consolas body; **Imprimir** prints the song on A4 with an optional **2 columnas** checkbox and a **margin selector** with the same presets as the browser's print dialog (Normal, Narrow, Moderate, Wide — top-bottom / left-right); the values are shown in **cm** when the page is in Spanish and in **inches** when it is in English. A **paper size** selector adds the small phone page used by the Word export — **6.30 × 11.0 cm with 0.30 cm margins** (single column, font fitted to the longest line, capped at 8 pt), and the printed font shrinks a little when the margins leave narrower columns so the longest line still fits — the print sheet is the title + body, the rest of the app is hidden; the colours match the desktop PDF — title/artist in red, section headers in blue, chords and lyrics in black; a 5 mm inner padding keeps the text off the paper even when the browser print dialog is set to minimum margins. No library is used for the .docx: `web/src/lib/songExport.ts` writes a minimal ZIP + document XML.
- **Transpose / auto-scroll / ♭♯ bar** — above the song body, with icons drawn in this project (`web/src/components/ControlIcons.tsx`: minus/plus circles, eighth note, double chevron — no icon library): `⊖ 🎵 0 ⊕` moves the chords from −7 to +7 semitones (root and slash bass, lyrics untouched), `⊖ ⏬ 0% ⊕` sets the auto-scroll speed (1% steps; 0% = stopped, 1% = 4.2 px/s, 99% ≈ 416 px/s; the body uses a fractional CSS transform so the text glides instead of jumping pixel by pixel). Pressing the **︾** button pauses the scroll (keeps the %) and turns into a play button; pressing it again resumes, and `♭`/`♯` chooses how the **transposed** chords are spelled (sharps by default, flats after one click). Songs are always shown exactly as written — with 0 semitones the preference does not re-spell the original chords. Transposed chords flow to the body, the chords panel, the hover popover and the «Tono» chip. On phones the bar swaps places with the header search box while you scroll down. On desktop the in-flow bar is the same compact 320px box right under the search box (same x), so scrolling down swaps the two in place.
- **Section headers** — `[Verse 1]`, `[Chorus]`, `[Bridge]` are detected and styled
- **Search & edit** — search your songs by title, artist or content; the search ignores capitalisation **and accents** (typing `Renuevame` finds `Renuévame`, `a quien ire` finds `A quién iré`); edit them in place
- **Desktop catalog editor** — a PyQt6 app that publishes reviewed songs to everybody (see below)

> Transposition already works in the engine (`transposeSongBody`) and is exposed to
> the desktop editor, but the on-page **+/- transpose controls and the capo picker
> are not built yet** — see [Roadmap](#roadmap).

---

## Tech stack

| Layer | Technology |
|---|---|
| Mobile app | React Native + TypeScript *(not created yet)* |
| Web app | React 18 + Redux Toolkit + Vite + TypeScript |
| Shared logic | Pure TypeScript (`shared/engine/`, `shared/song/`) |
| State management | Redux Toolkit (same store shape on both platforms) |
| SVG diagrams (web) | Custom SVG components (React) |
| SVG diagrams (native) | `react-native-svg` (planned, Phase 3) |
| Styling (web) | Tailwind CSS |
| Styling (native) | NativeWind |
| Navigation | React Router 6 (web) · React Navigation (native, planned) |
| Song storage | `localStorage` (private, per browser) + JSON catalog in the repo (public) |
| Desktop catalog editor | Python 3 + PyQt6, calling the TypeScript engine through Node |

---

## Songs

### Two places a song can live

| | Private songs | Published catalog |
|---|---|---|
| **Where** | Your browser's `localStorage` | `shared/data/catalog/<slug>.json` in this repo |
| **Who sees them** | Only you, **on that one device and browser** | Everybody, on every device |
| **How they get there** | Filled in at `/submit` | Written by the [desktop editor](#desktop-catalog-editor-pyqt6), then committed |
| **Editable in the browser** | Yes — Edit and Delete | No — repo content is the source of truth |
| **Survives clearing browsing data** | No | Yes |

> ✅ **How it shows up:** the web app bundles every `*.json` in
> `shared/data/catalog/` (Vite's `import.meta.glob`, see
> `web/src/data/catalogSongs.ts`). Published songs appear on `/songs` under
> **Published catalog**, marked with a **Catalog** badge and **without Edit or
> Delete**; the songs in this browser keep Edit/Delete. `/song/<id>` opens either
> kind.
>
> While `npm run dev` is running, saving a song in the editor reloads the page
> automatically (`catalogWatch` in `web/vite.config.ts`); a production build
> picks up the committed files the same way.

> ⚠️ `localStorage` is scoped per **device + browser + origin**. A song added at
> `http://127.0.0.1:5173/` does **not** appear at
> `https://wachin.github.io/strings-of-heaven/`, nor on your phone. To publish a
> song for everyone, use the desktop editor.

### The song body format

```
[Verse 1]
G               Em
Como el ciervo busca por las aguas,
      C      G         C    D
así clama mi alma por ti Señor.
```

- Section headers go in square brackets: `[Verse 1]`, `[Chorus]`, `[Bridge]`.
- Chord names sit **alone on their own line**, above the lyric line they belong to.
- Align each chord above the syllable where it changes — the spaces matter.
- A line counts as a chord line when **more than half of its words are valid
  chords** (`isChordLine`), which is why chords must not be mixed into a lyric line.

Recognised chord names: `A`–`G` with `#`/`b`, plus `maj`, `min`, `m`, `dim`,
`aug`, `sus`, `add`, numbers, and slash basses — e.g. `Em`, `F#m`, `Bb`, `Am7`,
`Cadd9`, `Dsus4`, `G/B`.

### Desktop catalog editor (PyQt6)

A desktop form **identical to the web one** that writes one JSON file per song
into `shared/data/catalog/`, so songs can be reviewed one at a time and then
published for every device.

```bash
pip install -r tools/song-editor/requirements.txt   # needs PyQt6 (or the system package python3-pyqt6)
python3 tools/song-editor/main.py
```

Or double-click **`lanzar-editor-acordes.sh`** in the repository root: it finds
a Python that can import PyQt6 (the system `python3-pyqt6` package or a pip
install, even if the first `python3` on the `PATH` is another one), checks Node
and the npm dependencies, and shows a dialog explaining what is missing.

Review the song, press **Save JSON**, then publish it yourself:

```bash
git add shared/data/catalog/
git commit -m "catalog: add <song title>"
git push          # GitHub Actions rebuilds and deploys in ~1 minute
```

It also includes **Import from `Catalogo/*.txt…`**, which reads the legacy
plain-text song files and fills the form for you to review.

#### Bulk import of `Catalogo/*.txt`

To convert the whole legacy folder at once, with the exact same parser and
validation as the editor:

```bash
npm run import:catalogo              # dry run — prints a report, writes nothing
npm run import:catalogo -- --write   # writes shared/data/catalog/*.json
```

It never overwrites a catalog file that already exists (songs reviewed in the
editor are safe), skips byte-identical copies of another song, and appends
`-2`, `-3`, … when two sources share a title and artist. The run prints the
warnings for the songs it had to guess about (missing key, artist taken from the
file content, no `[Section]` headers).

**All the music logic lives in the shared TypeScript engine** — the editor only
draws the result, so its validation can never drift from the website:

```
PyQt6 (main.py) ──JSON──▶ Node (engine_cli.ts) ──▶ shared/engine/*.ts
                ◀────────                     ◀── shared/song/authoring.ts
```

Full details: [`tools/song-editor/README.md`](./tools/song-editor/README.md).

### Moderation — collaborating without git

The people who help with the songbook do not use git, so they get an account
instead: signed-in collaborators **send a new song** or **suggest a change** to
a published song, and nothing appears on the site until a moderator approves it.

| Page | Who | What it does |
|---|---|---|
| `/login` | anyone | email + password (accounts are created by the administrator in Supabase → Authentication → Users) |
| `/submit` | signed-in | **Send for review** for a new song; `/submit?suggest=<id>` (opened from **Suggest a change** on a song page) sends an edit suggestion |
| `/submissions` | signed-in | **My submissions**: pending / approved / rejected, with the moderator's note |
| `/review` | moderators | the queue: preview the submission, **Approve** / **Reject** with an optional note |

How it works:

- Supabase project (free plan). The schema is in [`supabase/schema.sql`](./supabase/schema.sql):
  `profiles` (who is a moderator) and `submissions` (the queue).
- **The rules live in the database (RLS)**: a signed-in user can only insert a
  `pending` submission in their own name — the database refuses `approved` even
  if the browser is tampered with; only a moderator can change the status;
  approved submissions are public. The publishable key alone cannot write.
- `usePublishedCatalog()` merges the bundled `shared/data/catalog/*.json` with
  the approved submissions from Supabase (an approved edit updates the song and
  bumps its version; an approved new song is added to the catalogue). If
  Supabase is unreachable the site falls back to the bundled catalogue.
- **Permanent copy**: `npm run export:approved` (dry run; add `--write` to save)
  copies the approved submissions into `shared/data/catalog/*.json` so they ship
  in the bundle and keep working offline after a commit.

The project URL and the **publishable** key are in
[`shared/supabase.ts`](./shared/supabase.ts) — both are public by design and safe
to commit. Security comes from RLS, not from hiding the key. Never commit the
`service_role` / secret key.

Full walkthrough, screen by screen: [`docs/SUPABASE.md`](./docs/SUPABASE.md).

Making yourself a moderator (Supabase SQL Editor, once, after creating your
account):

```sql
update public.profiles set role = 'moderator'
 where user_id in (select id from auth.users where email = 'YOU@EXAMPLE.COM');

-- if the account was created before the schema, a profile may be missing:
insert into public.profiles (user_id)
select id from auth.users on conflict (user_id) do nothing;
```

---

## Deployment

### GitHub Pages (Static Deployment)

This project is configured for **GitHub Pages** deployment out of the box. The web
app runs entirely in the browser with no backend required.

**Currently live at <https://wachin.github.io/strings-of-heaven/>.**

#### Automatic Deployment

1. **Enable GitHub Pages** in your repository settings (one-time, already done here):
   - Go to `Settings` → `Pages`
   - Set Source to **`GitHub Actions`** — *not* "Deploy from a branch"; a branch
     source would publish the raw repository instead of the built app

2. **Push to `main`** — `.github/workflows/deploy.yml` will then:
   - install the root and `web/` dependencies
   - **type-check and test both workspaces** (so a broken commit cannot ship)
   - build the app with the correct base path
   - deploy to `https://<username>.github.io/<repository-name>/`

#### Deep links work on Pages

GitHub Pages has no SPA rewrite, so a URL like `/song/<id>` would normally 404.
The `spaFallback()` plugin in `web/vite.config.ts` copies the built `index.html`
to `dist/404.html` (plus a `.nojekyll`), so deep links boot the app at the
requested URL instead. This is base-path agnostic: the copy keeps the same
absolute asset URLs.

> Right after a deploy the CDN may take a minute or two to serve every asset, so
> brief 404s under `/assets/…` are normal.

#### Manual Configuration

If you need to customize the deployment:

```bash
# Set custom base path (optional)
export VITE_BASE_PATH="/my-custom-path/"

# Build for production
cd web
npm run build

# The built files will be in web/dist/
```

The `web/vite.config.ts` automatically detects the repository name from `GITHUB_REPOSITORY` environment variable and sets the correct base path.

#### Configuration Files

- **Workflow**: `.github/workflows/deploy.yml` — GitHub Actions deployment
- **Base path**: `web/vite.config.ts` — auto-configured for GitHub Pages
- **Feature flags**: `shared/config.ts` — controls static vs API mode

---

### Server Deployment (Fork-Friendly)

**Want to use a backend server instead of GitHub Pages?** This project is designed to be fork-friendly for server deployments.

#### Quick Server Setup

1. **Fork this repository**

2. **Enable API mode** in `shared/config.ts`:
   ```typescript
   export const config: AppConfig = {
     useApiBackend: true,  // ← Change from false to true
     apiBaseUrl: 'https://your-server.com/api',  // ← Your API endpoint
     // ... rest of config
   };
   ```

3. **Implement the backend API** — the frontend expects these endpoints:
   ```
   GET    /api/songs           # List all songs
   POST   /api/songs/upload    # Upload new song       → { success, id }
   GET    /api/songs/search?q= # Search songs
   GET    /api/songs/:id       # Get a specific song   → { song }
   PUT    /api/songs/:id       # Update a song         → { success, id }
   DELETE /api/songs/:id       # Delete a song         → { success }
   ```

   The `id`, `createdAt`, `updatedAt` and `version` fields are owned by the
   storage layer; the JSON body you receive is a
   [`SongDraft`](./shared/types/song.ts) (a `SongEntry` without those fields).

4. **Deploy** to your preferred hosting provider:
   - **Vercel/Netlify**: Frontend deployment with serverless functions
   - **Railway/Render**: Full-stack deployment
   - **AWS/GCP**: Container or serverless deployment
   - **VPS**: Docker + nginx setup

#### API Interface

When `useApiBackend: true`, the app will use `useSongStorage.ts` to call your API instead of localStorage. The expected request/response format is documented in the hook file.

#### Database Options

Choose your preferred database:
- **PostgreSQL**: For production apps with user accounts
- **MongoDB**: For document-based song storage
- **SQLite**: For simple self-hosted setups
- **Supabase/Firebase**: For serverless backends

#### Example Server Stack

```
Frontend: React (this repo) → Vercel/Netlify
Backend:  Node.js + Express → Railway/Render  
Database: PostgreSQL       → Railway/Supabase
```

**Need help setting up a server?** Check the `api/` directory (coming in Phase 4) for a reference Node.js implementation, or implement your own in any language.

---

## Project structure

```
/
├── app/                  # React Native — Android & iOS  (Phase 3, not created yet)
├── web/                  # ✓ React + Redux SPA (Vite) — deployed to GitHub Pages
│   ├── src/
│   │   ├── pages/        # Home, Explore, Chord, Scales, Theory, Tutorial, Songs, SongView, SubmitSong, Login, MySubmissions, Review
│   │   ├── tutorial/     # tutorial.es.html + tutorial.en.html (converted from tutorials/piano/*.md)
│   │   ├── components/   # diagrams, selectors, SongBody (clickable chords)
│   │   ├── hooks/        # usePageTitle, useSongStorage, useAuth, usePublishedCatalog
│   │   ├── data/         # catalogSongs.ts — bundles shared/data/catalog/*.json
│   │   ├── i18n/         # English/Spanish dictionary, language detection, useI18n
│   │   ├── supabase/     # client.ts + moderation.ts (auth, submissions API)
│   │   └── __tests__/    # vitest tests
│   ├── public/           # favicon.svg, favicon.ico + PNGs, apple-touch-icon.png, tutorial-piano/ (images + en/)
│   ├── index.html
│   └── vite.config.ts    # base path, dev server host, 404.html SPA fallback, catalog watch
├── tutorials/            # ✓ piano tutorial sources: md (ES/EN), image generator, SVG sources, HTML converter
├── shared/               # ✓ platform-agnostic code (web today, app later)
│   ├── engine/
│   │   ├── chord_engine.ts     # chord lookup, position parsing, lazy data load
│   │   └── music_theory.ts     # notes, intervals, scales, song parser, transposition
│   ├── song/
│   │   ├── authoring.ts        # ✓ validation, slugs, Catalogo/*.txt parser (single source of truth)
│   │   ├── catalog.ts          # ✓ published catalog vs. local songs (merge, find, sort)
│   │   └── moderation.ts       # ✓ submissions + merge of approved songs into the catalogue
│   ├── store/            # Redux Toolkit store, slices, selectors, thunks
│   ├── diagrams/         # pure geometry for fretboard & piano SVG
│   ├── data/             # processed chord JSON + catalog/ (published songs, one JSON per song)
│   ├── constants/theory.ts
│   ├── types.ts          # Instrument, ChordPosition, …
│   ├── types/song.ts     # SongEntry, SongDraft, label maps
│   ├── config.ts         # feature flags, storage keys, API endpoint list
│   ├── supabase.ts       # public Supabase URL + publishable key
│   └── __tests__/        # jest tests (engine, store, diagrams, authoring)
├── tools/
│   └── song-editor/      # ✓ PyQt6 desktop editor → writes shared/data/catalog/*.json
├── scripts/
│   ├── process_chords.js # regenerates shared/data/*.json (needs a chords-db clone)
│   ├── import_catalogo.*  # bulk import Catalogo/*.txt → shared/data/catalog/*.json
│   └── export_approved.*  # copies approved Supabase submissions into the catalogue
├── supabase/schema.sql   # ✓ moderation tables + RLS policies
├── docs/SUPABASE.md      # ✓ Supabase tutorial (what we did and why)
├── Catalogo/             # 288 legacy song sheets (.txt)
├── .github/workflows/    # deploy.yml — type-check, test, build and deploy to Pages
├── api/                  # Node.js / Express REST API (optional, later phase)
├── third-party/          # Reference submodules (read-only — see below)
├── AGENT-HANDOFF.md      # Exact project state for the next agent
├── ROADMAP.md            # Full implementation plan for AI-assisted development
└── README.md
```

---

## Chord data sources

All chord data is bundled locally from open-source databases. No external API is called at runtime.

### How many chords each instrument has

The root notes on the Explore page are the 12 in `ALL_KEYS`:
**C, C#, D, Eb, E, F, F#, G, Ab, A, Bb, B** — note the flat spellings (`Eb`, `Ab`,
`Bb`), not `D#`/`G#`/`A#`. The search accepts either spelling anyway.

| Instrument | Chords per root note | Notes |
|---|---|---|
| Guitar | **70** | The most complete set, including slash chords |
| Ukulele | **46** | No slash chords; a few extras such as `13b9`, `m9b5` |
| Piano | **44** | No slash chords and no `sus`; stores alterations as `7sharp9` |

Two consequences worth knowing:

- **Not every chord exists for every instrument.** `C7/G` exists on guitar but not
  on ukulele or piano; the page says so instead of showing an empty grid.
- **Not every inversion exists for every root, even on guitar.** chords-db only
  ships some slash chords, and the bass note changes with the root: `C7/G` exists
  but **D has no `7/…` chord at all**; `Cm9/Bb` and `Cm9/D#` exist while D has
  `Dm9/C` and `Dm9/F`. A bass note equal to the root (`C/C`, `Dm/D`) never exists.
  `Ab` also has no `sus2sus4`.
- **Slash chords are first-class** (`E/G#`, `G/B`, `Cm9/Bb`…): songs keep the bass
  `as written` in the body, the chords panel and the hover popover, and clicking
  one opens its own page (`/chord/E/%2FG%23`). The data spells the bass the way
  the react-chords site does (`/G#`, `/D#`, `/Bb`, `/C#`, `/F#`), and the engine
  accepts the other enharmonic spelling too — `E/Ab` in a song or in the Explore
  search finds the `E/G#` diagram.

The search itself is guaranteed complete by
`shared/__tests__/chord_search.test.ts`: for all 12 notes and all 3 instruments,
**every chord in the database is findable by typing its own name**.

📋 **The exact name list per note and instrument is in
[`docs/CHORD_NAMES.md`](./docs/CHORD_NAMES.md)**, generated from this data with
`npm run docs:chords`.

| Submodule | Content | Used for | Source files |
|---|---|---|---|
| [`tombatossals/chords-db`](https://github.com/tombatossals/chords-db) | Guitar, piano, ukulele JSON — primary database | Chord diagrams (all instruments) | imported (once) with `scripts/process_chords.js` into `shared/data/{guitar,piano,ukulele}_chords.json` — the source repo is **no longer vendored** |
| [`szaza/guitar-chords-db-json`](https://github.com/szaza/guitar-chords-db-json) | ~99,230 guitar chord variants | Fallback for rare guitar voicings | `third-party/guitar-chords-db-json/` |
| [`seancolsen/music-theory-data`](https://github.com/seancolsen/music-theory-data) | Chords, scales, intervals in YAML with bitmasks | Theory reference & chord naming | — |
| [`gciruelos/musthe`](https://github.com/gciruelos/musthe) | Python music theory library | Algorithm reference for `music_theory.ts` | — |
| [`openmusictheory`](https://github.com/openmusictheory/openmusictheory.github.io) | Interactive music theory textbook | Educational content reference | — |
| [`gmoe/piano_fundamentals`](https://github.com/gmoe/piano_fundamentals) | Chuan C. Chang's piano practice book | Piano feature reference | — |

### Chord data format

**Guitar** (`guitar.json`) — fret positions as integers:
```json
{
  "key": "C", "suffix": "major",
  "positions": [
    { "frets": [-1, 3, 2, 0, 1, 0], "fingers": [0, 3, 2, 0, 1, 0], "baseFret": 1, "barres": [], "midi": [48, 52, 55, 60, 64] }
  ]
}
```

**Piano** (`piano.json`) — keys as note name strings:
```json
{
  "key": "C", "suffix": "major",
  "positions": [
    { "frets": ["C", "E", "G"], "fingers": ["1", "3", "5"], "midi": [60, 64, 67] }
  ]
}
```

### Known data caveat: enharmonic keys

The processed datasets are sourced verbatim from `chords-db`. Some instruments
spell certain keys with flats instead of sharps, so a few sharp keys are simply
**absent** from the data:

- **Ukulele** (`shared/data/ukulele_chords.json`, imported from chords-db) does **not** include `C#` or `F#`. It spells them as `Db` and `Gb` instead.
- This also affects other sharp spellings when the source omits them.

To keep the UI consistent (a user can still pick `C#`), the engine resolves a
selected key to an enharmonic equivalent before lookup. Implemented in
`shared/engine/chord_engine.ts` via `resolveKey()` (and `ENHARMONIC` map); it is
used by `getChord`, `getChordsForKey`, `getChordPositions`, and `getSuffixes`.
The displayed name still uses the user's chosen spelling (e.g. "C# Major"), while
the underlying diagram is the `Db` chord.

The `chords-db` repository is no longer vendored: its datasets were imported once
and live in `shared/data/`. To regenerate them after a chords-db update, clone the
source into `third-party/chords-db` (or keep a checkout under `8vo/chords-db`, or
point `CHORDS_DB_LIB` at its `lib/`) and run `npm run process:chords`.

Two things the script fixes on the way:

- the prebuilt `lib/*.json` never imports the sharp-bass slash files
  (`_G#.js`, `_D#.js`, `m_G#.js`, `m_D#.js`), so the script reads the
  `src/db/<instrument>/chords/**` files too, processes their positions like
  chords-db's `tools.js` and adds the missing chords — that is where the
  react-chords `E/G#` fingerings come from;
- the bass is normalised to the react-chords spelling (`Ab`→`G#`, `Eb`→`D#`,
  `A#`→`Bb`, `Db`→`C#`, `Gb`→`F#`), preferring the chord that was already
  spelled that way (the sharp-bass source file wins over the renamed flat one).

`docs/CHORD_NAMES.md` is regenerated with `npm run docs:chords`.

`npm run audit:chords` compares `shared/data/*_chords.json` chord by chord
against the chords-db **source** (key, canonical suffix, and every position:
frets, fingers, baseFret, barres, capo, midi, plus displayName). Last run:
guitar 828 chords / 3,276 positions, ukulele 552 / 2,114, piano 528 / 528 — all
identical, nothing missing and nothing extra. The react-chords demo was also
checked (12 key pages): its 529 guitar links are all in our data except
`C 7sg`, a link that has no chord file in chords-db at all.

---

## Third-party attributions & references

Strings Of Heaven stands on the shoulders of several open-source music projects.
This section gives **proper credit** to each one, lists the **exact files that
were consulted**, shows a **small excerpt** of their content, and explains **how
each was adapted** into this codebase. Every submodule lives under
`third-party/` (see `git submodule status`).

### 🙏 A huge thank-you to David Rubert

**Strings of Heaven would not exist without [`chords-db`](https://github.com/tombatossals/chords-db).**
Every chord diagram on this site — the chord library, the Explore page, the
chords panel and the popover in every song — is drawn from the guitar, piano and
ukulele datasets that **David Rubert**
([@tombatossals](https://github.com/tombatossals)) built and released as open
source under the MIT licence: **828 guitar chords (3,276 fingerings), 528 piano
chords and 552 ukulele chords (2,114 fingerings) — 5,918 positions in total**.

Thank you, David, for the care you put into that data and for sharing it with
everyone. Whatever is good about this app's chord diagrams began with your work.

*Gracias, David — sin tu trabajo, Strings of Heaven no habría sido posible.*

### License summary

| Repository | Author(s) | License | How it is used here |
|---|---|---|---|
| [`tombatossals/chords-db`](https://github.com/tombatossals/chords-db) | David Rubert | **MIT** | Primary chord datasets (guitar / piano / ukulele) — bundled data |
| [`szaza/guitar-chords-db-json`](https://github.com/szaza/guitar-chords-db-json) | Zoltán Szabó | **MIT** | Fallback hex fret-string format reference |
| [`seancolsen/music-theory-data`](https://github.com/seancolsen/music-theory-data) | Sean Colsen | **CC BY-SA 4.0** | Theory reference only (chord/scale/interval definitions) — *not* redistributed as data |
| [`gciruelos/musthe`](https://github.com/gciruelos/musthe) | Gonzalo Ciruelos | **MIT** | Algorithm reference for `music_theory.ts` |
| [`openmusictheory`](https://github.com/openmusictheory/openmusictheory.github.io) | Kris Shaffer, Bryn Hughes, Brian Jarvis, Robin Wharton et al. | **CC BY-SA** (Creative Commons) | Educational content reference for the Theory page |
| [`gmoe/piano_fundamentals`](https://github.com/gmoe/piano_fundamentals) | Chuan C. Chang | **Custom permission** (© 2009 — "Copy permitted if author's name, Chuan C. Chang, and this copyright statement are included") | Conceptual piano reference |
| [`wachin/chord-autoscroll`](https://github.com/wachin/py_chord_autoscroll) | Washington Indacochea Delgado | **GPL 3** | Algorithm reference for chord-line detection, body parser, and transposition engine in `music_theory.ts` |

> **Note on CC BY-SA:** `music-theory-data` and `openmusictheory` are used
> **only as conceptual/algorithmic references** to inform our own TypeScript
> implementations. We do **not** copy or redistribute their data files; the
> chord data shipped in `shared/data/` originates from `chords-db` (MIT). Credit
> is given here in the spirit of attribution regardless.

---

### 1. `tombatossals/chords-db` — MIT — David Rubert

**Files consulted** — from the chords-db repository, imported once; the source
is no longer vendored here (it is still upstream at the link above):
- `lib/guitar.json` — raw guitar dataset
- `lib/piano.json` — raw piano dataset
- `lib/ukulele.json` — raw ukulele dataset
- `lib/instruments.json` — instrument/tuning metadata
- `src/db/` — TypeScript schema used to generate the JSON
- `lib/readme.md` — format documentation

**Excerpt** (chords-db `lib/guitar.json`, schema):
```json
{"main":{"strings":6,"fretsOnChord":4,"name":"guitar"},
 "tunings":{"standard":["E2","A2","D3","G3","B3","E4"]},
 "keys":["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"],
 "suffixes":["major","minor","dim","dim7","sus","7","maj7","m7", ...],
 "chords":{ "C":{ "major":{ "positions":[
   {"frets":[-1,3,2,0,1,0],"fingers":[0,3,2,0,1,0],"baseFret":1,"barres":[],"midi":[48,52,55,60,64]},
   {"frets":[-1,1,3,3,3,1],"fingers":[0,1,2,3,4,1],"barres":[1],"capo":true,"baseFret":3,"midi":[48,55,60,64,67]}
 ] } } }
```

**How it was adapted**
- `scripts/process_chords.js` imported these three JSON files and wrote the
  flat, app-ready `shared/data/{guitar,piano,ukulele}_chords.json` consumed by
  `shared/engine/chord_engine.ts`. The source repository was then removed from
  `third-party/`; the bundled datasets are the complete processed copy
  (828/3,276 guitar, 528/528 piano, 552/2,114 ukulele chords/positions).
- The position shape (`frets` / `fingers` / `baseFret` / `barres` / `midi`) maps
  directly onto the `ChordPosition` type in `shared/types.ts`.
- Keys are normalized (e.g. `"Csharp"` → `"C#"`) and enharmonic fallback
  (`C#` ↔ `Db`, `F#` ↔ `Gb`) is applied — see `resolveKey()` in
  `shared/engine/chord_engine.ts`. (The ukulele set omits `C#`/`F#`; it uses
  `Db`/`Gb`.)
- This is the **only** third-party project whose data is redistributed in the app.

---

### 2. `szaza/guitar-chords-db-json` — MIT — Zoltán Szabó

**Files consulted**
- `third-party/guitar-chords-db-json/<RootNote>/<chord>.json` (e.g. `C/major.json`,
  `D/9_c.json`) — ~99k guitar chord variants encoded as hex fret strings.

**Excerpt** (`third-party/guitar-chords-db-json/C/major.json`):
```json
{ "key": "C", "suffix": "major",
  "positions": [
    { "frets": "x32010", "fingers": "032010" },
    { "frets": "x35553", "fingers": "012341", "barres": "3", "capo": "true" },
    { "frets": "8aa988", "fingers": "134211", "barres": "8", "capo": "true" }
  ]
}
```

**How it was adapted**
- This hex-string convention (`x` = muted, digits 0-9 = fret, letters `a`–`c` =
  frets 10-12) informed `parseFretString()` in `shared/engine/chord_engine.ts`,
  kept as a **fallback decoder** for rare guitar voicings not present in
  `chords-db`. It is not the primary data source.

---

### 3. `seancolsen/music-theory-data` — CC BY-SA 4.0 — Sean Colsen

**Files consulted**
- `third-party/music-theory-data/EqualTemperament/12-Tone/Chords.yaml`
- `third-party/music-theory-data/EqualTemperament/12-Tone/Scales.yaml`
- `third-party/music-theory-data/EqualTemperament/12-Tone/Intervals.yaml`
- `third-party/music-theory-data/EqualTemperament/12-Tone/Notes.yaml`

**Excerpt** (`.../Chords.yaml`):
```yaml
- binary: 137
  names: [Minor]
  abbreviations: [min]
  symbols: [m, '−']
- binary: 145
  names: [Major]
  abbreviations: [maj]
```
(`.../Intervals.yaml`):
```yaml
- id: 0  abbreviation: "1"  names: [Tonal Center, Unison, Tonic]
- id: 1  abbreviation: "♭2" names: [Minor Second, Half Step]
- id: 2  abbreviation: "2"  names: [Major Second, Whole Step]
```

**How it was adapted**
- The binary bitmask definitions were the basis for the canonical chord-type
  list and scale formulas in `shared/constants/theory.ts`:
  - `CHORD_FORMULAS` (a chord type → array of semitone intervals),
  - `SCALES` (scale id → semitone intervals),
  - `INTERVALS` (id → name / abbreviation),
  - `SUFFIX_TO_CANONICAL`, `CANONICAL_TO_SUFFIX`, `CHORD_TYPE_INFO` — the
    mapping between `chords-db` suffixes (e.g. `m7`) and canonical theory types
    (e.g. `min7`).
- Used as a **reference only**; no YAML is shipped in the app.

---

### 4. `gciruelos/musthe` — MIT — Gonzalo Ciruelos

**Files consulted**
- `third-party/musthe/musthe/musthe.py` — the `Note`, `Interval`, `Chord` and
  `Scale` classes.
- `third-party/musthe/examples/harmonize_list.py`, `harmonize_dict.py` — usage examples.

**Excerpt** (`.../musthe/musthe.py`, the `Note` parser and `Scale.harmonize`):
```python
class Note:
    """The note class. ..."""
    pattern = re.compile(r'([A-G])(b{0,3}|#{0,3})(\d{0,1})$')
    # accidental_value('#') -> 1, 'b' -> -1

def harmonize(self, include_dom7=True):
    """Find chords matching each Note in the scale ..."""
    chords = [None for _ in range(len(self.notes))]
    for i, note in enumerate(self.notes):
        for ch in Chord.all(root=Note(str(note))):
            search_notes = [str(sn) for sn in self.notes]
            if include_dom7:
                search_notes.append(str(note + Interval('m7')))
            if set(str(n) for n in ch.notes) <= set(search_notes):
                chords_for_note.append(ch)
```

**How it was adapted**
- `musthe.py` was the **algorithm reference** for `shared/engine/music_theory.ts`,
  reimplemented in pure TypeScript (no Python dependency, fully portable to web
  and React Native):
  - note name parsing / accidental values → `Note` helpers and `pitchClassOf`,
  - `note + Interval(...)` → `getInterval` / semitone math,
  - `Scale.harmonize` (stack thirds over each scale degree, optionally adding the
    dominant 7th) → `harmonizeScale(root, scale)`,
  - `buildScale` from a scale's interval formula.
- The code was rewritten from scratch in TS; no Python was copied.

---

### 5. `openmusictheory` — CC BY-SA — Shaffer, Hughes, Jarvis, Wharton et al.

**Files consulted** (educational reference for the Theory page prose)
- `third-party/openmusictheory/intervals.md` — chromatic vs. diatonic intervals
- `third-party/openmusictheory/scales.md`, `scales2.md` — scales & modes
- `third-party/openmusictheory/appliedChords.md` — chord construction
- `third-party/openmusictheory/about.md` — license / "open-source textbook" statement

**Excerpt** (`.../intervals.md`):
> An *interval* is the distance between two pitches, usually measured as a number
> of steps on a scale. ... The simplest way to measure intervals ... is to count
> the number of half-steps, or *semitones*, between two pitches.

**How it was adapted**
- Informed the **structure and wording** of `web/src/pages/TheoryPage.tsx`
  (Intervals, Chord formulas, Scales and modes, Harmonizing a scale).
- No code or data was copied — purely conceptual/editorial reference.

---

### 6. `gmoe/piano_fundamentals` — Custom permission — Chuan C. Chang

**Files consulted**
- `third-party/piano_fundamentals/source/about.rst` — copyright notice
- `third-party/piano_fundamentals/source/chapter1/...` — piano technique/reference
- `third-party/piano_fundamentals/README.md`

**Excerpt** (`.../source/about.rst`):
```
Copyright © 2009. Copy permitted if author’s name, Chuan C. Chang, and this
copyright statement are included.  Order this book at BookSurge or Amazon.
This entire book can be downloaded free ...
```

**How it was adapted**
- Served as a **conceptual reference** for the piano chord-diagram feature and
  the piano-related content on the Theory page.
- No code or data was copied. Credit is given here per the author's stated
  permission terms (name + copyright statement included).

---

### 7. `wachin/chord-autoscroll` — GPL 3 — Washington Indacochea Delgado

**Repository:** [`https://github.com/wachin/py_chord_autoscroll`](https://github.com/wachin/py_chord_autoscroll)

**Files consulted**
- `third-party/chord-autoscroll/chord_autoscroll.py` — full source of the PyQt6 desktop app

---

#### 7.1 Reference logic: how `chord_autoscroll.py` works

The program has two core responsibilities that were ported to this platform:

**A) Detecting whether a line contains chords or lyrics**

The logic is: if more than 50% of the "words" in a line match the pattern of
a chord name, the line is treated as a chord line. Otherwise it is plain lyrics.

```python
# third-party/chord-autoscroll/chord_autoscroll.py
# Pattern that recognises a single chord token:
chord_pattern = r'\b[A-G](#|b)?(m|maj|min|dim|aug|sus|add)?[0-9]?(?!\w)'

def is_chord_line(line):
    words = line.split()
    matches = [bool(re.fullmatch(chord_pattern, word)) for word in words]
    # The line is a chord line if MORE THAN 50% of its words are chords
    return sum(matches) > len(words) / 2
```

Examples classified as chord lines:
```
"D  A  Em  G"          → True  (4 out of 4 words are chords)
"      Em          G"  → True  (2 out of 2 words are chords)
"D                 A"  → True  (2 out of 2 words are chords)
```

Examples classified as lyric lines:
```
"Hey dad look at me"   → False (0 out of 5 words are chords)
"[Verse 1]"            → False (0 out of 2 words are chords)
"Did I grow up..."     → False (0 out of 4+ words are chords)
```

**B) Transposing chords while preserving whitespace alignment**

The key design constraint is that chords must remain aligned above the correct
syllables even when the transposed name has a different length
(e.g. `Bb` → `A`, one character shorter).

```python
# third-party/chord-autoscroll/chord_autoscroll.py

chord_base = [
    ['C'], ['C#', 'Db'], ['D'], ['D#', 'Eb'], ['E'], ['F'],
    ['F#', 'Gb'], ['G'], ['G#', 'Ab'], ['A'], ['A#', 'Bb'], ['B']
]

def transpose_chord(chord, spaces_after):
    root = chord[0]
    accidental = '#' if '#' in chord else 'b' if 'b' in chord else ''
    suffix = chord[len(root + accidental):]
    # Find the current index in chord_base
    current_index = next(
        i for i, group in enumerate(chord_base) if root + accidental in group
    )
    new_index = (current_index + semitones) % len(chord_base)
    # Choose sharp or flat spelling based on user preference
    new_root = chord_base[new_index][0] if self.config.get('use_sharps', True) \
               else chord_base[new_index][-1]
    return new_root + suffix, ' ' * spaces_after

def process_line(line):
    chord_positions = list(re.finditer(chord_pattern, line))
    if not chord_positions:
        return line
    new_line = []
    last_end = 0
    for i, match in enumerate(chord_positions):
        new_line.append(line[last_end:match.start()])
        next_pos = chord_positions[i + 1].start() \
                   if i + 1 < len(chord_positions) else len(line)
        spaces_after = next_pos - match.end()
        new_chord, new_spaces = transpose_chord(match.group(), spaces_after)
        new_line.append(new_chord + new_spaces)
        last_end = next_pos
    new_line.append(line[last_end:])
    return ''.join(new_line)

def transpose_text(self, text, semitones):
    lines = text.split('\n')
    transposed_lines = [
        process_line(line) if is_chord_line(line) else line
        for line in lines
    ]
    return '\n'.join(transposed_lines)
```

---

#### 7.2 How it was implemented in Strings of Heaven

The functions above were translated to TypeScript and split across two files:

**`shared/engine/music_theory.ts`** — pure music theory logic:

```typescript
// shared/engine/music_theory.ts

// Equivalent to chord_base in Python:
const CHROMATIC: readonly (readonly string[])[] = [
  ['C'],
  ['C#', 'Db'],
  ['D'],
  ['D#', 'Eb'],
  ['E'],
  ['F'],
  ['F#', 'Gb'],
  ['G'],
  ['G#', 'Ab'],
  ['A'],
  ['A#', 'Bb'],
  ['B'],
] as const;

// Equivalent to chord_pattern in Python, extended to cover compound suffixes
// and slash chords (G/B, Am/E):
export const CHORD_TOKEN_REGEX =
  /\b([A-G][#b]?(?:maj|min|m|dim|aug|sus|add)?[0-9]?(?:b[0-9]|#[0-9])?(?:\/[A-G][#b]?)?)\b/g;

// Equivalent to is_chord_line() in Python.
// The 50% threshold lives in `words.length / 2` — see section 7.3
export function isChordLine(line: string): boolean {
  const words = line.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return false;
  const chordCount = words.filter((w) => CHORD_TOKEN_SINGLE.test(w)).length;
  return chordCount > words.length / 2;  // <-- configurable threshold (see 7.3)
}

// Equivalent to transpose_chord() in Python:
export function transposeChordName(
  chord: string,
  semitones: number,
  useSharps = true,
): string {
  if (semitones === 0) return chord;
  // Slash chords: "G/B" → transpose both parts independently
  const slashIdx = chord.indexOf('/');
  if (slashIdx !== -1) {
    const upper = transposeChordName(chord.slice(0, slashIdx), semitones, useSharps);
    const lower = transposeChordName(chord.slice(slashIdx + 1), semitones, useSharps);
    return `${upper}/${lower}`;
  }
  const rootMatch = /^([A-G][#b]?)(.*)$/.exec(chord);
  if (!rootMatch) return chord;
  const root = rootMatch[1];
  const suffix = rootMatch[2];
  const currentIndex = CHROMATIC_INDEX[root];
  if (currentIndex === undefined) return chord;
  const newIndex = ((currentIndex + semitones) % 12 + 12) % 12;
  const group = CHROMATIC[newIndex];
  const newRoot = group.length === 1 ? group[0] : useSharps ? group[0] : group[1];
  return newRoot + suffix;
}

// Equivalent to process_line() in Python — preserves whitespace alignment
// by compensating for length differences in the transposed chord name:
export function transposeChordLine(
  line: string,
  semitones: number,
  useSharps = true,
): string {
  // ... locates tokens, transposes each one, adjusts spacing
}

// Equivalent to transpose_text() in Python:
export function transposeSongBody(
  body: string,
  semitones: number,
  useSharps = true,
): string {
  if (semitones === 0) return body;
  return body
    .split('\n')
    .map((line) => (isChordLine(line) ? transposeChordLine(line, semitones, useSharps) : line))
    .join('\n');
}
```

**`shared/engine/chord_engine.ts`** — higher-level song helpers:

```typescript
// shared/engine/chord_engine.ts

// Returns the unique chord names found in a song body, in order of appearance.
// Used to populate the Guitar / Ukulele / Piano panel on the SongPage.
export function getUniqueChordsFromBody(body: string): string[] {
  const lines = parseSongBody(body);
  const seen = new Set<string>();
  const result: string[] = [];
  for (const line of lines) {
    if (line.type === 'chord') {
      for (const token of line.tokens) {
        if (!seen.has(token.chord)) {
          seen.add(token.chord);
          result.push(token.chord);
        }
      }
    }
  }
  return result;
}

// Resolves each chord name to the { note, suffix } pair accepted by
// getChordPositions(), so the active instrument's diagrams can be fetched.
export function resolveChordsFromBody(
  body: string,
  instrument: Instrument = 'guitar',
): ResolvedChord[] { ... }
```

---

#### 7.3 The 50% threshold: what it is and how to adjust it

`isChordLine` uses a threshold that decides how many words in a line must be
chord tokens for the whole line to be treated as a chord line.
The current value is **more than 50%** (`chordCount > words.length / 2`).

This value **can be freely changed** in `shared/engine/music_theory.ts`:

```typescript
// shared/engine/music_theory.ts — isChordLine function
export function isChordLine(line: string): boolean {
  const words = line.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return false;
  const chordCount = words.filter((w) => CHORD_TOKEN_SINGLE.test(w)).length;

  // CONFIGURABLE THRESHOLD:
  // Change the divisor or operator to adjust sensitivity.
  // Examples:
  //   words.length / 2     → more than 50% (current value)
  //   words.length / 3     → more than 33%
  //   words.length * 0.75  → more than 75%
  //   words.length         → 100% (every word must be a chord)
  return chordCount > words.length / 2;
}
```

**What happens when the threshold is lowered (more permissive)**

| Threshold | Effect |
|-----------|--------|
| > 33% (`/ 3`) | Most lines containing at least one chord will be detected as chord lines. Works well when songs mix lyrics and chords on the same line (inline format). May produce false positives: a lyric line containing a word that happens to look like a chord (e.g. "A man named G" — "A" and "G" would be detected as chords). Recommended minimum: **25%**. |
| > 25% (`/ 4`) | Extremely permissive. Any line with a chord-like word gets transposed. Only useful if the song format mixes chords inside prose. Below this point false positives are frequent and transposition corrupts the lyrics. |

**What happens when the threshold is raised (more strict)**

| Threshold | Effect |
|-----------|--------|
| > 75% (`* 0.75`) | Only lines consisting almost entirely of chords are detected. Misses lines with a single chord followed by brief text, such as `D  Hey dad`. Correct for very clean formats where chords always appear alone on their own line. |
| >= 100% (`>= words.length`) | Only detects lines where **every** word is a chord. More precise, but misses lines that mix chords with annotations such as `G  (strumming hard)`. |

**Recommendation:** the current 50% value is the most robust balance for the
standard song-with-chords format (chords on their own line, lyrics below).
Going below 33% or above 75% is not recommended without thorough testing against
the full song catalogue.

---

#### 7.4 Alternative approach: detection and transposition based on music theory

As an alternative to the `chord_autoscroll.py` approach (regex + statistical
threshold), the project's reference repositories make it possible to implement
a completely different strategy based on formal music theory. This is available
as an option for anyone who does not want to use the statistical threshold.

**Foundation:** `third-party/music-theory-data/EqualTemperament/12-Tone/Chords.yaml`
defines all chord types with their 12-bit bitmasks. A chord is any token whose
notes form a recognised set of pitch classes.

**How it would work:**

1. **Chord token detection** — instead of regex, each token is parsed into
   `{ root, suffix }` and the suffix is validated against the chord database
   (`shared/data/guitar_chords.json` or `Chords.yaml`). If found, it is a chord;
   otherwise it is plain text.

2. **Chord line detection** — instead of the 50% threshold, each
   whitespace-separated token on the line is validated individually. If every
   non-empty token is a valid chord, the line is a chord line. This is a binary
   criterion (100%), not a statistical one.

3. **Transposition** — instead of shifting indices in the `CHROMATIC` array, the
   existing `Note` class and its `transpose(intervalName)` method (already
   implemented in `shared/engine/music_theory.ts`) are used. For example, raising
   by 2 semitones is `note.transpose('M2')`.

**Implementation sketch:**

```typescript
// OPTION 2 — detection and transposition based on music theory
// (alternative to the chord_autoscroll approach)

import { Note } from './music_theory';
import { chordExists } from './chord_engine';

// A token is a chord if its root + suffix exist in the database
function isChordToken(token: string): boolean {
  const m = /^([A-G][#b]?)(.*)$/.exec(token);
  if (!m) return false;
  const [, note, rawSuffix] = m;
  const suffix = rawSuffix === '' ? 'major' : rawSuffix === 'm' ? 'minor' : rawSuffix;
  return chordExists(note, suffix, 'guitar');
}

// A line is a chord line if ALL its tokens are valid chords in the database
// (100% criterion, not statistical)
function isChordLineStrict(line: string): boolean {
  const words = line.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return false;
  return words.every(isChordToken);
}

// Transposition using the interval engine from music_theory.ts
// instead of the CHROMATIC array
const SEMITONE_TO_INTERVAL: Record<number, string> = {
  1: 'm2', 2: 'M2', 3: 'm3', 4: 'M3', 5: 'P4',
  6: 'A4', 7: 'P5', 8: 'm6', 9: 'M6', 10: 'm7', 11: 'M7', 12: 'P8',
};

function transposeChordTheory(chord: string, semitones: number): string {
  const m = /^([A-G][#b]?)(.*)$/.exec(chord);
  if (!m) return chord;
  const [, rootName, suffix] = m;
  const normalizedSemitones = ((semitones % 12) + 12) % 12;
  if (normalizedSemitones === 0) return chord;
  const interval = SEMITONE_TO_INTERVAL[normalizedSemitones];
  const newRoot = new Note(rootName).transpose(interval).toString();
  return newRoot + suffix;
}
```

**When to use each option:**

| | Option 1 (current — `chord_autoscroll`) | Option 2 (music theory) |
|---|---|---|
| **Detection** | Regex + statistical threshold (50%) | Validation against chord database |
| **Transposition** | CHROMATIC array + index shift | `Note` class + intervals |
| **Speed** | Very fast (no database access) | Slower (queries the JSON database) |
| **Accuracy** | High for standard formats | Perfect, but requires the database to be loaded |
| **Works offline / without DB** | Yes | No (requires the JSON files to be loaded) |
| **False positives** | Possible with text containing letters A–G | None |
| **Recommended for** | Plain text files, lightweight editor | Strict validation, web interface |

Reference resources for a full implementation of Option 2:
- `third-party/musthe/musthe/musthe.py` — `Note`, `Interval`, transposition
- `third-party/music-theory-data/EqualTemperament/12-Tone/Chords.yaml` — chord types
- `shared/engine/music_theory.ts` — `Note` class and `getInterval` already implemented

---

#### 7.5 Full Python → TypeScript equivalence table

| Python (`chord_autoscroll.py`) | TypeScript (`strings-of-heaven`) | File |
|---|---|---|
| `chord_base` (list of 12 groups) | `CHROMATIC` | `shared/engine/music_theory.ts` |
| `chord_pattern` (regex) | `CHORD_TOKEN_REGEX` | `shared/engine/music_theory.ts` |
| `is_chord_line(line)` | `isChordLine(line)` | `shared/engine/music_theory.ts` |
| `transpose_chord(chord, spaces)` | `transposeChordName(chord, n, useSharps)` | `shared/engine/music_theory.ts` |
| `process_line(line)` | `transposeChordLine(line, n, useSharps)` | `shared/engine/music_theory.ts` |
| `transpose_text(text, semitones)` | `transposeSongBody(body, n, useSharps)` | `shared/engine/music_theory.ts` |
| _(did not exist)_ | `parseSongBody(body)` | `shared/engine/music_theory.ts` |
| _(did not exist)_ | `parseSongFile(source)` | `shared/engine/music_theory.ts` |
| _(did not exist)_ | `getUniqueChordsFromBody(body)` | `shared/engine/chord_engine.ts` |
| _(did not exist)_ | `resolveChordsFromBody(body, instrument)` | `shared/engine/chord_engine.ts` |

**Differences from the original:**
- `CHORD_TOKEN_REGEX` covers compound suffixes (`m7b5`, `maj13`, `sus2`, `sus4`,
  `add9`, `7#9`) and slash chords (`G/B`, `Am/E`) that the original did not handle.
- `transposeChordLine` compensates for length changes when the transposed chord
  name is shorter or longer, keeping alignment with the lyric line below.
- `parseSongBody` and `parseSongFile` are new functions the original desktop
  program did not need (it worked with plain `.txt` files, without `~~~` section
  markers).

**License note**

`chord_autoscroll.py` is released under the **GNU General Public License v3.0**.
The algorithms were translated to TypeScript and adapted into this project, which
is also licensed under GPL 3. No Python code was copied verbatim; the logic was
reimplemented in TypeScript.

---

## Getting started

### Prerequisites

- Node.js 20+
- React Native CLI + Android SDK / Xcode (for the mobile app)
- Git with submodule support

### Clone with submodules

```bash
git clone --recurse-submodules https://github.com/wachin/strings-of-heaven.git
cd strings-of-heaven
```

If you already cloned without `--recurse-submodules`:

```bash
git submodule update --init --recursive
```

### Run the web app

```bash
cd web
npm install      # only needed the first time
npm run dev      # starts Vite on port 5173
```

Then open **<http://127.0.0.1:5173/>** in your browser.
`http://localhost:5173/` works as well — see
[Dev server addresses](#dev-server-addresses). Vite hot-reloads on every file
change, so you can edit the code and refresh.

#### What the dev server is for

`http://127.0.0.1:5173/` is your **local development copy** of the app. It is the
place to use the app and to check changes *before* they are published:

| Page | What you can do there |
|---|---|
| `/` | **Songbook**: the published songs and, below, the artists (each artist opens `/songs?q=<name>`) |
| `/chords` | Chord explorer, «Every chord. Three instruments.» — reached from the footer. Guitar and ukulele diagrams are half size, and **every position of the selected chord is shown once** in a two-column grid (no separate main diagram repeating the first one); a chord with a single fingering shows one half-size diagram. The piano shows **every inversion** (root, first, second…) on full-width keyboards, each labelled |
| `/explore`, `/chord/:key/:suffix` | Browse chords with the same **Guitar / Piano / Ukulele** tabs as the chord explorer; each card opens the chord page with every voicing |
| `/scales`, `/theory` | Scale viewer and music theory reference |
| `/privacy` | Privacy & cookies page (bilingual) — explains that there are no cookies/analytics, what is stored in the browser, what goes to Supabase on sign-in/submission and, on songs with videos, to YouTube/Google and unavatar.io |
| `/songs` | Published catalog + the songs **saved in this browser**; search (`?q=` prefilters), edit, delete |
| `/song/:id` | A single song: clickable chords (hover/tap for the diagram), a **chords panel** with Guitar/Ukulele/Piano tabs (on phones it sits above the lyrics and the body runs edge to edge, like chord sites). On desktop the content sits in a centred ~928px column (the song body fits 49 monospace characters per line) — title row, header brand/search aligned to it, while the menu and the «Suggest / All songs» buttons stay at the right edge and the footer spans the full width |
| `/submit` | **Add or edit a song**, with live preview and chord detection |

Songs added at `/submit` live in this browser's `localStorage`: they are private
to this device and are **not** published. To publish a song so everybody — and
your phone — can see it, use the
[desktop catalog editor](#desktop-catalog-editor-pyqt6).

#### Dev server addresses

The dev server binds to every interface, so all of these work:

| URL | Notes |
|---|---|
| `http://127.0.0.1:5173/` | IPv4 loopback |
| `http://localhost:5173/` | Usually resolves to IPv6 first |
| `http://[::1]:5173/` | IPv6 loopback |
| `http://<your-lan-ip>:5173/` | From another device on the same network |

Binding to IPv4 **and** IPv6 matters: Node can resolve `localhost` to IPv6 only,
which leaves `http://127.0.0.1:5173/` refusing the connection even though the
server is running. `server.host` in `web/vite.config.ts` handles this.

#### Stopping the dev server

Press **Ctrl + C** in the terminal where `npm run dev` is running. If it does
not respond (e.g. it was started in the background), kill it from another terminal:

```bash
pkill -f vite                 # stops any running Vite process
# or, by port:
lsof -ti:5173 | xargs kill    # macOS / Linux
```

#### Useful commands

From the repo root (shared engine + store) and from `web/`:

```bash
# Type-check
npx tsc --noEmit                 # repo root (shared/ + tools/)
cd web && npx tsc --noEmit       # web app

# Tests
npx jest                         # root: engine, store, diagrams, authoring, chord search (130 tests)
cd web && npx vitest run         # web: pages, components, routing (43 tests)
cd web && npx vitest             # web: watch mode

# Production build
cd web && npm run build          # outputs to web/dist/

# Preview the production build
cd web && npm run preview
```

The same checks run in CI on every push (`.github/workflows/deploy.yml`):
type-check and tests for both `shared/` and `web/`, then the build and deploy.

#### Desktop catalog editor

```bash
pip install -r tools/song-editor/requirements.txt
python tools/song-editor/main.py
```

It bundles the TypeScript engine with the `esbuild` that ships with Vite, so no
extra Node dependency is needed. See
[`tools/song-editor/README.md`](./tools/song-editor/README.md).

### Run the Android app

```bash
cd app
npm install
npx react-native run-android
```

### Add third-party submodules (first-time setup)

```bash
mkdir -p third-party

# chords-db is no longer a submodule — its datasets already live in shared/data/.
# Only if you ever need to regenerate them:
#   git clone https://github.com/tombatossals/chords-db.git third-party/chords-db
#   npm run process:chords

git submodule add https://github.com/szaza/guitar-chords-db-json.git third-party/guitar-chords-db-json
git submodule add https://github.com/gciruelos/musthe.git third-party/musthe
git submodule add https://github.com/openmusictheory/openmusictheory.github.io.git third-party/openmusictheory
git submodule add https://github.com/gmoe/piano_fundamentals.git third-party/piano_fundamentals
git submodule add https://github.com/seancolsen/music-theory-data.git third-party/music-theory-data

# Song body parser and transposition reference (GPL 3)
git submodule add https://github.com/wachin/py_chord_autoscroll.git third-party/chord-autoscroll

git submodule update --init --recursive
```

---

## Redux store shape

Both the web app and the mobile app use the same Redux store structure:

```ts
{
  chords: {
    selectedKey: "C",            // root note (e.g. "C", "C#", "F")
    selectedSuffix: "major",     // chosen chord type (e.g. "major", "m7")
    currentPositionIndex: 0      // active voicing when a chord has several
  },
  scales: {
    selectedRoot: "C",           // scale root note
    selectedScale: "major"       // scale id (see SCALE_NAMES)
  },
  ui: {
    theme: "dark" | "light",
    instrument: "guitar" | "piano" | "ukulele",
    dataEpoch: number            // bumped when a chord dataset finishes loading
  }
}
```

`allSuffixes` and `allKeys` are **derived** via selectors (they are not stored in
state). The `ui.instrument` field drives which diagram component is rendered
everywhere; switching it via `InstrumentToggle` updates all diagrams instantly
without changing the selected chord.

#### Lazy-loaded chord data

The three datasets (`guitar_chords.json`, `piano_chords.json`,
`ukulele_chords.json`) are **not** bundled into the initial web payload. The
engine loads each instrument's data on demand via `loadChordDatabases(instrument)`
(a dynamic `import`), so Vite emits one chunk per instrument. `ui.dataEpoch` is
bumped once a dataset arrives so memoized selectors (`selectAllSuffixes`,
`selectSelectedChord`, `selectSelectedPositions`) recompute.

---

## Documentation

| Document | What it covers |
|---|---|
| **README.md** (this file) | What the project is, how to run it, how to publish songs |
| [`docs/GUIA-PRINCIPIANTES.md`](./docs/GUIA-PRINCIPIANTES.md) | **En español.** Guía paso a paso para quien está aprendiendo: qué es el servidor de desarrollo, cómo encenderlo, cómo añadir canciones con el editor y cómo publicarlas |
| [`docs/CHORD_NAMES.md`](./docs/CHORD_NAMES.md) | **Every chord name the app can show**, per root note and instrument, generated from the data |
| [`docs/SUPABASE.md`](./docs/SUPABASE.md) | **Supabase tutorial** — the moderation queue, step by step, using only what this project actually did (project setup, SQL Editor, tables, RLS, accounts, moderator) |
| [`ROADMAP.md`](./ROADMAP.md) | Full implementation plan, third-party submodule guide, data model, conventions |
| [`AGENT-HANDOFF.md`](./AGENT-HANDOFF.md) | Exact project state for the next agent: what works, every bug found with its root cause, and what is pending |
| [`tools/song-editor/README.md`](./tools/song-editor/README.md) | The desktop catalog editor: install, workflow, architecture |

The chord reference is generated, never hand-written:

```bash
npm run docs:chords     # rewrites docs/CHORD_NAMES.md from the chord databases
```

CI regenerates it and fails if the committed copy differs, so it cannot drift
away from the data.

---

## Roadmap

See [`ROADMAP.md`](./ROADMAP.md) for the full implementation plan, including:

- Phase-by-phase task breakdown (data engine → UI components → app → web → API)
- Detailed guide to every third-party submodule and how to use each one
- Data model specifications
- Code conventions
- MVP acceptance criteria

### Current status

| Area | State |
|---|---|
| Chord engine, scales, theory | ✅ Done, tested |
| Web app (chords, scales, theory) | ✅ Live on GitHub Pages |
| Song sheets: view, clickable chords, submit, edit in place | ✅ Done |
| Desktop catalog editor (PyQt6) | ✅ Done |
| Working with the PyQt6 editor | ✅ Done — see [beginner guide (Spanish)](./docs/GUIA-PRINCIPIANTES.md) |
| **Web reading `shared/data/catalog/`** | ✅ Done — published songs are listed under *Published catalog*, read-only |
| Transpose / capo controls on the song page | ⏳ Pending (the engine already supports it) |
| Chords panel (Guitar/Ukulele/Piano) beside the song | ✅ Done — tabs + hover preview |
| Autoscroll, print/PDF, global search | ⏳ Pending |
| Moderation workflow (submit → human review → publish) | ✅ Done — Supabase queues approved/rejected; RLS enforces it |
| Supabase backend for shared submissions | ✅ In use (publishable key in `shared/supabase.ts`) |
| React Native app | ⏳ Not started |

---

## Contributing

Contributions are welcome. Before opening a pull request:

1. Read [`ROADMAP.md`](./ROADMAP.md) to understand the intended architecture.
2. Keep `shared/` platform-agnostic — pure TypeScript, **no React and no Node APIs**.
3. **Keep one source of truth.** Song validation, slugs and catalog parsing live
   in `shared/song/authoring.ts`; the web form and the desktop editor both call
   them. Never re-implement those rules a second time — in TypeScript or in Python.
4. Follow the code conventions in section 7 of the ROADMAP.
5. Run the checks before pushing — they are the same ones CI runs:

```bash
npx tsc --noEmit && npx jest            # root: shared/ + tools/
cd web && npx tsc --noEmit && npm run test && npm run build
```

---

## License

This project is licensed under the **GNU General Public License v3.0** — see
[LICENSE](./LICENSE) for the full text.

Chord data from [`tombatossals/chords-db`](https://github.com/tombatossals/chords-db)
is MIT licensed. Music theory reference from
[`seancolsen/music-theory-data`](https://github.com/seancolsen/music-theory-data)
is CC BY-SA 4.0 licensed. `gmoe/piano_fundamentals` is © 2009 Chuan C. Chang
(copy permitted with attribution). Each third-party submodule retains its own
license; see [Third-party attributions & references](#third-party-attributions--references)
for details.
