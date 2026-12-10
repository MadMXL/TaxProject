# Test results

Written by `node tests/run-all.mjs` — do not edit by hand.

- Run: 2026-12-10 14:24 (local time)
- Node.js v24.18.0, Google Chrome 158.0.8127.108

## Unit tests: 76 / 76 passed

| ID | Test case | Result | Time |
|---|---|---|---|
| UT-A01 | only an account with one of the four roles has access | Pass | 18 ms |
| UT-A02 | removing keeps the old role, who and when; restoring puts the role back | Pass | 11 ms |
| UT-A03 | losing access clears the copy of the data on the device, not the display settings | Pass | 10 ms |
| UT-A04 | team table: the Director can remove or restore others, never themselves; a Manager sees neither button | Pass | 22 ms |
| UT-A05 | rules: without a role nothing can be read or written, except reading your own record | Pass | 4 ms |
| UT-A06 | rules: the four roles keep the access they had | Pass | 2 ms |
| UT-A07 | rules: only the Director removes and restores, and not their own access | Pass | 11 ms |
| UT-D01 | submit: draft → pending, with who and when | Pass | 17 ms |
| UT-D02 | approve: pending → approved | Pass | 23 ms |
| UT-D03 | reject keeps the reason | Pass | 11 ms |
| UT-D04 | cancelling a dialog changes nothing | Pass | 11 ms |
| UT-D05 | resubmit: rejected → pending, the old reason is kept | Pass | 7 ms |
| UT-D06 | resubmit does nothing to a document that was not rejected | Pass | 9 ms |
| UT-D07 | Sales gets a Resubmit button on a rejected document | Pass | 10 ms |
| UT-D08 | only approved bills, invoices and tax invoices count as revenue | Pass | 7 ms |
| UT-D09 | quotation state: waiting, expired, accepted, declined | Pass | 7 ms |
| UT-D10 | accepting a quotation opens a job with the same items | Pass | 9 ms |
| UT-D11 | a technician cannot answer a quotation | Pass | 7 ms |
| UT-D12 | declining needs a reason and opens no job | Pass | 7 ms |
| UT-D13 | a finished job becomes a draft invoice with the customer details | Pass | 9 ms |
| UT-D14 | emailing a quotation with no customer email warns Sales to type the address | Pass | 17 ms |
| UT-D15 | row buttons: same order for every role — main action, View, PDF, the rest, then Reject/Delete | Pass | 36 ms |
| UT-D16 | who may approve or reject (list row and document view): Technician, Manager, Admin, only while pending | Pass | 74 ms |
| UT-D17 | deleting a job's invoice puts the job back in progress; Undo links them again; a new invoice gets a new number | Pass | 7 ms |
| UT-D18 | records from an old seed are put back to the sample details, and copies of the old values too; nothing else changes | Pass | 6 ms |
| UT-M01 | subtotal, 7% VAT and total | Pass | 2 ms |
| UT-M02 | VAT is rounded to 2 decimals before the total | Pass | 0 ms |
| UT-M03 | no VAT when the box is unticked | Pass | 0 ms |
| UT-M04 | floating-point sums do not leak (0.1 + 0.2) | Pass | 0 ms |
| UT-M05 | half-satang values round up (1.005 → 1.01) | Pass | 0 ms |
| UT-M06 | empty or text input does not break the sum | Pass | 0 ms |
| UT-M07 | money is shown with 2 decimals and thousands separators | Pass | 12 ms |
| UT-P01 | dates: add days across month and year ends, count days | Pass | 18 ms |
| UT-P02 | due date is the document date + 30 days unless set | Pass | 10 ms |
| UT-P03 | only approved invoices and tax invoices are tracked | Pass | 12 ms |
| UT-P04 | unpaid → part paid → paid; tax withheld counts as paid | Pass | 9 ms |
| UT-P05 | a voided payment no longer counts | Pass | 10 ms |
| UT-P06 | payments stored as an object (Firebase sparse array) still add up | Pass | 11 ms |
| UT-P07 | overdue only after the due date, counted in days | Pass | 9 ms |
| UT-P08 | receivables: most overdue first; summary totals | Pass | 9 ms |
| UT-P09 | money received in a month: payments plus approved bills of that month | Pass | 8 ms |
| UT-P10 | who may record and void payments | Pass | 30 ms |
| UT-R01 | who approves, by total (limit edges) | Pass | 19 ms |
| UT-R02 | a technician is auto-approved only within the monthly limit | Pass | 10 ms |
| UT-R03 | limits: stored record beats the old company copy, which beats the defaults; bad values ignored | Pass | 9 ms |
| UT-R04 | who may approve a request | Pass | 33 ms |
| UT-R05 | adding the price: within the Manager limit they approve it, above it goes to the Owner | Pass | 15 ms |
| UT-R06 | quantity to order tops the item up to its full level | Pass | 8 ms |
| UT-R07 | cheapest recorded supplier, matching names loosely; else the usual supplier | Pass | 8 ms |
| UT-R08 | request numbers continue within the year | Pass | 16 ms |
| UT-R09 | a small request is approved at once by the system | Pass | 9 ms |
| UT-R10 | low stock makes one automatic request, never two | Pass | 9 ms |
| UT-R11 | only Admin and Manager may change limits; only Admin the Manager limit | Pass | 29 ms |
| UT-N01 | each role sees only the pages for its job | Pass | 20 ms |
| UT-N02 | home page and tab names per role | Pass | 10 ms |
| UT-N03 | a technician cannot open New Document; Sales cannot open Stock or Team | Pass | 8 ms |
| UT-T01 | Sales: what came back, what is not sent, customers, money, jobs | Pass | 10 ms |
| UT-T02 | Technician: approvals first, then goods, stock, jobs | Pass | 9 ms |
| UT-T03 | Manager: only requests within their limit | Pass | 9 ms |
| UT-T04 | Admin (Owner) approves requests of any size | Pass | 7 ms |
| UT-T05 | nothing waiting: no rows, and the panel says so | Pass | 7 ms |
| UT-T06 | a row opens its page with the filter set | Pass | 9 ms |
| UT-T07 | the panel shows the overdue amount and escapes text | Pass | 20 ms |
| UT-T08 | Thai labels exist for every row | Pass | 9 ms |
| UT-X01 | user text is escaped before it goes into the page | Pass | 7 ms |
| UT-X02 | only a real JPEG of 256 px or less, under the size limit, counts as a picture | Pass | 8 ms |
| UT-X03 | initials for English, Thai and email names | Pass | 9 ms |
| UT-X04 | date-range filter forgives a reversed range | Pass | 6 ms |
| UT-X05 | one brand mark everywhere: a B in a round seal; app-icon tile and maskable version | Pass | 6 ms |
| UT-S01 | stock state at the safety-stock edge | Pass | 18 ms |
| UT-S02 | alerts list out-of-stock first, then the emptiest | Pass | 9 ms |
| UT-S03 | receive, use and count | Pass | 23 ms |
| UT-S04 | who may change stock | Pass | 32 ms |
| UT-MR01 | a month: approved sales only, quotations never | Pass | 7 ms |
| UT-MR02 | month arithmetic and change from last month | Pass | 7 ms |
| UT-MR03 | revenue chart: the last 6 calendar months, empty months kept as 0 | Pass | 17 ms |

## Integration tests (headless Chrome): 14 / 14 passed

| ID | Test case | Result | Time |
|---|---|---|---|
| IT-01 | Document approval: Sales → Approver → rejected → resubmitted → approved (main 1) | Pass | 4905 ms |
| IT-02 | Quotation → job → invoice → payment → monthly report (main 2, 3, 6; payment) | Pass | 7991 ms |
| IT-03 | Stock use → automatic request → approve → order → receive (main 4, 5) | Pass | 4385 ms |
| IT-04 | Purchase limits: Manager changes the two below them, never their own (detailed 7) | Pass | 1890 ms |
| IT-05 | Delete with Undo, then restore from the Archive (detailed 9) | Pass | 2435 ms |
| IT-06 | Each role lands on its own page, with what is waiting for them first (detailed 10) | Pass | 4569 ms |
| IT-07 | Phone width and the largest text: the home page still fits | Pass | 1450 ms |
| IT-08 | Text typed by a user is shown as text, never run as code | Pass | 1950 ms |
| IT-09 | Exception flows: wrong input is refused, an empty month says so (main 1, 3, 6) | Pass | 3698 ms |
| IT-10 | Phone: each row is a card with its main actions on screen and 44px or larger | Pass | 2104 ms |
| IT-11 | Largest text on a laptop: no table runs off the side, every row button can be seen | Pass | 6488 ms |
| IT-12 | Front page: visitors see it first, QR links and signed-in users skip it, both languages fit a phone | Pass | 4017 ms |
| IT-13 | Remove access: the person is signed out, cannot sign in, and can be restored (detailed 11) | Pass | 4510 ms |
| IT-14 | Leaving or reconnecting before the live documents have loaded does not overwrite them | Pass | 1103 ms |
