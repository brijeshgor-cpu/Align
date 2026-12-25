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
- **v18 (Claude, 15 Dec 2026): release checks (R1) and smarter routines (R3).**
  - R1: `node tools/check.cjs` serves the app locally and, on an iPhone-sized screen, checks syntax, that the version
    is the same in index.html, sw.js and personal.js, service-worker assets and motion sprites exist, every tab draws
    without sideways scrolling, every routine opens, totals add up, routines stay position-grouped, a full routine plays
    to "Routine complete" and is recorded, motion animates and toggles, Quick Stretch builds 20 steps, the body map
    opens, a shared link previews and a backup restores. It fails on any page error, console error or 404. Run it before
    every push (AGENTS.md).
  - R3: hold times per exercise (`stepSeconds()` in app.js): deep static stretches (`longHolds`) ×1.5, small hand, foot
    and neck moves (`shortMoves`) ×0.75, normalised so the chosen seconds stay the routine's average (totals barely change;
    min 10 s, rounded to 5). Settings → "Smart hold times" turns it off (`align.holds`, not in backups so old backups
    still restore). Built-in routines are reordered at start-up standing → seated → floor (`byPosition()`, stable); 8
    routines changed (Full Body, Sleep, Deep Stretch, Hips, Upper Back, Recovery, Post-run, Long Run Recovery). Quick
    Stretch uses the same grouping. Custom routines keep their own order. A session paused before this update may not
    offer Resume once (its saved order differs).
- **v19 (Claude, 15 Dec 2026): tidy Explore (R5) and "How did it feel?" (R6).**
  - R5: Explore → Routines opens with a Quick Stretch card (`.qs`), then goal groups in `collections` (app.js): Start
    your day, At your desk, Before & after exercise, Wind down & recover; then one Sports section with a sport picker
    (`.sportpick`, `sportPick` in `localStorage 'align.sport'`). The "Running" routine (2000) moved into the Running sport
    (`addSports` prepends it). Searching still lists every matching routine, sports included. The Sports button and the
    7 accordions are gone. Routine lengths in lists are rounded to whole minutes.
  - R6: after a completed session, `feelForm()` (guide.js) asks Too easy / Just right / Too much and which areas are
    still tight; `saveFeel()` stores `feel` and `tight` (focusAreas indices) on the history entry (backups keep them).
    Used by: Home's "Still tight: …" link (opens the first area's routine), Quick Stretch's default areas
    (`tightAreas()`: areas ticked in the last 3 sessions with feedback within 7 days), and `feelHint()` on a routine
    whose last session felt too easy or too much ("try 45s" / "try 15s").
  - `tools/check.cjs` covers both.
- **v20 (Claude, 16 Dec 2026): reminder notifications (R4) and flexibility check-ins (R7).**
  - R4: `worker/push.js` is a Cloudflare Worker, **align-push** (https://align-push.fc27-fpl.workers.dev, on the owner's
    Cloudflare account, deployed by Claude with wrangler from `worker/`). It stores Web Push subscriptions in KV (`SUBS`)
    with time, time zone and days (`/subscribe`, `/unsubscribe`, `/test`; CORS for the github.io origin; only known push
    services) and a cron every 5 minutes sends each one an empty push once a day within 15 minutes after its time. VAPID
    private key: Worker secret `VAPID_PRIVATE`; the public key is in `personal.js` (`PUSH_KEY`) and the Worker. The app's
    `sw.js` shows the notification (`onpush`, text by time of day) and opens Align on tap. Settings → Daily reminder:
    time, Every day / Weekdays, Turn on / Save time / Send a test / Turn off (`reminderPanel()`, `setReminder()`,
    `localStorage 'align.reminder'`, device-only, not in backups). iPhone needs the Home Screen app; otherwise it explains
    and offers the calendar file as before.
  - R7: four self-scored tests (`flexTests` in personal.js: sit and reach, shoulder reach, hip opening, neck turn; 1–5),
    stored in `align.checks` (added to backups; restore still accepts older backups without it). `checkIn()` walks
    through them in a dialog; Activity's `flexSection()` shows the total /20, change since the first check-in, each test's
    level and a sparkline of the last 6, the next date (28 days) and a link to the routine for the weakest test. Home shows
    "Monthly flexibility check-in ›" when due (`flexDue()`: 28 days, or never checked after 3 sessions).
  - `tools/check.cjs` covers the check-in, the reminder panel and restoring an older backup.

## v21 — Reminder fix (Claude, 16 December 2026)
- Problem: Send a test and the daily reminder didn't appear on iPhone, although Apple accepted each push (201).
  The pushes were empty; iOS can drop pushes without a payload.
- Worker: stores the subscription's keys and sends an encrypted payload (RFC 8291, aes128gcm; round-trip checked
  against the `http_ece` library), Urgency high. Falls back to an empty push for subscriptions without keys.
- App: re-sends the subscription with its keys once per load while reminders are on (`syncReminder`), so the
  existing subscription upgrades without re-tapping. The service worker shows the payload's title and text.
  Send a test now says why it failed (status, or not subscribed).
- Fix (same day): a reminder set for a new time didn't fire if one had already been marked sent that day (the
  morning's empty push set `last`). `/subscribe` now clears `last` when the time, time zone or days change.

## v22 — Cleaner Activity and Settings (Claude, 16 December 2026)
- Owner: "the UI looks messy, make it look cleaner".
- Settings are iOS-style grouped lists: You, Sessions, Sound & motion, Appearance, Daily reminder, Backup & restore,
  About. Rows share one card with hairline dividers; on/off settings are switches; dropdowns show a plain value with ›.
  Backup moved inside Settings; the version line is an About row ("Appearance" dropdown is now "Theme").
- Activity order: stats, last 7 days, check-in (rows in one card), History (last 10, with date and minutes), Challenges &
  badges (badge count in the header, badges as chips), Settings. Styles are scoped under `.act` (end of index.html's CSS).
- IDs kept for code and checks: #settings, #alarm, #remDays, #remState, #restore, #flex.

## v23 — Visual rebrand "Coast" (Claude, 16 December 2026)
- Owner: make Align distinct from Bend; warm and coastal colours; visual rebrand first; may release it later.
- Palette tokens for Dusk (dark teal-ink) and Sand (warm light); accents Terracotta (default), Sea, Sage, Sun; old
  Lavender/Peach map to Terracotta, Mint to Sage, Sky to Sea. Theme gains Auto (follows the phone), now the default.
- Fraunces headings (bundled, OFL). Arch-shaped art, thumbnails, timer and daily-goal badge; the timer and goal fill
  bottom-up instead of a ring. Art is warmed with a light sepia filter (full art restyle would need new images).
- New logo and app icon: a figure stretching inside an arch. Active tab shows a dot instead of a filled pill.
- Brand rules added to AGENTS.md.

## v24 — Align's own content (Claude, 16 December 2026)
- Owner: step 2 of making Align distinct from Bend (content).
- Routines renamed: Posture Reset → Stand Tall, Wake Up → First Light, Full Body → Head to Toe, Sleep → Lights Out,
  Pre-Workout → Ready to Move, Post-Workout → Cool Down, Desk Break → Desk Undo, Deep Stretch → Slow Tide. Ids are
  unchanged, so saved routines and history keep working.
- `content.js`: `guidance[i]` = [why this helps, easier, harder] for all 100 exercises (append only, exercise order).
  The exercise guide (ⓘ) shows Why this helps, Make it easier and Make it harder. The player has an Easier / Standard /
  Harder switch; the choice is remembered per exercise (`align.levels`, in backups) and adds the variation under the
  instruction.
- Align score on Home (`alignScore()`, `scoreCard()`): flexibility up to 70 from the latest check-in plus consistency up
  to 30 (days with a session in the last 14; 10 days = full), with the change over 7 days. Without a check-in it invites
  one. Explained in Activity's check-in section.

## v25 — Clay exercise videos (Claude, 16 December 2026)
- Owner: the exercise art and videos matter most; better quality worth paying for, distinct from Bend.
- All 100 exercises now have a 5-second looping video in a soft matte 3D clay style (generated with Gemini video via
  Composio; four recurring characters in the Coast colours, a sand studio with a cream arch). Spec and prompts:
  `tools/video_spec.py` → `tools/video-spec.json`.
- Files: `video/{i}.mp4` (720px square, H.264, no audio, ~140 KB, 14 MB in all) and `video/thumbs.webp` (10x10
  sprite of 240px stills, the thumbnail everywhere and the poster under each video). Upright clips are a centre square;
  lying and wide clips keep the full width with the frame's edge rows stretched above and below.
- `motion.js` is now small: `hasVideo`, `stillArt`, `videoArt`, `demonstrate()` (mirrors the second side, plays only
  while the session runs and animation is on), `preloadVideos()` (the current and next clip). Prepare → Move keeps
  the same clip running. Still-picture mode shows the still.
- Removed: the 2x2 motion sprites (`motion/`), the pose sheets (`poses*.webp`), `neck.webp`, the canvas figures, the
  background sprite caching and the art's sepia filter.
- Service worker: clips are kept in `align-video-1` the first time they're played and answered with byte ranges
  (Safari needs 206). The old `align-motion-1` cache is deleted.
- `tools/check.cjs`: checks all 100 videos and the thumbnails exist, and that the player's video plays, pauses with the
  session and switches to the still.

## v26 — Muscle pictures in the exercise guide (Claude, 16 December 2026)
- Owner approved with the v25 videos: a picture of the target muscles for every exercise.
- `muscles/{i}.webp` (600px, ~13 KB each): a fine ink line drawing on cream paper with the target muscles in a soft
  terracotta wash (Nano Banana 3 via Composio; prompts in `tools/muscle-spec.json`). Shown under "Target muscles" in the
  exercise guide (ⓘ), with per-exercise muscle names (`muscleText` in content.js) instead of the focus area's.
- The service worker keeps each picture once viewed (same cache as the clips). `tools/check.cjs` checks all 100 exist.
- Known limit: for one-sided exercises the wash isn't always on the working side.

## v27 — R9 Adaptive programmes (Claude, 16 December 2026)
- Owner chose R9 next. `programme.js`: six goals, 2–4 weeks (Touch Your Toes, Open Hips, Desk Reset, Shoulder
  Freedom, Back Care, Whole Body Flow), 3, 5 or 7 sessions a week, floor exercises optional. One active at a time in
  `align.programme` {g, start, days, floor, base} (in backups, validated).
- Each session is built when opened (routine id 9100, `progPlan()`), seeded by day so it's stable: 1–2 warm-up moves,
  the goal's areas round-robin (byPosition), one long hold to finish. It adapts to:
  - phase by week: Foundation 6 min → Build 8 → Deepen/Consolidate 10 with +15 s holds;
  - feedback on earlier programme sessions: "Too easy" +1, "Too much" −1 (level −2…+2; ±2 min a level, 45 s holds above 0);
  - a lighter session every 4th time and after 4+ days off (missed days never break the plan);
  - extra moves for the weakest check-in test when it's one of the goal's areas, and for areas marked still tight last time.
  Each session shows "Why today looks like this".
- Progress counts days with a finished programme session (history entries carry `prog`). The end screen compares a
  check-in taken after the start with the scores at the start.
- Home: programme card (or an invitation). Explore → Routines: Programmes list with Suggested (weakest test, else
  tight areas). Overview: week-by-phase dots, today's plan and reasons, end programme.
- `tools/check.cjs`: a programme starts, adapts to two "Too easy" sessions (10 min, 45 s) and opens with its reasons.

## v28 — R8 Cloud backup and sync (Claude, 16 December 2026)
- Owner chose R8 next. No account: a 16-character sync code (80 bits) is the only key. `sync.js` derives the record id
  and an access token from it (SHA-256) and an AES-GCM key (PBKDF2, 150k rounds) that never leaves the device. The
  align-push Worker stores only ciphertext in a new KV namespace `ALIGN_SYNC` (`/sync/get|put|del`; put needs the
  version it merged into, else 409 and the device merges again; a wrong token gets 403). Reminders' `SUBS` is untouched.
- Each sync downloads, merges, encrypts and uploads: on open, when the app goes to the background, and within 20 s of
  a local change (not during a session). Merge: sessions and check-ins combined by date (fields combined, so later
  feedback survives); favourites and personal routines follow the newest add/remove (`align.marks`, new, in backups);
  levels, settings and switches keep this device's values; the programme with the later start or end wins (ending one
  now keeps it with `ended`, so it ends on every device).
- Settings → Backup & sync: Turn on cloud backup (shows the code: Copy / Save to…), Use a sync code from another
  device, Back up now, Show sync code, Turn off (optionally deleting the cloud copy). File export/restore stays.
- Fixed: in light mode the selected reminder Repeat option was unreadable (accent text on accent).
- `tools/check.cjs`: two browser contexts against a mock of the sync routes: the cloud copy is ciphertext, a wrong code
  is refused, device B merges A's data, and B's removed favourite stays removed on A.

## v29 — 3-2-1 countdown with beeps (Claude, 16 December 2026)
- Owner asked for a countdown from 3 with a beep between exercises.
- `countdown()` in app.js: over the last 3 seconds of each part (exercise, 5 s Prepare, Rest) and before switching
  sides, a short 520 Hz beep each second and a big number pulsing over the video (`#cd`); the next part starts with a
  higher 880 Hz "go" beep (`beep()`; `chime()` is now that beep). Skipped for parts under 4.5 s. Beeps follow Timer
  sounds; Settings → Sessions → '3-2-1 countdown' (`align.countdown`, in backups and sync) turns it off.
- Fixed: "First side · switch halfway" sat beside the difficulty switch; it's now on its own line.
- `tools/check.cjs`: the countdown shows 3, 2 and 1 before the next exercise.

## v30 — Wake Up on Home (Claude, 16 December 2026)
- Owner asked for a short wake-up routine on Home to start the day.
- New routine `WAKE_ID` 2004 "Wake Up": 6 standing moves, gentle to energising (Overhead Reach, Standing Shoulder
  Rolls, Neck Turns, Standing Side Bend, Hip Hinges, March in Place), always 30 s a move (about 3 min with smart holds).
- Home: `wakeCard()` at the top of the dashboard. Start begins at once (one tap); tapping the card opens the routine.
  4am–noon it says "Start your day" with a filled Start button; after a session that day it shows "Done today ✓".
  Also first in Explore → Start your day.

## v31 — Sleep Ready and time-of-day cards (Claude, 16 December 2026)
- New 3-minute routine **Sleep Ready** (id 2005): Neck Tilt, Seated Eagle Hug, Seated Side Reach, Butterfly, Child's Pose, Knees to Chest. All slow, seated or lying, fine on a bed. It heads the Wind down collection and is in Explore.
- Home card by time of day (`wakeCard()` in personal.js): Wake Up from 4am to noon, Sleep Ready from 6pm to 4am, no card from noon to 6pm. "Done today ✓" counts from 4am (Wake Up) or 6pm (Sleep Ready), so a session at 10pm still shows as done at 1am.
- Checked: all checks pass; Home tested at 07:30, 15:00, 22:00 and 01:00.

## v32 — Silent alerts (Claude, 16 December 2026)
- Owner keeps the phone on silent (vibrate only), so the 3-2-1 beeps weren't heard. iPhones mute web sounds on silent
  and don't let web apps vibrate (no Vibration API), so v32 adds three routes, all in Settings → Sound & motion:
  - **Beep in silent mode** (`align.silentbeep`, off by default; `offByDefault` in app.js): during a session
    `audioMode(true)` sets Safari's `navigator.audioSession.type = 'playback'`, so timer sounds play with the ringer off.
    It may pause other audio while a session runs; it returns to 'auto' at the end or on Close.
  - **Vibration** (`align.buzz`, on): `nudge()` vibrates on 3-2-1 (40 ms) and each new part (90-60-90) where
    `navigator.vibrate` exists (Android). Without it (iPhone) it clicks a hidden `<input type="checkbox" switch>` label,
    which gives a haptic tap on recent iOS. Experiment: it may only fire on a real tap, not from a timer.
  - **Screen flash** (`align.flash`, on): `#flash` pulses an accent glow round the screen at 3-2-1 and a stronger one
    at each new part.
- All three are in backups and sync. `tools/check.cjs`: vibration count, flash and the audio session switching.

## v33 — March in Place and Cross Body March alternate knees (Claude, 16 December 2026)
- Owner spotted March in Place (6) lifting only one knee. The generated clip lifts her right knee twice (only the arms
  swapped); Cross Body March (67) had the same fault. Checked the other alternating clips (5, 29, 34, 45, 61, 64, 66,
  70, 71, 77, 89): fine, or one-sided by design and mirrored by the player.
- Fixed without regenerating: each clip is now its first lift followed by a mirror image of it (left knee), joined by
  short crossfades on the standing pose (about 5.5 s instead of 5 s). Background and character are near-symmetric, so
  the flip doesn't show.
- `sw.js` deletes the old copies of those two clips from the video cache on activate.

## v34 — Sound fix and Test sound (Claude, 16 December 2026)
- Owner heard no beeps on iPhone, even with the ringer on. Likely causes: the audio was only `resume()`d on the Start
  tap, never unlocked by playing a sample (iOS needs that), it could stay suspended after the app went to the
  background, and the beeps were quiet (media volume, not ringer volume, applies).
- `unlockAudio()` runs inside the tap (Start, play after pause, Test sound): creates or resumes the AudioContext
  (`webkitAudioContext` too) and plays a silent 1-sample buffer. With Beep in silent mode it also loops a silent WAV
  `<audio>` during the session (older iOS without `navigator.audioSession`). Audio resumes on `visibilitychange` and
  before every beep. Beeps are louder (triangle wave, gain .3/.36).
- Settings → Sound & motion → **Test sound**: three beeps, then a line saying whether audio is running (if so and
  nothing was heard: media volume or silent mode) or blocked.

## v35 — Beeps as sound files during sessions (Claude, 16 December 2026)
- Owner: Test sound works on the iPhone, but no beeps between exercises. The difference is the exercise video: on
  iOS a playing (muted) video can leave Web Audio suspended, interrupted or silent without an error.
- `beep()` now plays two short WAV files made in the page (`beepWav`: 520 Hz tick, 880 Hz go), unlocked on the Start
  tap (`unlockBeepFiles()`, played muted once). Web Audio is the fallback if a file can't play.
- `?sounddebug` shows the last 7 sound events (route used, audio state, errors) in a box; `?sounddebug=0` turns it off.

## v36 — Vibration setting removed (Claude, 16 December 2026)
- Owner confirmed on iPhone: beeps work between exercises (v35) and in silent mode with Beep in silent mode on, but
  no buzz. iPhones don't let web apps vibrate and the switch-toggle haptic didn't fire from a timer, so the Vibration
  setting (`align.buzz`) and its code are gone. Screen flash stays as the silent cue. Old backups with `buzz` still
  restore (the key is ignored).

## v37 — New app icon (Claude, 16 December 2026)
- Owner chose option A of four mock-ups: the header logo in Sand colours (sand gradient, terracotta `#C65A3E` arch,
  sea `#23877B` figure, figure scaled to sit inside the arch). `icon.png` (512px) is rendered from `tools/icon.svg`.
- iOS keeps the old Home Screen icon until the app is removed and added again.

## v38 — Routine difficulty (Claude, 16 December 2026)
- Owner asked to set Easier / Standard / Harder once for a whole routine. The routine page now has a Difficulty
  switch under Seconds per exercise (`routineLevel()`, `setRoutineLevel()` in app.js). It sets the level of every
  exercise in the routine that has easier/harder guidance (`align.levels`, per exercise, so it carries to other
  routines with the same exercises). It reads "Mixed" when they differ; the player's switch still changes one exercise.

## v39 — A length per exercise in your own routines (Claude, 16 December 2026)
- Owner likes setting each exercise's length when building a routine. The builder's review screen now has − / + on
  each exercise (15 s steps, 15 s to 5 min, shown as m:ss) and "Set all exercises to…" (0:15 to 2:00).
- Stored as `times` (one per step) only when the lengths differ, or a length isn't 15/30/45/60; otherwise as before
  (`seconds`, Smart hold times apply). `stepSeconds()` uses `times` exactly; the routine page then shows "Your exercise
  times" with Change times instead of the 15/30/45/60 switch. Times travel in backups, sync and share links
  (`validRoutine` checks them: 10–600 s, one per step).

## v40 — 18 new exercises, runner and gym sessions (Claude, 16 December 2026)
- Owner approved the batch: exercises 100–117, specs in `tools/new-exercises-v40.json` (name, text, guidance, muscles,
  type, position, groups), merged into `frames-spec.json` / `video-spec.json` / `muscle-spec.json`.
  - Owner's Bend routine: Standing Knee Hug, Chair Figure Four, Bird Dog Hold, Split Squat Hold, Sumo Squat Hold.
  - Runners: Single Leg Calf Raise, Bent Knee Calf Stretch (soleus), Clamshells, Side Plank, Single Leg Bridge,
    Single Leg RDL, Forward Lunges.
  - Lifting: Deep Squat Hold, 90/90 Hip Switch, World's Greatest Stretch, Thoracic Open Book, Thread the Needle,
    Couch Stretch.
- Clips: Gemini video, same clay style; 105 and 106 regenerated with explicit prompts (one-leg rise; bent back knee
  took two tries). 90/90 Hip Switch reads as a gentle knee rock: accepted. Encoded like v25 (centre crop, or full width
  with blurred edge bands for lying/wide moves). `video/thumbs.webp` is now 10 x 12 (`EXERCISES`, `ROWS` in motion.js).
- Sessions: Sports → Running → Runner Strength; Sports → Gym → Before Legs, Before Upper Body, After Legs, After Upper
  Body (new sessions appended so existing sport ids keep their history).
- Composio cost: 21 videos x $0.3475 = $7.30 (3 retries) + 18 muscle pictures $0.87 = about $8.17.

## v41 — Add a shared routine by pasting its link (Claude, 16 December 2026)
- Owner saved the "My Running" link but couldn't find it: on iPhone the link opened in Safari, whose storage is
  separate from the Home Screen app. Custom → My routines → **Add a shared routine** (`pasteRoutine()`) takes a pasted
  link and runs the same import (`importLink(hash)` now takes the hash). Dialog text boxes are styled.

## v42 — "Add again" puts a copy at the end (Claude, 16 December 2026)
- Owner's Bend routine starts and ends with the wall calf stretch; Align's builder only repeated an exercise next to
  itself. "Repeat" is now **Add again**: the copy (same length) goes to the end of the routine, is scrolled to and
  briefly highlighted; ↑/↓ move it anywhere else.

## v43 — Short routines on the Home carousel (Claude, 16 December 2026)
- Owner asked for short Home routines like Desk Stretch and Tech Neck. Added (`DESK_ID` 2006 … `HIPS_ID` 2009):
  - Desk Stretch (3½ min): Shoulder Shrugs, Cross-body, Overhead Triceps, Wrist Stretch, then on the chair: Upper
    Back Reach, Chair Hamstring Stretch, Chair Figure Four. Floor-seated moves were left out (wrong for a desk).
  - Tech Neck (3 min): Chin Tucks, Neck Tilt, Neck Turns, Shoulder Blade Squeeze, Goalpost Reach, Chest Opener.
  - Lower Back Relief (3½ min): Hip Hinges, Cat Stretch, Quadruped Rock Backs, Child's Pose, Glute Bridges, Single
    Knee Hug, Knees to Chest.
  - Tight Hips (3½ min): Standing Knee Hug, Chair Figure Four, Butterfly, Low Lunge, Couch Stretch, 90/90, Child's Pose.
- Home carousel is `deckIds` (Stand Tall, First Light, then the four, then Head to Toe, Lights Out); dots follow it.
  All four are also in Explore → At your desk.

## v44 — Breathing pace on held stretches (Claude, 16 December 2026)
- Owner liked the idea. `breathe()` (app.js, called from `tick`): 4 s in, 6 s out (~6 breaths a minute; the longer
  breath out helps muscles let go). A pill over the video, a sea-green dot growing and shrinking with "Breathe in /
  Breathe out". Only on held moves (`holdMoves`: static stretches, long holds and the four strength holds), in Move,
  and hidden in the last 3.5 s before a change or side switch so it never overlaps the 3-2-1. No sound.
- Settings → Sessions → Breathing pace (`align.breath`, on by default; in backups and sync).

## v45 — Slower breathing in Sleep Ready (Claude, 16 December 2026)
- Owner agreed: Sleep Ready (`SLEEP_ID`) breathes 4 s in, 8 s out (5 breaths a minute) to calm down before bed;
  every other routine stays at 4 in, 6 out.

## v46 — Raise your score and Re-check (Claude, 16 December 2026)
- Activity's Flexibility check-in now has "Raise your score": the two weakest tests under 5/5, each with its next level
  and two routines (Sit and reach: Hamstrings, Lower Back Relief; Shoulder reach: Shoulders, Desk Stretch; Hip opening:
  Hips, Tight Hips; Neck turn: Neck, Tech Neck), plus the consistency points still available (3 per active day, up to 10
  days in 14) with Wake Up as a quick start.
- The check-in can be re-run any time (Re-check; Check in now when due). A re-check on the same day replaces that day's.
- A line says what happens next: on the due date Home and Activity ask the same four questions; if missed it stays due
  and the score keeps the last answers.

## v47 — Activity: Stats and History tabs (Claude, 16 December 2026)
- Owner's request, after Bend's dashboard. Activity opens with Stats | History (`actTab`, `actView()`); Settings stay below both.
- Stats: an Align score gauge (240° arc, ⓘ explains the score; "Stretch today: +3" while consistency isn't full), six tiles
  (current streak, longest streak `longestStreak()`, days stretched, last stretch, minutes, sessions), then the check-in and badges.
- History: a month calendar (‹ › back to your first session; active days filled, today ringed; tap a day for its sessions),
  then the session list with each routine's picture, date, time and length (20, then Show all).
- The check-in and the Home score card switch to Stats. The Last 7 days strip stays on Home.

## v48 — Home without Last 7 days (Claude, 16 December 2026)
- Owner's request: the Last 7 days strip is gone from Home (`weekView()` removed); Activity → History's calendar replaces it.

## v49 — Tagline (Claude, 16 December 2026)
- Owner chose "Move well. Feel aligned." beside the name on Home (option C of three mock-ups): `.brand .tagline`, two
  small grey lines after a thin divider. Fits at 320px.

## v50 — Calmer Home (Claude, 16 December 2026)
- Owner approved the mock-up. Header: logo, tagline and one status pill (`statusPill()`: streak, then the Align score; the
  ring fills with today's minutes against the daily goal; score taps open Activity → Stats, or the check-in if none).
- Removed: date line, "Good … · Today · X" line, the daily-goal arch, the Align score card.
- One top card (`wakeCard()`): Wake Up in the morning, Sleep Ready in the evening, today's pick in the afternoon, headed
  with the greeting. An active programme keeps its card; Still tight and check-in due links stay as slim lines.
- Quick Stretch, Body map and Programmes (when none is active) are one row under the carousel (`homeTools()`).

## v51 — A different Home each day (Claude, 16 December 2026)
- Owner's request: the Home carousel's order changes daily (`deckOrder()`: a shuffle seeded by the local date, stable all
  day; the lead never repeats yesterday's; First Light leads only before noon, Lights Out only from 6pm). In the
  afternoon the top card is today's lead and the carousel starts after it (`homeDeck()`).

## v52 — Top card moves on once done (Claude, 16 December 2026)
- Owner's choice: once Wake Up (or the afternoon pick) is done, the top card shows the next routine in today's order not
  yet done ("Next · …", `topPick()`); once Sleep Ready is done, or everything is, a slim "Done for today ✓" line.
- The carousel puts the top card's routine, then routines done today, at the end (`homeDeck()`).

## v53 — Seven weekly leads (Claude, 16 December 2026)
- Owner's request: seven lead routines (`LEADS`: Stand Tall, Head to Toe, Desk Stretch, Tech Neck, Lower Back Relief,
  Tight Hips, Recovery), one per day, each once a week Monday–Sunday, in a new random order each week (`weekLeads(w)`,
  seeded by the week; Monday never repeats the previous Sunday). The lead is always the carousel's first card; the rest
  reshuffle daily and routines done today go last. First Light and Lights Out stay in the carousel (9 cards) but don't lead.
- The afternoon/"Next" top card suggests from the rest of today's order, so it never duplicates the lead.

## v54 — Shorter done line (Claude, 16 December 2026)
- Owner: the "Done for today" card says just "Nice work." (dropped "Browse below for more.").

## v55 — Nine lead routines (Claude, 16 December 2026)
- Owner: Strength Warm Up (2001) and Unwind (2003) join `LEADS`. Each week takes 7 of the 9 in a random order (still
  once each a week, Monday never repeating Sunday); the carousel now has 11 cards.

## v56 — Unwind leads only in the evening (Claude, 16 December 2026)
- Owner: on Unwind's day the lead is one of the week's spare routines (not otherwise used that week) until 6pm, then
  Unwind from 6pm to 4am (`deckOrder()`).

## v57 — Date back on Home (Claude, 16 December 2026)
- Owner: "Wednesday 16th December" above the header (`longDate()`, `.hdate`, normal case so the ordinal reads right).

## v58 — Align score invite (Claude, 16 December 2026)
- Anyone without a check-in sees "Get your Align score · 2 minutes, 4 questions" in the top-card spot (`scoreInvite()`),
  with Start and Not now (hides it 7 days, `align.scoreLater`). It never shows once a check-in exists. Fixes the gap from
  v50, which removed the score card. The monthly check-in link only shows once there is a first check-in.

## v59 — Score invite and routine card swipe (Claude, 16 December 2026)
- Owner: while the score invite shows, it shares the top spot with the routine card (Wake Up, today's pick or Sleep
  Ready) as a swipe (`.topswipe`, invite first, the next card peeking, two dots). Without the invite, just the routine card.

## v60 — Reset score (Claude, 16 December 2026)
- Owner: "Reset score" under the check-in (Activity → Stats) clears the check-ins after a confirm; sessions and streaks stay.
  It sets `align.checksReset` (synced and backed up): `flexChecks()` ignores earlier check-ins and the cloud merge drops them,
  so a synced device can't bring the old score back. The score invite and swipe return on Home.

## v61 — Reset score hidden (Claude, 16 December 2026)
- Owner: Reset score is for testing only. It shows only with testing tools on (`devMode()`, `align.dev`, this device
  only, not synced): tap the version line at the bottom of any page 5 times within 3 s, or open with ?dev=1 (?dev=0 off).

## v62 — One countdown beep (Claude, 16 December 2026)
- Owner: the 3-2-1 countdown beeps once, at 1 (`countdown()`); 3 and 2 show silently. The higher chime as the next part
  starts is unchanged. Test sound plays the same pair.

## v63 — Just one beep (Claude, 16 December 2026)
- Owner: no start chime after the countdown: one beep at 1, then the change is silent (flash only, `goCue()`). Parts too
  short for a countdown (or with it off) still chime, so every change has one sound. Test sound plays one beep.

## v64 — Ask for a name (Claude, 16 December 2026)
- Owner: new users get a "Welcome to Align · What should we call you?" card first in the top swipe (`nameCard()`), until
  they save or skip (`align.nameAsked`); the name (Settings → You) greets them: "Good morning, Bobby". The greeting now
  stays on the "next" card too. The top swipe takes any number of cards: name, score invite, routine.

## v65 — Name on Custom and Saved (Claude, 16 December 2026)
- Owner: with a name set, Custom reads "Bobby, create your own routine" and Saved's empty states "No saved routines yet,
  Bobby" (`nameTag()`); without one, unchanged.

## v66 — How Align works (Claude, 16 December 2026)
- A help guide (`help.js`, `helpGuide()`), opened from the ? beside the date on Home and from Settings → About: what Align
  is, Home, routines and exercises, a session, exercise details, the Align score, history, creating and sharing routines,
  every setting, and good-to-know (Home Screen, backup, safety). Seven screenshots from the app (`help/*.webp`, 19–28 KB each,
  cached after first view like the muscle pictures). Refresh them when a screen changes a lot.

## v67 — The logo stretches (Claude, 16 December 2026)
- Owner: the Home logo is inline SVG (`logoSvg()`), and its figure does a side stretch (`logoPose(t)`: reach up, bend
  left, centre, bend right, rest; 3.5 s, `stretchLogo()`) once when the app opens or returns after a minute away
  (`logoOnOpen()`), and on a tap. Off with Animations off or Reduce Motion (`animate()`). Inline styles, because the
  global svg rule overrides presentation attributes.

## v68 — Home: your routines, Do again, today's minutes, milestones (Claude, 16 December 2026)
- "Your routines" on Home (custom routines, most recently used first, up to 3), only if you have any.
- "Recently completed" is now "Do again", with one-tap Start buttons (also on Your routines).
- The day's lead card has a "Today" tag and a one-line reason (`leadWhy`).
- A slim "Today: 4 of 10 min" line under the top card once you've stretched today; "Daily goal reached ✓" at the goal.
- Evening top card: "Keep your N-day streak: 3 minutes is enough" when you haven't stretched today.
- Weekends: after Wake Up, the top card offers Head to Toe (12 min) unless it's the day's lead or done.
- The carousel has 7 cards (was 11).
- Milestones celebrated once each on opening Home (`milestone()`/`celebrate()`, `align.celebrated`): 7/30/100/365-day
  streaks, 10/50/100/250 days stretched, and a check-in that beats the previous one. Confetti only with animations on.

## v69 — Help guide shows the new Home (Claude, 16 December 2026)
- `help/home.webp` retaken (afternoon, Today tag, today's minutes line); the service worker deletes the old cached copy.
- Home help text covers the streak reminder, weekend pick, minutes bar, Today tag, Your routines and Do again.

## v70 — Home: Quick start tabs, tight chips, done tags, Monday recap, install card (Claude, 16 December 2026)
- Fix (v68 bug): the carousel trimmed to 7 after moving done routines to the end, so they dropped out. Now the day's 7
  are picked first; done ones move to the end, faded, with "✓ Done".
- "Quick start" (Mine, Do again, Favourites; empty tabs left out; last tab remembered on the device, `align.qsTab`)
  replaces the three lists. "What feels tight?" chips (Neck … Calves) replace the Browse by area tiles; areas marked
  tight after a session this week are highlighted.
- Monday recap card in the top swipe (last week's days, minutes, best run, vs the week before) until you stretch or
  close it (`align.recapSeen`). Start the week starts the day's lead.
- Install card first in the top swipe when Align isn't opened from the Home Screen (Not now: 14 days,
  `align.installLater`); Show me gives iPhone/Android steps, or the browser's install prompt where offered.

## v71 — Help guide shows the v70 Home (Claude, 16 December 2026)
- `help/home.webp` retaken (top of Home, with the Still tight note). New section "Further down Home" with `help/home2.webp`
  (tools row, Quick start tabs, What feels tight? with an outlined area).

## v72 — Add to Home Screen steps for Android too (Claude, 16 December 2026)
- The install card's Show me lists both iPhone (Safari) and Android (Chrome, plus Samsung Internet), the reader's own
  phone first. It notes that the Android app shares history with the browser, and the iPhone app doesn't.
- Help → Good to know gives both sets of steps.

## v73 — Help shows the Add to Home Screen steps (Claude, 16 December 2026)
- Help → Good to know has a screenshot of the Add to Home Screen panel (Android and iPhone steps), `help/install.webp`.

## v74 — Quick start: two tabs, no jump (Claude, 16 December 2026)
- Owner: tapping a Quick start tab jumped to the top of Home (the whole page was redrawn). Now only the box redraws.
- Owner: Mine and Favourites were essentially the same. Mine = routines you made plus ones you've hearted (up to 4,
  recently used first); Do again leaves out anything in Mine. Tabs: Mine | Do again.
- Help text and `help/home2.webp` updated; the service worker clears the old cached copy.

## v75 — Tap an exercise in a routine to see what it is (Claude, 16 December 2026)
- Owner: on a routine's page, tapping an exercise row opens its guide (`info(m)`: how to do it, why it helps, muscles,
  form check, easier/harder). The heart still saves it without opening the guide. Help text updated.

## v76 — Quick Stretch filters as you choose (Claude, 16 December 2026)
- Owner: choices could add up to no routine (e.g. Seated + no equipment + Lower back), and "Active minutes" was unclear.
- "How long have you got?" (2–20 min). Position is a row of buttons. Only areas with matching moves show, each with
  its count; an area that drops out is taken off with a note saying why. A live line says what you'll get (moves,
  areas, repeats), and Build is disabled when nothing matches or there are too many areas for the time.
- Shared filter `quickMatch(m)` used by the form and `generateQuick()`.

## v77 — Exercise tags fixed: new moves have areas, Seated keeps chair moves (Claude, 16 December 2026)
- The 18 exercises added in v44 (100–117) had no target areas (`focusAreas`), so Quick Stretch, the Body map and the
  exercise guide's form check never used them. Each now has its areas; a check makes sure every exercise has one.
- With Seated, No equipment no longer removes chair moves (the chair isn't equipment); the box reads "No equipment
  (a chair is fine)". Seated + no equipment now offers 15 areas, including Lower back, Hips, Glutes and Hamstrings.

## v78 — "Do this one" in the exercise guide (Claude, 16 December 2026)
- Owner: the exercise guide has a Do this one button that opens the exercise on its own page (choose the time, then
  Start). Hidden during a session and on that exercise's own page.
- Help text and `help/exercise.webp` updated; the service worker clears the old cached picture.

## v79 — Quick start: Do again first (Claude, 16 December 2026)
- Owner: Do again comes before Mine and opens by default. The remembered tab moved to `align.qsTab2`, so everyone
  starts on Do again once. Help text and `help/home2.webp` updated (already on the service worker's clear list).

## v80 — Area routines pick a length and add moves; single exercises 30 sec–2 min (Claude, 16 December 2026)
- Owner: in area routines (What feels tight?, Body map) a longer time should add relevant exercises, not stretch the
  same ones. They now offer a routine length (e.g. Lower back 3, 5, 10 min). Longer keeps the routine's own moves and
  adds the area's others (standing → seated → floor); holds only lengthen when the area runs out of moves, and a
  length needing holds over 60 sec isn't offered (Neck: 2 or 5 min). Resume keeps the longer version.
- A single exercise's page (from Do this one or Explore) offers 30s, 45s, 60s, 90s, 2 min ("How long").

## v81 — "How long have you got, Bobby?" (Claude, 16 December 2026)
- Owner: area routines' length label is now "How long have you got, {name}?" (no name: "How long have you got?").
  Quick Stretch uses the same question (`askLong()`). Help text updated.

## v82 — Difficulty removed (Claude, 16 December 2026)
- Owner: Easier / Standard / Harder added nothing when following the videos. Removed from routine pages and the player;
  saved levels (`align.levels`) are ignored, so every move shows its standard text. The exercise guide keeps its
  "Make it easier / harder" tips. Help text and `help/routine.webp`, `help/player.webp` updated.

## v83 — Share only on your own routines (Claude, 16 December 2026)
- Owner: no Share on built-in routines, What feels tight? (area) routines or single exercises. It stays on routines you
  made and Quick Stretch. `help/routine.webp` retaken (already on the service worker's clear list).

## v84 — Travel and sport sessions, Morning Mobility, Privacy, anonymous usage counts (Claude, 16 December 2026)
- Sports (existing moves): Cycling + Pre-ride, Post-ride, Neck & Shoulders; Golf + Pre-round Warm-up, After the Round;
  new Travel: In Your Seat, After a Long Trip, Hotel Room Reset (appended, so existing ids keep their history).
- Programmes: Desk Reset now also covers lower back and hips; new Morning Mobility (4 weeks, 28 mornings).
- Settings → About: Privacy page (what's stored where; backup encryption; reminders; usage counts) and a Share
  anonymous usage switch (`align.usage`, on by default).
- Usage counts: `track(e, item, n, secs)` sends open, view, start/resume/done/quit (with step) and a few taps (help,
  quick-build, tight chips, solo, install, prog-start, area length) to the Worker's `/u` → Analytics Engine
  `align_usage`. Custom routines are only "custom"; no name, ID or IP. Not sent locally or in dev mode.
- Worker deployed with the `USAGE` binding; checked a test event is stored and other origins are refused.

## v85 — 10 new exercises: seated moves, Downward Dog and Pigeon (Claude, 16 December 2026)
- New exercises 118–127, each with a clay video, a muscle picture and a sprite thumbnail (`video/thumbs.webp` now 10x13; motion.js `EXERCISES=128, ROWS=13`):
  Seated Twist, Seated Cat-Cow, Seated Side Bend, Seated Hip Flexor Stretch, Seated Knee to Chest, Seated Hip Hinge, Seated Lean-Backs, Seated Neck to Armpit Stretch, Downward Dog, Pigeon Pose.
- Tagged in Type, Position (8 seated, 2 floor), library groups, `focusAreas`, `switches`, `longHolds` and `supportMoves` (chair moves, allowed when Seated). Spec in `tools/new-exercises-v85.json`; frames, video and muscle specs extended.
- Seated + no equipment now covers Core and Upper back; Travel's In Your Seat uses the new seated moves.
- Test: the Quick Stretch dropped-area check now uses Inner thighs (Core has seated moves now). check.cjs counts 128 videos and pictures.
- Composio cost: 10 videos × $0.3475 + 10 images ≈ $0.48, total ≈ $3.96. No retries needed.

## v86 — Half Neck Rolls, first in Tech Neck (Claude, 16 December 2026)
- New exercise 128, Half Neck Rolls (ear, chin down across the chest, other ear; never tipping the head back, which physios advise against). Clay video, muscle picture, thumbnail (sprite now 10x14; motion.js `EXERCISES=129, ROWS=14`).
- Tech Neck now opens with it (`[128,16,2,29,32,19,7]`); also in Travel's In Your Seat, the Neck area, Neck & posture and Chair exercises; tagged Mobility, Dynamic, Seated and Standing.
- Video prompt: front, upper body, seated; "Shoulders stay low and still… The head never tips backwards."
- Composio cost: $0.3475 video + $0.049 image = $0.40.

## v87 — Seated Stretch routine, a Home lead card (Claude, 16 December 2026)
- New routine `CHAIR_ID=2010`, "Seated Stretch": Half Neck Rolls, Neck to Armpit, Cat-Cow, Twist, Side Bend, Lean-Backs, Knee to Chest, Hip Flexor, Hip Hinge (about 4½ min at 30 s). Every move in the chair, head to hips.
- In the Home carousel and the weekly lead rotation (`LEADS` now 10; a week uses 7), with the line "Every move done in your chair" and cover 118. Also in Explore → At your desk, after Desk Stretch.
- The older Chair Mobility (1009, mostly feet, knees and march) stays as it is.

## v88 — Lying Spinal Twist (Claude, 16 December 2026)
- New exercise 129, Lying Spinal Twist: the library had no floor twist. Clay video (top-down, letterbox crop 920), muscle picture, thumbnail.
- Tagged Static, Yoga, Floor, sided, long hold; Back & core, Hips & glutes; areas Lower back, Upper back, Hips, Glutes.
- Lower Back Relief now ends Lying Spinal Twist → Child's Pose (8 moves).
- Composio cost: $0.3475 video + $0.049 image = $0.40.

## v89 — 33 new exercises: every area strong (Claude, 16 December 2026)
- Exercises 130–162 (spec `tools/new-exercises-v89.json`), each with a clay video, muscle picture and thumbnail (sprite 10x17; motion.js `EXERCISES=163, ROWS=17`):
  - Neck: Neck Isometrics, Scalene Stretch, Hand-Assisted Neck Stretch, Lying Chin Tucks, Prone Head Lift.
  - Chest: Doorway Chest Stretch, Single-Arm Wall Chest Stretch, Hands-Clasped Chest Stretch, Lying Chest Opener, Box Push-ups.
  - Arms, hands and wrists: Wall Biceps Stretch, Seated Biceps Stretch, Chair Triceps Dips, Forearm Turns, Prayer Stretch, Wrist Extensor Stretch, All-Fours Wrist Rocks.
  - Inner thighs: Frog Stretch, Side-Lying Inner Thigh Lift, Seated Pillow Squeeze, Chair Wide-Leg Stretch.
  - Shins and calves: Kneeling Shin Stretch, Tibialis Raises, Towel Calf Stretch.
  - Whole body: Half Sun Salutation, Inchworm, Squat to Reach, Standing Cat-Cow.
  - Balance: Heel-to-Toe Walk, Tandem Stance, Balance Star Reach. Seated: Seated Glute Squeeze, Seated Quad Squeeze.
- Retakes: Reverse Prayer drew an ordinary prayer twice, so 145 is Wrist Extensor Stretch (same muscles); Frog re-shot from the front (the side view drew a lunge); 139 drew push-ups from all fours, so it is named Box Push-ups.
- Stock take after: every area 10+ (Neck 13, Chest 15, Arms 13, Hands 11, Wrists 13, Inner thighs 12, Whole body 10); Balance 9 → 12; every area now has moves for every position and equipment setting in Quick Stretch.
- Routines: Desk Stretch + Doorway Chest Stretch and Prayer Stretch; Tech Neck + Neck Isometrics and Hand-Assisted Neck Stretch; Running Post-run + Kneeling Shin Stretch.
- Test: the Quick Stretch dropped-area check now simulates an area with only a floor move (no real area is dropped any more).
- Composio cost: 36 videos (33 + 3 retakes) × $0.3475 = $12.51, 34 pictures ≈ $1.67; total ≈ $14.18.

## v90 — Help screenshots for Home retaken (Claude, 16 December 2026)
- home.webp and home2.webp retaken after v87–v89 (new lead rotation with Seated Stretch, longer Desk Stretch and Tech Neck). Routine, player and exercise screenshots unchanged.

## v91 — Steady Balance routine (Claude, 16 December 2026)
- New routine `BAL_ID=2011`, Steady Balance, easiest to hardest, all standing: March in Place, Heel-to-Toe Walk, Tandem Stance, Side Toe Taps, Single Leg Balance, Balance Star Reach, Standing Knee Hug, Single Leg Calf Raise, Single Leg RDL (about 4½ min at 30 s).
- In the Home carousel (not a weekly lead) with "Builds steadiness and helps prevent falls", cover 160, and in Explore → Before & after exercise.

## v92 — New exercises in existing routines, six new routines (Claude, 16 December 2026)
- Owner asked to put the v85–v89 exercises into existing routines and create routines where the library now supports them.
- Body areas: Neck (8 moves: Half Neck Rolls, Neck Isometrics, Scalene, Hand-Assisted, Lying Chin Tucks), Shoulders, Lower Back,
  Hips (Pigeon, Seated Hip Flexor), Hamstrings (Downward Dog, Towel Calf), Calves (Tibialis Raises, Kneeling Shin, Towel Calf),
  Chest (Doorway, Hands-Clasped, Single-Arm Wall, Lying Chest Opener), Wrists (no longer two moves repeated), Upper Back, Quadriceps,
  Inner Thighs, Glutes, Knees, Hands, Core, Arms, Chair Mobility.
- Routines: Desk Undo, Cool Down, Ready to Move, Strength Warm Up, Recovery, Unwind, Lights Out (two repeats swapped for Lying Chest
  Opener and Lying Spinal Twist; same length). Wake Up, Sleep Ready, Stand Tall, Head to Toe and Slow Tide unchanged (fixed-length or
  Home/help routines).
- Sports: Pre-run, Groin & Hip Mobility, Cycling Neck & Shoulders, Gym Before Upper Body / After Legs / After Upper Body, Golf Torso
  Mobility / After the Round, Morning Walk, After Walking, Padel & Tennis both, After a Long Trip, Hotel Room Reset.
- New: Posture Fix (2012), Wrists & Forearms (2013) and Chair Strength (2016) in At your desk; Morning Flow (2014) in Start your day;
  Bedtime Floor (2015) in Wind down & recover; Running → Shin & Calf Care (3004, appended so existing sport ids keep their history).

## v93 — Got 2 minutes? Short one-place breaks (Claude, 16 December 2026)
- Owner: the app's niche is short bursts in a busy day, not 10–20 minute sessions; group moves that fit together, e.g. floor only.
- Six 2-minute breaks (4 moves × 30 s), each done in one place: Chair Break (2020), Standing Break (2021), Floor Break (2022),
  Screen Break (2023, neck & wrists), Energy Boost (2024), Kitchen Counter (2025). `BREAKS` in app.js.
- Home: "Got 2 minutes?" chips (At my desk, Standing, On the floor, Neck & wrists, Need energy, Kettle's on) above What feels tight;
  See all jumps to the same group, now the first collection in Explore.
- Every routine row says where it's done when all its moves fit one place (`posTag`: In a chair, Standing, On the floor).

## v94 — Break for the time of day, Another 2 minutes?, Where are you? filter (Claude, 16 December 2026)
- Owner approved all three follow-ups to v93.
- Home's "Got 2 minutes?" leads with one break as a Start row, picked by `breakNow()` (Assumption): 5–11 Energy Boost, weekdays 11–14
  Chair Break and 14–17 Screen Break, weekends 11–17 Standing Break, 17–5 Floor Break. The other five stay as chips.
- When a break finishes, "Another 2 minutes? {next}" starts a different one (`BREAK_NEXT`: Chair ↔ Screen, Standing → Kitchen
  Counter → Energy Boost → Standing, Floor → Standing); Done stays below it. Tracked as `again2`.
- Explore → Routines: "Where are you?" Any | Chair | Standing | Floor (`posPick`, store `align.pos`) shows only routines done in
  that place (`posTag`), sports included; Programmes are hidden while a place is picked.

## v95 — Three more floor breaks (Claude, 16 December 2026)
- Owner approved: the Floor filter only had Floor Break and Bedtime Floor.
- Wake Up in Bed (2026: Lying Chin Tucks, Heel Slides, Knees to Chest, Lying Spinal Twist), Floor Hips (2027: Butterfly, 90/90 Hip
  Switch, Pigeon, Frog) and Floor Back (2028: Sphinx, Quadruped Rock Backs, Glute Bridges, Single Knee Hug), 2 min each.
- In Explore's Got 2 minutes? group and the Floor filter; Home keeps its six chips (`HOME_BREAKS`). Another 2 minutes? chains the
  floor breaks: Floor Break → Floor Hips → Floor Back → Floor Break; Wake Up in Bed → Floor Break.

## v96 — Exercise clips play when opened (Claude, 16 December 2026)
- Owner: tapping an exercise should play its video straight away, as a glimpse of the move.
- The exercise guide (`info`) and the single-exercise page (`detail` for singles, new `.preview` above How long) show the looping
  clip and play it at once (`previewArt`, `playPreviews` in motion.js). Muted and inline, so browsers allow autoplay. With
  animation off or reduced motion it stays a still picture.

## v97 — No small picture under the preview (Claude, 16 December 2026)
- Owner: on a single-exercise page the small thumbnail beside the instructions repeated the new playing preview; it's hidden there
  (`main:has(.preview) .row .thumb`). Routine pages keep their thumbnails.

## v98 — Filters match the videos (Claude, 16 December 2026)
- Owner: Filter exercises → Seated showed standing exercises (e.g. Standing Shoulder Rolls). Cause: Position listed every place a
  move *could* be done, so 74 moves counted as seated. Now each exercise has one position, the one its video shows (from
  frames-spec view/props, checked on contact sheets): Standing 58, Seated 50, Floor 55. Sitting on the mat is Floor; hand and foot
  close-ups are Seated. Assumption: the user judges by the picture.
- Audit of every filter: Wide Stance Squats had no Type (now Strength); 7 warm-up/balance moves had no Area, so any area filter hid
  them: new Area "Whole body & balance" (the Standing warm-ups group). Heel Raises left Knees & quads (it's in Calves & feet);
  Child's Pose and Knees to Chest added to Static stretching.
- Knock-on: position tags and the Where are you? filter are now stricter (mixed routines like Tech Neck lose "In a chair");
  Screen Break swaps Neck Tilt (standing video) for Scalene Stretch; Travel → In Your Seat swaps its 3 standing-video moves for
  Scalene Stretch, Neck Isometrics and Forearm Turns.
- check.cjs: one position per exercise, a Type and Area for each, the owner's case (Seated + Neck & posture + Shoulders & arms)
  shows only seated videos, and matchesFilters agrees with the lists for all 352 single-option combinations.

## v99 — Help: Filtering exercises (Claude, 16 December 2026)
- Owner asked for help screenshots of the filters. New help section "Filtering exercises" with two screenshots (help/filters.webp:
  the panel with Seated + Neck & posture + Shoulders & arms; help/filters2.webp: the 12 seated matches), explaining any-within /
  all-across groups and that Position follows the video (Seated = chair, mat = Floor). A help section can now take several images
  (comma-separated).

## v100 — Eight seated upper-body exercises (Claude, 16 December 2026)
- Owner approved after the stock take: with positions following the videos (v98), chairs had only 1 chest, 3 shoulder and 3
  upper-back moves. New (163–170, tools/new-exercises-v100.json): Seated Shoulder Rolls, Seated Chest Opener, Seated Cross-body
  Stretch, Seated Overhead Reach, Seated Goalpost Reach, Seated Shoulder Blade Squeeze, Seated Triceps Stretch, Seated Back
  Extension. The planned 8th (a seated hamstring stretch) would have duplicated Chair Hamstring Stretch, so Seated Back Extension
  took its place. Composio: 8 videos + 8 muscle pictures, about $3.20.
- Seated Shoulder Rolls came out with fingertips on the shoulders; its text says so.
- Chair moves now: Chest 2 → 6 (filter area Chest & upper back), Shoulders 3 → 8, Upper back 3 → 8, Arms 7 → 8.
- Routines: Tech Neck and Desk Undo are now fully seated (In a chair); Seated Stretch gains Shoulder Rolls, Chest Opener and Back
  Extension; In Your Seat gains Shoulder Rolls; Shoulders, Chest, Upper Back, Arms and Chair Mobility area routines gain them too.
- EXERCISES 171, thumbs sprite 18 rows.

## v101 — Three breaks a day to swipe, and "Developed by BG27" (Claude, 16 December 2026)
- Owner: "Developed by BG27" under the version line at the bottom of Home.
- Owner: Got 2 minutes? suggests three breaks a day the user can swipe between. `breakPicks()`: the time-of-day break first
  (Right now), then two others shuffled with a date seed, so they stay the same all day and change the next (Assumption: keeping
  the time-of-day pick first is still useful). Wake Up in Bed only appears before 11am. Cards (`.bdeck`/`.bcard`, scroll-snap, next
  card peeks) with picture, place tag, why line, Start, and dots. The six place chips stay below ("Or pick by where you are").
  Tracked as `bcard:{id}` and `bstart:{id}`. Help text and Home screenshots updated.

## v102 — Themed days for the big cards (Claude, 16 December 2026)
- Owner asked whether the big cards had a daily theme (they didn't: a weekly shuffle of 10 leads) and approved themed days.
- `THEMES` (Monday … Sunday): Desk reset, Neck & shoulders, Hips & lower back, Upper body & posture, Energy & strength, Longer
  full body, Recover & unwind, each with 4–6 routines. The day's routines lead the carousel, rotated by week number so a different
  one leads each week; the other cards are the daily shuffle of everything else. The tag reads "Today · {theme}".
- Unwind still only leads 6pm–4am, and Morning Flow only before noon; otherwise the theme's next routine leads.
- The v92 routines (Posture Fix, Wrists & Forearms, Morning Flow, Bedtime Floor, Chair Strength) now reach the big cards, and
  area routines (Shoulders, Lower Back, Upper Back) can too; leadWhy lines added for every routine that can lead.
- check.cjs: the weekly-leads test is replaced by a themed-days test (8 weeks).
- Also: the top "next" card skips Morning Flow after noon and Unwind in the day (`offHours`), and a routine without a cover
  picture (e.g. the Lower Back area routine) now shows its first exercise there instead of a blank arch (fixed bug).

## v103 — Greeting on its own line (Claude, 16 December 2026)

- Owner's request: "Good evening, Bobby" moves out of the first card onto its own line, under the logo and above the
  first card (`greetLine()` in personal.js, `.greet` in the heading font). Owner chose Option A (greeting only) from a mock-up.
- The routine card's small label now reads This morning / This afternoon / Tonight, or Up next; the done-for-today card reads Today.
- Test: the greeting sits right after the header and the card doesn't repeat it; the name test reads `.greet`.
- Help screenshots home.webp and home2.webp retaken.

## v104 — Movement points and a weekly target (Claude, 16 December 2026)

Owner's request: reward exercise with points and a weekly target to reach and beat, shown where the Align score was.
Owner chose Option A, next to the streak, a personal target, and celebrations with milestone badges.
- `pointsData()` (personal.js) works out points from the session history, so past weeks count from day one:
  - 1 a minute, +5 a session, and +5 for a session 2+ hours after the last that day (up to 3 a day);
  - +10 for the daily minutes goal, +2 a never-done move (up to 10 a session) and +5 for the day's theme routine;
  - at most 60 a day.
  Sessions now save their moves (`mv`).
- Target: 70 in the first week, then 110% of the last two weeks' average, rounded to 5, between 60 and 250. It falls at most
  15% and rises at most 30% a week.
- Header pill: streak | points/target, the ring fills with the week's points and turns gold with ★ once beaten. The Align
  score stays in Activity, and the monthly check-in prompt is unchanged.
- Completion screen: "+N points · X of T this week"; a confetti card for a beaten target or a new badge (`pointsAfter`).
- Activity → Stats opens with the Movement points card: total, bar, breakdown, last 8 weeks against target, and How points work.
- Badges (`pointBadges`): 100/500/1,000/2,500/5,000/10,000 points, Target beaten, 3 weeks in a row, 10 targets beaten,
  Spread it out, and 50/100 different moves. Badges already earned are marked seen once (`align.ptsInit`), so existing
  users aren't flooded.
- The Monday recap shows last week's points against target and this week's target.
- Help: new "Movement points" section; the pill text is updated. Test: points, spread, cap, targets, pill and card.

## v105 — Clearer "How points work" (Claude, 16 December 2026)

- Owner: the paragraph was a hard-to-read block. It's now a list of each action and its points (`.ptsrules`), with the
  limits as small notes, and the target explained in one short line under it.

## v106 — Week labels under the points bars (Claude, 16 December 2026)

- Owner's request: each bar in Activity's Movement points chart is labelled with its week's Monday ("30 Nov"), the current
  week "Now" (`.ptslabels`). Caption: "Weeks starting Monday · line = target". On phones of 380px or less the labels and
  gaps shrink so 8 weeks fit. Help picture help/points.webp retaken.

## v1.00 (build 107) — Version 1.00 for the first testers (Claude, 16 December 2026)

- Owner: Align is shared with a few people from 17 December, so the version shown in the Home footer is now **Align v1.00**.
- `APP_VERSION` ('1.00', shown) and `BUILD` ('107', internal: `?v=`, the service worker cache, usage stats) are separate in
  personal.js. From now on BUILD goes up by one each release and APP_VERSION by 0.01 (v1.01, v1.02 …) unless the owner
  names a bigger step. AGENTS.md's release steps and `tools/check.cjs` (checks BUILD) are updated.

## v1.01 (build 108) — Testing tools removed (Claude, 16 December 2026)

- Owner: removed before the first testers. Gone: the 5-tap switch on the Home footer (`devTap`) and the Reset score
  button (`resetScore`). `?dev=1` stays as an invisible switch so the owner's own device isn't counted in the anonymous
  usage stats. A reset made earlier is still respected (`align.checksReset`), including by cloud sync.
- Test replaced: no Reset score even with `align.dev` set, no footer tap handler, and the old reset still holds in sync.

## v1.00 (build 109) — Version shown back to v1.00 (Claude, 16 December 2026)

- Owner: testers start on **v1.00**, so the shown version is v1.00 again; it includes the testing-tool removal (build 108).
  Later releases go v1.01, v1.02 … as AGENTS.md says.

## v1.00 (build 110) — Welcome screen on first open (Claude, 16 December 2026)

- Owner: a one-time welcome screen the first time someone opens Align (`showWelcome()`/`closeWelcome()`, personal.js):
  1. their name (optional);
  2. add it to the Home Screen (their phone's steps first, an Install button where Chrome offers one, "✓ Done" when opened
     from the Home Screen);
  3. what to try first: Got 2 minutes?, today's card, the weekly target.
  Open Align saves the name, sets `align.welcomed` and goes to Home. No feedback on it (owner).
- Anyone with a name or a session never sees it (`welcomeDue()`). On iPhone the Home Screen app has its own storage, so a
  tester who set it up in Safari sees it once more there.
- The shown version stays v1.00 until the testers start (owner). `tools/check.cjs` sets `align.welcomed` for the other
  tests and has its own welcome test.
- After the welcome, Home's install card waits a day (it just showed the steps).

## v1.00 (build 111) — Testing tools back, with Show welcome again (Claude, 16 December 2026)

- Owner: needs to test the welcome screen. The hidden testing tools are back: tap the Home footer (version line) 5 times
  within 3 seconds, or open with `?dev=1`. When on, Settings shows a **Testing** group with Show welcome screen again
  (`replayWelcome()`, keeps sessions and the name), Reset score and Turn testing tools off; Activity shows Reset score
  (testing) as before. Off by default, so testers won't see it; usage isn't counted while on.

## v1.00 (build 112) — Install Align button appears when Chrome offers it (Claude, 16 December 2026)

- Owner: on Android, Chrome's install offer (`beforeinstallprompt`) usually arrives after the welcome screen is up, so it
  showed the written ⋮ menu steps. `wlInstall()` now swaps them for the **Install Align** button when the offer arrives, and
  `appinstalled` turns step 2 into "✓ Installed. Next time, open Align from your Home Screen." Test added.

## v1.00 (build 113) — Samsung Internet install steps (Claude, 16 December 2026)

- Owner: Samsung phones often open links in Samsung Internet, whose menu is ≡ at the bottom. When `samsung()` (user agent
  "SamsungBrowser"), the welcome screen's step 2 shows "Samsung Internet: ≡ → Add page to → Home screen" first, with
  "Using Chrome?" second, and the Add to Home Screen guide (`installHow()`) puts a Samsung Internet section first. The
  Install Align button still replaces them when the browser offers its own install. Test added.

## v1.00 (build 114) — Welcome: install first, then Open Align (Claude, 16 December 2026)

- Owner approved the recommendation: Open Align only appears once the name is in and Align is installed, so testers use
  the Home Screen app. `welcomeMode()`:
  - `ios`: iPhone/iPad browser shows only the install steps. The Home Screen app has its own storage, so the name is asked there.
  - `app`: name, step 2 ✓, and Open Align once a name is typed.
  - `android` (Chrome or Samsung Internet):
    - the name is saved as it's typed, then Install Align (or written steps), with "Install Align to continue";
    - `appinstalled` shows ✓ Installed and Open Align;
    - the installed app opens straight to Home, because the name is shared (`welcomeDue()` sets `align.welcomed`).
  - `inapp` (WhatsApp, Instagram, Facebook, Messenger, LinkedIn, the Google app, Snapchat, TikTok, X, LINE):
    "Open this link in Safari/Chrome" with Copy link.
  - `other` (computer, other browsers): name, install steps, and "Can't install? Continue in the browser".
- Step 1 ticks itself once a name is typed (`wlUpdate()`). Test rewritten for all modes.

## v1.00 (build 115) — Help: Getting started (Claude, 16 December 2026)

- Owner: new Help section "Getting started", after "What Align is". It explains the welcome screen (iPhone Safari, Home
  Screen app, Android, built-in browsers) with two screenshots: help/welcome.webp (install steps in Safari) and
  help/welcome2.webp (name, ✓ installed, Open Align in the Home Screen app).

## v1.00 (build 116) — Ready for aligntoday.uk (Claude, 16 December 2026)

- Owner bought **aligntoday.uk** (Cloudflare Registrar) and added DNS records pointing it at GitHub Pages: A records
  185.199.108–111.153 on `@`, and CNAME `www` → brijeshgor-cpu.github.io, all DNS only.
- Worker: `ORIGINS` adds https://aligntoday.uk and https://www.aligntoday.uk (redeployed; CORS checked). Usage events
  are now also sent from aligntoday.uk (`track()` host check). The github.io origin stays allowed for anyone still on it.
- `CNAME` file (aligntoday.uk) added at the root: GitHub Pages (published from `main`) serves Align at https://aligntoday.uk,
  and brijeshgor-cpu.github.io/Align redirects there.
- About page at https://aligntoday.uk/about/ (`about/index.html` with its own webp pictures): the owner's two social
  images as one web page (Busy day? hero with the three settings, then the phone section), how it works, install steps
  and Open Align. The service worker ignores `about/` (not in its asset list), so the app needs no new build.
- Build 117: "About Align" in Settings → About (first row) opens https://aligntoday.uk/about/ in a new window
  (`window.open`, so the Home Screen app stays where it was).
- Link previews: `about/og.jpg` (1200×630, the Busy day? design) is the og/twitter image for both https://aligntoday.uk
  and /about/, with a title and description on the app's index.html (meta only; navigation is network-first, no new build).
- About page animations (owner's request): the logo is an inline SVG that draws itself (arch, body, head, arms) and
  stretches every 6 s; "2 minutes." swells to 108% every 5 s; the three pictures are the app's looping clips (167, 4, 13,
  stills as posters); Open Align jiggles every 4 s. Reduced Motion turns all of it off (the clips pause on their first frame).
- Build 118: backup prompt on Home (`backupPrompt()` under the greeting; under the Reset card from build 124): "Keep your N-day streak safe" (or N sessions)
  once someone has a 3-day streak or 3 sessions while cloud backup is off. Turn on backup runs `syncStart()` (shows the
  code); Not now hides it for 7 days, then it asks once more (`align.bkNudge` {n, t}); turning backup off counts as one
  Not now. Never in testing mode. Usage: tap backup-yes / backup-no.
- Build 119: 28 exercise clips whose last frame was far from their first (a visible jump on every loop; mean frame
  difference over 5) remade to loop smoothly: played forward then backward (about twice the size), except Standing
  Shoulder Rolls (0) and Heel-to-Toe Walk (158), which would look wrong backwards and get a 0.6 s crossfade instead.
  Seams now match an ordinary frame step. The service worker deletes the old cached copies on activate. Clips: 0 2 14 25
  28 30 39 40 53 55 56 81 84 86 90 93 97 102 109 122 124 128 150 156 158 159 160 165.
- Build 120: the 33 clips with a slight loop jump (mean first/last frame difference 3–5) remade the same way: there and
  back, except Wrist Circles (41), crossfaded so the circle keeps its direction. Clips: 4 13 31 35 37 38 41 43 57 63 67 78 85 95 105 106 113 114 118 120 125 131 135 138 139 143 144 145 147 148 152 157 167 
- Build 121: Help has a section "The about page" (help/about.webp and about2.webp: the top of the page and the Get
  started card) and Settings → About in Help names About Align. The about page's logo now shows in full with Reduced
  Motion (its arch and body stayed at opacity 0 when the animation was turned off).
- Build 122: Help's Home screenshot (help/home.webp) retaken with the backup prompt, and the Home section explains it.
- Build 123: the welcome screen shows a picture for each install step, swiped sideways (`wlPics()`, `welcome/ios1-4.webp`
  for iPhone Safari, `welcome/and1-4.webp` for Android Chrome; 400px WebP, about 11 KB each, cached for offline in the
  service worker's asset list). The text steps fold under "Prefer text steps?". Chrome and Edge on iPhone, Samsung
  Internet, Chrome's own Install button and desktop keep the text steps (the pictures show Safari and Chrome menus).
  On Android Chrome the Samsung Internet box stays visible under the pictures. Help's welcome picture retaken.
- Build 124: Align Reset (owner): a compact card on Home under the greeting, mid-morning (10:00–11:59), afternoon
  (14:00–16:29) and early evening (17:30–19:29). One tap on "2-minute reset" starts 4 moves at 30 s: one from each of
  the window's focus areas, all in one place (chair, standing, floor), no strength, cardio or balance moves, none from the
  last two days' resets, fixed for the window today (seeded). Routines 2030–2032 (`RESET`, `resetMoves()`, `resetCard()`
  in personal.js; `resetPrep()` at boot so history can name them; left out of Do again). Done shows a one-line ✓ with
  the next window; Not now hides it until the next window (`align.rstSkip`). Got 2 minutes labels its first card "Also
  today" while a Reset is showing. Usage: tap reset:{mid|aft|eve}, reset-no:{k}. Help's Home section explains it and
  its picture is retaken (2:05pm, so it shows the afternoon Reset).
- Build 125: Home redesign (owner: the user shouldn't feel overwhelmed). Home is now, top to bottom: date, logo and status
  pill, greeting, today's minutes bar (once you've stretched), ONE main card (`homeHero()`: the Align Reset in its window
  or its ✓ line, otherwise `heroCard()`: Wake Up, today's themed routine, Up next or Sleep Ready, with 4 move pictures and
  Start), at most ONE reminder as a slim dashed line (`homeNudge()`: name card, install, backup, Align score, Monday recap,
  in that order; each closes with ×), "More for today" with up to 3 rows (`homeMore()`: resume, programme, today's routine
  when the Reset has the main card, still tight, monthly check-in, do again), "Got 2 minutes? Where are you?" with 3
  buttons (desk 2020, standing 2021, floor 2022) and two links (Something feels tight? → Body Areas, Explore all). Gone
  from Home: the 7-card themed carousel, the top swipe of invite cards, Quick Stretch / Body map / Programmes buttons,
  Quick start tabs, the 3 break cards, the 6 where-are-you chips and the What feels tight? chips (all still in Explore).
  Removed the unused functions (homeSections, homeTools, dashboard, wakeCard, routineCard, backupPrompt, breakCards, bdot,
  quickHTML, quickTabs, quickTab(At), inviteCard, installCard, homeDeck, go). topPick() now offers today's themed lead
  first in the afternoon (the carousel used to show it). The checks stub resetNow() (no argument → null) so Home tests
  don't depend on the clock. Help's Home and Further down Home sections rewritten, pictures retaken. Usage: tap
  hero:{id}, spot:{id}, home-tight, home-explore.
  The welcome screen's Try these first lists Align Reset; help/welcome2.webp retaken.
- Build 126: Home adapts to the time of day and changes daily (owner). `MORNING_IDS` (Wake Up, Morning Flow, First Light,
  Wake Up in Bed) only 4am–noon and `EVENING_IDS` (Sleep Ready, Unwind, Bedtime Floor, Lights Out) only 6pm–4am, via
  `offHours()`/`slotOf()` (app.js) everywhere on Home: main card, the day's lead (`deckOrder` now moves every off-hours
  routine behind, not just the first), More for today's rows. The morning card rotates daily (`MORNING_ROT`: Wake Up, First
  Light, Morning Flow, Wake Up, Wake Up in Bed) and so does the evening one (`EVENING_ROT`: Sleep Ready, Bedtime Floor, Sleep
  Ready, Unwind); doing any of the slot's routines moves the card on. `dayLine()` under the greeting: the day's theme plus a
  tip (30, by date), or on every third day a line about your own stretching. More for today gains a daily "New for you" /
  "Not done for a while" row (`newPick()`: deckIds not done in 30 days, never-done first, seeded by date, not the main
  card's routine), kept within the three rows. The evening streak line no longer says "3 minutes". Sweep: 14 days × 10
  times, no off-hours routine on Home.
  newPick leaves energetic routines (Strength Warm Up, Ready to Move, Steady Balance, Energy Boost, Chair Strength, First Light) out of the evening and, on weekdays, anything over 8 minutes before 6pm.
- Build 127: a quote under the greeting instead of build 126's theme-and-tip line (owner chose mock-up B and removed the
  "Upper body & posture day" line). `QUOTES` (personal.js): 200 original lines written for Align, no attributions (a
  misattribution and copyright risk with famous quotes): morning 65 (4am–noon), day 70 (noon–6pm), evening 65 (6pm–4am).
  `quoteNow()` changes every 2 hours: each set is shuffled once with a fixed seed and walked one per 2-hour block of its
  slot (4, 3 and 5 blocks a day), so nothing repeats until the set is used up. Shown as `.qt` (Fraunces italic, coral
  bar). The day's theme still shows on the main card's tag in the daytime. The personal stats lines of dayLine are gone
  with it.
- Build 128: 400 quotes (owner asked for 400 with no weekly repeats). Split by 2-hour blocks per slot so each set lasts
  about the same: morning 133 (4 blocks a day, 33 days), day 100 (3, 33 days), evening 167 (5, 33 days). Nothing repeats
  for about a month; the check now needs 400 unique quotes and walks each set end to end for repeats.
- Build 129: quote review (owner: no vulgarity or innuendo; every quote motivational and about moving or stretching).
  185 of the 400 replaced: 148 never mentioned moving or stretching (mostly evening rest/breathing lines), and about 20
  could be misread ("stiff"/"morning stiffness", "lie back", "open your hips", "uncross your legs", "nobody's watching",
  "turn the lights down", "waiting all night for this"), plus 8 near-duplicates. The check now fails if any quote lacks
  a movement word or uses a word on the risk list (stiff, hips, lie back/down, deeper, in bed, lights, heavy, …).
- Build 130 (owner): the Align score is no longer a big gauge at the top of Activity → Stats. `scoreMini()` (app.js)
  draws a small ring (68px, 22px number) with "Align score ⓘ" and "38/100 · Stretch today: +3" at the top of the
  Flexibility check-in section, above the check-in total it mostly comes from. With no check-in it isn't shown (the
  section's Start check-in invite covers it). `scoreGauge()` stays defined but unused. Help text updated.
- Build 131 (owner): split rings. `donut(segs,total,size,width)` (personal.js) draws coloured segments over a track
  (2px gaps). Movement points (`ptsRing()`) replace the big number, bar and breakdown list: a 122px ring out of the
  target (or the total once beaten) in three groups so it never gets busy: minutes (coral `--c1`), sessions = finished +
  spread out (teal `--c2`), bonuses = daily goal + new moves + theme (amber `--c3`), with a legend, a small line naming a
  group's parts, the daily limit as a plain row, and "N to go" / "★ Target reached" / "★ +N over target" (it said "+0
  over target" at exactly the target). The Align score ring (`scoreMini()`) splits flexibility (coral, of 70) and
  consistency (teal, of 30) out of 100, with both in a legend. Chart colours are fixed tokens per mode, not the tint.
- Build 132 (owner): the iPhone welcome step says to do it on that page. Card: "**Do it now, from this page.**"; first
  picture (`welcome/ios1.webp`, from the install-steps mock-up) now reads "Right here, on this page: tap Share at the
  bottom of the screen." (it said "Open aligntoday.uk in Safari…", which read as somewhere else); text steps start "On
  this page, tap Share"; a tinted `.wlhere` line "Start here: Safari's Share button is at the bottom of your screen ↓"
  (the arrow nudges, and stays still with Reduce Motion on); closing line "Then open Align from your Home Screen to set your name and
  start." `welcome/ios1.webp` added to the SW refresh list. Help picture `help/welcome.webp` retaken.
- Build 133 (owner): the "do it on this page" wording for every browser. Chrome/Firefox/Edge on iPhone: "Start here:
  Share is in the address bar at the top ↑ / Can't see it? Open this page in Safari." Android: "**Do it now, from this
  page.**", first picture (`welcome/and1.webp`) "Right here, on this page: tap ⋮ at the top right of the screen." (it said
  "Open aligntoday.uk in Chrome…"), and a start-here line inside `.wlway` (so the Install button still replaces it):
  Chrome "⋮ menu is at the top right ↑", Samsung Internet "≡ menu is at the bottom ↓". Up arrows nudge upwards.
  `welcome/and1.webp` added to the SW refresh list.
- Build 134 (owner tested Chrome on iPhone: no pictures). Chrome on iPhone (CriOS) now gets the step pictures: its own
  first picture `welcome/crios1.webp` ("Right here, on this page: tap Share at the right of the address bar", Share
  circled in a top address bar), then the iPhone share-sheet pictures ios2–4 (Chrome uses the iOS share sheet), with the
  text steps folded under Prefer text steps?. Firefox and Edge on iPhone keep text steps. Assumption: Chrome's address
  bar is at the top (it can be moved to the bottom; the "Can't see it? Open this page in Safari." line covers that).
- Check added (owner asked that unfinished exercises never count): a session is saved, and so counts towards minutes,
  streaks, points and the Align score, only when every exercise's timer ran out (`completed.size === steps` in `step()`).
  Skipping with Next or closing part-way saves nothing. New check: skip all with Next, finish 2 then close, then finish all;
  only the last adds a session and points. No app change.
- Build 135 (owner, for older users reading from arm's length): the player's move name 34px (was ~24) and instructions
  22px in the main text colour (were ~17px grey); the picture gives way (min(70vw,30svh,330px)). Settings → Appearance
  → "Large text while stretching" (`prefs.bigtext`, body.bigtext): 40px / 26px, smaller picture. Instructions over 130
  characters (37 of 171) get `#moveText.long` one step smaller; on short screens (≤700px) sizes and the picture step down
  again. Checked with the longest instruction (Seated Twist, 213 characters): fits on iPhone 13 at both sizes and on an
  iPhone SE at normal size; with Large text on an SE that one scrolls by ~30px (it overflowed before this build too).
  Help picture `help/player.webp` retaken.

## v1.0 (build 136) — New version numbering (Claude, 17 December 2026)

- Owner: the version shown in the app is now **v1.0** and goes up by 0.1 every release (v1.1, v1.2 …; after v1.9 comes
  v1.10; v2.0 only when the owner says). `releaseLabel` gets that release's date. AGENTS.md updated. (The old rule was
  +0.01 a release, but the shown version had stayed at v1.00 since build 116.)

## v1.1 (build 137) — Today's picks (Claude, 17 December 2026)
- Owner: Home missed the big swipeable cards with ~5 routines; rotate daily, no repeat within a week, respect time of day, add themed routines if 35 a week isn't possible.
- **Today's picks** (`homePicks()` in personal.js, under the main card): 5 cards a day with dots (`picksGo`, `picksDots`). `weekPlan()` shuffles `PICK_POOL` once per Monday-to-Sunday week (`seededShuffle`, seed from the week number) and deals 5 a day: ≤8 min on weekdays, the two longer ones (Head to Toe, Slow Tide) at the weekend. 35 different a week, 7 spare.
- Pool: calm, anytime routines only. Wake-up/bedtime (`MORNING_IDS`, `EVENING_IDS`), energetic (Energy Boost, Balance, Core, Running…), sport routines (3000+), 2-minute breaks and resets stay out, so time-of-day rules can't be broken by a pick.
- The main card's routine is never repeated in the deck (swapped for a spare); routines done today move to the end with ✓. New for you and Do again skip today's picks.
- 12 new routines (2040–2051, app.js `NEW_THEMES`), collection **Everyday life** in Explore: At the Wall, Side Body, Spine Flow, Breathe Easy, Sofa Stretch, After Gardening, Standing Desk, Video Call Reset, Lift & Carry Relief, Easy Full Body, After Driving, Chair Shoulders. Each has a `leadWhy` line and a `covers` picture; moves run standing → seated → floor.
- check.cjs: new step for picks (8 weeks × 7 days × 3 times: 5 a day, ≥34 unique a week, no timed/energetic/sport/break ids, weekdays ≤8 min, not the main card, dots follow the scroll); the Home layout step now expects one picks deck and no other carousel.
- Help: Home text and both Home pictures retaken.

## v1.2 (build 138) — More for today trimmed (Claude, 17 December 2026)
- Owner: "More for today" no longer felt relevant. Its suggestion rows (Still tight, New for you / Not done for a while,
  Do again) overlapped Today's picks and are gone, with the heading. `homeMore()` now returns a heading-less list only
  when something is waiting: Resume, the programme's session, today's routine while the Reset has the main card, and
  the monthly check-in (owner chose "keep tasks only"). Most days nothing shows. `newPick()` stays (the time-of-day check uses it).
- check.cjs: the Home rows step now asserts no tight/new/again rows and no heading over the list. Help text and the
  "Further down Home" picture updated.

## v1.3 (build 139) — Everyday life: 50 routines in four groups (Claude, 17 December 2026)
- Owner: grow the daily-life routines to about 50, use them in Today's picks and group them in Explore.
- 38 new routines (2052–2089, app.js `MORE_LIFE`, each with a `leadWhy` line and a cover), plus the 12 from build 137, in
  `LIFE`: At home 13, Work days 13, Out & about 12, Feel better 12. Existing moves only; every one is 3–4 min, calm and
  not tied to a time of day (names avoid "lunch", "end of the day" and so on, because picks show all day).
- Explore: one "Everyday life" heading with a group picker (`.lifepick`, `lifePick` in `align.life`), like Sports. Searching
  shows the matching groups as plain lists. Fixed in passing: in light mode the pressed Sports chip wasn't highlighted.
- Today's picks: the pool is now 80, so `weekPlan()` deals a fortnight (70 picks, none repeated, 10 spare); the two long
  routines go to different weekends.
- check.cjs: new Everyday life step (50 unique, all in the picks pool, any time of day, ≤8 min, unique names across all
  routines, picker switches); the picks step now also checks 68+ unique per fortnight.

## v1.4 (build 140) — Waiting list: only resume, programme, check-in (Claude, 17 December 2026)
- Owner (screenshot at 11:49: "Wake Up in Bed · This morning" under Today's picks): if nothing is paused, no programme is
  running and the check-in isn't due, nothing should show. The "today's routine" row (shown while the Reset had the main
  card) is removed from `homeMore()`; the list now holds only Resume, the programme's session and the monthly check-in.
- check.cjs: new step (11:49, nothing waiting → empty; a paused routine → one row). Help text and "Further down Home" picture updated.

## v1.5 (build 141) — Today's picks respect the time of day (Claude, 17 December 2026)
- Owner (screenshot: While Dinner Cooks at 11:57): time-bound cards shouldn't show at the wrong time.
- `PICK_WHEN` gives 37 routines a window [from hour, to hour, 'wd' = weekdays only], e.g. While Dinner Cooks 16–21, Ad Break
  17–24, After a Nap 13–19, Before Gardening 8–16, Desk Undo 11–20, work routines in working hours Monday–Friday. `pickFits()`.
- `fortnightAt(d)` builds the fortnight's decks for the current hour: a card outside its window swaps for an unused one that
  fits (spares first), else one from the other week of the fortnight, never one already in this week; cached per hour.
  In its window a timed card moves to the front. Measured: 34–35 different routines a week at 9am, 1pm and 7pm.
- Owner's idea was a keyword rule; explicit windows are used instead (keywords misfire both ways: "Cool Down" vs "After a
  Nap"), and check.cjs keeps a keyword guard: any pick whose name or line mentions dinner, meeting, commute, nap, drive…
  must have a window or be on a short allow-list. Picks step now samples 1am, 8, 11, 1pm, 5pm and 9pm.

## v1.6 (build 142) — No daytime main card; the day's theme leads Today's picks (Claude, 17 December 2026)
- Owner (screenshot of "Up next · Wrists & Forearms" at 12:08): remove the Up next card. Chosen: daytime card only.
- `heroCard()` returns '' unless it's the morning wake-up or bedtime routine (or evening "Done for today ✓"); the Reset card is
  unchanged. So from noon to 6pm outside the Reset times Home starts with Today's picks.
- The day's themed routine leads Today's picks, tagged with the theme (`.ttag.pkth`). `themeNext(d, forPicks, skip)`: only the
  theme's own routines, fitting the time (`pickFits`), not wake-up/bedtime, ≤8 min on weekdays, and none used as a theme
  earlier that week (theme lists overlap). `fortnightAt()` reserves the fortnight's theme routines so they aren't also dealt
  elsewhere, and gained a last-resort fallback (any routine not shown this week, then a repeat) so a day never has under 5.
  Done themed routine moves to the end with ✓. Measured: 35 different routines every week at 9am, 1pm and 7pm, 8 weeks.
- Desk Stretch line "Good after a day at a desk" (shown at midday) → "A break from sitting at a desk".
- check.cjs: Home allows no main card; theme tag on the first pick; theme pick within the day's theme; score-invite test no
  longer needs a main card. Help text and both Home pictures updated.

## v1.7 (build 143) — Reset ✓ line says "2pm", not "14" (Claude, 17 December 2026)
- Owner: "Your afternoon reset is ready from 14." The time came from `toLocaleTimeString`, which is 24-hour on UK phones
  ("14:00"), and ":00" was then trimmed. New `clock12(minutes)` always gives "2pm" / "5:30pm". check.cjs step added.

## v1.8 (build 144) — Desk Reset at 11am, Move break at 3pm (Claude, 17 December 2026)
- Owner: a desk-related 2-minute Reset around 11am and a get-up-and-move one around 3pm, varied daily. Chosen: reshape the two
  existing Resets, windows 11am–1pm and 3–5pm (evening 5:30–7:30pm unchanged).
- `RESET` mid → **Desk Reset** (seated; groups neck, hands & wrists, upper back & chest, spine), aft → **Move break** /
  "Get Up & Move" (standing; groups march/step, arms, legs, spine; livelier moves such as low-impact jacks and mini squats
  are allowed here only). `r.pick` groups replace the area draw for these two: each group is shuffled once and rotates a step
  a day (no move on consecutive days, every move gets a turn; group sizes 5–9 differ, so whole cards don't recur for
  months: 60 different cards in 60 days for each). A move from your last resets is skipped for the next one.
- Headlines rotate daily (`resetHead`), 5 each. Old 2031 sessions now show as "Get Up & Move" in history.
- check.cjs Reset step: new windows, moves from their groups, ≥6 different cards a week, no move two days running.
  Help text and both Home pictures updated.

## v1.9 (build 145) — Evening move on weekdays; bedtime quotes from 10pm (Claude, 17 December 2026)
- Owner (after a mock-up): alternate the evening Reset, a standing Evening move on weekdays and the floor Evening reset at
  weekends. `RESET` entries take `days` ('wd'/'we'), `resetOnDay()`; new `evm` (id 2033, 5:30–7:30pm, groups march/step,
  arms, legs, unwinding spine/chest; no low-impact jacks), headlines rotate. The ✓ line's "next reset" respects the day.
- Owner: "Late night? Two gentle minutes…" showed at 6:20pm. `LATE_Q` marks bedtime-flavoured evening quotes (late night,
  before bed, sleep, goodnight…). The evening list is split once into two disjoint pools: 6–10pm (66 quotes, none
  bedtime-flavoured) and 10pm–4am (101, including all bedtime ones); neither repeats for about a month. (Blocks are 2 hours
  from 6pm, so "late" starts at 10pm, not 9pm.)
- check.cjs: Reset step covers four cards (Thursday evening = evm, Sat/Sun = eve, next-reset by day, no jacks); new quote step.

## v1.10 (build 146) — What feels tight? grid replaces Home's text links (Claude, 17 December 2026)
- Owner: no text links in the app; bring back the body-area list for "Something feels tight?", recommending routines for
  the area; remove "Explore all" (Explore is in the tab bar).
- `homeTight()` (`#tightbox`, after Got 2 minutes?): a 3×3 grid, `TIGHT_CHIPS` (Neck, Shoulders, Upper back, Lower back,
  Hips, Hamstrings, Wrists, Calves) + More areas (Body Areas). Areas from `tightAreas()` get a dot. `tightToggle()` opens a
  list from `tightRecs()`: the area routine, then the two built-in routines with the highest share of that area's moves
  (half or more and 3+ moves, else a third and 2+), fitting the time (`offHours`, `pickFits`, ≤8 min on weekdays).
- New routine 2090 **Tight Hamstrings** (standing → chair → floor; Explore → Before & after exercise): hamstrings had no
  other routine outside the morning.
- check.cjs: Home has no text links and a 9-button grid; new step for the grid; after-session feedback marks Hips.
  Help text and "Further down Home" picture updated.

## v1.11 (build 147) — What feels tight? suggestions change daily (Claude, 17 December 2026)
- Owner: avoid Home becoming repetitive. `tightRecs()` was fixed per area (only time of day changed it). Now each area's
  pool (routines with a third or more of their moves in the area, 2+ moves) is shuffled once and walked day by day through
  a 4-week block (`TIGHT_MEMO`): each day takes the next two that suit the time and weren't the day before, and today also
  skips today's picks and routines done today. Pools: Neck 19, Shoulders 31, Upper back 23, Lower back 33, Hips 11,
  Wrists 8, Calves 12 → a full cycle before repeats. Hamstrings has 2 (repeats rather than showing nothing).
- The area's own routine stays first. check.cjs: no overlap with the day before (4 days, 7 areas), none of today's picks.

## v1.12 (build 148) — Area routines change daily (Claude, 17 December 2026)
- Owner: keep the area routines fresh. `areaDaily()` (app.js, called at the start of `show()`, once a day): each of the 17
  area routines (not Whole body) gets a new list of its original length, from its original moves plus the area's moves
  (`focusAreas`), without cardio or balance, ordered by `byPosition`. Each area's pool is shuffled once; day n takes the next
  block of N, so consecutive days share nothing when the pool is 2N+ (Hands 12/10, Inner thighs 12/10, Arms 17/12, Neck
  14/8, Core 14/9 and a few others overlap partly). `areaBase` is reset so "How long have you got" builds on today's set.
- Saved area routines and programmes that use them follow the day's set. check.cjs step added.

## v1.13 (build 149) — Tight-spot routines (Claude, 17 December 2026)
- Owner: more routines for the areas with the fewest. `TIGHT_MORE` (app.js): 2091 Hamstrings at Your Desk, 2092 Hamstrings on
  the Floor, 2093 Hamstring Strength, 2094 Loose Legs Flow, 2095 Desk Hips, 2096 Hip Openers on the Floor, 2097 Phone Hands,
  2098 Wrist Warm-up, each in standing → seated → floor order with a cover picture.
- Explore: new "Tight spots" group (2090–2092, 2094–2097); 2093 and 2098 in Before & after exercise (2090 moved to Tight spots).
- What feels tight? now has, over 4 weeks at lunchtime: Hamstrings 5 (was 2), Hips 14, Wrists 11, and Hamstrings rotates
  daily like the rest. check.cjs step added; the rotation check now includes Hamstrings.

## v1.14 (build 150) — History charts (Claude, 17 December 2026)
- Owner: bar charts in Activity → History, above the calendar, with a Points/Minutes switch. `histChart()` (app.js):
  Week (7 days, Mon–Sun; dashed daily pace = weekly target ÷ 7, or the daily minutes goal; "vs last week" compares with
  last week up to the same day), Month (12 months of a year; months before the first session are blank) and Year (one bar
  per year, all time). Points come from `pointsData().per` (the 60-a-day cap applies), minutes from `sessionSeconds`.
  The current day/month/year is outlined, future ones hatched. Tapping a day opens its sessions; a month opens it in the
  calendar. State: `chView`, `chOff`, `chUnit` (stored as `align.chUnit`). Help text and help/history.webp updated.

## v1.15 (build 151) — Home polish (Claude, 17 December 2026)
- Owner shared five UI suggestions; all built:
  - greeting 26 → 22px; quote 18 → 15px with less space around it;
  - the minutes line shows "N min to go" on the right until the daily goal is met;
  - "Got 2 minutes? Where are you?" is now "Got 2 minutes?";
  - What feels tight? chips have a small figure above the name with the area marked (`tightIcon()`, `BODY_FIG`,
    `TIGHT_ICON` in personal.js); the "marked from feedback" dot moved to the chip's corner.
- Help text and help/home.webp, home2.webp updated.

## v1.16 (build 152) — Smaller body icons (Claude, 17 December 2026)
- Owner: What feels tight? figures 24×32 → 19×25px, chip padding trimmed. help/home.webp, home2.webp updated.

## v1.17 (build 153) — No line under the Home header (Claude, 17 December 2026)
- Owner: removed the divider between the logo row and the greeting on Home (`header.home`); other pages keep theirs.
  help/home.webp, home2.webp updated.

## v1.18 (build 154) — No line under page titles (Claude, 17 December 2026)
- Owner: the divider under the header is gone on every page (Explore, Custom, Saved, Activity, the routine editor and
  Select exercises), with the spacing tightened to match Home. Help screenshots score, custom, filters, filters2 and
  history updated.

## v1.19 (build 155) — Area routines: 2, 4 or 6 min (Claude, 17 December 2026)
- Owner: standardise the body-area lengths. Every area offers 2, 4 and 6 min (`AREA_LENS`): 4, 8 or 12 moves at 30 sec.
  The day's set (`areaDaily`) is now 8 moves for every area (4 min, the default); 2 min takes an even spread of those 8;
  6 min adds 4 more of the area's moves (no cardio or balance), varied daily.
- Hold times now add up exactly (`holdTimes()`: weighted holds rounded to 5 sec by largest remainder), so "4 min" is
  4 min, not 4 min 10 sec. This applies to every routine (Stand Tall 3 min 55 sec → 4 min).
- check.cjs: all 17 areas give exactly 2/4/6 min with that area's moves. Help text and screenshots updated.

## v1.20 (build 156) — Area routines open at 2 min (Claude, 17 December 2026)
- Owner: area routines start at 2 min (4 moves) instead of 4; 4 and 6 min stay a tap away and a choice is kept for the
  session. Home's What feels tight? row shows the area routine's chosen length (2 min). check.cjs tests the default.

## v1.21 (build 157) — Related routines open at 2 min too (Claude, 17 December 2026)
- Owner: the two related routines under What feels tight? also open at 2 min. `shortGo()` opens them as a 2-min version
  (4 moves at 30 sec, the area's moves first, kept in the routine's order) with a "2 min | Full · N min" switch
  (`SHORT`, `shortList`, `shortApply`, `shortSet`); `show()` restores the full list (`shortOff`), so Explore, Saved and
  everywhere else still show the full routine. Home lists them as "2 min". check.cjs step added; help text updated.

## v1.22 (build 158) — Explore: What for? / How long? / Where? (Claude, 17 December 2026)
- Owner: Explore → Routines was one long list (18 sections, ~6,500px on a phone). It is now three picks with the list
  underneath, shortest first (`wfHTML()`, `wfList()`, `wfSet()`, state `WF` in `align.wf`, remembered):
  - What for? (`WF_NAMES`, `wfCats()`): Wake up 6, Desk & work 26, Aches & stiffness 22, Energy boost 8, Calm & sleep 13,
    Exercise & sport 34 (with a sport sub-picker), Posture & balance 10, Home & on the go 29; built from the old lists plus
    named extras (`WF_EXTRA`); every routine is in at least one.
  - How long? Any, 2 min, Up to 5, 5–10, 10+ (minutes as shown on each row).
  - Where? Sitting / Standing / Floor (every move, as `posTag`) or Mixed.
  - Picks show as removable chips; an empty result offers one-tap fixes. Search covers every routine by name, plus
    programmes. Quick Stretch and Programmes (opens the list) are two banners at the top.
- Four balance routines (`BALANCE_MORE`): 2099 Chair-Supported Balance, 2100 Steady Feet, 2101 Balance Builder, 2102 Up From
  the Chair. Home's "See all" 2-minute breaks open Explore at 2 min.
- The old Where are you? filter, Everyday life and Sports pickers are gone from Explore (their routines are in the
  categories). check.cjs updated; new help section "Finding a routine" with help/explore.webp.

## v1.23 (build 159) — Explore picks fold into a top bar on scroll (Claude, 17 December 2026)
- Once you scroll past the What for? / How long? / Where? picks, a slim bar slides down from the top (`.wfdock`, `wfDock()` on scroll): the routine count, your picks as chips (tap ✕ to remove) and Change, which scrolls back to the picks (`wfTop()`). No picks shows "All routines".
- It appears when the chips row reaches 40px from the top (`#wfend`), so short lists get it too. No motion with reduced-motion set.
- check.cjs: new step "Explore (build 159)".

## v1.24 (build 160) — Build tab replaces Quick Stretch; Where? starts with Any (Claude, 17 December 2026)
- Explore has four tabs: **Build** · Routines · Body Areas · Exercises (`exploreTabs=[7,1,4,5]`, `routes[7]='Build'`). Build is Quick Stretch moved out of its dialog onto a page (`buildPage()`, `quickInit()` in guide.js), laid out like Explore's numbered picks: How long? (2–20 min), Where? (Any, Standing, Sitting, Floor, No floor, + No equipment), Which areas? (optional, chips with counts), then the Build button.
- The routine it makes is named "Your N-minute stretch" (it used to be "Quick Stretch" even at 20 minutes). Change on a built routine opens the Build tab; Shuffle and Save work as before. `quickForm()` now only prepares the settings.
- Routines: Where? is Any, Sitting, Standing, Floor (owner: Mixed became Any, first). Saved "Mixed" picks fall back to Any. Programmes is a slim row with an arrow; the Quick Stretch banner is gone.
- Help: new section "Build your own stretch" (`help/build.webp`); Finding a routine and Home text updated; explore.webp retaken.
- check.cjs: new step "Build tab (build 160)"; Quick Stretch steps now use the Build page.

## v1.25 (build 161) — Programmes tab; every programme runs 1–4 weeks (Claude, 17 December 2026)
- Explore tabs: Build · Routines · **Programmes** · Areas · Exercises (`exploreTabs=[7,1,8,4,5]`, `routes[8]`, `.segments.xtabs` sized to content so all five fit at 320px). "Body Areas" is labelled Areas.
- `progPage()`: your programme (Home's `progCard()`) at the top, then each plan as a card (picture, what it's for, areas, Suggested/Active). `progList()` now opens this tab; the Programmes row left Routines (search still finds programmes).
- Programme length is chosen when starting (`progDraft.weeks`, saved as `p.weeks`; `progWeeks(p)` falls back to the plan's own length for programmes already running). Default is each plan's suggested length; the note reads "N sessions over W weeks · suggested X weeks". A 1-week plan moves Foundation → Build → Deepen by thirds of its sessions.
- Morning Mobility's description no longer says four weeks. Help: new "Programmes" section (`help/programmes.webp`); explore and build screenshots retaken.
- check.cjs: new step "Programmes tab (build 161)".

## v1.26 (build 162) — Five one-week programmes (Claude, 17 December 2026)
- Added at the end of `programmes` (indexes 7–11, so saved programmes keep theirs), each `weeks:1`: Neck & Shoulder Relief, Fresh Legs, Hands & Wrists, Sleep Easy and Steady on Your Feet. They can still be run for 2–4 weeks.
- `calm:true` (Sleep Easy) warms up with gentle moves (`calmWarm`: neck tilt, nods, shoulder rolls, self hug, chin tucks) instead of marching.
- Explore → Programmes groups the plans into One-week plans and Longer plans, and each card shows its suggested length.
- Help: Programmes section lists all twelve; screenshot retaken. check.cjs: new step "One-week programmes (build 162)".

## v1.27 (build 163) — Four more two-week programmes (Claude, 17 December 2026)
- Added at the end of `programmes` (indexes 12–15), each `weeks:2`: Stand Taller (posture), Happy Knees, Better Rotation (golf, racket sports, swimming, driving) and Commuter Reset (drives, trains, flights). Two-week plans: 5 (Desk Reset plus these).
- Longer plans are listed by suggested length (2, then 3, then 4 weeks).
- Help lists all sixteen; check.cjs step now also counts five two-week plans.

## v1.28 (build 164) — Programme lengths are fixed (Claude, 17 December 2026)
- Owner: programmes are pre-set; you pick a 1-, 2-, 3- or 4-week plan from the list. The How many weeks? chooser (v1.25) is gone; each plan runs for its own `weeks`. Programmes started on v1.25–1.27 with another length keep it (`progWeeks`).
- Explore → Programmes groups the plans as 1-week, 2-week, 3-week and 4-week plans; the plan sheet shows "N-week plan" above its description. Sessions a week and floor exercises are still chosen at the start.
- Help rewritten to list the plans by length; screenshot retaken. check.cjs step updated (no chooser, four groups, older lengths kept).

## v1.29 (build 165) — Explore → Areas redesigned (Claude, 17 December 2026)
- Owner: Areas looked dull and its purpose wasn't clear. It's now "Where do you feel it?": 17 tiles in the four regions, each with a small figure highlighting the area (`TIGHT_ICON` extended to every area), the number of moves and a dot for areas felt tight recently. No search box, folded groups or Open body map button.
- Tapping a tile opens its page (`AREA_OPEN`, `areaPageHTML`): figure, name and muscles; 2 / 4 / 6 min buttons (Quick, Steady, Deeper) starting the area routine (`areaGo`); **Customise in Build** (`areaBuild`: opens Build with that area picked); routines that work it most (`areaRoutines`, up to 6); the 3 most relevant programmes; and every move for the area. "‹ All areas" goes back; opening the tab again starts at the list.
- Build stays the place for custom routines (several areas, 2–20 min, position, equipment); Areas is for browsing by body part.
- Help: new "Areas" section with two screenshots. check.cjs: new step "Areas (build 165)".

## v1.30 (build 166) — A line under Explore's tabs saying what each section is for (Claude, 17 December 2026)
- Owner: each section should say what it does. `XLEAD` holds one line per tab (Build, Routines, Programmes, Areas, Exercises), drawn as `.xlead` right under the tabs by `show()`. The separate intro lines in Build, Programmes and Areas were removed so there's one in the same place on every tab.
- Help screenshots for Explore, Build, Programmes and Areas retaken. check.cjs: new step "Explore (build 166)".

## v1.31 (build 167) — Explore easier to follow (Claude, 17 December 2026)
Owner agreed all seven suggestions:
1. Build's button is pinned above the tab bar (`.bdbar`) with the summary under it ("10 moves of 30 sec · a mix of areas"); the separate note line went into the button.
2. Explore opens on the tab used last (`align.xtab`, `exploreLast()` from the tab bar).
3. No text links: "‹ All areas" is a back button with an arrow (`.arback`); Clear and Change are small pill buttons (`.pill.sm`).
4. Exercises has numbered picks like Routines (`exHTML`, `XF` saved as `align.xf`): Which area? (a swipeable row of body figures, the chosen one scrolled into view), Where? (Any, Sitting, Standing, Floor) and What kind? (Any, Stretch, Dynamic, Mobility, Strength, Balance, Yoga, Cardio); count + Clear; empty state with fixes. The Filters panel stays in Custom's Select exercises.
5. Build's "No equipment" is a switch like the rest of the app.
6. Build's "No floor" option is gone (Any, Standing, Sitting, Floor); a saved "No floor" falls back to Any.
7. While a programme is running, a "Your programme" strip (`progStrip()`) with Continue sits under the line on every Explore tab except Programmes.
- Help: new "Getting around Explore"; Build and Exercises text updated; screenshots retaken (new `help/exercises.webp`). check.cjs: new step "Explore polish (build 167)".

## v1.32 (build 168) — Started programme only on Home and Programmes (Claude, 17 December 2026)
- Owner: the "Your programme" strip (v1.31) is no longer drawn on Build, Routines, Areas or Exercises. A started programme shows on Home (its card) and at the top of Explore → Programmes only. check.cjs step updated; help text updated.

## v1.33 (build 169) — Swipe to remove on Home (Claude, 17 December 2026)
- Owner: the resume row and the programme row under Today's picks can be removed. Swipe left to reveal a red Remove button, or swipe most of the way across to remove at once (`wireRowSwipe()`, pointer events, `touch-action: pan-y` so vertical scrolling still works; a tap elsewhere closes an open row; a drag never clicks).
- Resume: forgets the paused session (`rmResume`). Programme: ends it after a confirm (`rmProg`, finished ones without asking); sessions stay in history. Only the list redraws (`homeMoreDraw`), so the page doesn't jump. The monthly check-in row isn't swipeable.
- Help (Further down Home) explains it. check.cjs: new step "Home (build 169)".

## v1.34 (build 170) — Check-in row swipeable too (Claude, 17 December 2026)
- Owner: the Monthly check-in row on Home can be swiped away like the others (`rmFlex`). It hides the row on Home for 28 days (`align.flexHide`); the check-in is still due in Activity → Stats. Help updated; check.cjs step "Home (build 170)".

## v1.35 (build 171) — Help: removing rows from Home (Claude, 17 December 2026)
- Owner: make sure the help guide covers swipe to remove. "Further down Home" now has its own "Removing one" paragraph, a list of what removing does for each row (resume, programme, check-in) and a screenshot of the Remove button (`help/swipe.webp`).

## v1.36 (build 172) — More 2-minute routines (Claude, 17 December 2026)
- 22 new 2-minute routines (ids 2103–2124, `TWO_MORE` in app.js): four 30-second moves each, all done in one place (chair, standing or floor), so the 2 min + Where? filters all grow. 2-minute routines go from 9 to 31.
- Categorised through `WF_EXTRA` (Desk and Home now read it too): Wake 4, Desk 5, Energy 4, Calm 3, Aches 2, Posture 1, Home 5 (two sit in two categories).
- All are in Today's picks (`PICK_POOL`); morning ones show 5–11am, bedtime and sofa ones from the evening, desk ones on weekdays 9–6 (`PICK_WHEN`).
- Check: each has 4 valid moves in one place, a subtitle, a cover picture, a category and a picks slot.

## v1.37 (build 173) — Tablets, landscape and tap areas (Claude, 18 December 2026)
- Tablets (700px+): the page widens from 500 to 860px. Two Today's picks side by side, routines and programmes in two columns, Areas in four columns; nav, Build bar and player dock widen to 600px.
- Phones in landscape (height 560px or less) and landscape tablets/desktops (900px+ wide): the routine screen puts the video on the left and the name, instructions, timer and controls on the right, so nothing sits below the screen. Narrow landscape phones (SE) stack Start now under the timer.
- The help "?", logo, Not now and Today's picks dots get a 44px invisible tap area (look unchanged).
- Fix: on some days the 6-minute Hands routine had 11 moves (6m 25s) instead of 12; extra moves for longer area routines now come from the area's full pool.

## v1.38 (build 174) — Align Plus, step 1 (Claude, 22 December 2026)
- New `plus.js`: the free/Plus split, the paywall and a test switch. Prices (owner): £2.99 a month or £19.99 a year, each with a 7-day free trial, or £39.99 lifetime (`plus.monthly`, `plus.yearly`, `plus.lifetime`).
- **The paywall is off on the website** (it can't take payments). It turns on in the App Store app (Capacitor, step 2) or in test mode: `?plus=test` on, `?plus=off` off and clears any test purchase.
- Free: every 2-minute routine, the Reset and Got 2 minutes? breaks, whatever Home offers today (main card and Today's picks), 2-minute area routines, the check-in, streaks, points and badges. Plus: programmes, Build, custom routines, every other routine, single exercises, 4- and 6-minute area routines and the history charts.
- Locks: one check in `start()` (`plusFree`), plus `startProg`, `generateQuick`, `buildRoutine`, `areaGo`/`setAreaLen` and `histChart`. Locked rows and programme cards carry a small "Plus" tag.
- Paywall: why it opened, five benefits, three plans (yearly preselected, "Best value"), Start 7-day free trial, Apple's auto-renew wording, Restore purchases, Terms of use (Apple's standard EULA) and Privacy. A test purchase grants Plus (7 days for trial plans); Settings shows an Align Plus row with "Back to free (test)".
- Native hook for step 2: `window.AlignStore.buy(id)` / `.restore()` returning `{ok, until, plan}`.
- New `privacy/` page (plain English: on-device data, encrypted backup, reminders, anonymous usage counts, Apple payments), linked from Settings → About.
- Fix: under What feels tight?, another area's routine (e.g. Inner Thighs under Hips) could appear as a related routine, and its Full routine switch didn't work. Related routines now leave out area routines.

## Docs only, no release — App Store submission checklist (Claude, 23 December 2026)
- New `docs/NEW_APP_CHECKLIST.md` (owner's request): the steps, review video and Apple's seven questions, learned from submitting Bench of Rivals. `AGENTS.md` points to it. No app files changed, so no version bump.

## v1.39 (build 175) — iPhone app, step 2 part 1 (Claude, 25 December 2026)
- New `native/`: Capacitor 9 iOS project (`uk.aligntoday.app`, Swift Package Manager, iOS 16+, iPhone and iPad), `build-www.mjs`
  copies the web app in, 1024px icon redrawn from the logo, cream launch screen, `ITSAppUsesNonExemptEncryption` false, arm64.
- New `codemagic.yaml` (workflow `align-ios`): npm ci, build www, cap sync, signing from the App Store Connect key, build with
  Codemagic's build number, upload to TestFlight.
- New `native.js` (does nothing on the website): RevenueCat purchases (`window.AlignStore`, entitlement `plus`, key `RC_IOS_KEY`
  still empty), App Store prices on the paywall in the person's currency, on-device reminders (28 days ahead, varied wording,
  refreshed on open), `openSite()` for About and Privacy, file export through the share sheet.
- In the app: welcome asks only for the name, no service worker, no Check for updates, no calendar file, usage platform
  `ios-native`. Settings → Align Plus shows "Free trial · ends …" or "renews …" and a Manage button.
- Worker: accepts `capacitor://localhost` and platform `ios-native` (deployed, checked). Privacy page and in-app Privacy say
  app reminders stay on the device. Duplicate Privacy button in Settings removed (the in-app Privacy panel links to the full page).
- Setup guide: `docs/ios-app.md`.

## Hosting moved to Cloudflare (Claude, 25 December 2026)
- aligntoday.uk was down ("Site not found"): the repository went private on 23 December and GitHub Pages (free plan) only
  serves public repositories. The owner chose Cloudflare.
- New `hosting/`: `build.mjs` (copies the served files to `public/`), `upload.mjs` (changed files to Workers KV
  `align-site-files`, then purges the cache), `site.js` + `wrangler.toml` (Worker `align-site`). Cloudflare's static-assets and
  Pages uploads can't be used from Claude's sessions (the proxy replaces their upload token), and R2 needs a card, so KV it is.
- Tested on https://align-site.fc27-fpl.workers.dev: pages, `/about/`, 301 for `/about`, 404s, video byte ranges, the service
  worker installing every asset, and the app reloading offline.
- Routes `aligntoday.uk/*` and `www.aligntoday.uk/*` added. The owner turns the DNS records to Proxied to switch over.
- AGENTS.md release steps now include publishing with `hosting/upload.mjs`.
