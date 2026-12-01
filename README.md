<p align="center"><img src="docs/showcase/revline-hero.jpg" alt="Revline app screens, design render" width="520"></p>

<p align="center"><sub>Design render built from the app's own screenshots. All data shown is sample data.</sub></p>

# Revline

A React Native app for vehicle stock and shortlists, plus a browser portal for dealers. Package: dev.walaa.revline. Built by Abdelrahman Walaa.

## Phone app (works on the device, all local)
- Feed of listed vehicles, one per screen, with save, notes and text share.
- Vehicle detail with specs and a monthly estimate from your own APR (off until you enter one).
- Garage of saved vehicles, search by make, model, year, colour, fuel and highest price.
- Studio: add and edit vehicles, delete with confirmation, CSV import with line-by-line errors, status Waiting, Listed or Assigned, bulk actions, team names, performance counts taken from taps on the phone.
- Dark, light and system themes, currency choice, daily reminder (notifee), delete-all.
- Reserve with a test deposit (1% of the listed price) through a test-mode payment gateway: no real charge, nothing is reserved at any dealer. Vehicles, team, saved and reservations are stored in SQLite; your name, enquiry notes and finance defaults stay in encrypted storage. Redux Toolkit holds app state.

## Portal (portal/dist/index.html, static file, not deployed)
Dashboard, All vehicles table with filters, pages, bulk actions and a detail drawer, CSV import from a file or pasted text, performance, local notes, storefront preview, theme builder, stationery (business card and letterhead preview with browser print), team, settings and CSV download. Data stays in the browser.

## Not part of the app (shown as unavailable or not present)
Video capture and hosting, buyer and dealer messaging, accounts and sync, connections to stock services, a public storefront, finance applications, real analytics. Vehicle art is drawn for the app. Sample listings are labelled and can be removed.

## Untested
No device or emulator run. Reminder delivery, native encrypted storage, iOS, font scaling and screen readers are unverified. The portal was driven in headless Chrome only (portal/e2e.js).

## Run and test
npm install; npm test; npx tsc --noEmit; node preview/build.mjs (web preview); node portal/build.mjs (portal); NODE_PATH=... node portal/e2e.js; android: cd android && ./gradlew assembleRelease.

## Showcase

<p align="center">
<img src="docs/showcase/revline-series1.jpg" alt="Revline screen render" width="320">
<img src="docs/showcase/revline-series2.jpg" alt="Revline screen render" width="320">
</p>

### Tests and structure

<p align="center"><img src="docs/showcase/revline-evidence.jpg" alt="Revline source structure and automated test results" width="640"></p>

<sub>The test counts in the image come from a real run of this repo's test suite. See COVERAGE.md for what is and is not covered. Personal portfolio build, sample data only.</sub>
