# Align development log

Shared by ChatGPT (Codex) and Claude. Newest entries at the bottom. See `AGENTS.md` for the rules.

## In progress
(none)

## Done
- **v1–v13 (ChatGPT, to 15 Dec 2026):** the app as built so far: 100 illustrated exercises, routines, sports,
  body map, custom sessions, activity, backup.
- **v14 (Claude, 15 Dec 2026): player shows the exercise picture.** The player ring used to draw a canvas
  cartoon (`demonstrate()` in `motion.js`) instead of the illustrated card from `art()`. Now the card is the
  default (`cardMode()` in `app.js`, stored in `localStorage 'align.playerArt'`). The ▶ button switches to the
  animation and is remembered; ▧ switches back. The card mirrors on the second side of sided exercises.
  Also added `AGENTS.md` (shared rules) and this log.
- **v15 (Claude, 15 Dec 2026): illustrated motion in the player (roadmap R2).** 79 exercises have four AI frames
  (Gemini Nano Banana Pro, prompts in `tools/frames-spec.json`) packed as `motion/{index}.webp` (2x2 sprite, 512px frames).
  `playFrames()` in `motion.js` cross-fades them on the session clock (5 s a cycle; ping-pong, or a loop for circles and
  alternating moves in `framesLoop`), mirrored on the second side. `hasFrames(i)`/`framesIds` list them. The player's
  ▶/▧ button switches movement/still (`localStorage 'align.playerArt'` = `still`). Lists use the first frames
  (`motion/thumbs.webp`, 10 columns, in `framesIds` order) so they match the player. Held stretches (20) and Big Toe
  Lifts (the frames came out wrong twice) keep their original cards. The service worker caches motion frames on first use.
  The canvas cartoon in `demonstrate()` is no longer shown for these exercises. Added `docs/roadmap.md`.
- **v16 (Claude, 15 Dec 2026): motion loads instantly.** The owner found each exercise's motion slow to appear (first
  fetch of each sprite from GitHub Pages). Now: (1) `preloadFrames()` in `motion.js` loads a routine's sprites when its
  page opens and when a session starts, plus the next exercise's during play; (2) the player shows the first frame from
  the already-cached `motion/thumbs.webp` underneath while the sprite loads; (3) 3 s after load the page posts
  `cache-motion` to the service worker, which stores all motion sprites (~1.8 MB, once) in `align-motion-1`.
- **v17 (Claude, 15 Dec 2026): motion starts at Prepare.** The owner wanted the movement to start with the 5 s Prepare
  countdown, not when the timer starts. The ring now uses `playerArt()` in every phase and `drawMovement()` runs in
  Prepare and Rest too (Rest shows the next exercise). Prepare is one 5 s cycle, so the motion runs on into Move without a jump.
