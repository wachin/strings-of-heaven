# Published song catalog

One JSON file per song, written by the desktop editor (`tools/song-editor`):

```bash
python tools/song-editor/main.py
# review the song → Save JSON → git add / commit / push
```

Each file is a `SongEntry` (see `shared/types/song.ts`) named after the song's
slug, for example `a-quien-ire-luis-enrrique-espinosa.json`.

The web app bundles every `*.json` file here with Vite's `import.meta.glob`
(`web/src/data/catalogSongs.ts`) and shows them as **read-only**: they belong to
every visitor, not to one browser.

- **Do not edit these by hand** — use the editor, which validates and slugifies
  the song and bumps `version` on changes.
- Nothing here yet? The folder is simply empty until the first song is saved.
- The songs a visitor creates at `/submit` live in that browser's `localStorage`
  and are separate from this folder.
