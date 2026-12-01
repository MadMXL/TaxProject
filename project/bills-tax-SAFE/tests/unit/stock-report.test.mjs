// UT-S: stock rules (diagram 5).  UT-MR: monthly report (diagram 8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup, doc } from './helpers.mjs';

const s = (qty, minQty = 4) => ({ id: 'S' + qty, name: 'Item ' + qty, unit: 'pc', qty, minQty });

test('UT-S01 stock state at the safety-stock edge', () => {
  const app = setup();
  const st = (q, m) => app.run(`stockState(${JSON.stringify(s(q, m))})`);
  assert.equal(st(5, 4), 'ok');
  assert.equal(st(4, 4), 'low');     // at the safety stock counts as low
  assert.equal(st(0.5, 4), 'low');
  assert.equal(st(0, 4), 'out');
  assert.equal(st(-1, 4), 'out');
});

test('UT-S02 alerts list out-of-stock first, then the emptiest', () => {
  const app = setup({ data: { stockItems: [s(3, 4), s(9, 4), s(0, 2), s(1, 10)] } });
  assert.deepEqual(app.get('stockAlerts().map(x => x.id)'), ['S0', 'S1', 'S3']);
});

test('UT-S03 receive, use and count', () => {
  const app = setup();
  const mv = (type, qty, on = 6) => app.get(`computeStockMove(${JSON.stringify(s(on))}, '${type}', ${qty})`);
  assert.deepEqual(mv('in', 2.5), { after: 8.5 });
  assert.deepEqual(mv('out', 6), { after: 0 });
  assert.deepEqual(mv('count', 0), { after: 0 });           // a count of zero is allowed
  assert.deepEqual(mv('count', 3.333), { after: 3.33 });
  assert.ok(mv('out', 6.01).error, 'cannot use more than on hand');
  assert.ok(mv('in', 0).error, 'receive needs a quantity');
  assert.ok(mv('in', -2).error, 'no negative quantity');
  assert.ok(mv('in', NaN).error, 'no empty quantity');
});

test('UT-S04 who may change stock', () => {
  for (const [role, move, edit] of [['sales', false, false], ['technician', true, false], ['manager', true, true], ['admin', true, true]]) {
    const app = setup({ role });
    assert.deepEqual([app.run('canMoveStock()'), app.run('canEditStock()')], [move, edit], role);
  }
});

test('UT-MR01 a month: approved sales only, quotations never', () => {
  const app = setup({ data: { quotations: [
    doc({ id: 'I1', date: '2026-11-03', customer: 'A', total: 1070, subtotal: 1000, tax: 70 }),
    doc({ id: 'I2', date: '2026-11-09', customer: 'B', total: 3210, subtotal: 3000, tax: 210, docType: 'tax-invoice' }),
    doc({ id: 'B1', date: '2026-11-15', customer: 'A', total: 535, subtotal: 500, tax: 35, docType: 'bill' }),
    doc({ id: 'Q1', date: '2026-11-04', customer: 'A', total: 99999, docType: 'quotation' }),
    doc({ id: 'P1', date: '2026-11-05', customer: 'C', total: 2000, status: 'pending' }),
    doc({ id: 'R1', date: '2026-11-06', customer: 'C', total: 5000, status: 'rejected' }),
    doc({ id: 'O1', date: '2026-10-30', customer: 'A', total: 7000 }),
  ] } });
  const m = app.get(`monthStats('2026-11')`);
  assert.deepEqual([m.revenue, m.net, m.vat, m.count], [4815, 4500, 315, 3]);
  assert.deepEqual([m.pendingCount, m.pendingTotal], [1, 2000]);
  assert.deepEqual(m.customersTop.map(c => [c.name, c.total]), [['B', 3210], ['A', 1605]]);
  assert.equal(Math.round(m.customersTop[0].share * 1000) / 1000, 0.667);
});

test('UT-MR02 month arithmetic and change from last month', () => {
  const app = setup();
  assert.equal(app.run(`shiftMonth('2026-01', -1)`), '2025-12');
  assert.equal(app.run(`shiftMonth('2026-12', 1)`), '2027-01');
  assert.deepEqual(app.get(`delta(110, 100)`), { pct: 10, dir: 'up', text: '+10%' });
  assert.deepEqual(app.get(`delta(75, 100)`), { pct: -25, dir: 'down', text: '−25%' });
  assert.equal(app.run(`delta(5, 0)`), null);     // nothing to compare with
});

test('UT-MR03 revenue chart: the last 6 calendar months, empty months kept as 0', () => {
  const app = setup({ today: '2026-12-01' });
  const docs = [doc({ date: '2026-09-05', total: 1000 }), doc({ date: '2026-09-20', total: 500.5 }), doc({ date: '2026-07-01', total: 200 }), doc({ date: '2026-03-01', total: 9999 })];
  const m = app.get(`revenueByMonth(${JSON.stringify(docs)})`);
  assert.deepEqual(m.map(x => x.ym), ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'], 'ends this month, no gaps');
  assert.deepEqual(m.map(x => x.value), [200, 0, 1500.5, 0, 0, 0]);
  assert.deepEqual(setup({ today: '2026-02-10' }).get(`revenueByMonth([]).map(x => x.ym)`), ['2025-09', '2025-10', '2025-11', '2025-12', '2026-01', '2026-02'], 'across the new year');
});
