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
- Keep the help guide current (owner, v77: no need to ask). When a change alters what a help screenshot shows,
  retake it (390px wide, light mode, 2x, saved as 560px-wide WebP in `help/`) and update the text in `help.js`.
  If you replace an existing picture, add it to the cached-file delete list in `sw.js` `onactivate` so phones
  fetch the new one.

## Releasing (Cloudflare serves aligntoday.uk; pushing to `main` does NOT publish it)
1. `git pull --rebase origin main` again just before pushing; resolve any conflict by keeping both changes.
2. Bump the version **after** that pull, to one above the newest on `main`: `?v=N` in `index.html`,
   `version` and `?v=N` in `sw.js` (and add the old number to the cache-clean pattern), and `BUILD` in
   `personal.js`, plus the date in `releaseLabel`. N is the internal build number. The version people see is
   `APP_VERSION`. Owner, 17 December 2026: it is **v1.0** from build 136 and goes up by **0.1 every release**, with no
   exceptions (v1.1, v1.2 … v1.9, then v1.10, v1.11; the owner decides any move to v2.0). Update the date in
   `releaseLabel` each release too.
3. Run `node tools/check.cjs` (needs Playwright). It must end with "All checks passed". When you add a feature,
   add a check for it there.
4. Push to `main`, then publish: `cd hosting && node build.mjs && NODE_USE_ENV_PROXY=1 node upload.mjs` (Claude; needs
   Cloudflare access, uploads only changed files and purges the cache). Codex: push only and ask Claude or the owner to publish.
   Check https://aligntoday.uk/sw.js shows the new version.
5. Move your item in `docs/dev-log.md` from **In progress** to **Done** with the version.

## Hand-over
- `docs/dev-log.md` is the shared log. Add entries at the bottom; don't edit the other assistant's text.
- Write what changed, why, the version and anything the other assistant should know.

## The reminder Worker
`worker/` is a Cloudflare Worker (align-push) on the owner's account. GitHub Pages doesn't run it: a change there only takes
effect after `npx wrangler deploy` from `worker/` with Cloudflare access. If you can't deploy, change the app only and note
the Worker change needed in `docs/dev-log.md`.
Deploy (Claude): `CLOUDFLARE_ACCOUNT_ID=32d4d4bcdb3511c48210e711f67006e0 CLOUDFLARE_API_TOKEN=dummy npx -y wrangler@3 deploy`
(the session proxy supplies the real token). From v84 it also takes anonymous usage counts at `/u` into the Analytics
Engine dataset `align_usage` (blobs: event, item, platform, version; doubles: count, seconds). Read them with the SQL
API (`POST /accounts/{id}/analytics_engine/sql`). Never add identifiers or IP addresses to these events.

## Brand ("Coast", from v23)
Align must stay visibly distinct from other stretching apps (the owner may release it).
- Colours come only from the tokens at the top of `index.html`'s CSS (`--bg --s1 --s2 --line --text --muted --accent
  --accentText --ink --sea --track --shadow`), defined for Dusk (dark) and Sand (`body.light`) and the accents
  Terracotta, Sea, Sage and Sun. Don't hard-code colours, and don't bring back lavender/purple.
- Headings use Fraunces (`fonts/fraunces.woff2`, SIL OFL licence in `fonts/OFL.txt`); body text the system font.
- Shapes: art, thumbnails and the timer are arches (round top, soft corners), not circles. Progress fills bottom-up
  ("rising tide", `--pct`), not as a ring.
- Logo: a figure stretching inside an arch (`logo.svg`). App icon (v37, owner's pick "A"): sand background, terracotta
  arch, sea-green figure (`icon.png` 512px, source `tools/icon.svg`).
- Exercise art (v25; 118 exercises from v40): one 5-second looping clay video per exercise (`video/{i}.mp4`, 720px square, H.264, no audio)
  and its still in `video/thumbs.webp` (10 columns, 240px tiles, index order; raise `EXERCISES`/`ROWS` in motion.js). Style and cast are in `tools/video_spec.py`
  (soft matte 3D clay, four characters in Coast colours, sand studio with a cream arch); a new exercise needs a clip in
  the same style, the next index, and a thumbs.webp rebuild. Sided exercises are filmed one way and mirrored by the app.
- Muscle pictures (v26): `muscles/{i}.webp`, ink line drawing with a terracotta wash on the target muscles
  (`tools/muscle-spec.json`), plus `muscleText[i]` in content.js. A new exercise needs both.

## Programmes (R9, from v27)
- `programme.js` holds the goals and `progPlan()`; routine id 9100 is the generated session. Keep the adaptation rules
  in its header comment and in docs/dev-log.md in step with the code, and keep the "why" lines truthful.

## Cloud sync (R8, from v28)
- `sync.js` + the Worker's `/sync/*` (KV `ALIGN_SYNC`). The server must only ever see ciphertext. A new stored key goes in
  `SYNC_KEYS` and `backupKeys`, with a merge rule in `mergeData()`; record removals in `align.marks` (`mark()`) so
  they sync. Never put the sync code in backups or logs.

## Session sounds (v29–v35)
- iPhones: a playing exercise video (even muted) can silently stop Web Audio. Beeps therefore play as two WAV files
  made in the page (`beepWav`, `beepFiles`), unlocked on the Start tap by `unlockAudio()` → `unlockBeepFiles()`. Web
  Audio is only the fallback. Confirmed working on the owner's iPhone in v35; don't move beeps back to Web Audio alone.
- Any new sound must be unlocked inside a tap. Settings → Test sound checks the phone; `?sounddebug` logs each beep.
- Beep in silent mode (`navigator.audioSession.type = 'playback'` plus a looping silent track) is off by default;
  confirmed on the owner's iPhone with the ringer on silent (v35).
  Vibration was removed in v36 (iPhones can't vibrate from a web app; the haptic trick didn't fire). Screen flash is
  the silent cue.

## Domain and hosting (from 25 December 2026)
- The repository went private on 23 December, so GitHub Pages (free plan) stopped serving it and the site was down.
  aligntoday.uk is now served by the Cloudflare Worker `align-site` (`hosting/site.js`), which reads the files from Workers
  KV namespace `align-site-files` (`hosting/upload.mjs` puts them there). It behaves like GitHub Pages did: `/folder/`
  serves `folder/index.html`, http and www redirect to https://aligntoday.uk, video answers byte ranges.
- Workers routes `aligntoday.uk/*` and `www.aligntoday.uk/*` send traffic to it; the DNS records must be Proxied (orange).
- Free-plan limits: 100,000 requests a day (Worker) and 1,000 KV writes a day (an upload writes only changed files).
- The root `CNAME` file is no longer used. The domain is registered with Cloudflare; keep auto-renew on.
- Copies installed from the old github.io address can't update (their service worker sits behind a cross-origin
  redirect) and keep their own storage. They move with Backup & sync. The Worker still allows the github.io origin so
  they can back up; remove it from `ORIGINS` only once nobody uses the old copy (usage events show the host).
- The about page is `about/` (outside the service worker's asset list); link previews use `about/og.jpg`/`og2.jpg`.

## App Store
- For any App Store submission, or a question from App Review, follow `docs/NEW_APP_CHECKLIST.md` and add what is learned to it.
