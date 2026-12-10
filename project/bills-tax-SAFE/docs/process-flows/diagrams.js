// ═══════════════════════════════════════════════════════════════
// SmartLedger — process flow (UML activity) diagrams with swimlanes
//
// One diagram per process, named after the tabs the user clicks in the app.
// Each lane is a role (or the app / Firebase). Shapes follow UML activity
// diagrams: ● start, ◉ end, rounded box = action, ◇ = decision with [guards],
// folded box = note, dashed box = continues in another diagram.
//
// Open index.html to see them; run `node export.mjs` to write .svg and .png files.
// Text in **double stars** is a tab or button name and is drawn in bold.
// ═══════════════════════════════════════════════════════════════

// Tab names exactly as the app shows them (js/ui.js LANG), with the Thai label.
const TABS = {
  'Overview': 'ภาพรวม', 'Monthly Report': 'รายงานรายเดือน', 'New Document': 'เอกสารใหม่',
  'Bills & Invoices': 'บิลและใบแจ้งหนี้', 'Customers & Products': 'ลูกค้าและสินค้า',
  'Jobs & Costs': 'งานและต้นทุน', 'Stock': 'สต็อกวัสดุ', 'Purchase Requests': 'ขอซื้อวัสดุ',
  'Supplier Prices': 'เทียบราคาผู้ขาย', 'Team & Roles': 'ทีมงานและสิทธิ์', 'Archive': 'คลังข้อมูลเก่า',
  'Sign in': 'เข้าสู่ระบบ',
};

const APP = { key: 'S', name: 'SmartLedger', sub: 'the app' };

// Node: [id, lane, row, kind, text, opts]   kind: start | end | act | dec | note | link
// Edge: [from, to, opts]  opts: label, exit (b|l|r), entry (t|l|r|b), via ('A:l+8' = lane A left edge + 8),
//                         bend ('src' = turn near the source), ldx/ldy (move the label)
// ── Detailed versions: every step, with notes (docs/process-flows/detailed/) ──
const DETAILED = [
{
  id: '01-document-approval', title: 'Document approval',
  tabs: ['New Document', 'Bills & Invoices'],
  summary: 'A document is written as a draft, submitted, and approved or rejected. A rejected document is fixed and sent again.',
  lanes: [{ key: 'A', name: 'Sales', sub: 'also Manager, Director' }, APP, { key: 'P', name: 'Approver', sub: 'Technician, Manager, Director' }],
  nodes: [
    ['s0', 'A', 0, 'start'],
    ['a1', 'A', 1, 'act', '**New Document**: choose the type, customer and items, then press **Save**'],
    ['d1', 'S', 2, 'dec', 'Items, prices and dates valid?'],
    ['a2', 'S', 3, 'act', 'Work out subtotal, VAT 7% and total; save as **Draft**'],
    ['a3', 'A', 4, 'act', '**Bills & Invoices**: press **Submit**'],
    ['a4', 'S', 5, 'act', 'Status → **Pending**; the approvers see it in **Waiting for you**'],
    ['a5', 'P', 6, 'act', '**Bills & Invoices**: open the document and check it'],
    ['d2', 'P', 7, 'dec', 'Correct?'],
    ['a6', 'S', 8, 'act', 'Status → **Approved**; PDF with QR code; counts as revenue (quotations never do)'],
    ['a7', 'P', 8, 'act', 'Press **Reject** and type the reason'],
    ['a8', 'A', 9, 'act', 'Download the PDF for the customer'],
    ['e1', 'A', 10, 'end'],
    ['r1', 'S', 11, 'act', 'Status → **Rejected**; the reason shows on the document'],
    ['r2', 'A', 12, 'act', 'Fix the document, then press **Resubmit**'],
    ['r3', 'S', 13, 'act', 'Status → **Pending** again; the old reason is kept'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'd1'],
    ['d1', 'a1', { label: '[no] show what to fix', exit: 'l', entry: 'l', via: 'A:l+8' }],
    ['d1', 'a2', { label: '[yes]' }], ['a2', 'a3'], ['a3', 'a4'], ['a4', 'a5'], ['a5', 'd2'],
    ['d2', 'a6', { label: '[yes] Approve', exit: 'l' }],
    ['d2', 'a7', { label: '[no]' }],
    ['a6', 'a8', { exit: 'l' }], ['a8', 'e1'],
    ['a7', 'r1'], ['r1', 'r2', { exit: 'l' }], ['r2', 'r3'],
    ['r3', 'a5', { exit: 'r', entry: 'r', via: 'P:r-8' }],
  ],
},
{
  id: '02-quotation-answer', title: 'Quotation and the customer’s answer',
  tabs: ['New Document', 'Bills & Invoices', 'Jobs & Costs'],
  summary: 'An approved quotation is emailed to the customer. The customer answers by email only; staff record the answer. Accepting opens a job.',
  lanes: [{ key: 'A', name: 'Sales', sub: 'also Manager, Director' }, APP, { key: 'C', name: 'Customer', sub: 'by email only' }],
  nodes: [
    ['s0', 'A', 0, 'start'],
    ['a1', 'A', 1, 'link', 'Write a **Quotation** and get it approved (diagram 1)'],
    ['n0', 'C', 1.5, 'note', 'Customers never sign in. They answer by replying to the email.'],
    ['a2', 'A', 2, 'act', '**Bills & Invoices**: press **Email to customer**'],
    ['a3', 'S', 3, 'act', 'Download the PDF, open an email to the customer, note the date sent'],
    ['a4', 'C', 4, 'act', 'Read the quotation and reply'],
    ['d1', 'C', 5, 'dec', 'Answer?'],
    ['a5', 'A', 6, 'act', 'Press **Accept**'],
    ['a6', 'S', 7, 'act', 'Open a job on **Jobs & Costs** with the same items; link job and quotation'],
    ['e1', 'S', 8, 'end'],
    ['a7', 'A', 9, 'act', 'Press **Decline** and type the reason'],
    ['a8', 'S', 10, 'act', 'Mark **Declined**; the reason shows on the quotation'],
    ['e2', 'S', 11, 'end'],
    ['n1', 'C', 10.4, 'note', 'No reply by the valid-until date (30 days): shown as **Expired**. Staff can still record a late answer. A quotation is never revenue.'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'a2'], ['a2', 'a3'], ['a3', 'a4'], ['a4', 'd1'],
    ['d1', 'a5', { label: '[accepts]', exit: 'l' }],
    ['d1', 'a7', { label: '[declines]' }],
    ['a5', 'a6'], ['a6', 'e1'], ['a7', 'a8'], ['a8', 'e2'],
  ],
},
{
  id: '03-job-to-invoice', title: 'Job, costs and invoice',
  tabs: ['Jobs & Costs', 'Stock', 'Bills & Invoices'],
  summary: 'A job is started, its costs are recorded while the work is done, and the finished job becomes a draft invoice.',
  lanes: [{ key: 'O', name: 'Office', sub: 'Sales, Manager, Director' }, { key: 'T', name: 'Technician', sub: 'on site' }, APP],
  nodes: [
    ['s0', 'O', 0, 'start'],
    ['a1', 'O', 1, 'act', 'A job opens on **Jobs & Costs**: from an accepted quotation, or **New job**'],
    ['a2', 'O', 2, 'act', 'Press **Start**: status → In progress'],
    ['a3', 'T', 3, 'act', 'Do the work. Add costs in **Costs**; take materials with **Stock → Use**'],
    ['a4', 'S', 4, 'act', 'Costs panel: profit = job revenue before VAT − costs'],
    ['d1', 'T', 5, 'dec', 'Work finished?'],
    ['a5', 'O', 6, 'act', 'Press **Convert to invoice**'],
    ['a6', 'S', 7, 'act', 'Create a **Draft** invoice with the job’s items and the customer’s details; job → Completed'],
    ['a7', 'O', 8, 'link', 'The invoice is approved (diagram 1), then paid (diagram 4)'],
    ['e1', 'O', 9, 'end'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'a2'], ['a2', 'a3'], ['a3', 'a4', { exit: 'r' }], ['a4', 'd1'],
    ['d1', 'a3', { label: '[no]', exit: 'l', entry: 'l', via: 'T:l+8' }],
    ['d1', 'a5', { label: '[yes]' }], ['a5', 'a6'], ['a6', 'a7'], ['a7', 'e1'],
  ],
},
{
  id: '04-payment', title: 'Payment of an invoice',
  tabs: ['Bills & Invoices', 'Overview'],
  summary: 'An approved invoice or tax invoice is owed until paid. Payments may include tax withheld by the customer.',
  lanes: [{ key: 'C', name: 'Customer' }, { key: 'A', name: 'Sales', sub: 'also Manager, Director' }, APP],
  nodes: [
    ['s0', 'S', 0, 'start'],
    ['a1', 'S', 1, 'act', 'Invoice approved: due date = document date + 30 days; shown as **Unpaid**'],
    ['a2', 'C', 2, 'act', 'Pays all or part (may withhold 3% tax)'],
    ['a3', 'A', 3, 'act', '**Bills & Invoices**: press **Record payment**; enter date, amount, tax withheld'],
    ['d1', 'S', 4, 'dec', 'Not more than the balance, date not in the future?'],
    ['a4', 'S', 5, 'act', 'Save the payment; the balance goes down'],
    ['d2', 'S', 6, 'dec', 'Balance = 0?'],
    ['a5', 'S', 7, 'act', 'Status → **Paid**'],
    ['e1', 'S', 8, 'end'],
    ['a6', 'A', 7, 'act', '**Part paid**. After the due date: **Overdue** filter, Overview card and a sign-in notice'],
    ['n1', 'A', 9.2, 'note', 'Manager or Director can **Void** a wrong payment with a reason; the balance comes back.'],
    ['n2', 'C', 9.2, 'note', 'A **bill** is a receipt: paid when issued, no due date.'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'a2'], ['a2', 'a3', { exit: 'r' }], ['a3', 'd1'],
    ['d1', 'a3', { label: '[no] show the problem', exit: 'l', entry: 'l', via: 'A:l+8' }],
    ['d1', 'a4', { label: '[yes]' }], ['a4', 'd2'],
    ['d2', 'a5', { label: '[yes]' }], ['a5', 'e1'],
    ['d2', 'a6', { label: '[no]', exit: 'l' }],
    ['a6', 'a2', { label: 'follow up', exit: 'l', entry: 'b' }],
  ],
},
{
  id: '05-stock-movement', title: 'Stock movement and low-stock alert',
  tabs: ['Stock', 'Purchase Requests'],
  summary: 'Every change to stock is a movement. When an item reaches its safety stock the app warns and makes a purchase request by itself.',
  lw: 300,
  lanes: [{ key: 'U', name: 'Staff', sub: 'Technician, Manager, Director' }, APP],
  nodes: [
    ['s0', 'U', 0, 'start'],
    ['a1', 'U', 1, 'act', '**Stock**: find the item; press **Receive**, **Use** or **Count**'],
    ['a2', 'U', 2, 'act', 'Enter the quantity (for Use, the job if any)'],
    ['d1', 'S', 3, 'dec', 'Quantity > 0, and Use not more than on hand?'],
    ['a3', 'S', 4, 'act', 'Save the movement (who, when, job) and the new quantity'],
    ['d2', 'S', 5, 'dec', 'Just reached safety stock or below?'],
    ['e1', 'U', 5, 'end'],
    ['a5', 'S', 6, 'act', 'Warn: low or out of stock; count on the **Stock** tab'],
    ['d3', 'S', 7, 'dec', 'Open request for this item already?'],
    ['e2', 'U', 7, 'end'],
    ['a6', 'S', 8, 'act', 'Make a purchase request: top up to the full level, cheapest known supplier'],
    ['a7', 'S', 9, 'link', 'Continues on **Purchase Requests** (diagram 6)'],
    ['e3', 'S', 10, 'end'],
    ['n1', 'U', 9.2, 'note', 'Sales does not see Stock. Only Manager and Director add or edit items and their pictures.'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'a2'], ['a2', 'd1', { exit: 'r' }],
    ['d1', 'a2', { label: '[no] show the problem', exit: 'l', entry: 'b' }],
    ['d1', 'a3', { label: '[yes]' }], ['a3', 'd2'],
    ['d2', 'e1', { label: '[no] “Saved”', exit: 'l', entry: 'r' }],
    ['d2', 'a5', { label: '[yes]' }], ['a5', 'd3'],
    ['d3', 'e2', { label: '[yes]', exit: 'l', entry: 'r' }],
    ['d3', 'a6', { label: '[no]' }], ['a6', 'a7'], ['a7', 'e3'],
  ],
},
{
  id: '06-purchase-request', title: 'Purchase request: approve, order, receive',
  tabs: ['Purchase Requests', 'Stock', 'Supplier Prices', 'Jobs & Costs'],
  summary: 'Who approves a request depends on its total. Receiving the goods updates stock, the job’s costs and the supplier prices.',
  lw: 240,
  lanes: [{ key: 'R', name: 'Requester', sub: 'Technician, Manager, Director' }, APP, { key: 'M', name: 'Manager' }, { key: 'O', name: 'Director' }],
  nodes: [
    ['s0', 'R', 0, 'start'],
    ['a1', 'R', 1, 'act', '**Purchase Requests**: new request with item, quantity, supplier, price'],
    ['n0', 'R', 3.2, 'note', 'The app also makes a request by itself when stock reaches safety stock (diagram 5).'],
    ['n2', 'M', 1.3, 'note', 'No price given: a Manager adds it first; above the Manager limit it then goes to the Director.'],
    ['d2', 'S', 2, 'dec', 'Total ≤ auto-approve limit? (technician: monthly limit too)', { w: 196 }],
    ['d3', 'S', 3.4, 'dec', 'Total ≤ Manager limit?'],
    ['m1', 'M', 3.4, 'act', 'Check the request (never their own)'],
    ['md', 'M', 4.6, 'dec', 'Approve?', { w: 120 }],
    ['em', 'M', 4.6, 'end', '', { dx: 102 }],
    ['o1', 'O', 6, 'act', 'Check the request (any amount)'],
    ['od', 'O', 7, 'dec', 'Approve?', { w: 120 }],
    ['eo', 'O', 7, 'end', '', { dx: 102 }],
    ['ok', 'S', 8, 'act', 'Status → **Approved**'],
    ['ord', 'M', 9, 'act', 'Mark **Ordered** from the supplier (Manager, Director)'],
    ['rc', 'R', 10, 'act', 'Goods arrive: press **Receive**; enter quantity and price'],
    ['sr', 'S', 11, 'act', 'Add to **Stock**; add the cost to the job; save the price in **Supplier Prices**'],
    ['e1', 'S', 12, 'end'],
    ['n1', 'M', 11.4, 'note', 'The requester or a Manager can cancel a pending or approved request. Requests are never deleted.'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'd2', { exit: 'r' }],
    ['d2', 'ok', { label: '[yes] automatic', exit: 'l', entry: 'l', via: 'S:l+9', ldy: -2 }],
    ['d2', 'd3', { label: '[no]' }],
    ['d3', 'm1', { label: '[yes]', exit: 'r', entry: 'l' }],
    ['d3', 'o1', { label: '[no]' }],
    ['m1', 'md'],
    ['md', 'em', { label: '[no]', exit: 'r', entry: 'l' }],
    ['md', 'ok', { label: '[yes]', exit: 'b', entry: 'r' }],
    ['o1', 'od'],
    ['od', 'eo', { label: '[no]', exit: 'r', entry: 'l' }],
    ['od', 'ok', { label: '[yes]', exit: 'b', entry: 'r' }],
    ['ok', 'ord', { bend: 'src' }], ['ord', 'rc'], ['rc', 'sr', { exit: 'r' }], ['sr', 'e1'],
  ],
},
{
  id: '07-change-limits', title: 'Change the purchase limits',
  tabs: ['Purchase Requests'],
  summary: 'The Director changes all three limits. A Manager changes the two for the roles below them, never their own.',
  lanes: [{ key: 'U', name: 'Director or Manager' }, APP, { key: 'D', name: 'Database rules', sub: 'Firebase' }],
  nodes: [
    ['s0', 'U', 0, 'start'],
    ['a1', 'U', 1, 'act', '**Purchase Requests**: press **Change limits**'],
    ['a2', 'S', 2, 'act', 'Open the form. Director: all three limits. Manager: the **Manager limit** is locked'],
    ['a3', 'U', 3, 'act', 'Type the new limits; press **Save**'],
    ['d1', 'S', 4, 'dec', 'Numbers ≥ 0 and auto-approve below the Manager limit?'],
    ['a4', 'S', 5, 'act', 'If a Manager: keep the stored Manager limit'],
    ['d2', 'D', 6, 'dec', 'Director, or a Manager who kept the Manager limit?', { w: 190 }],
    ['a5', 'S', 7, 'act', 'Show “permission denied”; nothing changes'],
    ['e1', 'S', 8, 'end'],
    ['a6', 'D', 8, 'act', 'Save **purchaseLimits** with who changed them and when'],
    ['a7', 'S', 9, 'act', 'Every open app updates; new requests use the new limits'],
    ['e2', 'S', 10, 'end'],
    ['n1', 'U', 6.4, 'note', 'The app checks the numbers; the database rules check who may change what. Rules are published by hand in the Firebase Console.'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'a2', { exit: 'r' }], ['a2', 'a3'], ['a3', 'd1'],
    ['d1', 'a3', { label: '[no] show why', exit: 'l', entry: 'l', via: 'U:l+8' }],
    ['d1', 'a4', { label: '[yes]' }], ['a4', 'd2', { exit: 'r' }],
    ['d2', 'a5', { label: '[no]', exit: 'l' }], ['a5', 'e1'],
    ['d2', 'a6', { label: '[yes]' }], ['a6', 'a7'], ['a7', 'e2'],
  ],
},
{
  id: '08-monthly-report', title: 'Monthly report',
  tabs: ['Monthly Report', 'Overview'],
  summary: 'The Director reads one month’s revenue and can email it or save it as a PDF.',
  lw: 300,
  lanes: [{ key: 'M', name: 'Manager or Director' }, APP],
  nodes: [
    ['s0', 'M', 0, 'start'],
    ['a1', 'M', 1, 'act', 'Open **Monthly Report** (early in a month, a notice says last month is ready)'],
    ['a2', 'M', 2, 'act', 'Pick a month'],
    ['a3', 'S', 3, 'act', 'Add up approved bills, invoices and tax invoices of the month (never quotations): revenue, VAT, change from last month, top customers, job costs, purchases'],
    ['d1', 'M', 4.3, 'dec', 'Share it?', { w: 120 }],
    ['e0', 'M', 4.3, 'end', '', { dx: -112 }],
    ['a4', 'S', 4.3, 'act', '**Email this report**: open an email with the summary in the user’s mail app'],
    ['a5', 'S', 5.5, 'act', '**Download PDF**'],
    ['e1', 'S', 6.5, 'end'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'a2'], ['a2', 'a3', { exit: 'r' }], ['a3', 'd1'],
    ['d1', 'a4', { label: '[email]', exit: 'r', entry: 'l' }],
    ['d1', 'a5', { label: '[PDF]' }],
    ['d1', 'e0', { label: '[no]', exit: 'l', entry: 'r' }],
    ['a4', 'e1', { exit: 'r', entry: 'r', via: 'S:r-10' }], ['a5', 'e1'],
  ],
},
{
  id: '09-delete-restore', title: 'Delete and restore (Archive)',
  tabs: ['Archive', 'Bills & Invoices', 'Customers & Products', 'Jobs & Costs', 'Stock'],
  summary: 'Nothing is erased. A deleted record moves to the Archive and can be put back by Undo or by the Director.',
  lanes: [{ key: 'U', name: 'User', sub: 'Sales, Manager, Director' }, APP, { key: 'A', name: 'Director' }],
  nodes: [
    ['s0', 'U', 0, 'start'],
    ['a1', 'U', 1, 'act', 'Press **Delete** on a document, customer, product, job, cost, price or stock item'],
    ['a2', 'S', 2, 'act', 'Move the record to the **Archive** with who, when and why; show **Undo**'],
    ['d1', 'U', 3, 'dec', 'Press Undo?'],
    ['a3', 'S', 4, 'act', 'Put it back where it was'],
    ['e1', 'S', 5, 'end'],
    ['a4', 'A', 6, 'act', '**Archive** tab: find the record (by list or age)'],
    ['d2', 'A', 7, 'dec', 'Restore it?', { w: 130 }],
    ['e2', 'A', 7, 'end', '', { dx: 104 }],
    ['a5', 'S', 8, 'act', 'Put the record back in its list'],
    ['e3', 'S', 9, 'end'],
    ['n1', 'U', 8.2, 'note', 'The Director can also archive old records in one step. Nothing is ever erased.'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'a2', { exit: 'r' }], ['a2', 'd1'],
    ['d1', 'a3', { label: '[yes]', exit: 'r' }], ['a3', 'e1'],
    ['d1', 'a4', { label: '[no]' }], ['a4', 'd2'],
    ['d2', 'a5', { label: '[yes]', exit: 'l' }], ['a5', 'e3'],
    ['d2', 'e2', { label: '[no]', exit: 'r', entry: 'l' }],
  ],
},
{
  id: '10-sign-in', title: 'Sign in and the first page',
  tabs: ['Sign in', 'Overview', 'Bills & Invoices'],
  summary: 'Each role lands on the page for its job, with what is waiting for them at the top.',
  lanes: [{ key: 'U', name: 'User', sub: 'any role' }, APP, { key: 'F', name: 'Firebase', sub: 'Auth and Database' }],
  nodes: [
    ['s0', 'U', 0, 'start'],
    ['a1', 'U', 1, 'act', 'Sign-in page (text size **Aก**, language): type email and password'],
    ['a2', 'F', 2, 'act', 'Check the email and password'],
    ['d1', 'F', 3, 'dec', 'Correct?'],
    ['a3', 'S', 3, 'act', 'Show the error'],
    ['a4', 'F', 4, 'act', 'Read the role from **users/{uid}/role**'],
    ['a5', 'S', 5, 'act', 'Open the role’s home page: Director, Manager → **Overview**; Sales, Technician → **Bills & Invoices**'],
    ['a6', 'U', 6, 'act', 'Start with **Waiting for you**: the items that need this person'],
    ['e1', 'U', 7, 'end'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'a2', { exit: 'r' }], ['a2', 'd1'],
    ['d1', 'a3', { label: '[no]', exit: 'l', entry: 'r' }],
    ['a3', 'a1', { exit: 'l', entry: 'b' }],
    ['d1', 'a4', { label: '[yes]' }], ['a4', 'a5'], ['a5', 'a6'], ['a6', 'e1'],
  ],
},
{
  id: '11-team-roles', title: 'Add a team member',
  tabs: ['Team & Roles'],
  summary: 'The Director (or a Manager, for Sales and Technician only) creates a sign-in account with a role.',
  lanes: [{ key: 'A', name: 'Director or Manager' }, APP, { key: 'F', name: 'Firebase', sub: 'Auth and Database' }],
  nodes: [
    ['s0', 'A', 0, 'start'],
    ['a1', 'A', 1, 'act', '**Team & Roles**: enter name, email, password and role'],
    ['d1', 'S', 2, 'dec', 'All filled in, password ≥ 6 characters?'],
    ['a2', 'F', 3, 'act', 'Create the sign-in account'],
    ['a3', 'F', 4, 'act', 'Save name, email and role in **users/{uid}**'],
    ['a4', 'S', 5, 'act', 'Show “User created”; the team list updates'],
    ['a5', 'A', 6, 'act', 'Give the email and password to the new user'],
    ['e1', 'A', 7, 'end'],
    ['n1', 'A', 3.4, 'note', 'A Manager can create only Sales and Technician accounts.'],
    ['n2', 'F', 6, 'note', 'To take someone out: the Director presses **Remove access**. They are signed out, their documents stay, and **Restore access** undoes it.'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'd1', { exit: 'r' }],
    ['d1', 'a1', { label: '[no] show why', exit: 'l', entry: 'l', via: 'A:l+8' }],
    ['d1', 'a2', { label: '[yes]' }], ['a2', 'a3'], ['a3', 'a4'], ['a4', 'a5'], ['a5', 'e1'],
  ],
},
{
  id: '12-customers-products', title: 'Customer and product lists',
  tabs: ['Customers & Products', 'New Document'],
  summary: 'Saved customers and products fill in a new document, so names, tax IDs and prices are typed once.',
  lw: 300,
  lanes: [{ key: 'A', name: 'Sales', sub: 'also Manager, Director' }, APP],
  nodes: [
    ['s0', 'A', 0, 'start'],
    ['a1', 'A', 1, 'act', '**Customers & Products**: **Add customer** (person or company) or **Add product**'],
    ['d1', 'S', 2, 'dec', 'Required fields filled? (a company needs its tax ID)'],
    ['a2', 'S', 3, 'act', 'Save the customer or product'],
    ['a3', 'A', 4, 'act', '**New Document**: start typing a customer or item name'],
    ['a4', 'S', 5, 'act', 'Fill in email, address, tax ID, or the item’s description and price'],
    ['e1', 'S', 6, 'end'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'd1', { exit: 'r' }],
    ['d1', 'a1', { label: '[no] the form says what is missing', exit: 'l', entry: 'b' }],
    ['d1', 'a2', { label: '[yes]' }], ['a2', 'a3'], ['a3', 'a4', { exit: 'r' }], ['a4', 'e1'],
  ],
},
{
  id: '13-supplier-prices', title: 'Supplier prices',
  tabs: ['Supplier Prices', 'Purchase Requests'],
  summary: 'Prices paid to each supplier are kept so the cheapest source is easy to find and is used for new requests.',
  lw: 300,
  lanes: [{ key: 'M', name: 'Staff', sub: 'Technician, Manager, Director' }, APP],
  nodes: [
    ['s0', 'M', 0, 'start'],
    ['a1', 'M', 1, 'act', '**Supplier Prices**: add a price (material, supplier, price per unit)'],
    ['n1', 'M', 2.4, 'note', 'Receiving a purchase request also adds its price here (diagram 6).'],
    ['d1', 'S', 2, 'dec', 'Material, supplier and a price above 0?'],
    ['a2', 'S', 3, 'act', 'Save the price with its date'],
    ['a3', 'S', 4, 'act', 'Mark the **Cheapest** supplier for each material'],
    ['a4', 'S', 5, 'act', 'New purchase requests suggest the cheapest known supplier'],
    ['e1', 'S', 6, 'end'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'd1', { exit: 'r' }],
    ['d1', 'a1', { label: '[no] message', exit: 'l', entry: 'r', via: 'M:r-10' }],
    ['d1', 'a2', { label: '[yes]' }], ['a2', 'a3'], ['a3', 'a4'], ['a4', 'e1'],
  ],
},
];

// ── Main processes: the simple versions (short steps, no notes) ─────────────
// These are the ones to present. The detailed versions above are kept in detailed/.
const MAIN = [
{
  id: '01-document-approval', title: '1. Document approval',
  tabs: ['New Document', 'Bills & Invoices'],
  summary: 'Sales writes a document. An approver checks it. If it is wrong, Sales fixes it and sends it again.',
  lw: 210, rh: 62, gap: 30, fit: true,
  lanes: [{ key: 'A', name: 'Sales' }, { key: 'S', name: 'SmartLedger' }, { key: 'P', name: 'Approver', sub: 'Technician / Manager' }],
  nodes: [
    ['s0', 'A', 0, 'start'],
    ['a1', 'A', 1, 'act', 'Write document'],
    ['d0', 'S', 2, 'dec', 'Items and dates OK?', { w: 130 }],
    ['a2', 'S', 3, 'act', 'Work out VAT and total; save Draft'],
    ['a3', 'A', 4, 'act', 'Submit'],
    ['a4', 'P', 4, 'act', 'Check document'],
    ['d1', 'P', 5, 'dec', 'Correct?', { w: 110 }],
    ['a5', 'S', 6, 'act', 'Approved: PDF ready'],
    ['a6', 'P', 6, 'act', 'Reject with reason'],
    ['e1', 'S', 7, 'end'],
    ['a7', 'A', 8, 'act', 'Fix and resubmit'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'd0', { exit: 'r' }],
    ['d0', 'a1', { label: '[no] show what to fix', exit: 'l', entry: 'b', ex: true }],
    ['d0', 'a2', { label: '[yes]' }], ['a2', 'a3'], ['a3', 'a4', { exit: 'r', entry: 'l' }], ['a4', 'd1'],
    ['d1', 'a5', { label: '[yes]', exit: 'l' }], ['a5', 'e1'],
    ['d1', 'a6', { label: '[no]' }], ['a6', 'a7'],
    ['a7', 'a4', { exit: 'r', entry: 'r', via: 'P:r-10' }],
  ],
},
{
  id: '02-quotation', title: '2. Quotation and the customer’s answer',
  tabs: ['Bills & Invoices', 'Jobs & Costs'],
  summary: 'An approved quotation is emailed. The customer replies by email; Sales records the answer. Yes opens a job.',
  lw: 210, rh: 62, gap: 30, fit: true,
  lanes: [{ key: 'A', name: 'Sales' }, { key: 'S', name: 'SmartLedger' }, { key: 'C', name: 'Customer', sub: 'by email' }],
  nodes: [
    ['s0', 'A', 0, 'start'],
    ['a0', 'A', 1, 'link', 'Quotation approved (see 1)', { w: 196 }],
    ['a1', 'A', 2, 'act', 'Email to customer'],
    ['d0', 'S', 2, 'dec', 'Customer email?', { w: 130 }],
    ['x1', 'C', 2, 'act', 'Warn: type the address', { ex: true }],
    ['a2', 'S', 3, 'act', 'Send the PDF by email'],
    ['a3', 'C', 3, 'act', 'Read and reply'],
    ['d1', 'C', 4, 'dec', 'Answer?', { w: 110 }],
    ['a4', 'A', 5, 'act', 'Record Accept'],
    ['a5', 'S', 5, 'act', 'Open a job'],
    ['e1', 'S', 6, 'end'],
    ['a6', 'A', 7, 'act', 'Record Decline and reason', { w: 190 }],
    ['e2', 'A', 8, 'end'],
    ['x2', 'C', 8, 'act', 'No reply in 30 days: Expired', { ex: true }],
    ['e3', 'C', 9, 'end', '', { ex: true }],
  ],
  edges: [
    ['s0', 'a0'], ['a0', 'a1'], ['a1', 'd0', { exit: 'r', entry: 'l' }],
    ['d0', 'a2', { label: '[yes]' }],
    ['d0', 'x1', { label: '[no]', exit: 'r', entry: 'l', ex: true }], ['x1', 'a3', { ex: true }],
    ['a2', 'a3', { exit: 'r', entry: 'l' }], ['a3', 'd1'],
    ['d1', 'a4', { label: '[accept]', exit: 'l' }], ['a4', 'a5', { exit: 'r', entry: 'l' }], ['a5', 'e1'],
    ['d1', 'a6', { label: '[decline]' }], ['a6', 'e2'],
    ['d1', 'x2', { label: '[no reply]', exit: 'r', entry: 'r', via: 'C:r-8', ex: true, ldy: 26, ldx: 8 }], ['x2', 'e3', { ex: true }],
  ],
},
{
  id: '03-job-to-invoice', title: '3. Job to invoice',
  tabs: ['Jobs & Costs', 'Stock', 'Bills & Invoices'],
  summary: 'The technician does the work and records what it cost. When it is finished, the job becomes an invoice.',
  lw: 210, rh: 62, gap: 30, fit: true,
  lanes: [{ key: 'O', name: 'Sales / Manager' }, { key: 'T', name: 'Technician' }, { key: 'S', name: 'SmartLedger' }],
  nodes: [
    ['s0', 'O', 0, 'start'],
    ['a1', 'O', 1, 'act', 'Start job'],
    ['a2', 'T', 2, 'act', 'Do the work'],
    ['a3', 'T', 3, 'act', 'Add costs and materials'],
    ['d0', 'S', 4, 'dec', 'Amount OK and enough stock?', { w: 150 }],
    ['a4', 'S', 5, 'act', 'Show profit'],
    ['d1', 'T', 6, 'dec', 'Finished?', { w: 110 }],
    ['a5', 'O', 7, 'act', 'Convert to invoice'],
    ['a6', 'S', 7, 'act', 'Create draft invoice'],
    ['a7', 'O', 8, 'link', 'Approve invoice (see 1)', { w: 196 }],
    ['e1', 'O', 9, 'end'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'a2'], ['a2', 'a3'], ['a3', 'd0', { exit: 'r' }],
    ['d0', 'a3', { label: '[no] refused', exit: 'l', entry: 'b', ex: true }],
    ['d0', 'a4', { label: '[yes]' }], ['a4', 'd1'],
    ['d1', 'a2', { label: '[no]', exit: 'l', entry: 'l', via: 'T:l+10' }],
    ['d1', 'a5', { label: '[yes]' }], ['a5', 'a6', { exit: 'r', entry: 'l' }], ['a6', 'a7'], ['a7', 'e1'],
  ],
},
{
  id: '04-stock', title: '4. Stock and low-stock alert',
  tabs: ['Stock', 'Purchase Requests'],
  summary: 'Staff record what comes in and goes out. When an item drops to its safety stock, the app asks to buy more.',
  lw: 240, rh: 62, gap: 30, fit: true,
  lanes: [{ key: 'U', name: 'Technician / Manager' }, { key: 'S', name: 'SmartLedger' }],
  nodes: [
    ['s0', 'U', 0, 'start'],
    ['a1', 'U', 1, 'act', 'Receive, Use or Count'],
    ['d1', 'S', 2, 'dec', 'Quantity OK?', { w: 130 }],
    ['a2', 'S', 3, 'act', 'Update stock'],
    ['d2', 'S', 4, 'dec', 'At safety stock?', { w: 150 }],
    ['e1', 'U', 4, 'end'],
    ['a3', 'S', 5, 'act', 'Warn staff'],
    ['d3', 'S', 6, 'dec', 'Request already open?', { w: 150 }],
    ['e3', 'U', 6, 'end', '', { ex: true }],
    ['a4', 'S', 7, 'link', 'Purchase request (see 5)', { w: 200 }],
    ['e2', 'S', 8, 'end'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'd1', { exit: 'r' }],
    ['d1', 'a1', { label: '[no] more than on hand', exit: 'l', entry: 'b', ex: true }],
    ['d1', 'a2', { label: '[yes]' }], ['a2', 'd2'],
    ['d2', 'e1', { label: '[no]', exit: 'l', entry: 'r' }],
    ['d2', 'a3', { label: '[yes]' }], ['a3', 'd3'],
    ['d3', 'e3', { label: '[yes] no second request', exit: 'l', entry: 'r', ex: true }],
    ['d3', 'a4', { label: '[no]' }], ['a4', 'e2'],
  ],
},
{
  id: '05-purchase-request', title: '5. Purchase request',
  tabs: ['Purchase Requests', 'Stock', 'Supplier Prices'],
  summary: 'Who approves depends on the total (default limits shown; the Director can change them). Received goods go into stock.',
  lw: 200, rh: 62, gap: 30, fit: true,
  lanes: [{ key: 'R', name: 'Technician' }, { key: 'S', name: 'SmartLedger' }, { key: 'M', name: 'Manager' }, { key: 'O', name: 'Director' }],
  nodes: [
    ['s0', 'R', 0, 'start'],
    ['a1', 'R', 1, 'act', 'Request items'],
    ['n1', 'O', 1, 'note', 'Also sent up: no price → Manager adds it; technician over the monthly limit → Manager; Manager’s own request → Director.', { ex: true, w: 186 }],
    ['d1', 'S', 2, 'dec', 'Total?', { w: 100 }],
    ['md', 'M', 2, 'dec', 'Approve?', { w: 104 }],
    ['em', 'M', 2, 'end', '', { dx: 82 }],
    ['od', 'O', 3.4, 'dec', 'Approve?', { w: 104 }],
    ['eo', 'O', 3.4, 'end', '', { dx: 82 }],
    ['ok', 'S', 4.6, 'act', 'Approved'],
    ['a2', 'M', 5.6, 'act', 'Order from supplier'],
    ['a3', 'R', 6.6, 'act', 'Receive goods'],
    ['d2', 'S', 7.6, 'dec', 'Same as ordered?', { w: 130 }],
    ['x1', 'R', 7.6, 'act', 'Enter what really came', { ex: true }],
    ['a4', 'S', 8.6, 'act', 'Add to stock; save price', { w: 186 }],
    ['e1', 'S', 9.6, 'end'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'd1', { exit: 'r' }],
    ['d1', 'ok', { label: '[≤ ฿3,000]', exit: 'l', entry: 'l', via: 'S:l+9' }],
    ['d1', 'md', { label: '[≤ ฿30,000]', exit: 'r', entry: 'l' }],
    ['d1', 'od', { label: '[more]' }],
    ['md', 'em', { label: '[no]', exit: 'r', entry: 'l' }],
    ['md', 'ok', { label: '[yes]', exit: 'b', entry: 'r', ldy: 24 }],
    ['od', 'eo', { label: '[no]', exit: 'r', entry: 'l' }],
    ['od', 'ok', { label: '[yes]', exit: 'b', entry: 'r' }],
    ['ok', 'a2'], ['a2', 'a3'], ['a3', 'd2', { exit: 'r' }],
    ['d2', 'x1', { label: '[no]', exit: 'l', entry: 'r', ex: true }], ['x1', 'a4', { ex: true }],
    ['d2', 'a4', { label: '[yes]' }], ['a4', 'e1'],
  ],
},
{
  id: '06-monthly-report', title: '6. Monthly report',
  tabs: ['Monthly Report'],
  summary: 'The Director sees one month’s sales and can email the summary or save it as a PDF. Quotations are never counted.',
  lw: 250, rh: 62, gap: 30, fit: true,
  lanes: [{ key: 'M', name: 'Director / Manager' }, { key: 'S', name: 'SmartLedger' }],
  nodes: [
    ['s0', 'M', 0, 'start'],
    ['a1', 'M', 1, 'act', 'Open Monthly Report'],
    ['a2', 'M', 2, 'act', 'Pick a month'],
    ['a3', 'S', 2, 'act', 'Add up approved sales'],
    ['d0', 'S', 3, 'dec', 'Any sales?', { w: 120 }],
    ['x1', 'M', 3, 'act', 'Sees “No approved documents”; picks another month', { ex: true, w: 176 }],
    ['a4', 'S', 4, 'act', 'Show revenue, VAT, top customers'],
    ['d1', 'M', 5, 'dec', 'Share?', { w: 110 }],
    ['e0', 'M', 5, 'end', '', { dx: -95 }],
    ['a5', 'S', 5, 'act', 'Open email draft'],
    ['a6', 'S', 6, 'act', 'Download PDF'],
    ['e1', 'S', 7, 'end'],
  ],
  edges: [
    ['s0', 'a1'], ['a1', 'a2'], ['a2', 'a3', { exit: 'r', entry: 'l' }], ['a3', 'd0'],
    ['d0', 'x1', { label: '[no]', exit: 'l', entry: 'r', ex: true }],
    ['x1', 'a2', { exit: 'l', entry: 'l', via: 'M:l+12', ex: true }],
    ['d0', 'a4', { label: '[yes]' }], ['a4', 'd1'],
    ['d1', 'a5', { label: '[email]', exit: 'r', entry: 'l' }],
    ['d1', 'a6', { label: '[PDF]' }],
    ['d1', 'e0', { label: '[no]', exit: 'l', entry: 'r' }],
    ['a5', 'e1', { exit: 'r', entry: 'r', via: 'S:r-10' }], ['a6', 'e1'],
  ],
},
];

const DIAGRAMS = MAIN;   // what index.html shows first

// ── Renderer ───────────────────────────────────────────────────
const FONT = "'Segoe UI', 'Leelawadee UI', Tahoma, Arial, sans-serif";
const C = { ex: '#B45309', exFill: '#FFF4E5', ink: '#1F2937', line: '#374151', muted: '#5B6472', laneA: '#F6F7F9', laneB: '#FFFFFF', app: '#EEF3FB', head: '#1F2937', border: '#8C95A3', note: '#FFF9E6', noteLine: '#B79A3B' };
const RH = 88, HEAD = 50, M = 16;

let measureCtx;
function textWidth(s, size, bold) {
  measureCtx = measureCtx || document.createElement('canvas').getContext('2d');
  measureCtx.font = `${bold ? 700 : 400} ${size}px ${FONT}`;
  return measureCtx.measureText(s).width;
}
// "**Bills & Invoices**: press" → words with a bold flag, wrapped to maxW.
function wrapRich(text, maxW, size) {
  const words = [];
  String(text).split(/(\*\*[^*]+\*\*)/).filter(Boolean).forEach(part => {
    const bold = part.startsWith('**');
    const t = bold ? part.slice(2, -2) : part;
    t.split(/(\s+)/).forEach(w => { if (w && !/^\s+$/.test(w)) words.push({ w, bold, glue: false }); else if (w) words.push({ space: true }); });
  });
  // words that touch punctuation (no space between) stay together
  const toks = []; let cur = null;
  words.forEach(x => { if (x.space) { cur = null; return; } if (cur) cur.parts.push(x); else { cur = { parts: [x] }; toks.push(cur); } });
  const space = textWidth(' ', size, false);
  const lines = []; let line = [], lw = 0;
  toks.forEach(tk => {
    const w = tk.parts.reduce((s, p) => s + textWidth(p.w, size, p.bold), 0);
    if (line.length && lw + space + w > maxW) { lines.push(line); line = []; lw = 0; }
    lw += (line.length ? space : 0) + w; line.push(tk);
  });
  if (line.length) lines.push(line);
  return lines;
}
const xmlEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function richLine(line) {
  return line.map((tk, i) => (i ? ' ' : '') + tk.parts.map(p => p.bold ? `<tspan font-weight="700">${xmlEsc(p.w)}</tspan>` : xmlEsc(p.w)).join('')).join('');
}

function layout(d) {
  const lw = d.lw || 250;
  const laneX = {}; d.lanes.forEach((l, i) => { laneX[l.key] = { left: M + i * lw, right: M + (i + 1) * lw, cx: M + i * lw + lw / 2 }; });
  // Title block height depends on the wrapped subtitle.
  const width = M * 2 + lw * d.lanes.length;
  const tabsText = 'Tabs: ' + d.tabs.map(t => `**${t}** (${TABS[t] || ''})`).join(' · ');
  const subLines = wrapRich(tabsText, width - M * 2, 12.5);
  const sumLines = wrapRich(d.summary, width - M * 2, 12.5);
  const top = M + 26 + (subLines.length + sumLines.length) * 18 + 10;
  const bodyTop = top + HEAD;
  const nodes = {};
  const rh = d.rh || RH;   // row height; compact diagrams use less
  d.nodes.forEach(([id, lane, row, kind, text = '', o = {}]) => {
    if (o.ex && kind !== 'end') text = '⚠ ' + text;   // exception: marked by a symbol, not only by colour
    const L = laneX[lane];
    if (!L) throw new Error(`${d.id}: node ${id} has unknown lane ${lane}`);
    const cx = L.cx + (o.dx || 0), cy = bodyTop + rh * row + rh / 2;
    let w, h, lines = [];
    if (kind === 'start') { w = h = 22; }
    else if (kind === 'end') { w = h = 26; }
    else if (kind === 'dec') {
      w = o.w || 170;
      lines = wrapRich(text, w * 0.56, 12);
      h = Math.max(56, Math.ceil(lines.length * 15 / 0.44));
    } else {
      w = o.w || lw - 44;
      const size = kind === 'note' ? 11.5 : 13;
      lines = wrapRich(text, w - 20, size);
      if (d.fit && !o.w) {   // shrink the box to its text
        const widest = Math.max(...lines.map(l => l.reduce((s, tk, i) => s + (i ? textWidth(' ', size) : 0) + tk.parts.reduce((t, p) => t + textWidth(p.w, size, p.bold), 0), 0)));
        w = Math.max(96, Math.ceil(widest) + 28);
      }
      h = Math.max(kind === 'note' ? 30 : 40, lines.length * (kind === 'note' ? 15 : 17) + 16);
    }
    nodes[id] = { id, lane, kind, row, cx, cy, w, h, lines, ex: !!o.ex };
  });
  // Push rows down where tall shapes would leave too little room for the arrows between them.
  const GAP = d.gap || 46;
  const shapes = Object.values(nodes).filter(n => n.kind !== 'note');
  const rows = [...new Set(shapes.map(n => n.row))].sort((a, b) => a - b);
  const shift = {}; let offset = 0, prevBottom = -Infinity;
  rows.forEach(r => {
    const inRow = shapes.filter(n => n.row === r);
    const top = Math.min(...inRow.map(n => n.cy + offset - n.h / 2));
    if (top - prevBottom < GAP) offset += GAP - (top - prevBottom);
    shift[r] = offset;
    prevBottom = Math.max(...inRow.map(n => n.cy + offset + n.h / 2));
  });
  const shiftFor = r => { let s = 0; rows.forEach(x => { if (x <= r) s = shift[x]; }); return s; };
  Object.values(nodes).forEach(n => {
    n.cy += shiftFor(n.row);
    Object.assign(n, { left: n.cx - n.w / 2, right: n.cx + n.w / 2, top: n.cy - n.h / 2, bottom: n.cy + n.h / 2 });
  });
  const maxBottom = Math.max(...Object.values(nodes).map(n => n.bottom));
  const legend = d.nodes.some(n => (n[5] || {}).ex) || d.edges.some(e => (e[2] || {}).ex);
  const height = Math.ceil(maxBottom + 24 + M + (legend ? 30 : 0));
  return { lw, laneX, nodes, width, height, top, bodyTop, subLines, sumLines, legend };
}

function anchor(n, side) {
  if (side === 't') return [n.cx, n.top];
  if (side === 'b') return [n.cx, n.bottom];
  if (side === 'l') return [n.left, n.cy];
  return [n.right, n.cy];
}
function viaX(spec, laneX) {
  const m = /^([A-Z]):([lrc])([+-]\d+)?$/.exec(spec);
  const L = laneX[m[1]];
  return (m[2] === 'l' ? L.left : m[2] === 'r' ? L.right : L.cx) + Number(m[3] || 0);
}
function route(e, lay) {
  const [from, to, o = {}] = e;
  const a = lay.nodes[from], b = lay.nodes[to];
  if (!a || !b) throw new Error(`edge ${from} → ${to}: unknown node`);
  const exit = o.exit || 'b', entry = o.entry || 't';
  const [sx, sy] = anchor(a, exit), [ex, ey] = anchor(b, entry);
  const vx = o.via ? viaX(o.via, lay.laneX) : null;
  if (exit === 'b' && entry === 't') {
    if (Math.abs(sx - ex) < 1) return [[sx, sy], [ex, ey]];
    const ym = o.bend === 'src' ? sy + 20 : ey - 22;
    return [[sx, sy], [sx, ym], [ex, ym], [ex, ey]];
  }
  if ((exit === 'l' || exit === 'r') && entry === 't') return [[sx, sy], [ex, sy], [ex, ey]];
  if ((exit === 'l' || exit === 'r') && entry === 'b') return [[sx, sy], [ex, sy], [ex, ey]];
  if ((exit === 'l' || exit === 'r') && (entry === 'l' || entry === 'r')) {
    if (vx == null) return Math.abs(sy - ey) < 1 ? [[sx, sy], [ex, ey]] : [[sx, sy], [ex, sy], [ex, ey]];
    return [[sx, sy], [vx, sy], [vx, ey], [ex, ey]];
  }
  if (exit === 'b' && (entry === 'l' || entry === 'r')) return [[sx, sy], [sx, ey], [ex, ey]];
  throw new Error(`edge ${from} → ${to}: unsupported ${exit}/${entry}`);
}

// Warn when a line passes through a box it does not start or end at.
function checkRoutes(d, lay, routes) {
  const warn = [];
  const hit = (p, q, n) => {
    const pad = 3;
    const [x1, y1] = p, [x2, y2] = q;
    const L = n.left - pad, R = n.right + pad, T = n.top - pad, B = n.bottom + pad;
    if (x1 === x2) return x1 > L && x1 < R && Math.max(y1, y2) > T && Math.min(y1, y2) < B;
    return y1 > T && y1 < B && Math.max(x1, x2) > L && Math.min(x1, x2) < R;
  };
  routes.forEach(({ e, pts }) => {
    Object.values(lay.nodes).forEach(n => {
      if (n.id === e[0] || n.id === e[1]) return;
      for (let i = 0; i < pts.length - 1; i++) if (hit(pts[i], pts[i + 1], n)) { warn.push(`${d.id}: ${e[0]}→${e[1]} crosses ${n.id}`); break; }
    });
  });
  // the last segment must be long enough for the arrow head
  routes.forEach(({ e, pts }) => { const [p, q] = pts.slice(-2); if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 12) warn.push(`${d.id}: ${e[0]}→${e[1]} last segment too short`); });
  return warn;
}

function renderDiagram(d) {
  const lay = layout(d);
  const { nodes, width, height, laneX, top, bodyTop } = lay;
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="${FONT}" role="img" aria-labelledby="t-${d.id}">`);
  out.push(`<title id="t-${d.id}">${xmlEsc(d.title)} — swimlane activity diagram</title>`);
  out.push(`<defs><marker id="arr" viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${C.line}"/></marker><marker id="arrEx" viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${C.ex}"/></marker></defs>`);
  out.push(`<rect width="100%" height="100%" fill="#fff"/>`);
  // title
  out.push(`<text x="${M}" y="${M + 18}" font-size="19" font-weight="700" fill="${C.ink}">${xmlEsc(d.title)}</text>`);
  let ty = M + 18 + 22;
  lay.subLines.forEach(l => { out.push(`<text x="${M}" y="${ty}" font-size="12.5" fill="${C.ink}">${richLine(l)}</text>`); ty += 18; });
  lay.sumLines.forEach(l => { out.push(`<text x="${M}" y="${ty}" font-size="12.5" fill="${C.muted}">${richLine(l)}</text>`); ty += 18; });
  // lanes
  const bodyBottom = height - M - (lay.legend ? 30 : 0);
  d.lanes.forEach((l, i) => {
    const L = laneX[l.key];
    const fill = l === APP || l.key === 'S' ? C.app : i % 2 ? C.laneB : C.laneA;
    out.push(`<rect x="${L.left}" y="${top}" width="${lay.lw}" height="${bodyBottom - top}" fill="${fill}" stroke="${C.border}" stroke-width="1"/>`);
    out.push(`<rect x="${L.left}" y="${top}" width="${lay.lw}" height="${HEAD}" fill="${C.head}" stroke="${C.border}" stroke-width="1"/>`);
    out.push(`<text x="${L.cx}" y="${top + (l.sub ? 22 : 30)}" font-size="14.5" font-weight="700" fill="#fff" text-anchor="middle">${xmlEsc(l.name)}</text>`);
    if (l.sub) out.push(`<text x="${L.cx}" y="${top + 39}" font-size="11.5" fill="#D6DAE0" text-anchor="middle">${xmlEsc(l.sub)}</text>`);
  });
  // edges (under the nodes)
  const routes = d.edges.map(e => ({ e, pts: route(e, lay) }));
  routes.forEach(({ e, pts }) => {
    const ex = (e[2] || {}).ex;
    out.push(`<polyline points="${pts.map(p => p.map(v => Math.round(v * 10) / 10).join(',')).join(' ')}" fill="none" stroke="${ex ? C.ex : C.line}" stroke-width="1.4" stroke-linejoin="round"${ex ? ' stroke-dasharray="6 4"' : ''} marker-end="url(#${ex ? 'arrEx' : 'arr'})"/>`);
  });
  // nodes
  Object.values(nodes).forEach(n => {
    if (n.kind === 'start') { out.push(`<circle cx="${n.cx}" cy="${n.cy}" r="10" fill="${C.ink}"/>`); return; }
    if (n.kind === 'end') { const k = n.ex ? C.ex : C.ink; out.push(`<circle cx="${n.cx}" cy="${n.cy}" r="12" fill="#fff" stroke="${k}" stroke-width="2"/><circle cx="${n.cx}" cy="${n.cy}" r="7" fill="${k}"/>`); return; }
    const stroke = n.ex ? C.ex : C.line, fill = n.ex ? C.exFill : '#fff';
    const size = n.kind === 'dec' ? 12 : n.kind === 'note' ? 11.5 : 13, lh = n.kind === 'dec' ? 15 : n.kind === 'note' ? 15 : 17;
    if (n.kind === 'dec') out.push(`<polygon points="${n.cx},${n.top} ${n.right},${n.cy} ${n.cx},${n.bottom} ${n.left},${n.cy}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`);
    else if (n.kind === 'note') { const f = 10; out.push(`<path d="M${n.left},${n.top} H${n.right - f} L${n.right},${n.top + f} V${n.bottom} H${n.left} Z" fill="${n.ex ? C.exFill : C.note}" stroke="${n.ex ? C.ex : C.noteLine}" stroke-width="1"/><path d="M${n.right - f},${n.top} V${n.top + f} H${n.right}" fill="none" stroke="${n.ex ? C.ex : C.noteLine}" stroke-width="1"/>`); }
    else out.push(`<rect x="${n.left}" y="${n.top}" width="${n.w}" height="${n.h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="1.5"${n.ex ? ' stroke-dasharray="6 4"' : ''}${n.kind === 'link' ? ' stroke-dasharray="5 4"' : ''}/>`);
    const y0 = n.cy - (n.lines.length - 1) * lh / 2 + size * 0.35;
    n.lines.forEach((l, i) => out.push(`<text x="${n.cx}" y="${y0 + i * lh}" font-size="${size}" fill="${n.kind === 'note' ? '#4A4030' : C.ink}" text-anchor="middle"${n.kind === 'note' ? ' font-style="italic"' : ''}>${richLine(l)}</text>`));
  });
  // guard labels, on top with a white halo
  routes.forEach(({ e, pts }) => {
    const o = e[2] || {};
    if (!o.label) return;
    const [p, q] = pts;
    let x, y, anchorTo;
    const short = p[1] === q[1] && Math.abs(q[0] - p[0]) < textWidth(o.label, 11.5) + 24;
    if (short) { x = (p[0] + q[0]) / 2; y = p[1] - 7; anchorTo = 'middle'; }   // short arrow: centre the label over it
    else if (p[1] === q[1]) { const dir = q[0] > p[0] ? 1 : -1; x = p[0] + dir * 7; y = p[1] - 6; anchorTo = dir > 0 ? 'start' : 'end'; }
    else { x = p[0] + 7; y = p[1] + 15; anchorTo = 'start'; }
    x += o.ldx || 0; y += o.ldy || 0;
    out.push(`<text x="${x}" y="${y}" font-size="11.5" fill="${o.ex ? C.ex : C.ink}"${o.ex ? ' font-weight="600"' : ''} text-anchor="${anchorTo}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${xmlEsc(o.label)}</text>`);
  });
  if (lay.legend) {   // key, under the lanes
    const y = height - M - 10, x = M;
    out.push(`<line x1="${x}" y1="${y - 4}" x2="${x + 34}" y2="${y - 4}" stroke="${C.line}" stroke-width="1.4" marker-end="url(#arr)"/>
      <text x="${x + 42}" y="${y}" font-size="11.5" fill="${C.ink}">Normal flow</text>
      <line x1="${x + 130}" y1="${y - 4}" x2="${x + 164}" y2="${y - 4}" stroke="${C.ex}" stroke-width="1.4" stroke-dasharray="6 4" marker-end="url(#arrEx)"/>
      <text x="${x + 172}" y="${y}" font-size="11.5" fill="${C.ex}" font-weight="600">⚠ Exception: the user does something unexpected</text>`);
  }
  out.push('</svg>');
  return { svg: out.join('\n'), width, height, warnings: checkRoutes(d, lay, routes) };
}

if (typeof module !== 'undefined') module.exports = { MAIN, DETAILED, DIAGRAMS, TABS };
