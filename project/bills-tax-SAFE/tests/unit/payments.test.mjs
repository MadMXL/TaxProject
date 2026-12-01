// UT-P: money owed and received (diagram 4). Today is fixed at 2026-11-20.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup, doc } from './helpers.mjs';

const pay = (amount, wht = 0, date = '2026-11-10', more = {}) => ({ id: 'PAY-' + amount + date, date, amount, wht, ...more });

test('UT-P01 dates: add days across month and year ends, count days', () => {
  const app = setup();
  assert.equal(app.run(`addDaysISO('2026-01-31', 30)`), '2026-03-02');
  assert.equal(app.run(`addDaysISO('2026-12-15', 30)`), '2027-01-14');
  assert.equal(app.run(`addDaysISO('2028-02-28', 1)`), '2028-02-29');   // leap year
  assert.equal(app.run(`daysFrom('2026-10-31', '2026-11-20')`), 20);
});

test('UT-P02 due date is the document date + 30 days unless set', () => {
  const app = setup();
  assert.equal(app.run(`dueDateOf(${JSON.stringify(doc())})`), '2026-12-01');
  assert.equal(app.run(`dueDateOf(${JSON.stringify(doc({ dueDate: '2026-11-15' }))})`), '2026-11-15');
});

test('UT-P03 only approved invoices and tax invoices are tracked', () => {
  const app = setup();
  const tracked = o => app.run(`payState(${JSON.stringify(doc(o))}) !== null`);
  assert.equal(tracked({}), true);
  assert.equal(tracked({ docType: 'tax-invoice' }), true);
  assert.equal(tracked({ docType: 'bill' }), false);
  assert.equal(tracked({ docType: 'quotation' }), false);
  assert.equal(tracked({ status: 'pending' }), false);
});

test('UT-P04 unpaid → part paid → paid; tax withheld counts as paid', () => {
  const app = setup();
  const st = pays => app.get(`payState(${JSON.stringify(doc({ payments: pays }))})`);
  assert.deepEqual((({ state, paid, balance }) => ({ state, paid, balance }))(st([])), { state: 'unpaid', paid: 0, balance: 1070 });
  assert.deepEqual((({ state, balance }) => ({ state, balance }))(st([pay(500)])), { state: 'partial', balance: 570 });
  assert.deepEqual((({ state, balance }) => ({ state, balance }))(st([pay(500), pay(540, 30)])), { state: 'paid', balance: 0 });
});

test('UT-P05 a voided payment no longer counts', () => {
  const app = setup();
  const s = app.get(`payState(${JSON.stringify(doc({ payments: [pay(1070, 0, '2026-11-10', { voidedAt: '2026-11-11T00:00:00Z' })] }))})`);
  assert.equal(s.state, 'unpaid');
  assert.equal(s.balance, 1070);
});

test('UT-P06 payments stored as an object (Firebase sparse array) still add up', () => {
  const app = setup();
  const s = app.get(`payState(${JSON.stringify(doc({ payments: { 0: pay(300), 2: pay(200) } }))})`);
  assert.equal(s.paid, 500);
});

test('UT-P07 overdue only after the due date, counted in days', () => {
  const app = setup();
  const late = o => app.get(`payState(${JSON.stringify(doc(o))})`);
  assert.deepEqual([late({ dueDate: '2026-11-20' }).overdue, late({ dueDate: '2026-11-20' }).lateDays], [false, 0]);   // due today
  assert.deepEqual([late({ dueDate: '2026-11-19' }).overdue, late({ dueDate: '2026-11-19' }).lateDays], [true, 1]);
  assert.equal(late({ dueDate: '2026-11-01', payments: [pay(1070)] }).overdue, false);                              // paid is never late
});

test('UT-P08 receivables: most overdue first; summary totals', () => {
  const app = setup({ data: { quotations: [
    doc({ id: 'A', dueDate: '2026-11-18' }), doc({ id: 'B', dueDate: '2026-11-01', total: 2000 }),
    doc({ id: 'C', dueDate: '2026-12-30' }), doc({ id: 'D', payments: [pay(1070)] }),
  ] } });
  assert.deepEqual(app.get(`receivables().map(x => x.q.id)`), ['B', 'A', 'C']);
  assert.deepEqual(app.get(`owedSummary()`), { count: 3, total: 4140, lateCount: 2, lateTotal: 3070 });
});

test('UT-P09 money received in a month: payments plus approved bills of that month', () => {
  const app = setup({ data: { quotations: [
    doc({ id: 'BILL', docType: 'bill', date: '2026-11-05', total: 500 }),
    doc({ id: 'BILL-OCT', docType: 'bill', date: '2026-10-05', total: 999 }),
    doc({ id: 'INV', payments: [pay(500, 30, '2026-11-10'), pay(100, 0, '2026-10-30'), pay(50, 0, '2026-11-12', { voidedAt: 'x' })] }),
  ] } });
  assert.deepEqual(app.get(`moneyReceived('2026-11')`), { cash: 1000, wht: 30 });
});

test('UT-P10 who may record and void payments', () => {
  for (const [role, rec, vo] of [['sales', true, false], ['technician', false, false], ['manager', true, true], ['admin', true, true]]) {
    const app = setup({ role });
    assert.deepEqual([app.run('canRecordPayment()'), app.run('canVoidPayment()')], [rec, vo], role);
  }
});
