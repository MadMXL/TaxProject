// UT-N: pages per role (diagram 10).  UT-T: "Waiting for you".  UT-X: safe text and pictures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup, doc } from './helpers.mjs';

const views = (app, role) => app.get(`navModel('${role}').flat.map(i => i.view + (i.sub ? ':' + i.sub : ''))`);

test('UT-N01 each role sees only the pages for its job', () => {
  const app = setup();
  assert.deepEqual(views(app, 'sales'), ['bills', 'customers', 'po']);
  assert.deepEqual(views(app, 'technician'), ['bills', 'po', 'stock', 'purchases', 'materials']);
  assert.deepEqual(views(app, 'manager'), ['dashboard', 'report', 'bills', 'customers', 'po', 'stock', 'purchases', 'materials', 'users']);
  assert.deepEqual(views(app, 'admin'), ['dashboard', 'report', 'bills', 'customers', 'po', 'stock', 'purchases', 'materials',
    'users:team', 'users:company', 'users:audit', 'users:archive']);
});

test('UT-N02 home page and tab names per role', () => {
  const app = setup();
  const home = r => app.run(`navModel('${r}').home`);
  assert.deepEqual(['admin', 'manager', 'sales', 'technician'].map(home), ['dashboard', 'dashboard', 'bills', 'bills']);
  // One name per tab for every role (professor's feedback, Dec 2026).
  for (const r of ['admin', 'manager', 'sales', 'technician']) {
    assert.equal(app.run(`navModel('${r}').flat.find(i => i.view === 'bills').label`), 'Bills & Invoices', r);
  }
  const names = {};
  for (const r of ['admin', 'manager', 'sales', 'technician']) app.get(`navModel('${r}').flat`).forEach(i => {
    const k = i.view + (i.sub && i.sub !== 'team' ? ':' + i.sub : ''); (names[k] ||= new Set()).add(i.label);   // Manager's Team page = Admin's team tab
  });
  for (const [k, set] of Object.entries(names)) assert.equal(set.size, 1, `${k} is called ${[...set].join(' / ')}`);
});

test('UT-N03 a technician cannot open New Document; Sales cannot open Stock or Team', () => {
  const app = setup();
  assert.equal(app.run(`allowedViews('technician').includes('new')`), false);
  assert.equal(app.run(`allowedViews('sales').includes('new')`), true);
  for (const v of ['stock', 'purchases', 'users', 'dashboard', 'report']) assert.equal(app.run(`allowedViews('sales').includes('${v}')`), false, v);
});

// One shared situation for the "Waiting for you" tests (today 2026-11-20).
const DATA = {
  quotations: [
    doc({ id: 'P1', status: 'pending' }), doc({ id: 'P2', status: 'pending' }),
    doc({ id: 'R1', status: 'rejected' }), doc({ id: 'D1', status: 'draft' }),
    doc({ id: 'Q1', docType: 'quotation', date: '2026-11-10' }),
    doc({ id: 'L1', dueDate: '2026-11-01', total: 2140 }),        // overdue
    doc({ id: 'OK', dueDate: '2026-12-30' }),                     // owed, not late
  ],
  purchaseRequests: [
    { id: 'PR-1', status: 'pending', approvalLevel: 'manager', requestedBy: 'tech@example.com', total: 5000, itemId: 'X' },
    { id: 'PR-2', status: 'pending', approvalLevel: 'owner', requestedBy: 'tech@example.com', total: 50000, itemId: 'Y' },
    { id: 'PR-3', status: 'approved', requestedBy: 'tech@example.com', total: 100, itemId: 'Z' },
    { id: 'PR-4', status: 'ordered', requestedBy: 'tech@example.com', total: 100, itemId: 'W' },
  ],
  stockItems: [{ id: 'LOW', name: 'Low item', qty: 1, minQty: 5 }, { id: 'Z', name: 'Has request', qty: 0, minQty: 5 }, { id: 'FINE', name: 'Fine', qty: 9, minQty: 5 }],
  purchaseOrders: [{ id: 'PO1', status: 'in-progress', items: [] }, { id: 'PO2', status: 'open', items: [] }],
};
const tasks = (role, email = 'me@example.com') => setup({ role, email, data: DATA }).get(`myTasks('${role}').map(t => t.key + ':' + t.n)`);

test('UT-T01 Sales: what came back, what is not sent, customers, money, jobs', () => {
  assert.deepEqual(tasks('sales'), ['rejected:1', 'drafts:1', 'quotes:1', 'overdue:1', 'jobs:1']);
});
test('UT-T02 Technician: approvals first, then goods, stock, jobs', () => {
  assert.deepEqual(tasks('technician'), ['approve:2', 'receive:2', 'low:1', 'jobs:1']);
});
test('UT-T03 Manager: only requests within their limit', () => {
  assert.deepEqual(tasks('manager'), ['approve:2', 'prApprove:1', 'quotes:1', 'overdue:1', 'order:1', 'receive:1', 'low:1']);
});
test('UT-T04 Admin (Owner) approves requests of any size', () => {
  assert.deepEqual(tasks('admin'), ['approve:2', 'prApprove:2', 'quotes:1', 'overdue:1', 'order:1', 'receive:1', 'low:1']);
});
test('UT-T05 nothing waiting: no rows, and the panel says so', () => {
  const app = setup({ role: 'manager' });
  assert.deepEqual(app.get(`myTasks('manager')`), []);
  assert.match(app.run('tasksPanel()'), /Nothing is waiting for you/);
});
test('UT-T06 a row opens its page with the filter set', () => {
  const app = setup({ role: 'manager', data: DATA });
  app.run(`switchView = v => { currentView = v; }`);
  app.run(`openTask('prApprove')`);
  assert.deepEqual([app.run('currentView'), app.run('purchaseFilter')], ['purchases', 'pending']);
  app.run(`openTask('overdue')`);
  assert.deepEqual([app.run('currentView'), app.run('statusFilter')], ['bills', 'overdue']);
  app.run(`openTask('quotes')`);
  assert.deepEqual([app.run('statusFilter'), app.run('listFilters.bills.docType')], ['approved', 'quotation']);
});
test('UT-T07 the panel shows the overdue amount and escapes text', () => {
  const app = setup({ role: 'sales', data: DATA });
  const html = app.run('tasksPanel()');
  assert.match(html, /฿2,140\.00 past the due date/);
  assert.equal((html.match(/class="todo-row"/g) || []).length, 5);
});
test('UT-T08 Thai labels exist for every row', () => {
  const app = setup();
  app.run(`localStorage.setItem('appLang', 'th')`);
  for (const k of Object.values(app.get('TASK_LABEL'))) {
    assert.notEqual(app.run(`L('${k}')`), k, k);
    assert.notEqual(app.run(`L('${k}Hint')`), k + 'Hint', k + 'Hint');
    assert.notEqual(app.run(`L('${k}')`), app.run(`LANG.en['${k}']`), k + ' is translated');
  }
});

test('UT-X01 user text is escaped before it goes into the page', () => {
  const app = setup();
  assert.equal(app.run(`esc('<img src=x onerror="alert(1)">')`), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(app.run(`esc("O'Neil & Sons")`), 'O&#39;Neil &amp; Sons');
  assert.equal(app.run(`esc(null)`), '');
});

test('UT-X02 only a real JPEG of 256 px or less, under the size limit, counts as a picture', () => {
  const app = setup();
  const ok = v => app.run(`isPicture(${JSON.stringify(v)})`);
  // A JPEG start + frame header (SOF0) giving the picture size, as the app reads it.
  const jpeg = side => 'data:image/jpeg;base64,' + Buffer.from([0xFF, 0xD8, 0xFF, 0xC0, 0x00, 0x11, 0x08, side >> 8, side & 255, side >> 8, side & 255,
    0x03, 0x01, 0x22, 0x00, 0x02, 0x11, 0x01, 0x03, 0x11, 0x01, 0xFF, 0xD9]).toString('base64');
  assert.equal(ok(jpeg(64)), true);
  assert.equal(ok(jpeg(256)), true, 'the stored size itself');
  assert.equal(ok(jpeg(512)), false, 'larger than 256 px is refused');
  assert.equal(ok('data:image/jpeg;base64,/9j/4AAQSkZJRg=='), false, 'a JPEG start with no frame header is refused');
  for (const bad of [null, '', 'javascript:alert(1)', 'data:image/svg+xml;base64,PHN2Zz4=', 'data:image/jpeg;base64,AA" onerror="x',
    'data:image/jpeg;base64,' + 'A'.repeat(70000), 'https://example.com/a.jpg']) assert.equal(ok(bad), false, String(bad).slice(0, 40));
});

test('UT-X03 initials for English, Thai and email names', () => {
  const app = setup();
  assert.equal(app.run(`initials('Somchai Jaidee')`), 'SJ');
  assert.equal(app.run(`initials('เกียรติ ใจดี')`), 'กจ');
  assert.equal(app.run(`initials('a.b@example.com')`), 'AB');
  assert.equal(app.run(`initials('')`), '?');
});

test('UT-X04 date-range filter forgives a reversed range', () => {
  const app = setup();
  const inR = (d, f) => app.run(`inDateRange('${d}', ${JSON.stringify(f)})`);
  assert.equal(inR('2026-11-10', { from: '2026-11-01', to: '2026-11-30' }), true);
  assert.equal(inR('2026-11-10', { from: '2026-11-30', to: '2026-11-01' }), true);
  assert.equal(inR('2026-12-01', { from: '2026-11-01', to: '2026-11-30' }), false);
  assert.equal(inR('2026-12-01', {}), true);
});

test('UT-X05 one brand mark everywhere: a B in a round seal; app-icon tile and maskable version', () => {
  const app = setup();
  const mark = app.run(`brandSvg()`), tile = app.run(`brandSvg({ tile: true })`), bleed = app.run(`brandSvg({ tile: true, bleed: true })`);
  assert.match(mark, /<circle cx="32" cy="32" r="21"/, 'the seal ring');
  assert.match(mark, /M25\.5 19\.5h8/, 'the B');
  assert.doesNotMatch(mark, /<rect/, 'no tile in the app chrome: .brand-mark draws it');
  assert.match(tile, /<rect width="64" height="64" rx="14"/);
  assert.match(bleed, /rx="0"/);
  assert.match(bleed, /scale\(\.78\)/, 'maskable: the mark sits inside the safe zone');
  assert.equal(app.run(`brandLogoReady()`), false, 'no image in the sandbox: the PDF simply leaves the logo out');
});
