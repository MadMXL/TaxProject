// ═══════════════════════════════════════════════════════════════
// Baigamgab · SmartLedger — "Waiting for you"
//
// The first thing each role sees on its home page: the points in the process
// flows (docs/process-flows) where work is waiting for that person, most
// urgent first. Someone else waiting on you comes before money, money before
// stock. A row with nothing in it is not shown.
//
//   Sales        rejected to fix · drafts to submit · quotations waiting for the
//                customer · overdue invoices · jobs in progress
//   Technician   documents to approve · goods to receive · low stock with no
//                request · jobs in progress
//   Manager      documents to approve · purchase requests to approve · approved
//   Admin        requests to order · overdue invoices · goods to receive · low stock
//
// Each row opens the page with the matching filter already set.
// ═══════════════════════════════════════════════════════════════

Object.assign(LANG.en, {
  todoTitle: 'Waiting for you',
  todoNone: 'Nothing is waiting for you right now.',
  todoOpen: 'Open', todoCount: '{n} to do',
  tdApprove: 'Documents to approve', tdApproveHint: 'Sales is waiting for your answer',
  tdPrApprove: 'Purchase requests to approve', tdPrApproveHint: 'Within your limit',
  tdRejected: 'Rejected documents to fix', tdRejectedHint: 'Fix them and press Resubmit',
  tdDrafts: 'Drafts not sent for approval', tdDraftsHint: 'Press Submit when they are ready',
  tdQuotes: 'Quotations waiting for the customer', tdQuotesHint: 'Record the answer with Accept or Decline',
  tdOverdue: 'Overdue invoices', tdOverdueHint: '฿{amt} past the due date',
  tdOrder: 'Approved requests to order', tdOrderHint: 'Order from the supplier, then mark Ordered',
  tdReceive: 'Goods to receive', tdReceiveHint: 'Press Receive when they arrive',
  tdLow: 'Low stock with no request', tdLowHint: 'Make a purchase request',
  tdJobs: 'Jobs in progress', tdJobsHint: 'Convert to invoice when the work is done',
});
Object.assign(LANG.th, {
  todoTitle: 'งานที่รอคุณ',
  todoNone: 'ตอนนี้ไม่มีงานที่รอคุณ',
  todoOpen: 'เปิด', todoCount: '{n} รายการ',
  tdApprove: 'เอกสารรออนุมัติ', tdApproveHint: 'ฝ่ายขายรอคำตอบจากคุณ',
  tdPrApprove: 'คำขอซื้อรออนุมัติ', tdPrApproveHint: 'อยู่ในวงเงินของคุณ',
  tdRejected: 'เอกสารถูกปฏิเสธ ต้องแก้ไข', tdRejectedHint: 'แก้ไขแล้วกด ส่งอีกครั้ง',
  tdDrafts: 'ฉบับร่างที่ยังไม่ส่งอนุมัติ', tdDraftsHint: 'กด ส่งอนุมัติ เมื่อพร้อม',
  tdQuotes: 'ใบเสนอราคารอลูกค้าตอบ', tdQuotesHint: 'บันทึกคำตอบด้วย ตอบรับ หรือ ปฏิเสธ',
  tdOverdue: 'ใบแจ้งหนี้เกินกำหนด', tdOverdueHint: 'ยอด ฿{amt} เลยวันครบกำหนด',
  tdOrder: 'คำขอที่อนุมัติแล้ว รอสั่งซื้อ', tdOrderHint: 'สั่งกับผู้ขาย แล้วกด สั่งซื้อแล้ว',
  tdReceive: 'ของที่รอรับเข้า', tdReceiveHint: 'กด รับของ เมื่อของมาถึง',
  tdLow: 'สต็อกต่ำที่ยังไม่มีคำขอซื้อ', tdLowHint: 'สร้างคำขอซื้อ',
  tdJobs: 'งานที่กำลังทำ', tdJobsHint: 'แปลงเป็นใบแจ้งหนี้เมื่องานเสร็จ',
});

// The rows for one role, in order. Pure apart from reading the shared lists, so it is unit-tested.
function myTasks(role) {
  const mgr = role === 'manager' || role === 'admin';
  const sales = role === 'sales', tech = role === 'technician';
  const count = f => quotations.filter(f).length;
  const late = sales || mgr ? receivables().filter(x => x.p.overdue) : [];
  const rows = [
    (tech || mgr) && { key: 'approve', n: count(q => q.status === 'pending'), tone: 'pending', icon: 'clipboard',
      go: () => { statusFilter = 'pending'; billsLimit = PAGE_SIZE; switchView('bills'); } },
    mgr && { key: 'prApprove', n: waitingForMe(), tone: 'pending', icon: 'cart',
      go: () => { purchaseFilter = 'pending'; switchView('purchases'); } },
    sales && { key: 'rejected', n: count(q => q.status === 'rejected'), tone: 'rejected', icon: 'bills',
      go: () => { statusFilter = 'rejected'; billsLimit = PAGE_SIZE; switchView('bills'); } },
    sales && { key: 'drafts', n: count(q => q.status === 'draft'), tone: 'draft', icon: 'bills',
      go: () => { statusFilter = 'draft'; billsLimit = PAGE_SIZE; switchView('bills'); } },
    (sales || mgr) && { key: 'quotes', n: count(q => ['waiting', 'expired'].includes(quoteState(q))), tone: 'info', icon: 'mail',
      go: () => { statusFilter = 'approved'; listFilters.bills.docType = 'quotation'; billsLimit = PAGE_SIZE; switchView('bills'); } },
    (sales || mgr) && { key: 'overdue', n: late.length, tone: 'rejected', icon: 'alert', amt: owedSummary(late).total,
      go: () => { statusFilter = 'overdue'; billsLimit = PAGE_SIZE; switchView('bills'); } },
    mgr && { key: 'order', n: purchaseRequests.filter(p => p.status === 'approved').length, tone: 'info', icon: 'cart',
      go: () => { purchaseFilter = 'approved'; switchView('purchases'); } },
    (tech || mgr) && { key: 'receive', n: purchaseRequests.filter(p => p.status === 'ordered' || (tech && p.status === 'approved')).length, tone: 'info', icon: 'stock',
      go: () => { purchaseFilter = tech ? 'open' : 'ordered'; switchView('purchases'); } },
    (tech || mgr) && { key: 'low', n: purchaseSuggestions().length, tone: 'pending', icon: 'stock',
      go: () => { stockFilter = 'low'; switchView('stock'); } },
    (tech || sales) && { key: 'jobs', n: purchaseOrders.filter(p => p.status === 'in-progress').length, tone: 'info', icon: 'po',
      go: () => { poStatusFilter = 'in-progress'; switchView('po'); } },
  ];
  return rows.filter(r => r && r.n > 0);
}

const TASK_LABEL = { approve: 'tdApprove', prApprove: 'tdPrApprove', rejected: 'tdRejected', drafts: 'tdDrafts', quotes: 'tdQuotes',
  overdue: 'tdOverdue', order: 'tdOrder', receive: 'tdReceive', low: 'tdLow', jobs: 'tdJobs' };

function openTask(key) {
  const t = myTasks(currentRole()).find(r => r.key === key);
  if (t) t.go();
}

// The panel at the top of the home page.
function tasksPanel() {
  const rows = myTasks(currentRole());
  const body = rows.length
    ? `<ul class="todo-list">${rows.map(r => `
        <li><button type="button" class="todo-row" data-task="${r.key}" onclick="openTask('${r.key}')">
          <span class="todo-n tone-${r.tone}">${r.n}</span>
          <span class="todo-text"><span class="todo-l">${esc(L(TASK_LABEL[r.key]))}</span>
            <span class="todo-h">${esc(Lf(TASK_LABEL[r.key] + 'Hint', { amt: fmt(r.amt || 0) }))}</span></span>
          ${icon('arrowR', 'todo-go')}
        </button></li>`).join('')}</ul>`
    : `<p class="todo-none">${icon('check', '')}${esc(L('todoNone'))}</p>`;
  return `<section class="card todo" aria-labelledby="todoTitle">
    <div class="card-head"><h2 id="todoTitle" class="card-title">${esc(L('todoTitle'))}</h2>${rows.length ? `<span class="cell-sub">${esc(Lf('todoCount', { n: rows.reduce((s, r) => s + r.n, 0) }))}</span>` : ''}</div>
    ${body}
  </section>`;
}
