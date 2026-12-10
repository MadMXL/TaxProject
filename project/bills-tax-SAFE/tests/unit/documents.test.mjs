// UT-D: document approval workflow and quotations (diagrams 1–3).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup, doc } from './helpers.mjs';

test('UT-D01 submit: draft → pending, with who and when', async () => {
  const app = setup({ role: 'sales', email: 'sales@example.com', data: { quotations: [doc({ status: 'draft' })] } });
  await app.run(`submitForApproval('DOC-1')`);
  const q = app.get('quotations[0]');
  assert.equal(q.status, 'pending');
  assert.equal(q.submittedBy, 'sales@example.com');
  assert.match(q.submittedAt, /^\d{4}-\d\d-\d\dT/);
});

test('UT-D02 approve: pending → approved', async () => {
  const app = setup({ role: 'technician', email: 'tech@example.com', data: { quotations: [doc({ status: 'pending' })] } });
  await app.run(`approveQuotation('DOC-1')`);
  assert.equal(app.get('quotations[0].status'), 'approved');
  assert.equal(app.get('quotations[0].approvedBy'), 'tech@example.com');
});

test('UT-D03 reject keeps the reason', async () => {
  const app = setup({ role: 'manager', data: { quotations: [doc({ status: 'pending' })] } });
  await app.run(`rejectQuotation('DOC-1')`);
  assert.equal(app.get('quotations[0].status'), 'rejected');
  assert.equal(app.get('quotations[0].rejectionReason'), 'Test reason');
});

test('UT-D04 cancelling a dialog changes nothing', async () => {
  const app = setup({ data: { quotations: [doc({ status: 'pending' })] } });
  app.run(`confirmDialog = async () => false`);
  await app.run(`approveQuotation('DOC-1')`);
  await app.run(`rejectQuotation('DOC-1')`);
  assert.equal(app.get('quotations[0].status'), 'pending');
});

test('UT-D05 resubmit: rejected → pending, the old reason is kept', async () => {
  const app = setup({ role: 'sales', data: { quotations: [doc({ status: 'rejected', rejectionReason: 'Wrong price', rejectedBy: 'boss@example.com' })] } });
  await app.run(`fixAndResubmit('DOC-1')`);
  const q = app.get('quotations[0]');
  assert.equal(q.status, 'pending');
  assert.deepEqual([q.previousRejection.reason, q.previousRejection.rejectedBy], ['Wrong price', 'boss@example.com']);
});

test('UT-D06 resubmit does nothing to a document that was not rejected', async () => {
  const app = setup({ role: 'sales', data: { quotations: [doc({ status: 'draft' })] } });
  await app.run(`fixAndResubmit('DOC-1')`);
  assert.equal(app.get('quotations[0].status'), 'draft');
});

test('UT-D07 Sales gets a Resubmit button on a rejected document', () => {
  const app = setup({ role: 'sales' });
  const html = app.run(`getActionButtons(${JSON.stringify(doc({ status: 'rejected' }))})`);
  assert.match(html, /fixAndResubmit\('DOC-1'\)/);
  assert.doesNotMatch(app.run(`getActionButtons(${JSON.stringify(doc({ status: 'draft' }))})`), /fixAndResubmit/);
});

test('UT-D08 only approved bills, invoices and tax invoices count as revenue', () => {
  const app = setup();
  const sale = o => app.run(`isSale(${JSON.stringify(doc(o))})`);
  assert.equal(sale({ docType: 'invoice' }), true);
  assert.equal(sale({ docType: 'tax-invoice' }), true);
  assert.equal(sale({ docType: 'bill' }), true);
  assert.equal(sale({ docType: 'quotation' }), false);
  assert.equal(sale({ status: 'pending' }), false);
  assert.equal(sale({ status: 'rejected' }), false);
});

test('UT-D09 quotation state: waiting, expired, accepted, declined', () => {
  const app = setup();   // today 2026-11-20
  const st = o => app.run(`quoteState(${JSON.stringify(doc({ docType: 'quotation', ...o }))})`);
  assert.equal(st({ date: '2026-11-01' }), 'waiting');                          // valid until 2026-12-01
  assert.equal(st({ date: '2026-10-01' }), 'expired');                          // valid until 2026-10-31
  assert.equal(st({ date: '2026-11-01', validUntil: '2026-11-19' }), 'expired');
  assert.equal(st({ date: '2026-11-01', validUntil: '2026-11-20' }), 'waiting'); // last valid day
  assert.equal(st({ acceptedAt: '2026-11-05T00:00:00Z' }), 'accepted');
  assert.equal(st({ declinedAt: '2026-11-05T00:00:00Z' }), 'declined');
  assert.equal(st({ status: 'pending' }), null);
  assert.equal(app.run(`quoteState(${JSON.stringify(doc())})`), null);          // an invoice
});

test('UT-D10 accepting a quotation opens a job with the same items', async () => {
  const items = [{ name: 'Weld frame', description: '', qty: 2, price: 4500 }, { name: 'Paint', description: 'grey', qty: 1, price: 800 }];
  const app = setup({ role: 'sales', email: 'sales@example.com', data: { quotations: [doc({ docType: 'quotation', items, subtotal: 9800, tax: 686, total: 10486 })] } });
  await app.run(`acceptQuote('DOC-1')`);
  const [q, job] = [app.get('quotations[0]'), app.get('purchaseOrders[0]')];
  assert.equal(job.fromQuotation, 'DOC-1');
  assert.equal(q.jobId, job.id);
  assert.equal(job.status, 'open');
  assert.deepEqual(job.items, items);
  assert.deepEqual([job.subtotal, job.tax, job.total], [9800, 686, 10486]);
  assert.equal(app.run(`quoteState(quotations[0])`), 'accepted');
});

test('UT-D11 a technician cannot answer a quotation', async () => {
  const app = setup({ role: 'technician', data: { quotations: [doc({ docType: 'quotation' })] } });
  await app.run(`acceptQuote('DOC-1')`);
  assert.equal(app.get('purchaseOrders.length'), 0);
});

test('UT-D12 declining needs a reason and opens no job', async () => {
  const app = setup({ role: 'sales', data: { quotations: [doc({ docType: 'quotation' })] } });
  await app.run(`declineQuote('DOC-1')`);
  assert.equal(app.get('quotations[0].declineReason'), 'Test reason');
  assert.equal(app.get('purchaseOrders.length'), 0);
  assert.equal(app.run(`quoteState(quotations[0])`), 'declined');
});

test('UT-D13 a finished job becomes a draft invoice with the customer details', async () => {
  const app = setup({ role: 'sales', data: {
    quotations: [doc({ docType: 'quotation', taxId: '0105551234567', customerEmail: 'buyer@acme.test' })],
    purchaseOrders: [{ id: 'PO20261120001', date: '2026-11-20', customer: 'ACME Co., Ltd.', items: [{ name: 'Service', qty: 1, price: 1000 }],
      subtotal: 1000, tax: 70, total: 1070, status: 'in-progress', fromQuotation: 'DOC-1' }],
  } });
  await app.run(`convertPOToInvoice('PO20261120001')`);
  const inv = app.get('quotations[0]');
  assert.deepEqual([inv.docType, inv.status, inv.fromPO, inv.total], ['invoice', 'draft', 'PO20261120001', 1070]);
  assert.equal(inv.taxId, '0105551234567');
  assert.equal(inv.customerEmail, 'buyer@acme.test');
  assert.equal(app.get('purchaseOrders[0].status'), 'completed');
  assert.equal(app.get('purchaseOrders[0].linkedInvoiceId'), inv.id);
});

test('UT-D14 emailing a quotation with no customer email warns Sales to type the address', () => {
  const app = setup({ role: 'sales', data: { quotations: [doc({ docType: 'quotation', customerEmail: '' })] } });
  app.run(`generatePDF = () => {}`);   // the PDF itself is checked by hand (MT-03)
  app.run(`emailQuote('DOC-1')`);
  const n = app.notes.at(-1);
  assert.equal(n.opts.type, 'warn');
  assert.match(n.opts.detail, /No customer email/);
  assert.ok(app.get('quotations[0].emailedAt'), 'the send is still recorded');
  const withEmail = setup({ role: 'sales', data: { quotations: [doc({ docType: 'quotation', customerEmail: 'buyer@acme.test' })] } });
  withEmail.run(`generatePDF = () => {}`);
  withEmail.run(`emailQuote('DOC-1')`);
  assert.notEqual(withEmail.notes.at(-1).opts.type, 'warn');
});

test('UT-D15 row buttons: same order for every role — main action, View, PDF, the rest, then Reject/Delete', () => {
  const order = (role, o) => {
    const html = setup({ role }).run(`getActionButtons(${JSON.stringify(doc(o))})`);
    return [...html.matchAll(/onclick="(\w+)\(/g)].map(m => m[1]);
  };
  assert.deepEqual(order('sales', { status: 'draft' }), ['submitForApproval', 'viewQuotation', 'generatePDF', 'editQuotation', 'deleteQuotation']);
  assert.deepEqual(order('manager', { status: 'draft' }), ['submitForApproval', 'viewQuotation', 'generatePDF', 'editQuotation', 'deleteQuotation']);
  assert.deepEqual(order('manager', { status: 'pending' }), ['approveQuotation', 'viewQuotation', 'generatePDF', 'editQuotation', 'rejectQuotation', 'deleteQuotation']);
  assert.deepEqual(order('technician', { status: 'pending' }), ['approveQuotation', 'viewQuotation', 'generatePDF', 'rejectQuotation']);
  assert.deepEqual(order('sales', { status: 'rejected' }), ['fixAndResubmit', 'viewQuotation', 'generatePDF', 'editQuotation', 'deleteQuotation']);
});

test('UT-D16 who may approve or reject (list row and document view): Technician, Manager, Admin, only while pending', () => {
  const can = (role, status) => setup({ role }).run(`canDecide(${JSON.stringify(doc({ status }))})`);
  for (const role of ['technician', 'manager', 'admin']) {
    assert.equal(can(role, 'pending'), true, role + ' decides a pending document');
    for (const status of ['draft', 'approved', 'rejected']) assert.equal(can(role, status), false, `${role} · ${status}`);
  }
  assert.equal(can('sales', 'pending'), false, 'Sales never approves');
});

test('UT-D17 deleting a job\'s invoice puts the job back in progress; Undo links them again; a new invoice gets a new number', async () => {
  const app = setup({ role: 'admin', data: {
    purchaseOrders: [{ id: 'PO20261120001', date: '2026-11-20', customer: 'ACME Co., Ltd.', items: [{ name: 'Service', qty: 1, price: 1000 }],
      subtotal: 1000, tax: 70, total: 1070, status: 'in-progress' }],
  } });
  await app.run(`convertPOToInvoice('PO20261120001')`);
  const first = app.get('quotations[0].id');

  app.run(`deleteQuotation('${first}')`);
  assert.equal(app.get('quotations.length'), 0);
  assert.deepEqual([app.get('purchaseOrders[0].status'), app.get('purchaseOrders[0].linkedInvoiceId')], ['in-progress', null]);
  assert.match(app.notes.at(-1).opts.detail, /PO20261120001 is back in progress/);

  app.notes.at(-1).opts.action.onClick();   // Undo
  assert.equal(app.get('quotations[0].id'), first);
  assert.deepEqual([app.get('purchaseOrders[0].status'), app.get('purchaseOrders[0].linkedInvoiceId')], ['completed', first]);

  app.run(`deleteQuotation('${first}')`);
  await app.run(`convertPOToInvoice('PO20261120001')`);
  const second = app.get('quotations[0].id');
  assert.notEqual(second, first, 'the deleted invoice keeps its number');
  assert.equal(app.get('purchaseOrders[0].linkedInvoiceId'), second);
  assert.equal(app.run(`restoreRecord('quotations', '${first}')`), true, 'the old one can still be restored');
  assert.equal(app.get('purchaseOrders[0].linkedInvoiceId'), second, '…without taking the job from the new invoice');
});

test('UT-D18 records from an old seed are put back to the sample details, and copies of the old values too; nothing else changes', () => {
  const OLD = { name: 'Old Co.', email: 'old@old.test', tax: '9-9999-99999-99-9', sup: 'Old Supplier' };
  const app = setup({ data: {
    customers: [{ id: 'CUST001', name: OLD.name, email: OLD.email, phone: '01', address: 'old', taxId: OLD.tax, type: 'company' },
                { id: 'CUST1700000000000', name: 'max', email: 'max@x.test', phone: '', address: '', taxId: '', type: 'individual' }],
    quotations: [doc({ id: 'DOC-2026-0912', customer: OLD.name, customerEmail: OLD.email, taxId: OLD.tax, total: 48150 }),
                 doc({ id: 'QT20261203017', customer: OLD.name, taxId: OLD.tax, total: 999 }),
                 doc({ id: 'QT20261203018', customer: 'max', taxId: '' })],
    stockItems: [{ id: 'STK-001', name: 'x', supplier: OLD.sup, qty: 1, minQty: 0 }],
    materialPrices: [{ id: 'MAT-1', materialName: 'x', supplier: OLD.sup, pricePerUnit: 10 }],
  } });
  const seedCust = app.get('SEED.customers[0]');
  assert.deepEqual(app.get('[...scrubSeedRecords()].sort()'), ['customers', 'materialPrices', 'quotations', 'stockItems']);
  assert.equal(app.get('customers[0].name'), seedCust.name);
  assert.equal(app.get('customers[0].taxId'), seedCust.taxId);
  assert.deepEqual(app.get('quotations.map(q => [q.customer, q.taxId, q.total])'),
    [[seedCust.name, seedCust.taxId, 48150], [seedCust.name, seedCust.taxId, 999], ['max', '', 1070]], 'copies swapped, amounts kept, other customers untouched');
  assert.equal(app.get('customers[1].name'), 'max');
  assert.equal(app.get('materialPrices[0].supplier'), app.get('SEED.stockItems[0].supplier'));
  assert.deepEqual(app.get('[...scrubSeedRecords()]'), [], 'a second run changes nothing');
  assert.ok(!JSON.stringify(app.get('[quotations, customers, stockItems, materialPrices]')).includes('Old'), 'no old value is left');
});
