# Align

Static, offline-capable movement library. Serve the directory over HTTPS, or use `python3 -m http.server 8080` for local testing. Open in Safari and use Share → Add to Home Screen. Open online once before using offline.

- Home offers Quick Stretch, a front/back body map, a daily recommendation, goal progress and a weekly summary. Resume restarts the interrupted step. Quick Stretch targets active time in 30-second steps. Exercises can repeat when filters limit the selection.
- Explore includes guided routines, seven sports, targeted sessions and 100 illustrated exercises. Use the information button for form tips. These illustrations and general movement cues are not clinical assessments. Use stable support where indicated and stop for discomfort or dizziness.
- Choose 15, 30, 45 or 60 seconds per movement. Side changes happen halfway. Optional preparation and rest do not count toward active minutes. Only fully completed sessions count. Older custom sessions lacking duration records are excluded from minutes.
- Custom stores ordered sequences locally. Share a routine from its detail page. The link fragment contains a readable name, exercise IDs and seconds per movement. Anyone with the link can read it. Recipients can preview before saving.
- Activity includes challenges, badges, settings and backup. For reminders, import the generated calendar file and allow calendar notifications. Availability of voices, wake lock, sharing and calendar import depends on your device.
- No account or hosted data store. Use the same browser or installed app consistently. Export a private JSON file before changing devices or clearing site data. Restoring replaces local data. The backup excludes unfinished sessions.

Update releaseLabel in personal.js with the version and date. Release updates must increment the asset versions in index.html and sw.js together. Keep exercise indices and routine IDs stable for bookmarks and shared links.

## Licence

Copyright (c) 2026 BG27. All rights reserved. Proprietary: no copying, modifying or redistributing without written permission. See LICENSE.
