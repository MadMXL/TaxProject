// IT: whole processes through the real pages, one browser, several roles.
// Each test follows a process in docs/process-flows (main 1–6, or a detailed diagram).
//   node --test tests/integration/flows.test.mjs
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { openApp } from './harness.mjs';

let app;
before(async () => { app = await openApp(); });
after(async () => { await app?.close(); });
beforeEach(async () => {
  // Every test starts from the sample data with nothing left over from the last one.
  await app.goto(app.base + 'manifest.json');
  await app.ev(`localStorage.clear();sessionStorage.clear();`);
  app.errors.length = 0;
});
const noErrors = () => assert.deepEqual(app.errors, [], 'no JavaScript errors on the page');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const get = expr => app.ev(`return JSON.parse(JSON.stringify(${expr}))`);

/** Fill in New Document like a user and press Save. Returns the new document. */
async function newDoc(type, customer, items, { vat = true } = {}) {
  await app.view('new');
  await app.ev(`selectDocType(${JSON.stringify(type)});
    const set=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));};
    set(document.getElementById('customerName'), ${JSON.stringify(customer)});
    const items=${JSON.stringify(items)};
    for (let i=1;i<items.length;i++) addItemRow(false);
    const rows=[...document.querySelectorAll(ROW_SEL)];
    items.forEach((it,i)=>{set(rows[i].querySelector('.item-name'),it.name);set(rows[i].querySelector('.item-qty'),it.qty);set(rows[i].querySelector('.item-price'),it.price);});
    const v=document.getElementById('applyVat'); if (v && v.checked !== ${vat}) v.click();
    updatePreview(true);`);
  const shown = await app.ev(`return document.getElementById('previewTotal').textContent`);
  await app.ev(`document.getElementById('docForm').requestSubmit()`);
  await app.waitFor(`return currentView==='bills'`);
  const d = await get(`quotations.find(q => q.customer === ${JSON.stringify(customer)})`);
  return { ...d, shown };
}
const statusOf = id => app.ev(`return quotations.find(q => q.id === '${id}')?.status`);
const tasks = () => app.ev(`return [...document.querySelectorAll('.todo-row')].map(b => b.dataset.task)`);

test('IT-01 Document approval: Sales → Approver → rejected → resubmitted → approved (main 1)', async () => {
  await app.as('sales');
  const d = await newDoc('invoice', 'IT Customer A', [{ name: 'Wiring', qty: 3, price: 33.33 }]);
  assert.deepEqual([d.status, d.subtotal, d.tax, d.total, d.createdBy], ['draft', 99.99, 7, 106.99, 'sales@example.com']);
  assert.match(d.shown, /106\.99/, 'the preview showed the same total that was saved');
  assert.ok((await tasks()).includes('drafts'), 'Sales sees the draft waiting to be sent');

  await app.press(`submitForApproval('${d.id}')`); await app.confirm();
  assert.equal(await statusOf(d.id), 'pending');

  await app.as('technician');
  assert.equal(await app.ev(`return document.querySelector('#app .view-head h1').textContent`), 'Bills & Invoices', 'same tab name as Sales');
  assert.ok((await tasks()).includes('approve'), 'the approver sees documents to approve');
  await app.ev(`document.querySelector('.todo-row[data-task="approve"]').click()`); await sleep(200);
  assert.deepEqual(await get(`[currentView, statusFilter]`), ['bills', 'pending']);
  await app.press(`rejectQuotation('${d.id}')`); await app.confirm('Price per unit is wrong');
  assert.equal(await statusOf(d.id), 'rejected');

  await app.as('sales');
  assert.ok((await tasks()).includes('rejected'), 'the rejected document comes back to Sales');
  assert.match(await app.text(), /Price per unit is wrong/);
  await app.press(`fixAndResubmit('${d.id}')`); await app.confirm();
  assert.equal(await statusOf(d.id), 'pending');
  assert.equal(await app.ev(`return quotations.find(q=>q.id==='${d.id}').previousRejection.reason`), 'Price per unit is wrong');

  // Approve from inside the document, where the items can be read first.
  await app.as('technician');
  await app.press(`viewQuotation('${d.id}')`);
  await app.press(`decideInView('${d.id}', true)`);
  assert.match(await app.ev(`return document.getElementById('cfMsg').textContent`), /1 item/, 'the confirm says how many items');
  await app.confirm();
  assert.equal(await statusOf(d.id), 'approved');
  assert.equal(await app.ev(`return !!document.getElementById('viewModal')`), false, 'the document view closes once approved');
  noErrors();
});

test('IT-02 Quotation → job → invoice → payment → monthly report (main 2, 3, 6; payment)', async () => {
  await app.as('sales');
  const items = [{ name: 'Weld steel frame', qty: 2, price: 4500 }, { name: 'Paint', qty: 1, price: 800 }];
  const q = await newDoc('quotation', 'IT Customer B', items);
  assert.equal(q.total, 10486);   // 9,800 + 686 VAT
  await app.press(`submitForApproval('${q.id}')`); await app.confirm();

  await app.as('manager');
  await app.view('bills');   // a Manager starts on Overview
  await app.press(`approveQuotation('${q.id}')`); await app.confirm();

  await app.as('sales');
  assert.ok((await tasks()).includes('quotes'), 'the approved quotation waits for the customer');
  await app.press(`acceptQuote('${q.id}')`); await app.confirm();
  const job = await get(`purchaseOrders.find(p => p.fromQuotation === '${q.id}')`);
  assert.ok(job, 'accepting opened a job');
  assert.deepEqual(job.items.map(i => [i.name, i.qty, i.price]), items.map(i => [i.name, i.qty, i.price]));

  await app.view('po');
  await app.press(`updatePOStatus('${job.id}','in-progress')`);
  assert.equal(await app.ev(`return purchaseOrders.find(p=>p.id==='${job.id}').status`), 'in-progress');
  await app.press(`convertPOToInvoice('${job.id}')`); await app.confirm();
  const inv = await get(`quotations.find(x => x.fromPO === '${job.id}')`);
  assert.deepEqual([inv.docType, inv.status, inv.total, inv.fromQuotation], ['invoice', 'draft', 10486, q.id]);
  assert.equal(await app.ev(`return purchaseOrders.find(p=>p.id==='${job.id}').status`), 'completed');

  await app.view('bills');
  await app.press(`submitForApproval('${inv.id}')`); await app.confirm();
  await app.as('manager');
  await app.view('bills');
  await app.press(`approveQuotation('${inv.id}')`); await app.confirm();

  await app.as('sales');
  await app.press(`openPaymentForm('${inv.id}')`);
  await app.ev(`document.getElementById('payAmount').value='5000';document.querySelector('#paySheet form').requestSubmit()`); await sleep(200);
  assert.equal(await app.ev(`return payState(quotations.find(q=>q.id==='${inv.id}')).state`), 'partial');
  await app.press(`openPaymentForm('${inv.id}')`);
  await app.ev(`document.getElementById('payAmount').value='99999';document.querySelector('#paySheet form').requestSubmit()`); await sleep(150);
  assert.match(await app.ev(`return document.getElementById('payError').textContent`), /more than is owed/, 'paying too much is refused');
  await app.ev(`document.getElementById('payAmount').value='5192';document.getElementById('payWht').value='294';document.querySelector('#paySheet form').requestSubmit()`); await sleep(200);
  const ps = await get(`payState(quotations.find(q=>q.id==='${inv.id}'))`);
  assert.deepEqual([ps.state, ps.paid, ps.balance], ['paid', 10486, 0]);

  // The report counts the invoice, never the quotation. Expected value worked out here from the stored data.
  await app.as('manager');
  const month = await app.ev(`return localDateISO().slice(0,7)`);
  const stored = JSON.parse(await app.ev(`return localStorage.getItem('quotations')`));
  const expected = stored.filter(x => x.status === 'approved' && x.docType !== 'quotation' && (x.date || '').startsWith(month))
    .reduce((s, x) => s + x.total, 0);
  await app.ev(`reportMonth='${month}'`); await app.view('report');
  const fmt = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  assert.ok(expected >= 10486, 'the invoice is in this month');
  assert.match(await app.text(), new RegExp(fmt(expected).replace(/[.,]/g, '\\$&')), 'report revenue = approved invoices and bills of the month');
  assert.equal(await app.ev(`return monthStats('${month}').revenue`), Math.round(expected * 100) / 100);
  noErrors();
});

test('IT-03 Stock use → automatic request → approve → order → receive (main 4, 5)', async () => {
  await app.as('technician');
  const before = await get(`stockItems.find(s => s.id === 'STK-001')`);
  await app.view('stock');
  await app.ev(`openStockMove('STK-001','out')`); await sleep(150);
  const use = before.qty - before.minQty + 1;   // one below the safety stock
  await app.ev(`document.getElementById('smQty').value='${use}';document.querySelector('#smQty').closest('form').requestSubmit()`); await sleep(300);
  const after = await get(`stockItems.find(s => s.id === 'STK-001')`);
  assert.equal(after.qty, before.qty - use);
  assert.equal(await app.ev(`return stockMoves.at(-1).type + ' ' + stockMoves.at(-1).by`), 'out tech@example.com');

  const pr = await get(`purchaseRequests.find(p => p.itemId === 'STK-001' && p.source === 'auto')`);
  assert.ok(pr, 'a purchase request was made automatically');
  assert.equal(pr.qty, before.maxQty - after.qty, 'it tops the item up to its full level');
  const level = pr.total <= 3000 ? 'auto' : pr.total <= 30000 ? 'manager' : 'owner';
  assert.equal(pr.approvalLevel, level, `a total of ${pr.total} goes to ${level}`);

  if (level !== 'auto') {
    await app.as(level === 'owner' ? 'admin' : 'manager');
    assert.ok((await tasks()).includes('prApprove'), 'the approver sees the request waiting');
    await app.view('purchases');
    await app.press(`approvePR('${pr.id}')`); await app.confirm();
  } else {
    await app.as('manager');
  }
  await app.view('purchases');
  await app.press(`markPROrdered('${pr.id}')`); await app.confirm();
  assert.equal(await app.ev(`return purchaseRequests.find(p=>p.id==='${pr.id}').status`), 'ordered');

  await app.as('technician');
  assert.ok((await tasks()).includes('receive'), 'the technician sees goods to receive');
  await app.view('purchases');
  await app.press(`openReceivePR('${pr.id}')`);
  await app.ev(`document.getElementById('rcQty').value='${pr.qty}';document.getElementById('rcPrice').value='1234.5';document.querySelector('#rcQty').closest('form').requestSubmit()`); await sleep(300);
  assert.equal(await app.ev(`return purchaseRequests.find(p=>p.id==='${pr.id}').status`), 'received');
  assert.equal(await app.ev(`return stockItems.find(s=>s.id==='STK-001').qty`), before.maxQty);
  const price = await get(`materialPrices.find(m => m.notes === '${pr.id}')`);
  assert.deepEqual([price?.pricePerUnit, price?.materialName], [1234.5, before.name], 'the price paid is saved in Supplier Prices');
  noErrors();
});

test('IT-04 Purchase limits: Manager changes the two below them, never their own (detailed 7)', async () => {
  await app.as('manager');
  await app.view('purchases');
  await app.press('openLimits(');
  assert.equal(await app.ev(`return document.getElementById('lim_mgr').disabled`), true);
  await app.ev(`document.getElementById('lim_auto').value='2000';document.getElementById('lim_tech').value='8000';`);
  await app.ev(`await saveLimits()`);
  assert.deepEqual(await get(`purchaseLimits()`), { autoApprove: 2000, managerMax: 30000, techMonthly: 8000 });
  assert.equal(await app.ev(`return approvalFor(2001,'x','sales').level`), 'manager', 'new requests follow the new limit');

  await app.as('sales');
  assert.equal(await app.ev(`return !!document.getElementById('limitsBtn')`), false);
  noErrors();
});

test('IT-05 Delete with Undo, then restore from the Archive (detailed 9)', async () => {
  await app.as('admin');
  await app.view('customers');
  const c = await get(`customers[0]`);
  await app.press(`deleteCustomer('${c.id}')`);
  assert.equal(await app.ev(`return customers.some(x => x.id === '${c.id}')`), false, 'gone from the list');
  await app.ev(`document.querySelector('.island-action').click()`); await sleep(200);
  assert.equal(await app.ev(`return customers.some(x => x.id === '${c.id}')`), true, 'Undo puts it back');

  await app.press(`deleteCustomer('${c.id}')`);
  await app.ev(`document.querySelectorAll('.island').forEach(n=>n.remove())`);
  assert.equal(await app.ev(`return archive.customers?.['${c.id}']?.inactiveReason`), 'deleted', 'kept in the archive with the reason');
  await app.ev(`adminTab='archive'`); await app.view('users'); await sleep(300);
  await app.press(`restoreFromArchive('customers','${c.id}')`);
  await sleep(200);
  assert.equal(await app.ev(`return customers.some(x => x.id === '${c.id}')`), true, 'the Admin restored it');
  noErrors();
});

test('IT-06 Each role lands on its own page, with what is waiting for them first (detailed 10)', async () => {
  for (const [role, home, first] of [['admin', 'dashboard', 'Overview'], ['manager', 'dashboard', 'Overview'], ['sales', 'bills', 'Bills & Invoices'], ['technician', 'bills', 'Bills & Invoices']]) {
    await app.as(role);
    assert.equal(await app.ev(`return currentView`), home, role + ' home');
    assert.equal(await app.ev(`return document.querySelector('#app .view-head h1').textContent`), first, role + ' heading');
    assert.equal(await app.ev(`const v=document.querySelector('#app .view-head');let n=v.nextElementSibling;while(n&&!n.offsetHeight)n=n.nextElementSibling;return n&&n.classList.contains('todo')`), true,
      role + ': "Waiting for you" comes right after the heading');
  }
  // Pages that are not for the role cannot be opened.
  await app.as('technician');
  assert.equal(await app.view('new'), 'bills');
  await app.as('sales');
  assert.equal(await app.view('stock'), 'bills');
  assert.equal(await app.view('users'), 'bills');
  noErrors();
});

test('IT-07 Phone width and the largest text: the home page still fits', async () => {
  await app.as('sales');
  await app.ev(`setA11y({ text: 150 })`);
  await app.dims(390, 844); await app.view('bills'); await sleep(300);
  assert.equal(await app.ev(`return document.documentElement.scrollWidth <= innerWidth + 1`), true, 'no sideways scrolling');
  assert.equal(await app.ev(`return [...document.querySelectorAll('.todo-row')].every(r => r.scrollWidth <= r.clientWidth + 1)`), true, 'task rows are not cut off');
  await app.dims(1280, 800);
  noErrors();
});

test('IT-08 Text typed by a user is shown as text, never run as code', async () => {
  await app.as('sales');
  const evil = '<img src=x onerror="window.__pwn=1">';
  const d = await newDoc('bill', evil, [{ name: '<b>bold</b>', qty: 1, price: 10 }]);
  await app.view('bills'); await sleep(300);
  assert.equal(await app.ev(`return window.__pwn === undefined && !document.querySelector('#app img[src="x"]') && !document.querySelector('#app b')`), true);
  assert.ok((await app.text()).includes(evil), 'the name is shown as typed');
  await app.press(`viewQuotation('${d.id}')`); await sleep(200);
  assert.equal(await app.ev(`return window.__pwn === undefined`), true);
  noErrors();
});

test('IT-09 Exception flows: wrong input is refused, an empty month says so (main 1, 3, 6)', async () => {
  const island = () => app.ev(`return [...document.querySelectorAll('.island')].map(n => n.innerText).join(' | ')`);
  await app.as('sales');
  const before = await app.ev(`return quotations.length`);

  // Main 1: an item with no name and quantity 0 is not saved; the bad row is marked.
  await app.view('new');
  await app.ev(`selectDocType('invoice');
    const set=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));};
    set(document.getElementById('customerName'),'IT Bad Input');
    const row=document.querySelector(ROW_SEL);set(row.querySelector('.item-name'),'');set(row.querySelector('.item-qty'),'0');set(row.querySelector('.item-price'),'10');
    document.getElementById('docForm').requestSubmit();`); await sleep(250);
  assert.equal(await app.ev(`return currentView`), 'new', 'stays on the form');
  assert.equal(await app.ev(`return quotations.length`), before, 'nothing saved');
  // Layer 1: the browser's own check (required, min 1) stops the save and points at the field.
  assert.equal(await app.ev(`const f=document.getElementById('docForm');return !f.checkValidity() && f.querySelector(':invalid').classList.contains('item-name')`), true,
    'the browser points at the empty item name');
  // Layer 2: the app's own check, for anything the browser lets through.
  await app.ev(`const f=document.getElementById('docForm');f.noValidate=true;f.requestSubmit();`); await sleep(250);
  assert.equal(await app.ev(`return quotations.length`), before, 'still nothing saved');
  assert.equal(await app.ev(`return !!document.querySelector('.item-row.has-error')`), true, 'the bad row is marked');
  assert.match(await island(), /Check the items/);

  // Main 1: a due date before the document date is refused.
  await app.ev(`document.querySelectorAll('.island').forEach(n=>n.remove());
    const set=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));};
    const row=document.querySelector(ROW_SEL);set(row.querySelector('.item-name'),'Service');set(row.querySelector('.item-qty'),'1');
    document.getElementById('docDate').value='2026-11-20';document.getElementById('dueDate').value='2026-11-01';
    document.getElementById('docForm').requestSubmit();`); await sleep(250);
  assert.equal(await app.ev(`return quotations.length`), before, 'still nothing saved');
  assert.match(await island(), /due date can't be before the document date/);
  await app.ev(`docFormDirty=false`);

  // Main 3: a job cost of ฿0 is refused.
  // (first make a job through the form; its totals use the same rounding as documents)
  await app.view('po');
  await app.ev(`openPOForm()`); await sleep(200);
  await app.ev(`document.getElementById('poCustomer').value='IT Job Customer';
    const r=document.querySelector('#poItemList .po-item-row');
    r.querySelector('.po-item-name').value='Wiring';r.querySelector('.po-item-qty').value='3';r.querySelector('.po-item-price').value='33.33';
    savePurchaseOrder();`); await sleep(250);
  const made = await get(`purchaseOrders.find(p => p.customer === 'IT Job Customer')`);
  assert.deepEqual([made?.subtotal, made?.tax, made?.total], [99.99, 7, 106.99], 'job totals rounded like documents');
  const job = made.id;
  const costs = await app.ev(`return poCosts.length`);
  await app.ev(`document.querySelectorAll('.island').forEach(n=>n.remove());openPOCostPanel('${job}')`); await sleep(200);
  await app.ev(`document.getElementById('costDesc').value='Cable';document.getElementById('costAmount').value='0';addPOCost('${job}')`); await sleep(200);
  assert.equal(await app.ev(`return poCosts.length`), costs, 'no cost added');
  assert.match(await island(), /valid amount/);

  // Main 6: a month with no approved sales says so instead of showing zeros.
  await app.as('manager');
  await app.ev(`reportMonth='2020-01'`); await app.view('report');
  assert.match(await app.text(), /No approved documents in this month/);
  noErrors();
});

test('IT-10 Phone: each row is a card with its main actions on screen and 44px or larger', async () => {
  await app.as('technician');
  await app.dims(390, 844); await app.view('bills'); await sleep(300);
  const onScreen = sel => app.ev(`const b=document.querySelector(${JSON.stringify(sel)});if(!b)return 'missing';const r=b.getBoundingClientRect();
    return r.left>=0 && r.right<=innerWidth && r.height>=44 ? 'ok' : Math.round(r.left)+'..'+Math.round(r.right)+' h'+Math.round(r.height)`);
  assert.equal(await onScreen(`.phone-cards button[onclick^="approveQuotation"]`), 'ok', 'Approve is visible and big enough');
  assert.equal(await onScreen(`.phone-cards button[onclick^="rejectQuotation"]`), 'ok', 'Reject too');
  assert.equal(await app.ev(`window.scrollTo(0,0);const a=document.querySelector('.phone-cards button[onclick^="approveQuotation"]').getBoundingClientRect(),t=document.querySelector('.tabbar').getBoundingClientRect();return a.bottom<=t.top`), true,
    'the first Approve is in the first screen, above the tab bar (with the sample data)');
  assert.equal(await app.ev(`const a=document.querySelector('.phone-cards button[onclick^="approveQuotation"]').getBoundingClientRect(),r=document.querySelector('.phone-cards button[onclick^="rejectQuotation"]').getBoundingClientRect();return r.left-a.right>=40`), true,
    'Reject sits well away from Approve');
  assert.equal(await app.ev(`return [...document.querySelectorAll('#app button, #app input, #app select')].filter(e=>e.offsetParent).every(e=>{const r=e.getBoundingClientRect();return r.height>=43.5})`), true,
    'every control on the page is at least 44px tall');
  await app.view('stock'); await sleep(300);
  assert.equal(await onScreen(`.phone-cards button[onclick*="'out')"]:not([disabled])`), 'ok', 'Use is visible and big enough');
  assert.equal(await app.ev(`return document.documentElement.scrollWidth <= innerWidth`), true, 'no sideways scrolling');
  // Desktop keeps the normal table.
  await app.dims(1280, 800); await sleep(200);
  assert.equal(await app.ev(`return getComputedStyle(document.querySelector('.phone-cards')).display`), 'table');
  noErrors();
});

test('IT-11 Largest text on a laptop: no table runs off the side, every row button can be seen', async () => {
  await app.as('admin');
  await app.ev(`setA11y({ text: 150 })`);
  const bad = [];
  for (const w of [1024, 1220, 1366]) {
    await app.dims(w, 800);
    for (const v of await app.ev(`return allowedViews()`)) {
      await app.view(v); await sleep(100);
      const r = await app.ev(`return [...document.querySelectorAll('.table-wrap')].filter(x=>x.offsetParent).map(x=>{const box=x.getBoundingClientRect();
        const cut=[...x.querySelectorAll('td button')].filter(b=>b.offsetParent).some(b=>b.getBoundingClientRect().right>box.right+1);
        return x.scrollWidth>x.clientWidth+1||cut})`);
      if (r.some(Boolean)) bad.push(`${v} at ${w}px`);
    }
  }
  assert.deepEqual(bad, [], 'every table fits its card (rows turn into cards when it would not)');
  await app.dims(1280, 800);
  noErrors();
});

test('IT-12 Front page: visitors see it first, QR links and signed-in users skip it, both languages fit a phone', async () => {
  await app.goto(app.base + 'index.html', `return location.pathname.endsWith('welcome.html') && document.readyState==='complete'`);
  assert.match(await app.ev(`return location.pathname`), /welcome\.html$/, 'not signed in → front page');
  assert.equal(await app.ev(`return [...document.querySelectorAll('a.w-btn-light')].every(a => a.getAttribute('href') === 'login.html')`), true,
    'every Sign in button goes to the sign-in page');
  // Thai: the switch changes the words and is remembered for the app.
  await app.ev(`document.querySelector('[data-lang="th"]').click()`);
  assert.equal(await app.ev(`return document.documentElement.lang + '|' + localStorage.getItem('appLang') + '|' + document.querySelector('a.w-btn-light').textContent`),
    'th|th|เข้าสู่ระบบ');
  for (const w of [390, 900]) {
    await app.dims(w, 844); await sleep(150);
    assert.equal(await app.ev(`return document.documentElement.scrollWidth <= innerWidth`), true, `no sideways scrolling at ${w}px`);
  }
  await app.dims(1280, 800);
  // The sample invoice plays once and ends approved.
  assert.equal(await app.waitFor(`return document.getElementById('win').dataset.state === 'approved'`, 6000), true, 'the sample ends approved');
  noErrors();
  // A QR link still opens sign-in with the document; a signed-in user goes straight into the app.
  await app.goto(app.base + 'welcome.html?doc=DOC-2026-0910', `return location.pathname.endsWith('login.html')`);
  assert.equal(await app.ev(`return location.pathname + location.search`), '/login.html?doc=DOC-2026-0910');
  await app.ev(`sessionStorage.setItem('userRole','sales');sessionStorage.setItem('userEmail','sales@example.com');`);
  await app.goto(app.base + 'welcome.html', `return location.pathname.endsWith('index.html')`);
  assert.match(await app.ev(`return location.pathname`), /index\.html$/);
});

// A tiny in-memory Firebase, for the pages that need one (Team & Roles, sign-in). Kept in localStorage.__db.
const FAKE_DB = (uid) => `
  const read=()=>JSON.parse(localStorage.getItem('__db')||'{}'), subs=[];
  const at=(o,p)=>p.split('/').reduce((v,k)=>v==null?null:(v[k]??null),o), snap=v=>({val:()=>v});
  const save=d=>{localStorage.setItem('__db',JSON.stringify(d));subs.forEach(([p,f])=>f(snap(at(read(),p))));};
  const fakeDb={ref:p=>({once:async()=>snap(at(read(),p)),on:(_,f)=>{subs.push([p,f]);f(snap(at(read(),p)));},
    set:async v=>{const d=read(),k=p.split('/'),l=k.pop();let n=d;for(const x of k)n=n[x]??={};if(v===null)delete n[l];else n[l]=v;save(d);},
    update:async c=>{const d=read();let n=d;for(const x of p.split('/'))n=n[x]??={};for(const[k,v]of Object.entries(c))v===null?delete n[k]:n[k]=v;save(d);}})};
  const fakeUser={uid:'${uid}',email:'x@example.com'};
  const fakeAuth={currentUser:fakeUser,onAuthStateChanged:f=>{setTimeout(()=>f(fakeUser));return()=>{};},signOut:async()=>{sessionStorage.setItem('__out','1');},
    signInWithEmailAndPassword:async()=>({user:fakeUser})};`;

test('IT-13 Remove access: the person is signed out, cannot sign in, and can be restored (detailed 11)', async () => {
  const people = { 'u-admin': { name: 'Owner Admin', email: 'owner@example.com', role: 'admin', createdAt: '2026-09-01T00:00:00Z' },
    'u-sales': { name: 'Somying Sales', email: 'sales@example.com', role: 'sales', createdAt: '2026-09-02T00:00:00Z' } };
  const sales = () => app.ev(`return JSON.parse(localStorage.getItem('__db')).users['u-sales']`);
  await app.as('admin');
  await app.ev(`localStorage.setItem('__db', ${JSON.stringify(JSON.stringify({ users: people }))});${FAKE_DB('u-admin')} database=fakeDb; auth=fakeAuth;`);
  await app.ev(`adminTab='team'`); await app.view('users'); await sleep(300);
  const buttons = () => app.ev(`return [...document.querySelectorAll('#au_table button')].map(b => b.textContent.trim())`);
  assert.deepEqual(await buttons(), ['Remove access'], 'only the other person has the button');

  await app.press('adminRemoveAccess'); await app.confirm(); await sleep(250);
  assert.deepEqual([(await sales()).role, (await sales()).removedRole, (await sales()).removedBy], [undefined, 'sales', 'owner@example.com']);
  assert.deepEqual(await buttons(), ['Restore access']);
  await app.ev(`document.querySelector('.island-action').click()`); await sleep(250);
  assert.deepEqual([(await sales()).role, (await sales()).removedAt], ['sales', undefined], 'Undo restores the old role');
  noErrors();

  // Somying is using the app when access is removed.
  await app.as('sales');
  assert.equal(await app.ev(`return !!localStorage.getItem('quotations')`), true, 'a copy of the data is on the device');
  await app.ev(`${FAKE_DB('u-sales')} database=fakeDb; auth=fakeAuth; isFirebaseEnabled=true; watchMyAccess(); await new Promise(r=>setTimeout(r,100));
    const r=database.ref('users/u-sales'); r.update(removedRecord({ role: 'sales' }, 'owner@example.com'));`).catch(() => {});   // the page leaves while this runs
  assert.ok(await app.waitFor(`return location.pathname.endsWith('login.html') && document.readyState === 'complete'`, 5000), 'sent to the sign-in page');
  assert.match(await app.ev(`return document.getElementById('errorMsg').textContent`), /no access/);
  assert.equal(await app.ev(`return localStorage.getItem('quotations') === null && !sessionStorage.getItem('userRole')`), true, 'nothing left on the device');

  // Signing in again: refused without a role, let in after Restore.
  const signIn = async user => {
    await app.ev(`localStorage.setItem('__db', ${JSON.stringify(JSON.stringify({ users: { 'u-sales': user } }))});${FAKE_DB('u-sales')} db=fakeDb; auth=fakeAuth; firebaseReady=true;
      document.getElementById('email').value='sales@example.com'; document.getElementById('password').value='secret1'; document.getElementById('loginForm').requestSubmit();`);
    await sleep(700);
    return app.ev(`return location.pathname.split('/').pop() + '|' + (sessionStorage.getItem('userRole') || '')`);
  };
  assert.equal(await signIn({ name: 'Somying', removedRole: 'sales', removedAt: '2026-12-10T00:00:00Z' }), 'login.html|');
  assert.match(await app.ev(`return document.getElementById('errorMsg').textContent`), /no access/);
  assert.equal(await signIn({ name: 'Somying', role: 'sales' }), 'index.html|sales');
  await app.ev(`localStorage.removeItem('__db')`);
});

test('IT-14 Leaving or reconnecting before the live documents have loaded does not overwrite them', async () => {
  await app.as('sales');
  const live = [{ id: 'DOC-LIVE-1', docType: 'bill', status: 'draft', customer: 'Live customer', date: '2026-12-10', items: [], subtotal: 0, tax: 0, total: 0 }];
  const stored = () => app.ev(`return JSON.parse(localStorage.getItem('__db')).quotations.map(q => q.id + ' ' + q.customer)`);
  const fire = type => app.ev(`window.dispatchEvent(new Event('${type}')); await new Promise(r => setTimeout(r, 50));`);
  // As on a slow connection: signed in, Firebase on, the page still holds its own copy of the documents.
  await app.ev(`localStorage.setItem('__db', ${JSON.stringify(JSON.stringify({ quotations: live }))});${FAKE_DB('u-sales')}
    database=fakeDb; auth=fakeAuth; isFirebaseEnabled=true; docsLoaded=false;`);
  assert.ok(await app.ev(`return quotations.length > 1 && !quotations.some(q => q.id === 'DOC-LIVE-1')`));
  await fire('beforeunload');
  assert.deepEqual(await stored(), ['DOC-LIVE-1 Live customer'], 'closing the page early');
  await fire('online');
  assert.deepEqual(await stored(), ['DOC-LIVE-1 Live customer'], 'reconnecting early');

  // Once they have loaded, leaving saves as before.
  await app.ev(`await loadFromFirebase(); quotations[0].customer = 'Edited';`);
  await fire('beforeunload');
  assert.deepEqual(await stored(), ['DOC-LIVE-1 Edited']);
  noErrors();
  await app.ev(`isFirebaseEnabled=false; localStorage.removeItem('__db'); localStorage.removeItem('quotations');`);
});
