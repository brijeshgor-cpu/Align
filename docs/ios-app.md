# Align on the App Store: the iPhone/iPad app

Built from the same files as aligntoday.uk, wrapped with Capacitor in `native/`, built on Codemagic (no Mac needed).

## How it fits together
- `native/build-www.mjs` copies the web app into `native/www/`; `npx cap sync ios` copies it into the Xcode project.
- `native.js` (loaded on the website too, where it does nothing) handles what differs in the app:
  Apple payments through RevenueCat, App Store prices, on-device reminders, links that open aligntoday.uk in Safari,
  file export through the share sheet. `plus.js` turns the paywall on automatically in the app.
- The app has no install prompts, no service worker and no "Check for updates" (updates come from the App Store).
- The Worker accepts `capacitor://localhost` (backup and usage counts, platform `ios-native`).
- Bundle ID `uk.aligntoday.app`, version 1.0, iOS 16+, iPhone and iPad, all orientations. Icon `AppIcon-512@2x.png`
  (1024px, redrawn from the logo), launch screen on the app's cream.
- Capacitor 9 needs Node 24 (`npx -y -p node@24 -c "npx cap sync ios"` locally; Codemagic uses node 24).

## Owner setup (once)
1. **Apple Developer → Identifiers:** register the App ID `uk.aligntoday.app` with In-App Purchase (on by default).
2. **App Store Connect → Apps → +:** New app "Align", bundle ID `uk.aligntoday.app`, SKU `align`.
3. **Monetisation:** subscription group "Align Plus" with `plus.monthly` (1 month, £2.99) and `plus.yearly` (1 year,
   £19.99), each with an introductory offer Free · 1 week · new subscribers; in-app purchase (non-consumable)
   `plus.lifetime` £39.99. Paid Apps agreement active.
4. **RevenueCat (free):** new project → App Store app with bundle ID `uk.aligntoday.app`, add the in-app purchase key
   (App Store Connect → Users and Access → Integrations → In-App Purchase), import the three products, create the
   entitlement `plus` and attach all three. Copy the public Apple API key (starts `appl_`) to Claude:
   it goes in `RC_IOS_KEY` in `native.js` (public, safe to commit).
5. **Codemagic:** add the Align repository, then put the App Store Connect API key's name (Teams → Integrations) in
   `codemagic.yaml` (`CODEMAGIC_ASC_KEY_NAME`). Start the workflow "Align iOS → TestFlight".
6. **TestFlight:** add the build to your tester group, install on the iPhone, test with a Sandbox Apple Account
   (Settings → App Store → Sandbox Account). Record the review video before buying anything (see NEW_APP_CHECKLIST).

## To test in TestFlight
Launch and welcome (name only, no install steps) · a free 2-minute routine · a locked routine opens the paywall with
App Store prices · start the free trial · everything unlocks · Settings shows "Free trial · ends …" and Manage ·
delete and reinstall → Restore purchases · reminders (Send a test, then a real time) · backup and restore with a sync
code · Export data (share sheet) · About and Privacy open in Safari · iPad and landscape.

## Not done yet
Apple Health (Flexibility workouts, owner's choice pending) and the Home Screen widget (Swift, planned for v1.1).
