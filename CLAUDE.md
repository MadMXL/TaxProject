# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Baigamgab **SmartLedger** — a billing / tax-invoice PWA for a Thai SME (university project). All app code lives in `project/bills-tax-SAFE/`. It is a static site: vanilla JS, no framework, no bundler, no package.json, no linter. Tests use only Node's built-in runner and headless Chrome (no npm packages). Firebase Realtime Database + Auth (compat SDK 9.22 from gstatic), jsPDF + qrcodejs from cdnjs. UI is bilingual (English / Thai).

## Running

Serve `project/bills-tax-SAFE/` as the web root (the service worker registers at `/service-worker.js` and the manifest uses `/` paths, so a sub-path won't work), then open `login.html`:

```bash
cd project/bills-tax-SAFE && python -m http.server 8000
# http://localhost:8000/  (front page) or /login.html
```

VS Code Live Server or `npx serve` also work. Login requires a real Firebase Auth account; the role comes from `users/{uid}/role` in the database.

Tests (from `project/bills-tax-SAFE/`, Node 18+; integration also needs Chrome):

```bash
node --test "tests/unit/*.test.mjs"            # unit: real js/*.js loaded into a vm sandbox (tests/unit/load-app.mjs)
node --test tests/integration/flows.test.mjs  # integration: headless Chrome via CDP, Firebase blocked, signs in as each role
node tests/run-all.mjs                        # both; rewrites tests/RESULTS.md
```

Test cases and their link to the process diagrams are in `tests/TEST-CASES.md`; manual checklists in `WORKFLOW-GUIDE.md`. A new script file must also be added to `SCRIPTS` in `tests/unit/load-app.mjs`. Swimlane process diagrams live in `docs/process-flows/` as data in `diagrams.js`; after changing a flow, edit it and run `node docs/process-flows/export.mjs` (rewrites the .svg/.png and warns about overlapping arrows). The service worker is network-first for same-origin files, but **bump `CACHE_NAME` in `service-worker.js`** when adding or renaming cached files.

## Architecture

**Global-script app.** `index.html` loads plain `<script>` tags in a fixed order — `brand.js` → `access.js` → `data.js` → `firebase-config.js` → `functions.js` → `ui.js` → `prefs.js` → `stock.js` → `purchasing.js` → `payments.js` → `quotes.js` → `report.js` → `tasks.js` → `app.js` — and every file shares one global scope. There are no modules/imports; functions are called from inline `onclick="..."` attributes in generated HTML, so renaming a function means grepping the template strings too.

- `js/brand.js` — the logo (a B in a round company seal): `brandSvg()` for the sidebar, phone top bar and sign-in page, `brandLogo` (icons/logo-128.png) for the PDF header. The favicon and home-screen icons in `icons/` are drawn from it by `node icons/make-icons.mjs`; rerun that after changing the mark.
- `js/access.js` — who may use the app (`hasAccess()`: a role in `users/{uid}`); also loaded by `login.html`. Remove access clears the role and keeps `removedRole/removedAt/removedBy`; `watchMyAccess()` (firebase-config.js) signs a removed person out live.
- `js/data.js` — seed data and all mutable global state (`quotations`, `purchaseOrders`, `poCosts`, `materialPrices`, `customers`, `products`, `companyInfo`, plus view/filter state like `currentView`, `listFilters`).
- `js/firebase-config.js` — Firebase init, `showNotification()` (the "island" toast), and sync: `SYNCED_ARRAYS`, `loadFromFirebase()`, `setupRealtimeSync()`.
- `js/functions.js` — actions/business logic: document form, approval workflow, soft delete/archive, customers, products, POs and costs, PDF generation (`generatePDF`).
- `js/ui.js` — rendering. `renderApp()` rebuilds the whole `#app` via `innerHTML` template strings; `renderContent()` switches on `currentView`. Tables that matter on a phone carry `class="table phone-cards"` and give every cell a role (`c-main` what it is, `c-val` amount, `c-sub` small detail, `c-status`, `c-act` buttons, `c-hide` desktop only); under 640px each row becomes a card (css/styles.css, "Phone" section). Don't name a table class `stack`: `.stack` is the column-layout utility. Also `LANG` (en/th strings, read via `L(key)`), helpers `esc()` (HTML escaping — use it for all user data in templates), `fmt()`, `baht()`, icons.
- `js/a11y.js` — accessibility settings (text size, colour-blind safe / black-and-white colours, contrast, symbols, motion), kept per user in localStorage and applied as `data-*` attributes on `<html>`. Loaded in `<head>` of `index.html` and `login.html`. Sizes must stay in `rem` and colours in CSS tokens, or these settings won't reach them.
- `js/prefs.js` — account chip (top right) and sheet, accessibility sheet, user photos and stock pictures (256×256 JPEG data URLs in `userPhotos/{uid}` and `stockImages/{itemId}`, one record per write, always checked with `isPicture()` before rendering).
- `js/stock.js` — Stock page: items with minimum levels, Receive / Use / Count movements (`stockMoves`), low-stock alerts (`stockAlerts()`, banner, nav badge).
- `js/purchasing.js` — Purchase Requests: approval by total (`approvalFor`, limits in the `purchaseLimits` node, changed on the Purchase Requests page by Admin (all) and Manager (all but their own `managerMax`)), automatic request when stock reaches its minimum (`autoRequestFor`), approve / order / receive (receiving updates stock, job costs and supplier prices).
- `js/payments.js` — Money owed: due dates, payments recorded on approved invoices / tax invoices (with withholding tax), paid / part paid / overdue (`payState`, `receivables`), void with reason, the Overview "Waiting for payment" card and "Money received" for the report. Its EN/TH strings are merged into `LANG` at the top of the file.
- `js/quotes.js` — Quotations: valid-until date, waiting / accepted / declined / expired (`quoteState`), accept → opens a job with the same items, decline with reason. `isSale()` = approved and not a quotation (what counts as revenue).
- `js/report.js` — Monthly Report: revenue from approved documents per month, email (mailto) and PDF export.
- `js/tasks.js` — "Waiting for you": `myTasks(role)` lists what is waiting for that role (documents to approve, rejected to fix, requests to approve/order/receive, overdue, low stock…), most urgent first; `tasksPanel()` is shown at the top of each role's home page (Overview, or Bills & Invoices). Its EN/TH strings are merged into `LANG` at the top of the file.
- `js/app.js` — bootstrap on `DOMContentLoaded` (localStorage → Firebase → render → realtime listeners), localStorage persistence, `?doc=` QR deep-link handler.
- `welcome.html` + `css/welcome.css` — the front page for visitors who are not signed in (`index.html` sends them here; a `?doc=` QR link or the installed app goes straight to `login.html`, and a signed-in user straight to the app). Static and bilingual with its own EN/TH strings, sharing `appLang` with the app; the sample invoice in it is illustration only.
- `login.html` — has its own inline copy of the Firebase config; signs in and writes `userId/userEmail/userRole/userName` to `sessionStorage`. `index.html` redirects back to login if they're missing. `admin.html` is just a redirect (admin tools are now in-app).

**Data flow.** Each list is a JS array that is written whole: mutate the array → persist to localStorage → `database.ref('<list>').set(array)`. Realtime `on('value')` listeners replace the arrays and call `debouncedRender()`, which skips re-rendering while `currentView === 'new'` so typing isn't lost. `renderApp()` also snapshots/restores the document form (`captureDocForm` / `fillDocForm`). When adding a new list, wire it into `SYNCED_ARRAYS`, `DATA_LISTS` (functions.js), `ARCHIVE_LISTS`, localStorage save/load, and `database.rules.json`.

**Soft delete.** Nothing is erased: `removeWithUndo()` moves records to `archive/<list>/<id>` with `inactiveAt/inactiveBy/inactiveReason` (`deleted` | `archived`); the Admin → Archive tab restores them. The archive is fetched only on demand.

**Roles** (`admin`, `manager`, `sales`, `technician`) are read from `sessionStorage.userRole`. The `admin` role is shown to users as **Director** (ผู้อำนวยการ), and its sidebar section as **Management**; the stored key stays `admin`. `navModel(role)` in ui.js is the single source for which pages each role sees (sidebar, phone tab bar + More sheet, command palette); `allowedViews()` guards `switchView`/`renderApp`. This is client-side only; the real enforcement is `database.rules.json`, which must be deployed manually in the Firebase Console (see `SECURITY.md`).

**Documents** (`quotations` node) have `docType` `quotation` | `bill` | `invoice` | `tax-invoice` and status flow `draft → pending → approved | rejected`. A quotation is never revenue (use `isSale(q)` when summing income); once approved the customer accepts it (opens a job, `jobId` ↔ `fromQuotation`) or declines it. VAT is a flat 7% (`tax = round2(subtotal × 0.07)` when `vat`); money is THB to 2 decimals; `date` is local `YYYY-MM-DD`, `…At` is ISO UTC, `…By` is the user's email. Full schema: `DATA-DICTIONARY.md` — keep it in sync with any field change.

## Notes

- The Firebase web `apiKey` in `firebase-config.js` / `login.html` is intentionally public (see `SECURITY.md`); don't treat it as a leaked secret.
- Known limitations (whole-array writes / concurrency, client-side RBAC, tax-compliance details) are accepted as future work for this project — document them, don't refactor them unprompted.
- Changing `companyInfo` defaults requires bumping `companyInfo._seed`, otherwise stored copies in localStorage/Firebase override the new defaults.
