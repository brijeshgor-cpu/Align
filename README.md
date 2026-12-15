# Align

A personal mobile stretching app with 100 illustrated exercises, 13 guided routines and 17 body-area sessions. No build step or external services.

## iPhone setup

Serve this directory with a static HTTPS host. Use an access-controlled host to keep the site private. Repository privacy alone does not restrict a published website. Open the hosted URL in Safari, tap Share, then Add to Home Screen. Enable Open as Web App if shown. Open once online to cache the app. Bookmarks and activity are saved in browser storage on the device. Clearing site data removes them.

## Local testing

Run `python3 -m http.server 8080` here and open http://localhost:8080 on the same computer. Increment the cache version in sw.js when releasing changes.

Each exercise lasts 30 seconds. Follow the text cues and switch sides at the midpoint when prompted. Pause for position changes. Stop if you feel pain or dizziness. The illustrations are visual reminders and may not show the full movement.

Use the bookmark beside a stretch in a routine to save it individually and launch it from Saved. All exercises have timed animated illustrations. Enable reduced motion in your device settings to show still poses.

## Custom routines

Open Custom to create a sequence or edit the 10-minute Running example. Select movements in order, review, repeat or reorder them, then name and save. Each step lasts 30 seconds. My routines is searchable by name and area. Saved only in the exercise picker shows individually bookmarked movements. Personal routines are stored locally in this browser.
