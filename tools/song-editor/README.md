# Desktop catalog editor (PyQt6)

> 🇪🇸 **¿Estás aprendiendo?** Hay una guía paso a paso en español, pensada para
> quien empieza: [`docs/GUIA-PRINCIPIANTES.md`](../../docs/GUIA-PRINCIPIANTES.md).
> Cubre cómo encender el servidor de desarrollo, cómo añadir canciones con este
> editor y cómo publicarlas.

A desktop form **identical to the web one** that writes one JSON file per song
into `shared/data/catalog/`. It exists so songs can be reviewed carefully, one at
a time, and then published to everybody with a normal `git commit` + `git push`.

## Why a desktop app

The web form stores songs in the browser's `localStorage`, which means they only
exist on that one device and browser. This editor writes real files into the
repository instead, so:

- songs are visible on **every** device — phone, tablet, someone else's computer;
- nothing is lost when browsing data is cleared;
- every change is reviewable in a git diff, and reversible.

## Single source of truth

**No music logic is written in Python.** The editor asks the shared TypeScript
engine — the very same modules the web app uses — and only draws the result:

```
PyQt6 (main.py)  ──JSON──▶  Node (engine_cli.ts)  ──▶  shared/engine/*.ts
                 ◀────────                       ◀──  shared/song/authoring.ts
```

`engine_cli.ts` is bundled with esbuild on every launch (esbuild ships with
Vite, so it is already installed). That is why validation rules, chord
detection, slug rules, catalog parsing and even the option labels can never
drift away from the website.

| Concern | Implemented in |
|---|---|
| Validation rules | `shared/song/authoring.ts` → `validateSongDraft` |
| Slug / file name | `shared/song/authoring.ts` → `songSlug`, `catalogFileName` |
| Legacy `.txt` parsing | `shared/song/authoring.ts` → `parseCatalogText` |
| Body parsing, chord detection | `shared/engine/chord_engine.ts`, `music_theory.ts` |
| Option labels | `shared/types/song.ts` |

## Install

```bash
# From the repository root
npm install                                   # for esbuild + the engine
pip install -r tools/song-editor/requirements.txt
```

## Run

```bash
python tools/song-editor/main.py
```

Or double-click **`lanzar-editor-acordes.sh`** in the repository root (it also
works with `./lanzar-editor-acordes.sh`). The launcher finds a Python that has
PyQt6 — the system package `python3-pyqt6` or a pip install — even when another
`python3` (uv, conda, pyenv…) comes first in the `PATH`, checks Node and the
npm/esbuild dependency, and shows a dialog if something is missing.

## YouTube videos

**YouTube videos (0–3)** (in *Song info & musical settings*, one link per line)
saves an optional `videos` list in the JSON: `youtube.com/watch?v=…`,
`youtu.be/…`, `shorts`, `embed`, `live`, `music.youtube.com` or a bare video
id. The shared validation rejects more than three links or links that are not
YouTube videos, and the song page shows them under the body in YouTube's
player (songs without links show nothing).

## Remembered song and file name

The editor remembers (in the user config dir, `QSettings`
`StringsOfHeaven/CatalogEditor`) the last song it opened and reopens it next
time, instead of always starting on the first one; the list highlights it. If
that file was deleted, it falls back to the first song.

**Rename file…** changes the JSON file name of the open song: it asks for the
new name (`.json` is added if missing, folders are rejected, existing files are
never overwritten), renames the file and updates the `id` inside the JSON to
match — the file name is the song id (`/song/<id>`). The form keeps your
unsaved edits; a later Save writes them to the new file.

## Exporting to .txt

**Export all songs to .txt…** (left panel) asks for a destination folder and
writes one `.txt` per published song in the legacy `Catalogo/` format — title
line, artist line, blank line, body — named `Title - Artist (Key).txt` (a
` (2)` suffix is added when two songs would get the same name). If the
destination already has files with those names, it asks before overwriting.
The files can be read back with **Import from Catalogo/*.txt…**.

## Brackets in the body editor

Typing `[` in the **Song body** editor inserts the closing `]` and leaves the
cursor between them (`[|]`), so writing `[Verso I]` needs one bracket key.
With text selected, `[` wraps the selection (`[Verso I]`); a `]` typed right
before an existing `]` just moves past it instead of adding another.

## Deleting a song

With a catalog song open, **Delete song file…** (left panel) asks for
confirmation and moves its JSON from `shared/data/catalog/` to the trash folder
`shared/data/catalog/.trash/` (created when needed, hidden from the list and
git-ignored; a timestamp is added if a file with that name is already there).
The song can be brought back from the trash folder. The button is disabled when
nothing published is open (new or imported drafts). The removal is not pushed:
commit and push to publish it (git also keeps the old file).

Right-click a song in the list for the same **Rename file…** and **Delete song
file…** actions (the clicked song is opened first, asking about unsaved
changes).

## Unsaved changes

When you switch to another song (or press New / Import / close the window) with
unsaved edits, the editor asks **Save / Discard / Cancel**: Save writes the
song and then continues, Discard opens the other song, and Cancel stays on the
current song with your edits intact (the list highlight goes back to it, so
the prompt does not come back until you try to leave again).

## The window

The body editor and the live preview use a **real monospaced font**
(`DejaVu Sans Mono`, or the first installed fixed-width family from a short
list), chosen by the editor itself — not the theme's "fixed" font, which
qt5ct/qt6ct may set to a proportional one.

It opens maximized. The window (and its dialogs) use the web page's favicon
(`web/public/favicon-16/32/48.png`, `apple-touch-icon.png`) as their icon.
Under the title bar the right side has two tabs:
**Song info & musical settings** (title, artist, key, capo, BPM…) and
**Song body & Live preview** (the body editor beside the live chord preview).
The catalog list stays on the left and the target file / Save buttons stay at
the bottom in both tabs.

## The workflow

1. **New song** — fill the form (or **Import from Catalogo/\*.txt…** to start from
   one of the legacy files).
2. Watch the **live preview** and the **chords found** badges. If a chord is
   missing, that line was not recognised as a chord line: chords must sit alone
   on their own line, above the lyrics they belong to.
3. Press **Save JSON** (or `Ctrl+S`). The file lands in
   `shared/data/catalog/<slug>.json`.
4. Publish:

   ```bash
   git add shared/data/catalog/
   git commit -m "catalog: add <song>"
   git push
   ```

   GitHub Actions rebuilds and deploys; the song appears for everyone in about a
   minute.

## The body format

```
[Verse 1]
G               Em
Como el ciervo busca por las aguas,
      C      G         C    D
así clama mi alma por ti Señor.
```

- Section headers in square brackets: `[Verse 1]`, `[Chorus]`, `[Bridge]`.
- Chord names alone on their own line, above the matching lyric line.
- Align each chord above the syllable where it changes — the spaces matter.
- A line counts as a chord line when more than half of its words are valid
  chords, which is why chords must not be mixed into a lyric line.

## Importing the legacy catalog

`Import from Catalogo/*.txt…` reads one of the 271 plain-text files and fills the
form using these signals, in order:

1. the **file name** for the key `(D)` and capo `(Capo5)`;
2. the **first non-empty lines of the content** for title and artist, skipping
   `[Section]` headers and chord lines.

It is deliberately best-effort: anything it guessed or skipped is reported in the
status bar, and the point of the editor is that **you** review each song before
saving it.

## Troubleshooting

- **"esbuild was not found"** — run `npm install` in the repository root.
- **"The Node engine did not start"** — check that `node --version` works (Node 18+).
- The bundle is rebuilt on every launch into `tools/song-editor/.build/`, which
  is git-ignored. Delete that folder any time; it is regenerated.
