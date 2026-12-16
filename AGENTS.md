# Align: working rules for every AI developer

Two assistants develop Align, sometimes on the same day: **ChatGPT (Codex)** and **Claude (Claude Code)**.
The owner is Brijesh. Both follow these rules so neither overwrites the other's work.

## Before you start
1. `git pull --rebase origin main`: always work from the newest version.
2. Read `docs/dev-log.md`, bottom first. If the other assistant has an item **In progress** on the same
   files or feature, pick something else or ask the owner.
3. Add your own line under **In progress** in `docs/dev-log.md`, saying what and which files, and push it
   straight away, so the other assistant sees it.

## While you work
- Small, focused commits with plain-English messages. One feature or fix per commit.
- Don't reformat, rename or move code you aren't changing (it creates merge conflicts for the other assistant).
- Keep exercise indices and routine IDs stable (bookmarks and shared links depend on them).
- Never force-push and never rewrite history on `main`.

## Releasing (GitHub Pages serves `main`)
1. `git pull --rebase origin main` again just before pushing; resolve any conflict by keeping both changes.
2. Bump the version **after** that pull, to one above the newest on `main`: `?v=N` in `index.html`,
   `version` and `?v=N` in `sw.js` (and add the old number to the cache-clean pattern), and `releaseLabel` in
   `personal.js` with today's date.
3. Run `node tools/check.cjs` (needs Playwright). It must end with "All checks passed". When you add a feature,
   add a check for it there.
4. Push to `main`, then move your item in `docs/dev-log.md` from **In progress** to **Done** with the version.

## Hand-over
- `docs/dev-log.md` is the shared log. Add entries at the bottom; don't edit the other assistant's text.
- Write what changed, why, the version and anything the other assistant should know.

## The reminder Worker
`worker/` is a Cloudflare Worker (align-push) on the owner's account. GitHub Pages doesn't run it: a change there only takes
effect after `npx wrangler deploy` from `worker/` with Cloudflare access. If you can't deploy, change the app only and note
the Worker change needed in `docs/dev-log.md`.
