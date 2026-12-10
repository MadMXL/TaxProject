// UT-A: who may use the app, Remove access / Restore access, and the database rules behind them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadApp } from './load-app.mjs';
import { canRead, canWrite } from './rules.mjs';

const json = (app, code) => JSON.parse(app.run(`JSON.stringify(${code})`));
const USERS = {
  dir: { name: 'Dir', role: 'admin' }, dir2: { name: 'Dir Two', role: 'admin' }, mgr: { name: 'Mgr', role: 'manager' },
  sal: { name: 'Sal', role: 'sales' }, tec: { name: 'Tec', role: 'technician' },
  out: { name: 'Out', removedRole: 'sales', removedAt: '2026-12-10T03:00:00.000Z', removedBy: 'dir@example.com' },
};
const DB = { users: USERS, quotations: [{ id: 'DOC-1' }], customers: [{ id: 'C1' }], userPhotos: { out: 'x' } };
const LISTS = ['quotations', 'purchaseOrders', 'poCosts', 'materialPrices', 'customers', 'products', 'stockItems', 'stockMoves', 'purchaseRequests',
  'archive', 'companyInfo', 'purchaseLimits', 'stockImages', 'users', 'userPhotos'];

test('UT-A01 only an account with one of the four roles has access', () => {
  const app = loadApp();
  for (const r of ['admin', 'manager', 'sales', 'technician']) assert.equal(app.run(`hasAccess({ role: '${r}' })`), true, r);
  for (const r of ['null', '{}', `{ name: 'No role' }`, `{ role: 'boss' }`, JSON.stringify(USERS.out)]) assert.equal(app.run(`hasAccess(${r})`), false, r);
});

test('UT-A02 removing keeps the old role, who and when; restoring puts the role back', () => {
  const app = loadApp();
  const gone = json(app, `removedRecord({ name: 'Tec', role: 'technician' }, 'dir@example.com')`);
  assert.deepEqual([gone.role, gone.removedRole, gone.removedBy], [null, 'technician', 'dir@example.com']);
  assert.ok(!Number.isNaN(Date.parse(gone.removedAt)));
  assert.deepEqual(json(app, `restoredRecord(${JSON.stringify(gone)})`), { role: 'technician', removedRole: null, removedAt: null, removedBy: null });
});

test('UT-A03 losing access clears the copy of the data on the device, not the display settings', () => {
  const app = loadApp();
  for (const k of ['quotations', 'customers', 'archive', 'userPhoto:u1']) app.local.setItem(k, 'x');
  for (const k of ['appLang', 'appMode', 'a11y', 'a11y:u1']) app.local.setItem(k, 'keep');
  app.run('clearLocalData()');
  for (const k of ['quotations', 'customers', 'archive', 'userPhoto:u1']) assert.equal(app.local.getItem(k), null, k);
  for (const k of ['appLang', 'appMode', 'a11y', 'a11y:u1']) assert.equal(app.local.getItem(k), 'keep', k);
  assert.equal(app.session.getItem('userRole'), null);
});

test('UT-A04 team table: the Director can remove or restore others, never themselves; a Manager sees neither button', () => {
  const app = loadApp();
  const row = (uid, mgr = false) => app.run(`userRow('${uid}', ${JSON.stringify(USERS[uid])}, { me: 'dir', isManager: ${mgr} })`);
  assert.match(row('sal'), /adminRemoveAccess/);
  assert.match(row('out'), /adminRestoreAccess/); assert.match(row('out'), /No access/); assert.match(row('out'), /dir@example\.com/);
  assert.doesNotMatch(row('out'), /adminSaveRole/);
  assert.doesNotMatch(row('dir'), /adminRemoveAccess/);
  for (const u of ['sal', 'out']) assert.doesNotMatch(row(u, true), /adminRemoveAccess|adminRestoreAccess/);
  assert.match(app.run(`userRow('x', { name: '<img src=x>', role: 'sales' }, { me: 'dir' })`), /&lt;img/);
});

test('UT-A05 rules: without a role nothing can be read or written, except reading your own record', () => {
  for (const uid of ['out', 'never-added', null]) {
    for (const l of LISTS) assert.equal(canRead(DB, uid, l), false, `${uid} reads ${l}`);
    for (const l of ['quotations', 'customers', 'products', 'stockItems', 'companyInfo']) assert.equal(canWrite(DB, uid, l, [{ id: 'X' }]), false, `${uid} writes ${l}`);
    assert.equal(canWrite(DB, uid, 'archive/customers/C1', { id: 'C1' }), false);
  }
  assert.equal(canRead(DB, 'out', 'users/out'), true);
  assert.equal(canRead(DB, 'out', 'users/dir'), false);
  assert.equal(canWrite(DB, 'out', 'users/out/role', 'sales'), false, 'cannot give themselves a role back');
  assert.equal(canWrite(DB, 'out', 'userPhotos/out', 'x'), false);
});

test('UT-A06 rules: the four roles keep the access they had', () => {
  for (const uid of ['dir', 'mgr', 'sal', 'tec']) {
    for (const l of LISTS.filter(x => x !== 'userPhotos')) assert.equal(canRead(DB, uid, l), true, `${uid} reads ${l}`);
    assert.equal(canWrite(DB, uid, 'quotations', [{ id: 'X' }]), true, uid);
    assert.equal(canWrite(DB, uid, 'archive/customers/C1', { id: 'C1' }), true, uid);
    assert.equal(canWrite(DB, uid, 'userPhotos/' + uid, 'x'), true, uid);
  }
  assert.deepEqual(['dir', 'mgr', 'sal', 'tec'].map(u => canWrite(DB, u, 'stockItems', [])), [true, true, false, true]);
  assert.deepEqual(['dir', 'mgr', 'sal', 'tec'].map(u => canWrite(DB, u, 'companyInfo', { a: 1 })), [true, false, false, false]);
});

test('UT-A07 rules: only the Director removes and restores, and not their own access', () => {
  const app = loadApp();
  const remove = json(app, `removedRecord({ role: 'sales' }, 'd')`), restore = json(app, `restoredRecord(${JSON.stringify(USERS.out)})`);
  const up = (by, who, change) => canWrite(DB, by, 'users/' + who, change, { merge: true });
  assert.deepEqual(['dir', 'mgr', 'sal', 'tec', 'out'].map(u => up(u, u === 'sal' ? 'tec' : 'sal', remove)), [true, false, false, false, false]);
  assert.deepEqual(['dir', 'mgr', 'sal', 'tec', 'out'].map(u => up(u, 'out', restore)), [true, false, false, false, false]);
  assert.equal(up('dir', 'dir', remove), false, 'the Director cannot lock themselves out');
  assert.equal(up('dir', 'dir2', remove), true);
  assert.equal(canWrite(DB, 'mgr', 'users/out', { name: 'Out', role: 'sales' }), false, 'a Manager cannot re-create a removed person');
  assert.equal(canWrite(DB, 'mgr', 'users/new', { name: 'New', role: 'sales' }), true, 'a Manager can still add people');
  assert.equal(canWrite(DB, 'mgr', 'users/sal/role', 'technician'), true, 'and change a role');
});
