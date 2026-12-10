# Process flow diagrams

UML activity diagrams with swimlanes. Each lane is a role or the app. Each diagram lists the app tabs it uses (English and Thai). A tab has one name for every role: each role does a different step on the same page (for example, Sales writes documents and the Technician approves them, both on **Bills & Invoices**).

Open [index.html](index.html) in a browser to see them all, or use the `.png` (2×, for reports and slides) and `.svg` files.

## Main processes (simple, to present)

Short steps. Each also shows the main **exception flows** (amber, dashed, marked ⚠): what happens when a user does something unexpected, such as a wrong quantity, a customer with no email, or a month with no sales. The tests that check each one are listed in `tests/TEST-CASES.md` → Exception flows.

| # | Process | Tabs | Files |
|---|---|---|---|
| 1 | Document approval | New Document · Bills & Invoices | [PNG](01-document-approval.png) · [SVG](01-document-approval.svg) |
| 2 | Quotation and the customer's answer | Bills & Invoices · Jobs & Costs | [PNG](02-quotation.png) · [SVG](02-quotation.svg) |
| 3 | Job to invoice | Jobs & Costs · Stock · Bills & Invoices | [PNG](03-job-to-invoice.png) · [SVG](03-job-to-invoice.svg) |
| 4 | Stock and low-stock alert | Stock · Purchase Requests | [PNG](04-stock.png) · [SVG](04-stock.svg) |
| 5 | Purchase request | Purchase Requests · Stock · Supplier Prices | [PNG](05-purchase-request.png) · [SVG](05-purchase-request.svg) |
| 6 | Monthly report | Monthly Report | [PNG](06-monthly-report.png) · [SVG](06-monthly-report.svg) |

## Detailed versions

Every step, with notes, in [detailed/](detailed/). They also cover the smaller processes: payment of an invoice (4), changing the purchase limits (7), delete and restore (9), sign in (10), adding a team member (11), customer and product lists (12) and supplier prices (13).

## Notation

- ● start, ◉ end, rounded box = an action, ◇ = a decision with the answer on each arrow in `[brackets]`.
- **Bold** words are tab or button names exactly as the app shows them.
- Dashed box = this step is another process. Yellow folded box = a note (detailed versions only).
- The blue lane is what SmartLedger does by itself.

## How the diagrams were checked

Each step was taken from the code, not from memory: the buttons each role gets (`getActionButtons`, `prActions` in `js/`), the rules (`approvalFor`, `computeStockMove`, `payState`, `quoteState`), and the pages per role (`navModel`). The integration tests in `tests/integration/flows.test.mjs` walk the same paths through the real app (see `tests/TEST-CASES.md` for which test covers which diagram).

Drawing the document approval process showed a dead end: a Sales user could not send a rejected document back for approval (only Edit and Delete were offered). The **Resubmit** button was added, and test IT-01 now covers that path.

## Changing a diagram

The diagrams are data in [diagrams.js](diagrams.js): `MAIN` (the six simple ones) and `DETAILED`. After editing:

```bash
node docs/process-flows/export.mjs     # from project/bills-tax-SAFE; needs Google Chrome
```

It rewrites every `.svg` and `.png` (main here, detailed in `detailed/`), and warns if an arrow runs through a box or is too short to see.
