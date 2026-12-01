// UT-R: purchase requests and limits (diagrams 5–7). Default limits: auto ≤ 3,000; Manager ≤ 30,000; technician 10,000 a month.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './helpers.mjs';

const pr = (over = {}) => ({ id: 'PR-2026-0001', date: '2026-11-10', itemId: 'STK-1', itemName: 'Cable', unit: 'roll', qty: 1,
  supplier: 'Shop', unitPrice: 1000, total: 1000, status: 'pending', approvalLevel: 'manager', requestedBy: 'tech@example.com', ...over });
const item = (over = {}) => ({ id: 'STK-1', name: 'Cable THW 2.5', unit: 'roll', qty: 2, minQty: 4, maxQty: 10, supplier: 'Usual shop', unitCost: 900, ...over });

test('UT-R01 who approves, by total (limit edges)', () => {
  const app = setup({ role: 'manager' });
  const lvl = t => app.run(`approvalFor(${t}, 'm@example.com', 'manager').level`);
  assert.equal(lvl(0), 'manager');            // no price yet
  assert.equal(app.run(`approvalFor(0,'x','manager').reason`), 'noPrice');
  assert.equal(lvl(3000), 'auto');
  assert.equal(lvl(3000.01), 'manager');
  assert.equal(lvl(30000), 'manager');
  assert.equal(lvl(30000.01), 'owner');
});

test('UT-R02 a technician is auto-approved only within the monthly limit', () => {
  const app = setup({ role: 'technician', data: { purchaseRequests: [
    pr({ status: 'approved', total: 6000 }), pr({ status: 'received', total: 2000 }),
    pr({ status: 'received', total: 9999, date: '2026-10-15' }),        // last month: not counted
    pr({ status: 'rejected', total: 9999 }), pr({ status: 'approved', total: 9999, requestedBy: 'other@example.com' }),
  ] } });
  assert.equal(app.run(`monthSpent('tech@example.com')`), 8000);
  assert.equal(app.run(`approvalFor(2000, 'tech@example.com', 'technician').level`), 'auto');      // exactly 10,000
  const over = app.get(`approvalFor(2001, 'tech@example.com', 'technician')`);
  assert.deepEqual(over, { level: 'manager', reason: 'monthly' });
});

test('UT-R03 limits: stored record beats the old company copy, which beats the defaults; bad values ignored', () => {
  const app = setup();
  assert.deepEqual(app.get('purchaseLimits()'), { autoApprove: 3000, managerMax: 30000, techMonthly: 10000 });
  app.run(`companyInfo.purchaseLimits = { autoApprove: 2500, managerMax: 25000 }`);
  assert.deepEqual(app.get('purchaseLimits()'), { autoApprove: 2500, managerMax: 25000, techMonthly: 10000 });
  app.run(`purchaseLimitsDoc = { autoApprove: 1000, managerMax: -5, techMonthly: 'x' }`);
  assert.deepEqual(app.get('purchaseLimits()'), { autoApprove: 1000, managerMax: 25000, techMonthly: 10000 });
});

test('UT-R04 who may approve a request', () => {
  const mgr = setup({ role: 'manager', email: 'm@example.com' });
  const can = (app, o) => app.run(`canApprove(${JSON.stringify(pr(o))})`);
  assert.equal(can(mgr, {}), true);
  assert.equal(can(mgr, { requestedBy: 'm@example.com' }), false);       // never their own
  assert.equal(can(mgr, { approvalLevel: 'owner' }), false);              // above their limit
  assert.equal(can(mgr, { status: 'approved' }), false);
  const admin = setup({ role: 'admin', email: 'a@example.com' });
  assert.equal(can(admin, { approvalLevel: 'owner', requestedBy: 'a@example.com' }), true);
  for (const role of ['technician', 'sales']) assert.equal(can(setup({ role }), {}), false, role);
});

test('UT-R05 adding the price: within the Manager limit they approve it, above it goes to the Owner', () => {
  const mgr = setup({ role: 'manager' });
  assert.deepEqual(mgr.get(`(({level, approveNow}) => ({level, approveNow}))(pricedOutcome({}, 20000))`), { level: 'manager', approveNow: true });
  assert.deepEqual(mgr.get(`(({level, approveNow}) => ({level, approveNow}))(pricedOutcome({}, 40000))`), { level: 'owner', approveNow: false });
  assert.equal(setup({ role: 'admin' }).run(`pricedOutcome({}, 40000).approveNow`), true);
});

test('UT-R06 quantity to order tops the item up to its full level', () => {
  const app = setup();
  assert.equal(app.run(`suggestedQty(${JSON.stringify(item({ qty: 2, maxQty: 10 }))})`), 8);
  assert.equal(app.run(`suggestedQty(${JSON.stringify(item({ qty: 0, minQty: 3, maxQty: 0 }))})`), 6);   // no full level: 2 × safety stock
  assert.equal(app.run(`suggestedQty(${JSON.stringify(item({ qty: 12, maxQty: 10 }))})`), 1);           // at least 1
  assert.equal(app.run(`suggestedQty(${JSON.stringify(item({ qty: 2.5, maxQty: 10 }))})`), 8);          // whole units
});

test('UT-R07 cheapest recorded supplier, matching names loosely; else the usual supplier', () => {
  const app = setup({ data: { materialPrices: [
    { materialName: 'cable  thw 2.5', supplier: 'A', pricePerUnit: 950 }, { materialName: 'Cable THW 2.5', supplier: 'B', pricePerUnit: 880 },
    { materialName: 'Cable THW 2.5', supplier: 'C', pricePerUnit: 0 }, { materialName: 'Other', supplier: 'D', pricePerUnit: 1 },
  ] } });
  assert.deepEqual(app.get(`supplierQuote(${JSON.stringify(item())})`), { supplier: 'B', unitPrice: 880 });
  assert.deepEqual(app.get(`supplierQuote(${JSON.stringify(item({ name: 'Unknown' }))})`), { supplier: 'Usual shop', unitPrice: 900 });
});

test('UT-R08 request numbers continue within the year', () => {
  const app = setup({ data: { purchaseRequests: [pr({ id: 'PR-2026-0005' }), pr({ id: 'PR-2025-0042' }), pr({ id: 'odd' })] } });
  assert.equal(app.run('nextPRId()'), 'PR-2026-0006');
  assert.equal(setup().run('nextPRId()'), 'PR-2026-0001');
});

test('UT-R09 a small request is approved at once by the system', () => {
  const app = setup({ role: 'technician', email: 'tech@example.com' });
  const p = app.get(`createPurchaseRequest({ item: ${JSON.stringify(item())}, qty: 2, supplier: 'B', unitPrice: 880 })`);
  assert.deepEqual([p.total, p.approvalLevel, p.status, p.approvedBy, p.requestedBy], [1760, 'auto', 'approved', 'system', 'tech@example.com']);
  const big = app.get(`createPurchaseRequest({ item: ${JSON.stringify(item())}, qty: 40, supplier: 'B', unitPrice: 880 })`);
  assert.deepEqual([big.total, big.approvalLevel, big.status], [35200, 'owner', 'pending']);
});

test('UT-R10 low stock makes one automatic request, never two', () => {
  const app = setup({ data: { stockItems: [item()] } });
  const first = app.get(`autoRequestFor(stockItems[0])`);
  assert.deepEqual([first.source, first.requestedBy, first.qty], ['auto', 'system', 8]);
  assert.equal(app.run(`autoRequestFor(stockItems[0])`), null);
  assert.equal(app.get('purchaseRequests.length'), 1);
});

test('UT-R11 only Admin and Manager may change limits; only Admin the Manager limit', () => {
  for (const [role, edit, ceiling] of [['admin', true, true], ['manager', true, false], ['technician', false, false], ['sales', false, false]]) {
    const app = setup({ role });
    assert.deepEqual([app.run('canEditLimits()'), app.run('canEditCeiling()')], [edit, ceiling], role);
  }
});
