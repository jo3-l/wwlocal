# wwlocal

Local mirror and browser for WaterlooWorks co-op postings. Python (`uv`) with a FastAPI viewer; the frontend is Preact/htm ES modules with no build step.

## Commands

```sh
uv run ruff check src tests && uv run ruff format src tests
uv run pyright
uv run pytest                      # Python only; the frontend has no tests
uv run wwlocal view                # http://127.0.0.1:8765
```

`wwlocal login` and `wwlocal sync` contact the real WaterlooWorks site with the user's account. Don't run them unless asked.

## Data

`data/` is gitignored; set `WWLOCAL_DIR` to use another directory.

- `waterlooworks_jobs.db`: the mirrored postings. Written only by `sync`, and can be rebuilt by syncing again.
- `viewer_state.db`: the user's stars, notes and applied/hidden marks. Written only by `view`, and can't be rebuilt, so never delete or reset it.
- `cookies.json`: a live session secret. Never print or commit it.

## Architecture

- `sync/` and `viewer/` never import each other. Shared code sits one level up, in `src/wwlocal/`.
- Derive posting fields in Python (`parse.py`, `languages.py`) and attach them in `jobs_db.build_jobs`, which builds the `/jobs.json` payload. The JS only searches, filters, sorts and renders.
- To add a kind of viewer state, add a column to both `SCHEMA` and `MIGRATIONS` in `viewer/state.py`, and to `BOOL_COLUMNS` if it's a flag. `/api/state` picks it up.

Frontend, in `viewer/static/js/`:

- `store.js` owns all state. Change state only through its exported actions; each one re-renders the whole tree.
- Only `store.js` calls `api.js` (server) and `prefs.js` (localStorage).
- `query.js` and `search.js` stay pure: no DOM and no state of their own.
- Posting HTML is untrusted. Render it only through `sanitize()`, at the single `dangerouslySetInnerHTML` in `components/Detail.js`.
