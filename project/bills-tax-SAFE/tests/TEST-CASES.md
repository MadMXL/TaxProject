# SmartLedger test cases

Three levels of testing, each tied to the process flow diagrams in [docs/process-flows](../docs/process-flows/README.md):

| Level | What it checks | How it runs | Where |
|---|---|---|---|
| **Unit** (63 cases, `UT-…`) | One rule at a time: money and VAT, approval by total, stock levels, payment state, quotation state, pages per role, "Waiting for you", safe text | Node.js built-in test runner. The real `js/*.js` files are loaded into a sandbox; no browser, no Firebase | `tests/unit/*.test.mjs` |
| **Integration** (9 cases, `IT-…`) | A whole process across pages and roles, by clicking the real app: one document goes from Sales to the approver and back | Headless Chrome driven over the DevTools protocol. Firebase is blocked, so data stays in the test browser | `tests/integration/flows.test.mjs` |
| **Manual system tests** (`MT-…`) | What needs the real Firebase project, a mail program or a printer | A person, with the checklist below | this file |

## Running the tests

From `project/bills-tax-SAFE/`. Needs Node.js 18 or newer; the integration tests also need Google Chrome (or set `CHROME=/path/to/chrome`). Nothing to install.

```bash
node --test "tests/unit/*.test.mjs"                  # unit tests, about 1 second
node --test tests/integration/flows.test.mjs        # integration tests, about 35 seconds
node tests/run-all.mjs                              # both, and writes tests/RESULTS.md
```

The latest results, with the date and versions, are in [RESULTS.md](RESULTS.md). That file is written by the script; it is not typed by hand.

## Which tests cover which process

The six **main processes** are the simple diagrams to present; the other processes have only a detailed diagram (in `docs/process-flows/detailed/`).

| Process (tabs) | Unit tests | Integration tests | Manual |
|---|---|---|---|
| Main 1 · Document approval (New Document, Bills & Invoices) | UT-M01–07, UT-D01–08, UT-D15–16 | IT-01, IT-08, IT-09 | MT-03 |
| Main 2 · Quotation and the customer's answer (Bills & Invoices, Jobs & Costs) | UT-D09–12, UT-D14 | IT-02 | MT-04 |
| Main 3 · Job to invoice (Jobs & Costs) | UT-D13, UT-D17, UT-M02 | IT-02, IT-09 | |
| Main 4 · Stock and low-stock alert (Stock) | UT-S01–04, UT-R10 | IT-03 | |
| Main 5 · Purchase request (Purchase Requests, Supplier Prices) | UT-R01–09, UT-R07 | IT-03 | |
| Main 6 · Monthly report (Monthly Report) | UT-MR01–02 | IT-02, IT-09 | MT-03 |
| Payment of an invoice (detailed 4) | UT-P01–10 | IT-02 | |
| Change the purchase limits (detailed 7) | UT-R03, UT-R11 | IT-04 | MT-02 |
| Delete and restore (detailed 9) | | IT-05 | |
| Sign in and the first page (detailed 10) | UT-N01–03, UT-T01–08 | IT-06, IT-07, IT-11, IT-12, IT-14 | MT-01 |
| Add a team member, remove and restore access (detailed 11) | UT-A01–07 | IT-13 | MT-07, MT-09 |
| Customer and product lists (detailed 12) | UT-X01, UT-D18 | IT-08 | |

## Exception flows

The amber dashed parts of the main diagrams: what happens when a user does something unexpected, and the test that checks it.

| Process | The user… | The app… | Tested by |
|---|---|---|---|
| Main 1 | leaves an item name empty or the quantity at 0 | stops the save: the browser points at the field; the app's own check marks the row and says what to fix | IT-09 |
| IT-10 | Phone cards | Technician, 390 px wide screen: Bills & Invoices, then Stock; then a 1280 px screen. | Each row is a card; Approve, Reject and Use are on screen and at least 44 px tall, Reject well away from Approve; no sideways scrolling; at 1280 px the normal table is back. |
| IT-11 | Largest text on a laptop | Admin, text size Largest, screens 1024, 1220 and 1366 px wide: open every page. | No table scrolls sideways and no row button is cut off: a table that would not fit turns its rows into cards. |
| IT-12 | Front page | Not signed in: open the app; switch to Thai; 390 and 900 px wide screens; open a QR link; then signed in as Sales. | Not signed in → the front page, every Sign in button goes to sign-in, the Thai switch changes the words and is kept for the app, no sideways scrolling, the sample invoice ends approved; a QR link (`?doc=`) goes straight to sign-in with the document; a signed-in user goes straight into the app. |
| Main 1 | sets a due date before the document date | refuses to save and says why | IT-09 |
| Main 2 | emails a quotation that has no customer email | still opens the email and warns them to type the address | UT-D14 |
| Main 2 | gets no reply by the valid-until date | shows the quotation as Expired; Sales can still record a late answer | UT-D09 |
| Main 3 | adds a ฿0 cost, or uses more material than is in stock | refuses it | IT-09, UT-S03 |
| Main 4 | uses more than is on hand | refuses it and says how many are left | UT-S03 |
| Main 4 | drops an item to its safety stock again while a request is still open | does not make a second request | UT-R10 |
| Main 5 | sends a request with no price / is a technician over the monthly limit / is a Manager approving their own request | sends it to the Manager (to add the price) / to the Manager / to the Owner | UT-R01, UT-R02, UT-R04, UT-R05 |
| Main 5 | receives a different quantity or price from what was ordered | records what really came; stock and Supplier Prices use those figures | IT-03 |
| Main 6 | picks a month with no approved sales | shows "No approved documents in this month" | IT-09 |

## Integration test cases

All run as different signed-in roles in one browser, so what one role does is what the next role sees.

| ID | Process | Steps | Expected result |
|---|---|---|---|
| IT-01 | Document approval (main 1) | 1. Sales: New Document → Invoice for "IT Customer A", 3 × ฿33.33, VAT on → Save. 2. Press Submit. 3. Technician: open the "Documents to approve" row in Waiting for you → Reject with "Price per unit is wrong". 4. Sales: press Resubmit. 5. Technician: View the document → Approve in its footer. | 1. Draft saved with subtotal ฿99.99, VAT ฿7.00, total ฿106.99; the preview showed ฿106.99; "Drafts not sent" appears for Sales. 2. Status Pending. 3. The row opens Bills & Invoices filtered to Pending; status Rejected. 4. Sales sees "Rejected documents to fix" and the reason; status back to Pending; the old reason is kept. 5. The confirm names the item count ("1 item"); status Approved; the document view closes. No page errors. |
| IT-02 | Quotation → job → invoice → payment → report (main 2, 3, 6; payment) | 1. Sales: Quotation, 2 × ฿4,500 + 1 × ฿800 → Submit. 2. Manager: Approve. 3. Sales: Accept. 4. Jobs & Costs: Start → Convert to invoice. 5. Submit; Manager approves. 6. Sales: Record payment ฿5,000; then try ฿99,999; then ฿5,192 + ฿294 withheld. 7. Manager: Monthly Report for this month. | 1. Total ฿10,486. 3. "Quotations waiting for the customer" was shown; a job opens with the same items. 4. Draft invoice ฿10,486 linked to the job and quotation; job Completed. 6. Part paid; too much is refused ("more than is owed"); then Paid with balance ฿0. 7. Revenue equals the sum of approved bills, invoices and tax invoices this month, worked out separately by the test; the quotation is not counted. |
| IT-03 | Stock → automatic request → approve → order → receive (main 4, 5) | 1. Technician: Stock → Use on STK-001, one below its safety stock. 2. The approver for that total approves (skipped if automatic). 3. Manager: Mark Ordered. 4. Technician: Receive, price ฿1,234.50. | 1. Quantity goes down; the movement records the technician; a request is made automatically for the amount needed to fill the item, sent to the right approver for its total. 2. The approver sees "Purchase requests to approve". 4. Technician sees "Goods to receive"; the request is Received; stock is back at its full level; the price is saved in Supplier Prices. |
| IT-04 | Change the purchase limits (detailed 7) | 1. Manager: Purchase Requests → Change limits. 2. Set auto-approve ฿2,000, technician monthly ฿8,000 → Save. 3. Sales signs in. | 1. The Manager limit field is locked. 2. Limits become 2,000 / 30,000 / 8,000; a ฿2,001 request now needs a Manager. 3. Sales has no Change limits button. |
| IT-05 | Delete and restore (detailed 9) | 1. Admin: delete the first customer → Undo. 2. Delete it again. 3. Admin → Archive → Restore. | 1. Gone, then back. 2. Kept in the archive with reason "deleted". 3. Back in the list. |
| IT-06 | Sign in and the first page (detailed 10) | Sign in as each role. Technician tries to open New Document; Sales tries Stock and Team. | Admin and Manager land on Overview, Sales on Bills & Invoices, Technician on Bills & Invoices (filtered to Pending); "Waiting for you" is the first thing under the heading; pages not for the role cannot be opened. |
| IT-07 | Phone and largest text | Sales, text size Largest, 390 px wide screen. | No sideways scrolling; no task row is cut off. |
| IT-08 | Safe text | Sales saves a bill for a customer named `<img src=x onerror="window.__pwn=1">` with an item `<b>bold</b>`, then lists and opens it. | The name is shown as typed; no image or bold tag is created; the script never runs. |
| IT-09 | Exception flows (main 1, 3, 6) | 1. Sales: New Document with an empty item name and quantity 0 → Save. 2. Fix the item but set the due date before the document date → Save. 3. Jobs & Costs: make a job of 3 × ฿33.33, then add a cost of ฿0. 4. Manager: Monthly Report for January 2020. | 1. Not saved; the browser points at the empty name; with the browser check off, the app marks the row and says "Check the items". 2. Not saved; "The due date can't be before the document date." 3. The job's VAT is ฿7.00 (total ฿106.99); the ฿0 cost is refused. 4. "No approved documents in this month". |
| IT-13 | Remove and restore access (detailed 11) | 1. Director: Team & Roles → Remove access for a Sales user → Undo. 2. Remove access while that user has the app open. 3. They sign in again. 4. Restore access; they sign in. Uses an in-memory stand-in for Firebase. | 1. Role cleared, with who and when; Undo puts the old role back; the Director has no button for themselves. 2. They are sent to the sign-in page with "no access" and the copy of the data on the device is gone. 3. Refused. 4. Let in with the old role. |
| IT-14 | Leaving before the data has loaded (detailed 10) | 1. Sales signs in on a slow connection and closes the page before the live documents arrive. 2. The connection drops and comes back before they arrive. 3. The documents load, one is changed, and the page is closed. Uses an in-memory stand-in for Firebase. | 1–2. The live documents are not changed. 3. The change is saved. |

## Manual system test cases

These need the real Firebase project, a mail program or a printer. Fill in **Result** when they are run (Pass / Fail + note).

| ID | Process | Steps | Expected result | Result |
|---|---|---|---|---|
| MT-01 | Sign in (detailed 10) | Sign in with a real account of each role; then once with a wrong password. | Each role lands on its home page with "Waiting for you"; the wrong password shows an error and stays on the sign-in page. | Not run yet |
| MT-02 | Database rules (detailed 7) | After publishing `database.rules.json`: as Manager, try to save a new Manager limit from the browser console. | Firebase refuses (PERMISSION_DENIED); the app says why; nothing changes. | Not run yet |
| MT-03 | PDF (main 1, 6) | Approve a tax invoice with Thai text; download the PDF; scan its QR code. Download the Monthly Report PDF. | Thai text is readable; subtotal, VAT and total match the screen; the QR code opens that document in the app; report figures match the page. | Not run yet |
| MT-04 | Email to customer (main 2) | Approved quotation → Email to customer. | The PDF downloads and the mail program opens a draft to the customer's email with the subject "Quotation DOC-… from …". | Not run yet |
| MT-05 | Live sync | Open the app in two browsers as different roles; approve in one. | The other updates within a few seconds without reloading. | Not run yet |
| MT-06 | Offline | Load the app, turn the network off, reload. | The app still opens from the cache. | Not run yet |
| MT-07 | Add a team member (detailed 11) | Admin → Team & Roles → create a Technician; sign in as that user. Manager → Team & Roles → check the role list. | The new user can sign in and lands on Bills & Invoices, filtered to Pending; a Manager can choose only Sales or Technician. | Not run yet |
| MT-08 | Accessibility | Aa → Colour-blind safe, then Black and white; text size Largest. | Every status keeps a symbol (✓ ! ✕ ✎); nothing is cut off. | Not run yet |
| MT-09 | Remove access with the real database (detailed 11) | After publishing `database.rules.json`: sign in as a test Sales user on a phone; as Director remove their access; then try to sign in again; then restore. | The phone goes to the sign-in page within a few seconds; signing in says the account has no access; after Restore they can sign in again. | Not run yet |

The older checklists in `WORKFLOW-GUIDE.md` (Tests 1–8) cover the same features step by step.
