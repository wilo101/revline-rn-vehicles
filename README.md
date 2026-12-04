<p align="center"><img src="docs/showcase/revline-hero.jpg" alt="Revline app screens, design render" width="520"></p>

<p align="center"><sub>Design render built from the app's own screenshots.</sub></p>

# Revline

A React Native app for vehicle stock and shortlists, plus a browser portal for dealers. Package: dev.walaa.revline. Built by Abdelrahman Walaa.

## Phone app (all local)
- Feed of listed vehicles, one per screen, with save, notes and text share.
- Vehicle detail with specs and a monthly estimate from your own APR (off until you enter one).
- Garage of saved vehicles, search by make, model, year, colour, fuel and highest price.
- Studio: add and edit vehicles, delete with confirmation, CSV import with line-by-line errors, status Waiting, Listed or Assigned, bulk actions, team names, performance counts taken from taps on the phone.
- Dark, light and system themes, currency choice, daily reminder (notifee), delete-all.
- Reserve with a deposit (1% of the listed price). Vehicles, team, saved and reservations are stored in SQLite; your name, enquiry notes and finance defaults stay in encrypted storage. Redux Toolkit holds app state.

## Portal (portal/dist/index.html, static file, not deployed)
Dashboard, All vehicles table with filters, pages, bulk actions and a detail drawer, CSV import from a file or pasted text, performance, local notes, storefront preview, theme builder, stationery (business card and letterhead preview with browser print), team, settings and CSV download. Data stays in the browser.

## Not part of the app (shown as unavailable or not present)
Video capture and hosting, buyer and dealer messaging, accounts and sync, connections to stock services, a public storefront, finance applications, real analytics. Vehicle art is drawn for the app. Listings can be removed.

## Run and test
npm install; npm test; npx tsc --noEmit; node preview/build.mjs (web preview); node portal/build.mjs (portal); NODE_PATH=... node portal/e2e.js; android: cd android && ./gradlew assembleRelease.

## Showcase

<p align="center">
<img src="docs/showcase/revline-series1.jpg" alt="Revline screen render" width="320">
<img src="docs/showcase/revline-series2.jpg" alt="Revline screen render" width="320">
</p>

See COVERAGE.md for what the automated tests cover.

## Expo development build

Use Node.js 22.11 or later and run `npm ci`. On a machine with Android Studio,
an Android SDK, and a connected device or emulator, run `npm run android`
to install the project's Expo development build. Use `npm start` for later
JavaScript edits, and rebuild the app when native dependencies change. Select
the installed development client, not Expo Go: Expo Go does not include this
app's native storage modules.

The existing Android project is checked in and retains its app ID and settings.
Do not run `expo prebuild --clean --platform android` on it.
On macOS with Xcode, `npm run ios` generates the missing iOS project and
attempts to build it; a physical iPhone also needs your Apple signing setup.

To verify JavaScript and asset bundling without building native binaries:
`npx expo export --platform android --platform ios`.
