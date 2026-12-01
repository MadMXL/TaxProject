// UT-M: money rules — totals, VAT 7%, rounding to 2 decimals.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './helpers.mjs';

const app = setup();
const totals = (items, vat = true) => app.get(`docTotals(${JSON.stringify(items)}, ${vat})`);

test('UT-M01 subtotal, 7% VAT and total', () => {
  assert.deepEqual(totals([{ qty: 2, price: 1500 }, { qty: 1, price: 250 }]), { subtotal: 3250, tax: 227.5, total: 3477.5 });
});

test('UT-M02 VAT is rounded to 2 decimals before the total', () => {
  // 3 × 33.33 = 99.99; 7% = 6.9993 → 7.00; total 106.99
  assert.deepEqual(totals([{ qty: 3, price: 33.33 }]), { subtotal: 99.99, tax: 7, total: 106.99 });
});

test('UT-M03 no VAT when the box is unticked', () => {
  assert.deepEqual(totals([{ qty: 4, price: 125 }], false), { subtotal: 500, tax: 0, total: 500 });
});

test('UT-M04 floating-point sums do not leak (0.1 + 0.2)', () => {
  assert.deepEqual(totals([{ qty: 1, price: 0.1 }, { qty: 1, price: 0.2 }], false), { subtotal: 0.3, tax: 0, total: 0.3 });
});

test('UT-M05 half-satang values round up (1.005 → 1.01)', () => {
  assert.equal(app.run('round2(1.005)'), 1.01);
  assert.equal(app.run('payR2(2.675)'), 2.68);
});

test('UT-M06 empty or text input does not break the sum', () => {
  assert.deepEqual(totals([]), { subtotal: 0, tax: 0, total: 0 });
  assert.deepEqual(totals([{ qty: '2', price: '10' }, { qty: 'x', price: 5 }]), { subtotal: 20, tax: 1.4, total: 21.4 });
});

test('UT-M07 money is shown with 2 decimals and thousands separators', () => {
  assert.equal(app.run('fmt(1234567.5)'), '1,234,567.50');
  assert.equal(app.run('fmt(null)'), '0.00');
  assert.equal(app.run('fmt("abc")'), '0.00');
});
