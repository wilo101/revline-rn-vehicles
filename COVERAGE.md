# Coverage against the reference boards (20 images, numbered from a labelled contact sheet in file order 01-20)

| Boards | Content | Revline |
|---|---|---|
| 01 | Phone mockups: vertical vehicle feed with specs, price, like/save/share; Studio mobile with views, saves, messages and priority board; chat about a car | Feed, detail, garage, Studio with priority board and counts. Chat became a local notes log. Views come from taps on the device. |
| 02, 04, 13, 20 | Title and story boards (digital ecosystem, run the operation, make it yours, ready to be seen) | Brand text, not screens. Nothing built. |
| 03, 11 | Metric and palette strips | Not screens. |
| 05 | Add vehicle stock feed (CSV/XLS connections, upload) | Portal Import stock reads a CSV file or pasted text. Connections to services are not built. |
| 06 | Dashboard, stock overview, activity | Portal Dashboard and phone Studio, with counts of the user's own stock. No activity feed of real people. |
| 07 | All Vehicles table, filters, status, drawer, Assign and Edit | Portal All vehicles: tabs with counts, filters, pages, checkboxes, bulk actions, drawer with specs, Assign, Edit, delete. |
| 08 | Messages list | Portal Messages: local notes log. No messaging service. |
| 09, 10 | Hero photo and colour palette | Palette follows 10 (Electric Blue, Steel Gray, Pure Black, Racing Red, Signal Green). No photography. |
| 12 | Brand stationery | Portal Stationery page: business card front and back and a letterhead made from the dealership name, colour and logo, with sample contact details and the browser print dialog. No print-service ordering. No stationery artwork or photography from the reference. |
| 14, 15 | Theme builder and storefront setup | Portal Theme builder: five presets plus a custom colour (hex field with validation and a visual colour picker), a logo upload read locally in the browser (300 KB cap, monogram fallback from the dealership name, delete), grid or list layout, and a storefront preview that reflects all of it. The reference's font panel and caption-positioning controls are not built, and there is no public storefront or hosting. |
| 16, 17, 18 | Video capture, timeline editing and publishing | Not built. Needs camera and editor work and video hosting. Vehicles use drawn art instead of video. |
| 19 | Blank board | none |

## Implemented locally
Phone: feed, detail with specs and APR-based estimate, garage, search, add/edit/delete vehicle, CSV import with line errors, status and bulk actions, team names, performance counts, notes, themes, currency, daily reminder (device untested), delete-all.
Portal: dashboard, vehicles table and drawer, import from file or text, performance, notes, storefront preview, theme builder, team, settings, CSV download.

## Unavailable external services (decisions or accounts needed)
Video capture and hosting, real buyer-dealer messaging, accounts and sync, stock feed connections (Sheets, dealer systems), public storefront hosting, finance applications, audience analytics, store release and iOS build.

## Verified
38 logic and screen tests in Jest (import, filters, seats, finance estimate, members, enquiries, reminders, hex colour validation). Type check clean. 22 behaviour checks against the built portal in headless Chrome, including custom-colour validation and application, layout switching, and logo upload and delete. Contrast: text-node measurement on web renders, 390x844 and 360x640, dark and light, scroll 0 and scroll end. Every flagged node was inspected by pixels: nodes scrolled out above the scroll area or covered by the tab bar were excluded; one partly covered note on More (light, 390, scroll 0, y=755) was excluded by position only, and is covered at scroll end. New portal elements checked by pixels in the captures.
## Not verified
Device or emulator runs, reminder delivery, native encrypted storage, iOS, font scaling, screen reader. Portal checked in headless Chrome only. Logo images larger than 300 KB are refused; very wide or tall logos are not reshaped. Contrast on the new portal elements was inspected by pixels, not measured node by node.

## Security notes
Findings from a source review, not an assurance:
- No network calls in the phone app or portal source (no fetch, XMLHttpRequest, WebSocket or remote images). Stock, notes, themes and the logo stay on the device or in the browser.
- INTERNET is stripped from the merged release manifest with tools:node="remove", confirmed absent in the built APK with aapt2. Remaining permissions are the daily-reminder set from notifee (POST_NOTIFICATIONS, WAKE_LOCK, SCHEDULE_EXACT_ALARM, RECEIVE_BOOT_COMPLETED, VIBRATE, ACCESS_NOTIFICATION_POLICY, FOREGROUND_SERVICE) plus library defaults; reminder delivery itself is untested on a device.
- allowBackup="false" and usesCleartextTraffic="false" confirmed in the built APK.
- npm audit on production dependencies: 0 vulnerabilities. No eval, new Function or credentials in the repo.
- The portal renders HTML built from template strings; every user-supplied value passes through esc() before insertion. The uploaded logo is stored as a local data URL, read by FileReader in the browser, and goes nowhere.
- The release APK is signed with the Android debug certificate: a demo artifact, not a distribution build.

## Platform layer (added)
- Redux Toolkit holds app data (`src/redux.ts`). TypeScript throughout.
- SQLite via op-sqlite (`src/db.ts`): vehicles, team, saved vehicles and reservations are real tables, settings key/value rows, written in a transaction with rollback. The SQLite file is not encrypted, so name, enquiry notes and finance defaults are split out by `splitStorage` into the existing encrypted store and never written to SQLite (tested). Previously the whole profile was encrypted, so vehicle stock is now stored unencrypted on the device. Jest runs the same code on Node's built-in SQLite. The web preview uses AsyncStorage.
- Payment: `PaymentGateway` and `TestGateway` (`src/gateway.ts`). "Reserve with test deposit" on the vehicle screen charges a 1% test deposit through it and, on approval, saves a reservation with the gateway reference. One reservation per vehicle. No real provider, card data or network is involved.
- Notifications: the existing daily reminder uses Notifee (unchanged, not verified on a device).
- Tests: 49 Jest tests (6 new platform tests on real SQLite, 1 UI flow for the reservation). No UI test of a declined deposit.
- Not present: React Navigation (own stack), tablet layout, Firebase or real accounts. Nothing is tested on a device.
