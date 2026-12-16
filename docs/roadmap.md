# Align roadmap (Claude's proposal, 15 Dec 2026)

Release numbers (v14, v15…) are the app's own version counter. Roadmap items use R-numbers so the two never clash.
Claim an item in `docs/dev-log.md` before starting it.

| # | Improvement | Status |
|---|---|---|
| R1 | Smoke tests before every release (every tab, a routine, Quick Stretch, backup/restore; fail on any error) | **Done v18** (`tools/check.cjs`) |
| R2 | Illustrated motion: 4 frames per moving exercise, cross-faded in the player | **Done v15**; replaced by clay videos in v25 |
| R3 | Smarter routines: hold time per exercise, group moves by position (standing / seated / floor) | **Done v18** |
| R4 | Real reminders: web push for the Home Screen app via a small Cloudflare Worker | **Done v20** (`worker/push.js`) |
| R5 | Tidy Explore: one Sports section, routines grouped by goal | **Done v19** |
| R6 | "How did it feel?" after each session, feeding recommendations and Quick Stretch | **Done v19** |
| R7 | Monthly flexibility check-ins with a progress chart | **Done v20** |
| R8 | Optional cloud backup / sync | **Done v28** (end-to-end encrypted, sync code, merge across devices) |
| R9 | 2–4 week programmes | **Done v27** (adaptive: phase, feedback, gaps, check-ins, tight areas) |
|  | Activity & Settings tidy (owner request) | Done v22 |
|  | Visual rebrand "Coast" (owner request) | Done v23 |
|  | Own content: routine names, why/easier/harder for 100 exercises, Align score | Done v24 |
|  | Clay videos for all 100 exercises (replaces the motion frames and pose sheets) | Done v25 |
|  | Target-muscle pictures and names for all 100 exercises (exercise guide) | Done v26 |
