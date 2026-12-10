// ═══════════════════════════════════════════════════════════════
// Baigamgab · SmartLedger — UI layer
// Instrument register. All visual primitives live in css/styles.css;
// this file assembles them. Business logic stays in functions.js.
// ═══════════════════════════════════════════════════════════════

// ── NUMBER FORMATTERS ─────────────────────────────────────────
function fmt(n)    { return (n == null || isNaN(n)) ? '0.00' : Number(n).toLocaleString('en-US', { minimumFractionDigits:2, maximumFractionDigits:2 }); }
function fmtNum(n) { return fmt(n); }
// Today as YYYY-MM-DD in the user's local time (toISOString is UTC, so it would
// give yesterday's date in Thailand before 07:00).
function localDateISO(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function fmtInt(n) { return (n == null || isNaN(n)) ? '0' : Math.round(Number(n)).toLocaleString('en-US'); }
function esc(s)    { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function baht(n)   { return '<span class="cur">฿</span>' + fmt(n); }

// ── LANGUAGE ──────────────────────────────────────────────────
const LANG = {
  en: {
    dashboard:'Overview', bills:'Bills & Invoices', po:'Jobs & Costs',
    materials:'Supplier Prices', customers:'Customers & Products',
    report:'Monthly Report', stock:'Stock', team:'Team',
    teamRoles:'Team & Roles', companyTab:'Company', activityLog:'Activity Log', archiveTab:'Archive',
    grpBusiness:'Business', grpDocs:'Documents', grpOps:'Operations', grpAdmin:'Management', more:'More',
    shortCustomers:'Customers', shortBills:'Bills', shortJobs:'Jobs', shortPrices:'Prices', shortReport:'Report',
    billsSub:'{n} documents', approvalsSub:'{n} waiting for your review · {all} documents in total',
    poSub:'Customer orders: track progress and costs, then turn them into an invoice',
    matSub:'Compare what each supplier charges for the same material',
    customersSub:'{c} customers · {p} products and services',
    // stock
    stockSub:'{n} items · {low} at or below safety stock', addStockItem:'Add Item', editStockItem:'Edit Item',
    itemName:'Item name', category:'Category', onHand:'On hand', minLevel:'Safety stock', lastMove:'Last change',
    catElectrical:'Electrical', catSteel:'Steel & welding', catConstruction:'Construction', catMaintenance:'Maintenance', catOther:'Other',
    stOk:'In stock', stLow:'Low', stOut:'Out of stock',
    receive:'Receive', use:'Use', count:'Count', history:'History',
    receiveTitle:'Receive stock', useTitle:'Use stock', countTitle:'Stock count',
    qtyReceived:'Quantity received', qtyUsed:'Quantity used', qtyCounted:'Quantity counted on the shelf',
    forJob:'For job (optional)', noJob:'No job', moveNote:'Note (optional)', moveNotePh:'e.g. supplier, delivery note no., site', moveNotePhIn:'e.g. supplier, delivery note no.', moveNotePhOut:'e.g. what it was for, site', moveNotePhCount:'e.g. why the count is different', docCol:'Document',
    nowOnHand:'On hand now', afterMove:'After this change',
    recentMoves:'Recent stock changes', noMoves:'No stock changes recorded yet',
    noStock:'No stock items yet', noStockHint:'Add the materials you keep on hand, with a safety stock level for each.',
    lowBannerOne:'{name} is at or below its safety stock', lowBannerMany:'{n} items are at or below their safety stock',
    outBanner:'{n} out of stock', openStock:'Open Stock',
    stockSaved:'Stock updated', stockItemAdded:'Item added', stockItemUpdated:'Item updated', stockItemDeleted:'Stock item deleted',
    useTooMuch:'Only {n} {unit} on hand. Use that amount or less.', enterQty:'Enter a quantity greater than 0',
    enterName:'Enter an item name', minPh:'Warn when stock falls to this level',
    nowLow:'{name} is now low: {n} {unit} left', nowOut:'{name} is now out of stock',
    signinLow:'{n} stock items need reordering', unitStock:'e.g. roll, piece, box, bag',
    // monthly report
    reportSub:'Approved documents, counted by document date', month:'Month', prevMonth:'Previous month', nextMonth:'Next month',
    revenueInclVat:'Revenue (incl. VAT)', netRevenue:'Net before VAT', outputVat:'Output VAT 7%', docsApproved:'Documents approved',
    vsLastMonth:'vs {m}', noPrior:'no data for {m}', notCounted:'Not counted yet',
    pendingAmt:'{n} pending · {amt} waiting for approval', byType:'By document type', topCustomers:'Top customers',
    share:'Share', trend12:'Revenue, last 12 months', jobCosts:'Job costs recorded', grossMargin:'Revenue after job costs',
    emailReport:'Email this report', downloadPdf:'Download PDF', noRevenueMonth:'No approved documents in this month',
    noRevenueHint:'Approved bills, invoices and tax invoices dated in this month appear here.',
    reportReady:'{m} revenue report is ready', viewReport:'View',
    reportEmailSubject:'SmartLedger revenue report: {m}',
    // purchase requests
    purchases:'Purchase Requests', shortPurchases:'Requests', systemUser:'System',
    prSub:'{wait} waiting for approval · {open} open', newRequest:'New Request', requestTitle:'Request to buy', sendRequest:'Send request',
    prRuleAuto:'Up to {a}', prRuleMgr:'{a} to {b}', prRuleOwner:'Above {b}',
    roleManager:'Manager', roleOwner:'Director', approvedAuto:'Approved automatically', approvedBy:'Approved by',
    prMyMonth:'Your orders this month', prMonthLimit:'{used} of {limit}',
    prSuggest:'Suggested orders', prSuggestSub:'At or below safety stock, with no request yet. Quantity tops each item up to its full level.',
    requestAll:'Request the {n} not on order', request:'Request', suggestedQty:'Suggested qty', estCost:'Est. cost', noPriceYet:'no price yet',
    prOpen:'Open', prWaiting:'Waiting approval', prToOrder:'To order', prOrdered:'Ordered', prReceived:'Received', prClosed:'Rejected / cancelled',
    stWaitingFor:'Waiting for {who}', stApprovedToOrder:'Approved, to order', stCancelled:'Cancelled',
    markOrdered:'Mark ordered', cancelRequest:'Cancel request', keepRequest:'Keep it', noOwnApprove:'Your own request needs the Director',
    noRequests:'No purchase requests', noRequestsHint:'Requests appear here when stock reaches its safety stock level or someone asks to buy.',
    fullLevelShort:'full', alreadyOpen:'{id} is already open for this item',
    outcomeAuto:'Approved automatically when you send it', outcomeMgr:'Goes to a Manager for approval', outcomeOwner:'Goes to the Director for approval',
    outcomeMonthly:'Goes to a Manager: this passes your monthly limit ({used} of {limit} used)', outcomeNoPrice:'No price yet: a Manager adds the price, then approves',
    estPrice:'Estimated price per unit (optional)', priceKnown:'Last known price{s}', priceUnknown:'Leave empty if you don\'t know. The Manager adds the price.',
    addPrice:'Add price', addPriceTitle:'Add the price for {id}', priceNeeded:'Enter the price per unit.',
    priceYouApprove:'You approve it when you save', priceToOwner:'Above {b}: it goes to the Director to approve',
    saveApprove:'Save and approve', sendToOwner:'Save and send to Director', prPricedOwner:'{id} priced and sent to the Director',
    prCreatedAuto:'{id} approved automatically', prCreatedWait:'{id} sent to the {who} for approval',
    prBatchMade:'{n} purchase requests created', prBatchDetail:'{auto} approved automatically · {wait} waiting for approval',
    autoPrCreated:'Purchase request {id} created automatically',
    approvePrTitle:'Approve {id}?', prApprovedMsg:'{id} approved', rejectPrTitle:'Reject {id}', prRejectedMsg:'{id} rejected',
    orderedTitle:'Mark {id} as ordered?', orderedMsg:'Do this once you have placed the order with {s}.', prOrderedMsg:'{id} marked as ordered',
    cancelPrTitle:'Cancel {id}?', prCancelledMsg:'{id} cancelled',
    receiveNote:'Stock goes up, the cost is added to the job (if one is set), and the price is saved to Supplier Prices.',
    prReceivedMsg:'{id} received, stock updated', onOrder:'On order: {id}',
    waitingForYou:'{n} purchase requests are waiting for your approval', openPurchases:'Open requests',
    fullLevel:'Full level (reorder up to)', usualSupplier:'Usual supplier', lastPrice:'Last price per unit (THB)',
    limitsTitle:'Purchase approval limits', limitsNote:'Requests up to the first amount are approved automatically. Above it a Manager approves, and above the second amount the Director approves. A technician stops getting automatic approval once their orders this month reach the monthly limit.',
    limAuto:'Approved automatically up to (THB)', limMgr:'Manager approves up to (THB)', limTech:'Monthly limit per technician (THB)',
    limitsSaved:'Approval limits saved', limitsError:'The Manager limit must be higher than the automatic limit',
    limChange:'Change limits', limTechLine:'Monthly limit per technician: {n}', limChangedBy:'changed by {who} on {d}',
    limAutoHint:'Requests up to this total need no approval.', limTechHint:'A technician over this amount in a month always needs a Manager.',
    limMgrHint:'Above this, the Director approves.', limMgrLocked:'Only the Director can change this.',
    limitsNumber:'Enter whole amounts of 0 or more.', limitsDenied:'Not saved: no permission or no connection. Ask the Director to publish the database rules.',
    limitsSavedDetail:'Auto {a} · technician {t} a month · Manager up to {m}', limitsMoved:'Approval limits are now changed on the Purchase Requests page. Managers can change the limits for technicians there.', limGoTo:'Open Purchase Requests',
    purchasesMonth:'Materials received (purchases)',
    evRequested:'requested', evApproved:'approved', evAutoApproved:'approved automatically', evOrdered:'ordered', evReceived:'received', evCancelled:'cancelled',
    newDoc:'New Document', manageUsers:'Users', signOut:'Sign out',
    draft:'Draft', pending:'Pending', approved:'Approved', rejected:'Rejected',
    open:'Open', inProgress:'In Progress', completed:'Completed',
    newPO:'New PO', addMaterial:'Add Material Price',
    cancel:'Cancel', createPO:'Create PO', saveChanges:'Save Changes',
    addCost:'Add Cost', addCostTitle:'Add Cost', delete:'Delete', addItem:'Add Item',
    exportPDF:'Export PDF', close:'Close',
    convertInvoice:'Convert to Invoice', start:'Start',
    costs:'Costs', cheapest:'Cheapest',
    view:'View', edit:'Edit', del:'Delete', submit:'Submit', pdf:'PDF',
    approve:'Approve', reject:'Reject',
    addCustomer:'Add Customer', editCustomer:'Edit Customer', addUser:'Add User',
    createUser:'Create User', saveDocument:'Save Document', saveDocument2:'Save',
    overview:'Overview', activitySummary:'Revenue, approvals and stock at a glance',
    totalRevenue:'Total Revenue', vatCollected:'VAT Collected',
    kpiRevenueSub:'from {n} approved bills & invoices', kpiThisMonth:'This Month', kpiLastMonth:'last month ฿{amt}',
    kpiVatSub:'output VAT 7%', kpiRate:'Approval Rate', kpiRateSub:'{a} approved of {d} decided', kpiRateNone:'nothing decided yet',
    noRevenue:'No revenue recorded yet.',
    grandTotal:'Grand Total', subtotal:'Subtotal',
    taxSummary:'Tax Summary', monthlyRevenue:'Monthly Revenue',
    recentDocs:'Recent Documents', viewAll:'View all',
    pendingCount:'Pending', approvedCount:'Approved', rejectedCount:'Rejected',
    allFilter:'All', listView:'List', byDate:'By Date', byCustomer:'By Customer',
    noDocuments:'No documents found', tryFilter:'Try a different filter, or create a new document.',
    total:'Total', tax7:'VAT 7%',
    docType:'Type', customer2:'Customer', itemsCol:'Items', statusCol:'Status', actionsCol:'Actions',
    documentType:'Document Type', customerInfo:'Customer Information',
    selectCustomer:'Select Customer', manualEntry:'Enter customer details manually',
    nameStar:'Name', emailStar:'Email', email:'Email', address:'Address',
    taxId:'Tax ID', phone:'Phone',
    itemsServices:'Items / Services', productService:'Product / Service',
    descriptionLbl:'Description', qty:'Qty', amount:'Amount',
    unitPrice:'Unit Price (THB)', summary:'Summary', applyVat:'Apply VAT (7%)',
    notesTerms:'Notes / Payment Terms', submitReview:'Submit for Review', createDoc:'Create Document',
    techView:'Technician view — you can review documents, not create them',
    noCustomers:'No customers yet', addFirstCustomer:'Add your first customer to get started.',
    name:'Name', type:'Type', actions:'Actions', phoneLbl:'Phone', addressLbl:'Address',
    customerType:'Customer Type', individual:'Individual', company:'Company',
    poId:'PO ID', date:'Date', notes:'Notes', customer:'Customer',
    noOrders:'No purchase orders yet.', ordersCount:'order(s)',
    costTracking:'Cost Tracking', poRevenue:'Revenue before VAT',
    totalCost:'Total Cost', profit:'Profit',
    costEntries:'Cost Entries', noCosts:'No costs recorded yet',
    typeLbl:'Type', labor:'Labor', transport:'Transport', material:'Material', other:'Other',
    supplierLbl:'Supplier name',
    materialCostTitle:'Supplier Prices',
    noMaterialsMsg:'No material costs recorded yet',
    addMaterialTitle:'Add Material Price',
    materialName:'Material Name', supplier:'Supplier Name',
    pricePerUnit:'Price per Unit (THB)',
    supplierCol:'Supplier', priceUnitCol:'Price / unit', dateCol:'Date', fromPOCol:'From PO',
    materialsTracked:'material(s) tracked', saveVs:'saved vs most expensive',
    removeAccess:'Remove access', restoreAccess:'Restore access', noAccess:'No access', chooseRole:'Choose a role…', accessCol:'Access',
    removeAccessTitle:'Remove access for {who}?', removeAccessMsg:'They are signed out at once and can no longer open SmartLedger. Documents they made are kept. You can restore access at any time.',
    accessRemoved:'Access removed: {who}', accessRestored:'Access restored: {who}', accessFailed:'Access was not changed', accessRemovedBy:'Removed {d} by {who}',
    accessYou:'You', accessDirectorOnly:'The Director removed access for this email. Only the Director can restore it.',
    userMgmt:'User Management', allUsers:'All users',
    loadingUsers:'Loading users…', noUsers:'No users yet.',
    notConnected:'Firebase not connected.', loading:'Loading…',
    fullName:'Full name', password:'Password', roleLbl:'Role',
    scanToOpen:'Scan to open',
    itemCol:'Item', qtyCol:'Qty', priceCol:'Price',
    itemN:'Item #', updateDocument:'Update Document', editDocument:'Edit Document',
    customerPh:'Type a name or pick an existing customer', existingCustomer:'Existing customer — details filled in',
    saveAsCustomer:'Save as new customer', itemPh:'Type a name or pick a previous one',
    optionalDetail:'Optional detail', addressPh:'Street, City, Postal Code', notesPh:'Payment terms, additional info…',
    undo:'Undo', restored:'Restored',
    archiveFailed:'Could not move the record to the archive, so it was kept. Check that the database rules are deployed.',
    restoreClash:'A live record with this ID already exists', nothingToArchive:'No closed records are older than the cut-off',
    archiveTitle:'Archive old records?', archiveBtn:'Archive',
    archiveMsg:'{n} closed records dated before {date} will be moved to the archive. They are not deleted and can be restored any time from Management → Archive.',
    archivedMsg:'{n} records archived',
    docCreated:'Document created', docUpdated:'Document updated', docDeleted:'Document deleted',
    customerDeleted:'Customer deleted', productDeleted:'Product deleted', poDeleted:'Purchase order deleted', jobReopened:'Job {id} is back in progress',
    costDeleted:'Cost entry deleted', entryDeleted:'Price entry deleted',
    discardTitle:'Discard this document?', discardMsg:'You have unsaved changes. They will be lost if you leave this page.',
    discard:'Discard', keepEditing:'Keep editing',
    fixItems:'Check the items: each needs a name, a quantity of 1 or more, and a price',
    products:'Products & Services', addProduct:'Add Product', editProductTitle:'Edit Product', unit:'Unit',
    noProducts:'No products yet', productsHint:'Saved products appear as suggestions when you create a document.',
    productAdded:'Product added', productUpdated:'Product updated', unitPh:'e.g. item, hour, project',
    dateFrom:'From date', dateTo:'To date', allTypes:'All types', clearFilters:'Clear filters', filtersBtn:'Filters', viewAs:'Show as', prLimitsTitle:'Approval limits',
    tryFilter2:'Nothing matches all of these filters. Try removing one.',
    showMore:'Show more',
    search:'Search', palettePh:'Search documents, customers, products, actions…', noResults:'No results',
    actionsGrp:'Actions', goTo:'Go to', toggleTheme:'Toggle light / dark mode', switchLang:'เปลี่ยนเป็นภาษาไทย (Thai)',
    paletteHint:'navigate · open · close',
    docsCount:'Documents', totalBilled:'Total billed', newDocForCustomer:'New document for this customer',
    noDocsYet:'No documents yet',
    submitTitle:'Submit for approval?', approveTitle:'Approve this document?', rejectTitle:'Reject this document',
    rejectReason:'Reason for rejection', redoTitle:'Send back to Sales for revision?', sendBack:'Send back',
    resubmitTitle:'Mark as fixed and resubmit for approval?', resubmit:'Resubmit',
    convertTitle:'Convert to invoice?', convertMsg:'This creates a new invoice and marks the purchase order as completed.',
    submittedMsg:'Submitted for approval', approvedMsg:'Document approved', rejectedMsg:'Document rejected',
    sentBackMsg:'Sent back to Sales for revision', resubmittedMsg:'Resubmitted for approval',
    invoiceCreated:'Invoice created', notFound:'Document not found',
  },
  th: {
    dashboard:'ภาพรวม', bills:'บิลและใบแจ้งหนี้', po:'งานและต้นทุน',
    materials:'เทียบราคาผู้ขาย', customers:'ลูกค้าและสินค้า',
    report:'รายงานรายเดือน', stock:'สต็อกวัสดุ', team:'ทีมงาน',
    teamRoles:'ทีมงานและสิทธิ์', companyTab:'ข้อมูลบริษัท', activityLog:'บันทึกการใช้งาน', archiveTab:'คลังข้อมูลเก่า',
    grpBusiness:'ธุรกิจ', grpDocs:'เอกสาร', grpOps:'งานปฏิบัติการ', grpAdmin:'การบริหาร', more:'เพิ่มเติม',
    shortCustomers:'ลูกค้า', shortBills:'บิล', shortJobs:'งาน', shortPrices:'ราคา', shortReport:'รายงาน',
    billsSub:'{n} เอกสาร', approvalsSub:'รอคุณตรวจ {n} รายการ · เอกสารทั้งหมด {all} รายการ',
    poSub:'ใบสั่งซื้อจากลูกค้า: ติดตามความคืบหน้าและต้นทุน แล้วแปลงเป็นใบแจ้งหนี้',
    matSub:'เทียบราคาวัสดุชนิดเดียวกันจากผู้ขายแต่ละราย',
    customersSub:'ลูกค้า {c} ราย · สินค้าและบริการ {p} รายการ',
    // stock
    stockSub:'{n} รายการ · ต่ำกว่าสต็อกสำรอง {low} รายการ', addStockItem:'เพิ่มรายการ', editStockItem:'แก้ไขรายการ',
    itemName:'ชื่อวัสดุ', category:'หมวด', onHand:'คงเหลือ', minLevel:'สต็อกสำรอง', lastMove:'เปลี่ยนแปลงล่าสุด',
    catElectrical:'งานไฟฟ้า', catSteel:'เหล็กและงานเชื่อม', catConstruction:'งานก่อสร้าง', catMaintenance:'งานซ่อมบำรุง', catOther:'อื่นๆ',
    stOk:'พร้อมใช้', stLow:'ใกล้หมด', stOut:'หมด',
    receive:'รับเข้า', use:'เบิกใช้', count:'ตรวจนับ', history:'ประวัติ',
    receiveTitle:'รับวัสดุเข้าสต็อก', useTitle:'เบิกวัสดุออก', countTitle:'ตรวจนับสต็อก',
    qtyReceived:'จำนวนที่รับเข้า', qtyUsed:'จำนวนที่เบิก', qtyCounted:'จำนวนที่นับได้จริง',
    forJob:'สำหรับงาน (ไม่บังคับ)', noJob:'ไม่ระบุงาน', moveNote:'หมายเหตุ (ไม่บังคับ)', moveNotePh:'เช่น ผู้ขาย เลขที่ใบส่งของ หน้างาน', moveNotePhIn:'เช่น ผู้ขาย เลขที่ใบส่งของ', moveNotePhOut:'เช่น ใช้ทำอะไร หน้างานไหน', moveNotePhCount:'เช่น เหตุที่จำนวนไม่ตรง', docCol:'เลขที่',
    nowOnHand:'คงเหลือตอนนี้', afterMove:'หลังบันทึก',
    recentMoves:'ความเคลื่อนไหวล่าสุด', noMoves:'ยังไม่มีการเคลื่อนไหวของสต็อก',
    noStock:'ยังไม่มีรายการสต็อก', noStockHint:'เพิ่มวัสดุที่มีเก็บไว้ พร้อมกำหนดจำนวนสต็อกสำรองของแต่ละรายการ',
    lowBannerOne:'{name} เหลือถึงหรือต่ำกว่าสต็อกสำรองแล้ว', lowBannerMany:'วัสดุ {n} รายการเหลือถึงหรือต่ำกว่าสต็อกสำรอง',
    outBanner:'หมด {n} รายการ', openStock:'เปิดหน้าสต็อก',
    stockSaved:'บันทึกสต็อกแล้ว', stockItemAdded:'เพิ่มรายการแล้ว', stockItemUpdated:'บันทึกรายการแล้ว', stockItemDeleted:'ลบรายการสต็อกแล้ว',
    useTooMuch:'มีคงเหลือเพียง {n} {unit} เบิกได้ไม่เกินจำนวนนี้', enterQty:'กรอกจำนวนที่มากกว่า 0',
    enterName:'กรอกชื่อวัสดุ', minPh:'แจ้งเตือนเมื่อเหลือถึงจำนวนนี้',
    nowLow:'{name} ใกล้หมด เหลือ {n} {unit}', nowOut:'{name} หมดสต็อกแล้ว',
    signinLow:'วัสดุ {n} รายการต้องสั่งเพิ่ม', unitStock:'เช่น ม้วน ชิ้น กล่อง ถุง',
    // monthly report
    reportSub:'นับเฉพาะเอกสารที่อนุมัติแล้ว ตามวันที่ของเอกสาร', month:'เดือน', prevMonth:'เดือนก่อน', nextMonth:'เดือนถัดไป',
    revenueInclVat:'รายได้ (รวม VAT)', netRevenue:'ยอดก่อนภาษี', outputVat:'ภาษีขาย 7%', docsApproved:'เอกสารที่อนุมัติ',
    vsLastMonth:'เทียบกับ {m}', noPrior:'ไม่มีข้อมูล {m}', notCounted:'ยังไม่นับรวม',
    pendingAmt:'รออนุมัติ {n} รายการ · {amt}', byType:'แยกตามประเภทเอกสาร', topCustomers:'ลูกค้ายอดสูงสุด',
    share:'สัดส่วน', trend12:'รายได้ 12 เดือนล่าสุด', jobCosts:'ต้นทุนงานที่บันทึก', grossMargin:'รายได้หลังหักต้นทุนงาน',
    emailReport:'ส่งรายงานทางอีเมล', downloadPdf:'ดาวน์โหลด PDF', noRevenueMonth:'ไม่มีเอกสารที่อนุมัติในเดือนนี้',
    noRevenueHint:'บิล ใบแจ้งหนี้ และใบกำกับภาษีที่อนุมัติแล้วและลงวันที่ในเดือนนี้จะแสดงที่นี่',
    reportReady:'รายงานรายได้เดือน {m} พร้อมแล้ว', viewReport:'ดูรายงาน',
    reportEmailSubject:'รายงานรายได้ SmartLedger: {m}',
    // purchase requests
    purchases:'ขอซื้อวัสดุ', shortPurchases:'ขอซื้อ', systemUser:'ระบบ',
    prSub:'รออนุมัติ {wait} รายการ · ยังไม่ปิด {open} รายการ', newRequest:'ขอซื้อใหม่', requestTitle:'ขอซื้อวัสดุ', sendRequest:'ส่งคำขอ',
    prRuleAuto:'ไม่เกิน {a}', prRuleMgr:'{a} ถึง {b}', prRuleOwner:'เกิน {b}',
    roleManager:'ผู้จัดการ', roleOwner:'ผู้อำนวยการ', approvedAuto:'อนุมัติอัตโนมัติ', approvedBy:'อนุมัติโดย',
    prMyMonth:'ยอดสั่งซื้อของคุณเดือนนี้', prMonthLimit:'{used} จาก {limit}',
    prSuggest:'รายการที่ควรสั่งซื้อ', prSuggestSub:'ถึงหรือต่ำกว่าสต็อกสำรองและยังไม่มีคำขอ จำนวนที่แนะนำคือเติมให้ถึงระดับเต็ม',
    requestAll:'ขอซื้อ {n} รายการที่ยังไม่ได้สั่ง', request:'ขอซื้อ', suggestedQty:'จำนวนแนะนำ', estCost:'ราคาโดยประมาณ', noPriceYet:'ยังไม่มีราคา',
    prOpen:'ยังไม่ปิด', prWaiting:'รออนุมัติ', prToOrder:'รอสั่งซื้อ', prOrdered:'สั่งแล้ว', prReceived:'รับของแล้ว', prClosed:'ไม่อนุมัติ / ยกเลิก',
    stWaitingFor:'รอ{who}อนุมัติ', stApprovedToOrder:'อนุมัติแล้ว รอสั่ง', stCancelled:'ยกเลิก',
    markOrdered:'สั่งซื้อแล้ว', cancelRequest:'ยกเลิกคำขอ', keepRequest:'เก็บไว้', noOwnApprove:'คำขอของคุณเองต้องให้ผู้อำนวยการอนุมัติ',
    noRequests:'ยังไม่มีคำขอซื้อ', noRequestsHint:'คำขอจะแสดงที่นี่เมื่อสต็อกถึงระดับสต็อกสำรอง หรือมีผู้ขอซื้อ',
    fullLevelShort:'ระดับเต็ม', alreadyOpen:'มีคำขอ {id} สำหรับรายการนี้อยู่แล้ว',
    outcomeAuto:'อนุมัติอัตโนมัติทันทีที่ส่ง', outcomeMgr:'ส่งให้ผู้จัดการอนุมัติ', outcomeOwner:'ส่งให้ผู้อำนวยการอนุมัติ',
    outcomeMonthly:'ส่งให้ผู้จัดการ: เกินวงเงินรายเดือนของคุณ (ใช้ไป {used} จาก {limit})', outcomeNoPrice:'ยังไม่มีราคา: ผู้จัดการจะใส่ราคาแล้วอนุมัติ',
    estPrice:'ราคาต่อหน่วยโดยประมาณ (ถ้าทราบ)', priceKnown:'ราคาล่าสุดที่ทราบ{s}', priceUnknown:'ไม่ทราบราคาให้เว้นว่างไว้ ผู้จัดการจะใส่ราคาให้',
    addPrice:'ใส่ราคา', addPriceTitle:'ใส่ราคาสำหรับ {id}', priceNeeded:'กรอกราคาต่อหน่วย',
    priceYouApprove:'บันทึกแล้วอนุมัติทันที', priceToOwner:'เกิน {b}: ส่งให้ผู้อำนวยการอนุมัติ',
    saveApprove:'บันทึกและอนุมัติ', sendToOwner:'บันทึกและส่งให้ผู้อำนวยการ', prPricedOwner:'ใส่ราคา {id} แล้ว ส่งให้ผู้อำนวยการอนุมัติ',
    prCreatedAuto:'{id} อนุมัติอัตโนมัติแล้ว', prCreatedWait:'ส่ง {id} ให้{who}อนุมัติแล้ว',
    prBatchMade:'สร้างคำขอซื้อ {n} รายการ', prBatchDetail:'อนุมัติอัตโนมัติ {auto} · รออนุมัติ {wait}',
    autoPrCreated:'สร้างคำขอซื้อ {id} อัตโนมัติแล้ว',
    approvePrTitle:'อนุมัติ {id}?', prApprovedMsg:'อนุมัติ {id} แล้ว', rejectPrTitle:'ไม่อนุมัติ {id}', prRejectedMsg:'ไม่อนุมัติ {id}',
    orderedTitle:'บันทึกว่าสั่งซื้อ {id} แล้ว?', orderedMsg:'กดเมื่อสั่งซื้อกับ {s} เรียบร้อยแล้ว', prOrderedMsg:'บันทึกการสั่งซื้อ {id} แล้ว',
    cancelPrTitle:'ยกเลิก {id}?', prCancelledMsg:'ยกเลิก {id} แล้ว',
    receiveNote:'สต็อกจะเพิ่มขึ้น ต้นทุนถูกบันทึกเข้างาน (ถ้าระบุงาน) และราคาจะถูกเก็บในหน้าเทียบราคาผู้ขาย',
    prReceivedMsg:'รับของ {id} แล้ว สต็อกอัปเดตแล้ว', onOrder:'สั่งซื้อแล้ว: {id}',
    waitingForYou:'มีคำขอซื้อ {n} รายการรอคุณอนุมัติ', openPurchases:'เปิดคำขอซื้อ',
    fullLevel:'ระดับเต็ม (สั่งเติมให้ถึง)', usualSupplier:'ผู้ขายประจำ', lastPrice:'ราคาล่าสุดต่อหน่วย (บาท)',
    limitsTitle:'วงเงินอนุมัติการสั่งซื้อ', limitsNote:'คำขอไม่เกินวงเงินแรกอนุมัติอัตโนมัติ เกินจากนั้นผู้จัดการอนุมัติ และเกินวงเงินที่สองผู้อำนวยการอนุมัติ ช่างจะไม่ได้รับการอนุมัติอัตโนมัติเมื่อยอดสั่งซื้อของเดือนถึงวงเงินรายเดือน',
    limAuto:'อนุมัติอัตโนมัติไม่เกิน (บาท)', limMgr:'ผู้จัดการอนุมัติไม่เกิน (บาท)', limTech:'วงเงินรายเดือนต่อช่าง (บาท)',
    limChange:'เปลี่ยนวงเงิน', limTechLine:'วงเงินต่อเดือนของช่างเทคนิค: {n}', limChangedBy:'แก้ไขโดย {who} เมื่อ {d}',
    limAutoHint:'คำขอที่ยอดไม่เกินนี้ไม่ต้องรออนุมัติ', limTechHint:'ช่างที่ใช้เกินยอดนี้ในเดือนเดียวกันต้องให้ผู้จัดการอนุมัติทุกครั้ง',
    limMgrHint:'เกินยอดนี้ให้ผู้อำนวยการอนุมัติ', limMgrLocked:'เฉพาะผู้อำนวยการเปลี่ยนได้',
    limitsNumber:'กรุณาใส่จำนวนเต็มตั้งแต่ 0 ขึ้นไป', limitsDenied:'บันทึกไม่สำเร็จ: ไม่มีสิทธิ์หรือไม่มีอินเทอร์เน็ต ให้ผู้อำนวยการเผยแพร่กฎฐานข้อมูล',
    limitsSavedDetail:'อัตโนมัติ {a} · ช่าง {t} ต่อเดือน · ผู้จัดการไม่เกิน {m}', limitsMoved:'ตอนนี้เปลี่ยนวงเงินอนุมัติได้ที่หน้าขอซื้อวัสดุ ผู้จัดการเปลี่ยนวงเงินของช่างได้ที่นั่น', limGoTo:'ไปที่หน้าขอซื้อวัสดุ',
    limitsSaved:'บันทึกวงเงินอนุมัติแล้ว', limitsError:'วงเงินผู้จัดการต้องสูงกว่าวงเงินอนุมัติอัตโนมัติ',
    purchasesMonth:'วัสดุที่รับเข้า (ซื้อ)',
    evRequested:'ขอซื้อ', evApproved:'อนุมัติ', evAutoApproved:'อนุมัติอัตโนมัติ', evOrdered:'สั่งซื้อ', evReceived:'รับของ', evCancelled:'ยกเลิก',
    newDoc:'เอกสารใหม่', manageUsers:'ผู้ใช้', signOut:'ออกจากระบบ',
    draft:'ร่าง', pending:'รออนุมัติ', approved:'อนุมัติแล้ว', rejected:'ปฏิเสธ',
    open:'เปิด', inProgress:'กำลังดำเนินการ', completed:'เสร็จสิ้น',
    newPO:'ใบสั่งซื้อใหม่', addMaterial:'เพิ่มราคาวัสดุ',
    cancel:'ยกเลิก', createPO:'สร้างใบสั่งซื้อ', saveChanges:'บันทึกการเปลี่ยนแปลง',
    addCost:'เพิ่มค่าใช้จ่าย', addCostTitle:'เพิ่มค่าใช้จ่าย', delete:'ลบ', addItem:'เพิ่มรายการ',
    exportPDF:'ส่งออก PDF', close:'ปิด',
    convertInvoice:'แปลงเป็นใบแจ้งหนี้', start:'เริ่ม',
    costs:'ต้นทุน', cheapest:'ถูกสุด',
    view:'ดู', edit:'แก้ไข', del:'ลบ', submit:'ส่ง', pdf:'PDF',
    approve:'อนุมัติ', reject:'ปฏิเสธ',
    addCustomer:'เพิ่มลูกค้า', editCustomer:'แก้ไขลูกค้า', addUser:'เพิ่มผู้ใช้',
    createUser:'สร้างผู้ใช้', saveDocument:'บันทึกเอกสาร', saveDocument2:'บันทึก',
    overview:'ภาพรวม', activitySummary:'รายได้ การอนุมัติ และสต็อกในหน้าเดียว',
    totalRevenue:'รายได้รวม', vatCollected:'ภาษีที่เก็บได้',
    kpiRevenueSub:'จากบิลและใบแจ้งหนี้ที่อนุมัติ {n} รายการ', kpiThisMonth:'เดือนนี้', kpiLastMonth:'เดือนก่อน ฿{amt}',
    kpiVatSub:'ภาษีขาย 7%', kpiRate:'อัตราอนุมัติ', kpiRateSub:'อนุมัติ {a} จาก {d} ฉบับที่ตรวจแล้ว', kpiRateNone:'ยังไม่มีเอกสารที่ตรวจแล้ว',
    noRevenue:'ยังไม่มีข้อมูลรายได้',
    grandTotal:'ยอดรวมทั้งสิ้น', subtotal:'ยอดก่อนภาษี',
    taxSummary:'สรุปภาษี', monthlyRevenue:'รายได้รายเดือน',
    recentDocs:'เอกสารล่าสุด', viewAll:'ดูทั้งหมด',
    pendingCount:'รออนุมัติ', approvedCount:'อนุมัติแล้ว', rejectedCount:'ปฏิเสธ',
    allFilter:'ทั้งหมด', listView:'รายการ', byDate:'ตามวันที่', byCustomer:'ตามลูกค้า',
    noDocuments:'ไม่พบเอกสาร', tryFilter:'ลองกรองแบบอื่น หรือสร้างเอกสารใหม่',
    total:'รวมทั้งสิ้น', tax7:'ภาษี 7%',
    docType:'ประเภท', customer2:'ลูกค้า', itemsCol:'รายการ', statusCol:'สถานะ', actionsCol:'การดำเนินการ',
    documentType:'ประเภทเอกสาร', customerInfo:'ข้อมูลลูกค้า',
    selectCustomer:'เลือกลูกค้า', manualEntry:'กรอกข้อมูลลูกค้าด้วยตนเอง',
    nameStar:'ชื่อ', emailStar:'อีเมล', email:'อีเมล', address:'ที่อยู่',
    taxId:'เลขที่ภาษี', phone:'โทรศัพท์',
    itemsServices:'รายการ / บริการ', productService:'สินค้า / บริการ',
    descriptionLbl:'คำอธิบาย', qty:'จำนวน', amount:'จำนวนเงิน',
    unitPrice:'ราคาต่อหน่วย (บาท)', summary:'สรุป', applyVat:'รวม VAT (7%)',
    notesTerms:'หมายเหตุ / เงื่อนไขการชำระเงิน', submitReview:'ส่งตรวจสอบ', createDoc:'สร้างเอกสาร',
    techView:'บทบาทช่างเทคนิค — ตรวจเอกสารได้ แต่สร้างไม่ได้',
    noCustomers:'ยังไม่มีลูกค้า', addFirstCustomer:'เพิ่มลูกค้าคนแรกของคุณ',
    name:'ชื่อ', type:'ประเภท', actions:'การดำเนินการ', phoneLbl:'โทรศัพท์', addressLbl:'ที่อยู่',
    customerType:'ประเภทลูกค้า', individual:'บุคคลทั่วไป', company:'บริษัท',
    poId:'รหัส PO', date:'วันที่', notes:'หมายเหตุ', customer:'ลูกค้า',
    noOrders:'ยังไม่มีใบสั่งซื้อ', ordersCount:'ใบสั่งซื้อ',
    costTracking:'ติดตามต้นทุน', poRevenue:'รายได้ก่อน VAT',
    totalCost:'ต้นทุนรวม', profit:'กำไร',
    costEntries:'รายการค่าใช้จ่าย', noCosts:'ยังไม่มีค่าใช้จ่าย',
    typeLbl:'ประเภท', labor:'แรงงาน', transport:'ขนส่ง', material:'วัสดุ', other:'อื่นๆ',
    supplierLbl:'ชื่อผู้ขาย',
    materialCostTitle:'เทียบราคาผู้ขาย',
    noMaterialsMsg:'ยังไม่มีข้อมูลต้นทุนวัสดุ',
    addMaterialTitle:'เพิ่มราคาวัสดุ',
    materialName:'ชื่อวัสดุ', supplier:'ชื่อผู้ขาย',
    pricePerUnit:'ราคาต่อหน่วย (บาท)',
    supplierCol:'ผู้ขาย', priceUnitCol:'ราคา / หน่วย', dateCol:'วันที่', fromPOCol:'จาก PO',
    materialsTracked:'วัสดุที่บันทึก', saveVs:'ประหยัดกว่าราคาสูงสุด',
    removeAccess:'ยกเลิกสิทธิ์', restoreAccess:'คืนสิทธิ์', noAccess:'ไม่มีสิทธิ์', chooseRole:'เลือกสิทธิ์…', accessCol:'การเข้าใช้งาน',
    removeAccessTitle:'ยกเลิกสิทธิ์เข้าใช้งานของ {who}?', removeAccessMsg:'ผู้ใช้จะถูกออกจากระบบทันทีและเปิด SmartLedger ไม่ได้อีก เอกสารที่สร้างไว้ยังอยู่ครบ และคืนสิทธิ์ได้ทุกเมื่อ',
    accessRemoved:'ยกเลิกสิทธิ์แล้ว: {who}', accessRestored:'คืนสิทธิ์แล้ว: {who}', accessFailed:'ไม่ได้เปลี่ยนสิทธิ์', accessRemovedBy:'ยกเลิกเมื่อ {d} โดย {who}',
    accessYou:'คุณ', accessDirectorOnly:'ผู้อำนวยการยกเลิกสิทธิ์ของอีเมลนี้ไว้ มีเพียงผู้อำนวยการที่คืนสิทธิ์ได้',
    userMgmt:'จัดการผู้ใช้งาน', allUsers:'ผู้ใช้ทั้งหมด',
    loadingUsers:'กำลังโหลด…', noUsers:'ยังไม่มีผู้ใช้',
    notConnected:'ไม่ได้เชื่อมต่อ Firebase', loading:'กำลังโหลด…',
    fullName:'ชื่อ-นามสกุล', password:'รหัสผ่าน', roleLbl:'บทบาท',
    scanToOpen:'สแกนเพื่อเปิด',
    itemCol:'รายการ', qtyCol:'จำนวน', priceCol:'ราคา',
    itemN:'รายการที่ ', updateDocument:'บันทึกการแก้ไข', editDocument:'แก้ไขเอกสาร',
    customerPh:'พิมพ์ชื่อ หรือเลือกลูกค้าเดิม', existingCustomer:'ลูกค้าเดิม — กรอกข้อมูลให้แล้ว',
    saveAsCustomer:'บันทึกเป็นลูกค้าใหม่', itemPh:'พิมพ์ชื่อ หรือเลือกจากรายการเดิม',
    optionalDetail:'รายละเอียดเพิ่มเติม (ไม่บังคับ)', addressPh:'บ้านเลขที่ ถนน ตำบล อำเภอ จังหวัด รหัสไปรษณีย์', notesPh:'เงื่อนไขการชำระเงิน ข้อมูลเพิ่มเติม…',
    undo:'เลิกทำ', restored:'กู้คืนแล้ว',
    archiveFailed:'ย้ายรายการเข้าคลังไม่สำเร็จ ระบบจึงเก็บรายการไว้ตามเดิม กรุณาตรวจสอบว่าได้ deploy กฎฐานข้อมูลแล้ว',
    restoreClash:'มีรายการที่ใช้รหัสนี้อยู่แล้ว', nothingToArchive:'ไม่มีรายการที่ปิดแล้วซึ่งเก่ากว่าที่กำหนด',
    archiveTitle:'เก็บข้อมูลเก่าเข้าคลัง?', archiveBtn:'เก็บเข้าคลัง',
    archiveMsg:'รายการที่ปิดแล้ว {n} รายการ ซึ่งลงวันที่ก่อน {date} จะถูกย้ายเข้าคลัง ข้อมูลไม่ถูกลบ และกู้คืนได้ทุกเมื่อที่ การบริหาร → คลังข้อมูลเก่า',
    archivedMsg:'เก็บเข้าคลังแล้ว {n} รายการ',
    docCreated:'สร้างเอกสารแล้ว', docUpdated:'บันทึกการแก้ไขแล้ว', docDeleted:'ลบเอกสารแล้ว',
    customerDeleted:'ลบลูกค้าแล้ว', productDeleted:'ลบสินค้าแล้ว', poDeleted:'ลบใบสั่งซื้อแล้ว', jobReopened:'งาน {id} กลับเป็นกำลังดำเนินการ',
    costDeleted:'ลบรายการค่าใช้จ่ายแล้ว', entryDeleted:'ลบรายการราคาแล้ว',
    discardTitle:'ทิ้งเอกสารนี้?', discardMsg:'มีการเปลี่ยนแปลงที่ยังไม่ได้บันทึก หากออกจากหน้านี้ข้อมูลจะหายไป',
    discard:'ทิ้งการเปลี่ยนแปลง', keepEditing:'แก้ไขต่อ',
    fixItems:'ตรวจสอบรายการ: ต้องมีชื่อ จำนวนอย่างน้อย 1 และราคา',
    products:'สินค้าและบริการ', addProduct:'เพิ่มสินค้า', editProductTitle:'แก้ไขสินค้า', unit:'หน่วย',
    noProducts:'ยังไม่มีสินค้า', productsHint:'สินค้าที่บันทึกไว้จะแสดงเป็นตัวเลือกเมื่อสร้างเอกสาร',
    productAdded:'เพิ่มสินค้าแล้ว', productUpdated:'บันทึกสินค้าแล้ว', unitPh:'เช่น ชิ้น ชั่วโมง งาน',
    dateFrom:'ตั้งแต่วันที่', dateTo:'ถึงวันที่', allTypes:'ทุกประเภท', clearFilters:'ล้างตัวกรอง', filtersBtn:'ตัวกรอง', viewAs:'แสดงแบบ', prLimitsTitle:'วงเงินอนุมัติ',
    tryFilter2:'ไม่มีรายการที่ตรงกับตัวกรองทั้งหมด ลองเอาตัวกรองออกบางตัว',
    showMore:'แสดงเพิ่ม',
    search:'ค้นหา', palettePh:'ค้นหาเอกสาร ลูกค้า สินค้า หรือคำสั่ง…', noResults:'ไม่พบผลลัพธ์',
    actionsGrp:'คำสั่ง', goTo:'ไปที่', toggleTheme:'สลับโหมดสว่าง / มืด', switchLang:'Switch to English',
    paletteHint:'เลื่อน · เปิด · ปิด',
    docsCount:'เอกสาร', totalBilled:'ยอดรวมที่ออกบิล', newDocForCustomer:'สร้างเอกสารให้ลูกค้ารายนี้',
    noDocsYet:'ยังไม่มีเอกสาร',
    submitTitle:'ส่งเอกสารเพื่อขออนุมัติ?', approveTitle:'อนุมัติเอกสารนี้?', rejectTitle:'ไม่อนุมัติเอกสารนี้',
    rejectReason:'เหตุผลที่ไม่อนุมัติ', redoTitle:'ส่งกลับให้ฝ่ายขายแก้ไข?', sendBack:'ส่งกลับ',
    resubmitTitle:'แก้ไขแล้ว ส่งขออนุมัติอีกครั้ง?', resubmit:'ส่งอีกครั้ง',
    convertTitle:'แปลงเป็นใบแจ้งหนี้?', convertMsg:'ระบบจะสร้างใบแจ้งหนี้ใหม่ และปิดใบสั่งซื้อนี้เป็นเสร็จสิ้น',
    submittedMsg:'ส่งขออนุมัติแล้ว', approvedMsg:'อนุมัติเอกสารแล้ว', rejectedMsg:'ไม่อนุมัติเอกสาร',
    sentBackMsg:'ส่งกลับให้ฝ่ายขายแก้ไขแล้ว', resubmittedMsg:'ส่งขออนุมัติอีกครั้งแล้ว',
    invoiceCreated:'สร้างใบแจ้งหนี้แล้ว', notFound:'ไม่พบเอกสาร',
  }
};
function L(k){ const l = localStorage.getItem('appLang') || 'en'; return (LANG[l] && LANG[l][k]) || LANG.en[k] || k; }
// L() with {placeholders} filled in: Lf('stockSub', { n: 4, low: 1 })
function Lf(k, vars){ return L(k).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : '')); }
function getLang(){ return localStorage.getItem('appLang') || 'en'; }
function setLang(l){ localStorage.setItem('appLang', l); renderApp(); }

// ── THEME ─────────────────────────────────────────────────────
// One palette. Every value is a CSS custom property, so light/dark
// is handled entirely by [data-theme] in css/styles.css. Kept as an
// object (and Proxy) so legacy `${T.x}` interpolations keep working.
const THEME = {
  name:'Baigamgab',
  nav:'var(--brand)', navText:'var(--brand-ink)',
  tabs:'var(--brand-2)', tabBdr:'rgba(255,255,255,0.08)',
  body:'var(--paper)', card:'var(--surface)', cardLt:'var(--surface-2)',
  accent:'var(--accent)', accentLt:'var(--accent-ink)',
  border:'var(--line-2)', borderLt:'var(--line)',
  txt:'var(--ink)', txtMute:'var(--ink-2)', txtFaint:'var(--ink-3)',
  fill:'var(--surface-2)', cream:'var(--brand-ink)',
  rowHover:'var(--surface-2)',
  statColors:['var(--brand)','var(--st-approved)','var(--st-pending)','var(--st-rejected)'],
  dot:'var(--accent)',
};
function getTheme(){ return THEME; }
const T = new Proxy({}, { get(_, p){ return THEME[p]; } });
function setTheme(){ /* palette switcher retired — kept for back-compat */ }

function getMode(){ return localStorage.getItem('appMode') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
function setMode(m){
  localStorage.setItem('appMode', m);
  document.documentElement.setAttribute('data-theme', m === 'dark' ? 'dark' : 'light');
  renderApp();
}
function toggleMode(){ setMode(getMode() === 'dark' ? 'light' : 'dark'); }

// ── ICONS ─────────────────────────────────────────────────────
const IC = {
  dashboard:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  bills:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  po:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h4"/>',
  box:'<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  users:'<circle cx="9" cy="8" r="3.2"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0"/><path d="M16 6.5a3 3 0 0 1 0 6M20.5 20a5.2 5.2 0 0 0-4-5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  shield:'<path d="M12 3l7 3v6c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6z"/><path d="M9.5 12l1.8 1.8L15 10"/>',
  logout:'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/>',
  moon:'<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  chevR:'<path d="M9 6l6 6-6 6"/>',
  arrowR:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  check:'<path d="M5 13l4 4L19 7"/>',
  dot:'<circle cx="12" cy="12" r="4"/>',
  download:'<path d="M12 3v12M7 11l5 5 5-5M5 21h14"/>',
  edit:'<path d="M4 20h4L20 8l-4-4L4 16z"/><path d="M14 6l4 4"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  send:'<path d="M4 12l16-8-6 16-3-6-7-2z"/>',
  receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/>',
  building:'<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>',
  user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  chart:'<path d="M4 20h16"/><path d="M7 16v-5M12 16V7M17 16v-8"/>',
  tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
  archive:'<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
  stock:'<path d="M4 20V9l8-5 8 5v11"/><path d="M8 20v-6h8v6M8 17h8"/>',
  alert:'<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4.5M12 17.3v.2"/>',
  more:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>',
  chevL:'<path d="M15 6l-6 6 6 6"/>',
  minus:'<path d="M5 12h14"/>',
  clipboard:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11l2 2 4-4M9 17h6"/>',
  cart:'<path d="M3 4h2.5l2.2 10.5h10.6L20.5 7H7"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  filter:'<path d="M4 6h16M7 12h10M10 18h4"/>',
};
function icon(name, cls){
  return `<svg class="${cls||''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[name]||''}</svg>`;
}

// ═══════════════════════════════════════════════════════════════
// APP FRAME
// ═══════════════════════════════════════════════════════════════
function renderApp() {
  document.documentElement.setAttribute('data-theme', getMode() === 'dark' ? 'dark' : 'light');
  document.documentElement.lang = getLang();   // so screen readers use the right voice
  const app = document.getElementById('app');
  // Snapshot the document form (if open) so re-rendering never loses typed input.
  const docSnap = currentView === 'new' ? captureDocForm() : null;
  const role  = sessionStorage.getItem('userRole') || 'sales';

  // Each role only reaches its own pages; anything else falls back to its first page.
  const nav = navModel(role);
  if (!allowedViews(role).includes(currentView)) currentView = nav.home;

  const sideBrand = `
    <div class="side-logo">
      <span class="brand-mark">${brandSvg()}</span>
      <span><span class="brand-name">Baigamgab</span> <span class="brand-sub">SmartLedger</span></span>
    </div>`;

  app.innerHTML = `
    <div class="page">
      <aside class="sidebar">
        ${sideBrand}
        <nav aria-label="${getLang() === 'th' ? 'เมนูหลัก' : 'Main menu'}">
        ${nav.groups.map(g => `
          <div class="nav-group">${esc(g.label)}</div>
          ${g.items.map(it => navItem(it.view, it.ico, it.label, it.badge, it.sub, it.badgeTone)).join('')}`).join('')}
        </nav>
        <div class="side-spacer"></div>
      </aside>

      <div class="main-col">
        <header class="topbar">
          <div class="shell topbar-inner">
            <div class="brand">
              <span class="brand-mark">${brandSvg()}</span>
              <span><span class="brand-name">Baigamgab</span> <span class="brand-sub">SmartLedger</span></span>
            </div>
            <div class="topbar-actions">
              <button class="ghost-btn" onclick="openPalette()" aria-label="${L('search')}" title="${L('search')} (${isMac() ? '⌘' : 'Ctrl'} K)">
                ${icon('search')}<span class="uname">${L('search')}</span><kbd class="kbd-hint">${isMac() ? '⌘' : 'Ctrl'} K</kbd>
              </button>
              <button id="a11yBtn" class="ghost-btn" onclick="openA11y('a11yBtn')" title="${L('a11y')}" aria-label="${L('a11y')}: ${L('a11ySub')}">
                ${icon('access')}<span class="aa" aria-hidden="true">Aa</span>
              </button>
              <button class="ghost-btn hide-phone" onclick="toggleMode()" title="${L('toggleTheme')}" aria-label="${L('toggleTheme')}">
                ${icon(getMode() === 'dark' ? 'sun' : 'moon')}
              </button>
              <button class="ghost-btn hide-phone" onclick="setLang(getLang()==='en'?'th':'en')">${getLang() === 'en' ? 'ไทย' : 'EN'}</button>
              <button class="ghost-btn hide-phone" onclick="logout()" title="${L('signOut')}" aria-label="${L('signOut')}">${icon('logout')}<span class="uname hide-mid">${L('signOut')}</span></button>
              ${accountChip()}
            </div>
          </div>
        </header>

        <main class="shell">
          <div class="view">${renderContent()}</div>
        </main>
      </div>

      <nav class="tabbar" aria-label="${getLang() === 'th' ? 'เมนูหลัก' : 'Main menu'}">
        ${nav.tabbar.map(it => bottomTab(it.view, it.ico, it.short || it.label, it.badge, it.sub)).join('')}
        ${nav.overflow.length ? `<a href="#" class="${nav.overflow.some(isCurrentNav) ? 'is-more-current' : ''}"
            ${nav.overflow.some(isCurrentNav) ? 'aria-current="page"' : ''} onclick="event.preventDefault();openMoreSheet()">
            <span class="tb-ico">${icon('more')}${nav.overflow.some(it => it.badge > 0) ? '<i class="tb-dot"></i>' : ''}</span><span>${L('more')}</span></a>` : ''}
      </nav>
    </div>`;
  if (docSnap) fillDocForm(docSnap);
}

// ═══════════════════════════════════════════════════════════════
// NAVIGATION BY ROLE
// One model drives the sidebar, the phone tab bar, the "More" sheet and the
// command palette, so a role never sees a page in one place but not another.
//   sales      Bills & Invoices · Customers & Products · Jobs & Costs
//   technician Bills & Invoices · Jobs & Costs · Stock · Supplier Prices
//   manager    Overview · Monthly Report · Bills · Customers · Jobs · Stock · Prices · Team
//   admin      everything above + Team & Roles · Company · Activity Log · Archive
// This only shapes the UI; database.rules.json is the real enforcement.
// ═══════════════════════════════════════════════════════════════
function navModel(role) {
  const mgr = role === 'manager' || role === 'admin';
  const tech = role === 'technician';
  const sales = role === 'sales';
  const pending = quotations.filter(q => q.status === 'pending').length;
  const rejected = quotations.filter(q => q.status === 'rejected').length;
  const low = stockAlerts().length;
  const item = (view, ico, label, extra) => Object.assign({ view, ico, label, badge: 0 }, extra || {});

  const groups = [
    { label: L('grpBusiness'), items: mgr ? [
        item('dashboard', 'dashboard', L('dashboard')),
        item('report', 'chart', L('report'), { short: L('shortReport') }),
      ] : [] },
    { label: L('grpDocs'), items: [
        // One name for every role (each does a different step on the same page).
        // The badge differs: approvers see what is waiting for them; Sales sees what came back rejected.
        item('bills', 'bills', L('bills'), { badge: mgr || tech ? pending : rejected, short: L('shortBills') }),
        !tech && item('customers', 'users', L('customers'), { short: L('shortCustomers') }),
      ].filter(Boolean) },
    { label: L('grpOps'), items: [
        item('po', 'po', L('po'), { short: L('shortJobs') }),
        !sales && item('stock', 'stock', L('stock'), { badge: low }),
        !sales && item('purchases', 'cart', L('purchases'), { badge: mgr ? waitingForMe() : toReceiveCount(), short: L('shortPurchases') }),
        !sales && item('materials', 'tag', L('materials'), { short: L('shortPrices') }),
      ].filter(Boolean) },
    { label: L('grpAdmin'), items: role === 'admin' ? [
        item('users', 'shield',   L('teamRoles'),   { sub: 'team' }),
        item('users', 'building', L('companyTab'),  { sub: 'company' }),
        item('users', 'receipt',  L('activityLog'), { sub: 'audit' }),
        item('users', 'archive',  L('archiveTab'),  { sub: 'archive' }),
      ] : role === 'manager' ? [item('users', 'shield', L('teamRoles'))] : [] },   // same name as the Admin's tab
  ].filter(g => g.items.length);

  const flat = groups.flatMap(g => g.items);
  // Phone tab bar: the pages each role opens most, then "More" for the rest.
  const priority = {
    sales:      ['bills', 'new', 'customers', 'po'],
    technician: ['bills', 'stock', 'purchases', 'po'],
    manager:    ['dashboard', 'bills', 'purchases', 'stock'],
    admin:      ['dashboard', 'bills', 'purchases', 'stock'],
  }[role] || ['bills'];
  const tabbar = priority.map(v => v === 'new' ? item('new', 'plus', L('newDoc')) : flat.find(it => it.view === v && !it.sub)).filter(Boolean);
  const overflow = flat.filter(it => !tabbar.includes(it));
  return { groups, flat, tabbar, overflow, home: flat[0].view };
}

function allowedViews(role) {
  const views = navModel(role).flat.map(it => it.view);
  if (role !== 'technician') views.push('new');
  return views;
}

function isCurrentNav(it) {
  if (it.sub) return currentView === 'users' && (adminTab || 'team') === it.sub;
  return currentView === it.view;
}

// Phone: the pages that don't fit in the tab bar.
function openMoreSheet() {
  closeMoreSheet();
  const nav = navModel(sessionStorage.getItem('userRole') || 'sales');
  const html = `
  <div id="moreSheet" class="scrim" onclick="if(event.target.id==='moreSheet')closeMoreSheet()">
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="moreTitle" style="max-width:420px;">
      <div class="sheet-head"><div id="moreTitle" class="h">${L('more')}</div>
        <button class="sheet-x" onclick="closeMoreSheet()" aria-label="${L('close')}">${icon('x','')}</button></div>
      <div>${nav.overflow.map(it => `
        <button class="row row-btn more-row" ${isCurrentNav(it) ? 'aria-current="page"' : ''}
          onclick="closeMoreSheet();${it.sub ? `switchAdminTab('${it.sub}')` : `switchView('${it.view}')`}">
          <span class="row-ico">${icon(it.ico,'')}</span>
          <span class="row-main"><span class="t">${esc(it.label)}</span></span>
          ${it.badge > 0 ? `<span class="tab-badge">${it.badge}</span>` : ''}${icon('chevR','more-chev')}
        </button>`).join('')}</div>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
  document.addEventListener('keydown', moreSheetKey);
}
function moreSheetKey(e) { if (e.key === 'Escape') closeMoreSheet(); }
function closeMoreSheet() {
  document.getElementById('moreSheet')?.remove();
  document.removeEventListener('keydown', moreSheetKey);
}

// Called once after sign-in: role-specific starting filters and reminders.
function applyRoleDefaults() {
  const role = sessionStorage.getItem('userRole') || 'sales';
  if (role === 'technician') statusFilter = 'pending';   // a technician's Bills & Invoices opens on what's waiting
}

// After sign-in: tell the people who restock about low items, and the people who
// read the monthly report that a new one is ready. Each shows once per session / month.
function startupNotices() {
  const role = sessionStorage.getItem('userRole') || 'sales';
  const mgr = role === 'manager' || role === 'admin';
  const store = (fn) => { try { return fn(); } catch (e) { return null; } };

  const waiting = mgr ? waitingForMe() : 0;
  if (waiting && !store(() => sessionStorage.getItem('prWaitingShown'))) {
    store(() => sessionStorage.setItem('prWaitingShown', '1'));
    showNotification(Lf('waitingForYou', { n: waiting }), {
      type: 'info',
      action: { label: L('openPurchases'), onClick: () => { purchaseFilter = 'pending'; switchView('purchases'); } },
    });
    return;   // one island at a time
  }

  // Overdue invoices: Sales, Manager and Owner follow up on money owed.
  const late = role !== 'technician' ? receivables().filter(x => x.p.overdue) : [];
  if (late.length && !store(() => sessionStorage.getItem('overdueShown'))) {
    store(() => sessionStorage.setItem('overdueShown', '1'));
    showNotification('⏰ ' + Lf('overdueNotice', { n: late.length }), {
      type: 'warn',
      detail: Lf('overdueDetail', { amt: fmt(owedSummary(late).total) }),
      action: { label: L('viewOverdue'), onClick: () => { statusFilter = 'overdue'; billsLimit = PAGE_SIZE; switchView('bills'); } },
    });
    return;   // one island at a time
  }

  const alerts = role !== 'sales' ? stockAlerts() : [];
  if (alerts.length && !store(() => sessionStorage.getItem('lowStockShown'))) {
    store(() => sessionStorage.setItem('lowStockShown', '1'));
    showNotification('⚠️ ' + Lf('signinLow', { n: alerts.length }), {
      type: 'warn',
      detail: alerts.slice(0, 3).map(s => s.name).join(', ') + (alerts.length > 3 ? '…' : ''),
      action: { label: L('openStock'), onClick: () => { stockFilter = 'low'; switchView('stock'); } },
    });
    return;   // one island at a time
  }

  // First visit in a new month: last month's report is complete.
  const thisMonth = localDateISO().slice(0, 7);
  if (mgr && store(() => localStorage.getItem('reportSeen')) !== thisMonth) {
    store(() => localStorage.setItem('reportSeen', thisMonth));
    const last = shiftMonth(thisMonth, -1);
    showNotification(Lf('reportReady', { m: monthName(last) }), {
      type: 'info',
      action: { label: L('viewReport'), onClick: () => { reportMonth = last; switchView('report'); } },
    });
  }
}

function tab(view, label, badge) {
  const cur = currentView === view;
  const b = badge > 0 ? `<span class="tab-badge">${badge}</span>` : '';
  return `<button class="tab" ${cur ? 'aria-current="page"' : ''} onclick="switchView('${view}')">${esc(label)}${b}</button>`;
}

function navItem(view, ico, label, badge, adminSub) {
  const cur = isCurrentNav({ view, sub: adminSub });
  const b = badge > 0 ? `<span class="tab-badge">${badge}</span>` : '';
  const onclick = adminSub ? `switchAdminTab('${adminSub}')` : `switchView('${view}')`;
  return `<button class="nav-item" ${cur ? 'aria-current="page"' : ''} onclick="${onclick}">${icon(ico)}<span>${esc(label)}</span>${b}</button>`;
}

async function switchAdminTab(t) {
  if (!(await confirmLeaveDocForm())) return;
  if (currentView === 'new') resetDocFormState();
  adminTab = t; currentView = 'users'; renderApp();
}
function bottomTab(view, ico, label, badge) {
  const cur = currentView === view;
  const dot = badge > 0 ? `<i class="tb-badge">${badge > 99 ? '99+' : badge}</i>` : '';
  return `<a href="#" ${cur ? 'aria-current="page"' : ''} onclick="event.preventDefault();switchView('${view}')"><span class="tb-ico">${icon(ico)}${dot}</span><span>${esc(label)}</span></a>`;
}

function renderContent() {
  const html = (() => {
    switch (currentView) {
      case 'dashboard': return renderDashboard();
      case 'report':    return renderReportView();
      case 'stock':     return renderStockView();
      case 'purchases': return renderPurchasesView();
      case 'bills':     return renderBillsView();
      case 'customers': return renderCustomersView();
      case 'new':       return renderNewQuotation();
      case 'users':     return renderUsersView();
      case 'po':        return renderPOView();
      case 'materials': return renderMaterialsView();
      default:          return renderBillsView();
    }
  })();
  if (currentView === 'users' && (adminTab || 'team') === 'team') setTimeout(() => adminLoadUsers(), 60);
  return html;
}

// ═══════════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════════
function renderDashboard() {
  const th = getLang() === 'th';
  // Revenue counts approved documents only, the same rule as the Monthly Report,
  // so the two pages never disagree. Drafts, pending and rejected aren't income yet.
  const approvedDocs = quotations.filter(isSale);   // quotations are offers, not revenue
  const total = approvedDocs.reduce((s, q) => s + (q.total || 0), 0);
  const vat   = approvedDocs.reduce((s, q) => s + (q.tax || 0), 0);
  // One approval figure, and it says what it divides by: approved out of everything
  // an approver has answered. What is still waiting is in "Waiting for you" above.
  const approved = quotations.filter(q => q.status === 'approved').length;
  const decided  = approved + quotations.filter(q => q.status === 'rejected').length;

  const byMonth = revenueByMonth(approvedDocs);
  const now = byMonth[byMonth.length - 1], prev = byMonth[byMonth.length - 2];
  const months = byMonth.some(m => m.value > 0) ? byMonth.map(m => ({ label: monthLabel(m.ym, th), value: m.value })) : [];

  return `
    <div class="view-head">
      <div><h1>${L('overview')}</h1><p>${L('activitySummary')}</p></div>
    </div>

    ${tasksPanel()}

    <div class="kpi-grid">
      ${kpi(L('totalRevenue'), baht(total), 'var(--brand)', Lf('kpiRevenueSub', { n: approvedDocs.length }))}
      ${kpi(L('kpiThisMonth') + ' · ' + monthLabel(now.ym, th), baht(now.value), 'var(--brand)', Lf('kpiLastMonth', { amt: fmt(prev.value) }))}
      ${kpi(L('vatCollected'), baht(vat), 'var(--accent)', L('kpiVatSub'))}
      ${kpi(L('kpiRate'), decided ? Math.round(approved / decided * 100) + '%' : '–', 'var(--st-approved)',
            decided ? Lf('kpiRateSub', { a: approved, d: decided }) : L('kpiRateNone'))}
    </div>

    ${receivablesCard()}

    <div class="grid-2 ov-split">
      <div class="card">
        <div class="card-head"><span class="card-title">${L('monthlyRevenue')}</span>
          <button class="act act-primary" onclick="switchView('report')">${L('report')} ${icon('arrowR','')}</button></div>
        <div class="card-pad">${months.length ? barChartSVG(months) : `<p class="muted" style="font-size:var(--t-meta);">${L('noRevenue')}</p>`}</div>
      </div>

      <div class="card">
        <div class="card-head">
          <span class="card-title">${L('recentDocs')}</span>
          <button class="act act-primary" onclick="switchView('bills')">${L('viewAll')} ${icon('arrowR','')}</button>
        </div>
        <div class="table-wrap">
          <table class="table phone-cards recent-docs">
            <thead><tr><th>${L('docCol')}</th><th class="num">${L('total')}</th><th>${L('statusCol')}</th></tr></thead>
            <tbody>${quotations.slice(0, 5).map(q => `
              <tr>
                <td class="c-main"><button type="button" class="row-link" onclick="viewQuotation('${q.id}')">${esc(q.customer)}</button>
                  <div class="cell-sub tnum">${esc(q.id)} · ${esc(q.date)}</div></td>
                <td class="num cell-strong tnum c-val">${baht(q.total)}</td>
                <td class="c-status">${getStatusPill(q.status)}</td>
              </tr>`).join('') || `<tr><td colspan="3">${emptyBody(L('noDocuments'), '')}</td></tr>`}</tbody>
          </table>
        </div>
      </div>
    </div>`;
}

// Revenue of the last n calendar months, ending this month. Months with no sales
// are kept as 0 so the chart never hides a quiet month or mislabels the current one.
function revenueByMonth(docs, n = 6) {
  const total = {};
  docs.forEach(q => { const m = (q.date || '').slice(0, 7); if (m) total[m] = round2((total[m] || 0) + (Number(q.total) || 0)); });
  const now = localDateISO().slice(0, 7);
  return Array.from({ length: n }, (_, i) => { const ym = shiftMonth(now, i - n + 1); return { ym, value: total[ym] || 0 }; });
}

function kpi(label, value, accent, sub, dir) {
  return `<div class="kpi" style="--kpi-accent:${accent};">
    <div class="kpi-l">${esc(label)}</div>
    <div class="kpi-v tnum">${value}</div>
    ${sub ? `<div class="kpi-d ${dir || 'flat'}">${esc(sub)}</div>` : ''}
  </div>`;
}

function monthLabel(ym, th) {
  const m = Number(ym.split('-')[1]);
  const en = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const tha = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  return (th ? tha : en)[m - 1] || ym;
}

function niceCeil(v) {
  if (v <= 0) return 1;
  const mag = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / mag;
  const step = n <= 1 ? 1 : n <= 1.5 ? 1.5 : n <= 2 ? 2 : n <= 2.5 ? 2.5
             : n <= 3 ? 3 : n <= 4 ? 4 : n <= 5 ? 5 : n <= 7.5 ? 7.5 : 10;
  return step * mag;
}

function barChartSVG(data) {
  const W = 520, H = 240, padL = 46, padR = 12, padT = 16, padB = 30;
  const x0 = padL, x1 = W - padR, y0 = padT, y1 = H - padB;
  const top = niceCeil(Math.max(...data.map(d => d.value), 1));
  const y = v => y1 - (v / top) * (y1 - y0);
  const slot = (x1 - x0) / data.length;
  const bw = Math.min(46, slot * 0.58);
  const fmtK = v => (v >= 1000 ? fmtInt(v / 1000) + 'k' : fmtInt(v));
  const grid = [0, top / 2, top].map(t => `
    <line x1="${x0}" y1="${y(t).toFixed(1)}" x2="${x1}" y2="${y(t).toFixed(1)}" stroke="var(--line-2)" stroke-width="1"/>
    <text x="${x0 - 6}" y="${(y(t) + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="var(--ink-3)">${fmtK(t)}</text>`).join('');
  const bars = data.map((d, i) => {
    const cx = x0 + i * slot + slot / 2;
    const h = Math.max(y1 - y(d.value), 0);
    const last = i === data.length - 1;
    return `
      <rect x="${(cx - bw / 2).toFixed(1)}" y="${y(d.value).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="var(--accent)" fill-opacity="${last ? '1' : '0.32'}"/>
      ${d.value > 0 || last ? `<text x="${cx.toFixed(1)}" y="${(y(d.value) - 6).toFixed(1)}" text-anchor="middle" font-size="10" fill="${last ? 'var(--ink)' : 'var(--ink-3)'}" font-weight="${last ? '700' : '400'}">${fmtInt(d.value / 1000)}</text>` : ''}
      <text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="10" fill="${last ? 'var(--ink)' : 'var(--ink-3)'}" font-weight="${last ? '700' : '400'}">${esc(d.label)}</text>`;
  }).join('');
  return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${getLang() === 'th' ? 'กราฟรายได้รายเดือน' : 'Monthly revenue bar chart'}">
    ${grid}
    <line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y1}" stroke="var(--line-3)" stroke-width="1"/>
    ${bars}
  </svg>`;
}

function stat(label, value, accent, sub) {
  return `<div class="stat" style="--stat-accent:${accent};">
    <div class="stat-label">${esc(label)}</div>
    <div class="stat-value tnum">${value}</div>
    ${sub ? `<div class="stat-sub">${esc(sub)}</div>` : ''}
  </div>`;
}
function kv(label, value, color) {
  return `<div class="spread" style="padding:7px 0;border-bottom:1px solid var(--line);">
    <span style="color:var(--ink-2);font-size:var(--t-meta);">${esc(label)}</span>
    <span class="tnum" style="font-weight:600;font-size:var(--t-meta);color:${color || 'var(--ink)'};">${value}</span>
  </div>`;
}
function statusColor(s){ return { draft:'var(--st-draft)', pending:'var(--st-pending)', approved:'var(--st-approved)', rejected:'var(--st-rejected)' }[s] || 'var(--ink-3)'; }
function statusWash(s){ return { draft:'var(--st-draft-wash)', pending:'var(--st-pending-wash)', approved:'var(--st-approved-wash)', rejected:'var(--st-rejected-wash)' }[s] || 'var(--surface-2)'; }

// ═══════════════════════════════════════════════════════════════
// DOCUMENTS (bills)
// ═══════════════════════════════════════════════════════════════
// Every filter narrows the same list (AND): status chip, customer, date range,
// document type and the search box can all be used together.
// withStatus/withText=false skip the status chip / search box, so the chips and
// header can show counts that don't go stale while the user types.
function billsFiltered(withStatus = true, withText = true) {
  const f = listFilters.bills;
  const s = withText ? searchQuery.trim().toLowerCase() : '';
  // 'unpaid' / 'overdue' are payment filters (payments.js); the rest are document statuses.
  const statusOk = d => statusFilter === 'all' ? true
    : statusFilter === 'unpaid' ? isUnpaid(d)
    : statusFilter === 'overdue' ? isOverdue(d)
    : d.status === statusFilter;
  return quotations.filter(d =>
    (!withStatus || statusOk(d)) &&
    (!f.name || d.customer === f.name) &&
    (!f.docType || d.docType === f.docType) &&
    inDateRange(d.date, f) &&
    (!s ||
      d.id.toLowerCase().includes(s) ||
      (d.customer || '').toLowerCase().includes(s) ||
      (d.customerEmail || '').toLowerCase().includes(s) ||
      (d.taxId && d.taxId.toLowerCase().includes(s)) ||
      d.items.some(i => (i.name || '').toLowerCase().includes(s))));
}

// Only the first `billsLimit` rows are drawn; "Show more" adds another page.
// Filtering 20,000 documents takes a few ms, but drawing them all takes seconds,
// so paging keeps the screen fast however large the data grows.
const PAGE_SIZE = 100;
let billsLimit = PAGE_SIZE;

function billsResultsHTML() {
  const list = billsFiltered();
  const shown = Math.min(list.length, billsLimit);
  const more = list.length > shown
    ? `<div style="text-align:center;margin-top:12px;"><button class="btn btn-secondary" onclick="showMoreBills()">${L('showMore')} <span class="muted">(${shown} / ${list.length})</span></button></div>`
    : '';
  return resultCount('bills', list.length) + (billViewMode === 'list' ? renderBillsList(list.slice(0, shown)) : renderBillsGrouped(list, shown)) + more;
}
function showMoreBills() {
  billsLimit += PAGE_SIZE;
  const host = document.getElementById('searchResults');
  if (host) host.innerHTML = billsResultsHTML(); else renderApp();
}

// CSV of exactly what the filters show. Quoted fields + BOM so Excel opens Thai text correctly.
function exportFilteredCSV() {
  const list = billsFiltered();
  if (!list.length) { showNotification('⚠️ ' + L('noDocuments')); return; }
  const cell = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const head = ['ID', 'Date', 'Type', 'Customer', 'Tax ID', 'Items', 'Subtotal', 'VAT', 'Total', 'Status', 'Due date', 'Paid', 'Balance', 'Payment'];
  const rows = list.map(q => {
    const p = payState(q);
    return [q.id, q.date, getDocTypeLabel(q.docType), q.customer, q.taxId,
      q.items.map(i => `${i.name} (${i.qty} x ${i.price})`).join('; '), q.subtotal, q.tax, q.total, q.status,
      p ? p.due : '', p ? p.paid : '', p ? p.balance : '', p ? (p.overdue ? 'overdue' : p.state) : ''].map(cell).join(',');
  });
  const blob = new Blob(['\ufeff' + [head.join(','), ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `documents_${localDateISO()}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  showNotification('✅ CSV exported', { detail: `${list.length} ${list.length === 1 ? 'document' : 'documents'}` });
}

function renderBillsView() {
  const scoped = billsFiltered(true, false);
  const facet = billsFiltered(false, false);
  const c = {
    all: facet.length,
    draft: facet.filter(q => q.status === 'draft').length,
    pending: facet.filter(q => q.status === 'pending').length,
    approved: facet.filter(q => q.status === 'approved').length,
    rejected: facet.filter(q => q.status === 'rejected').length,
    unpaid: facet.filter(isUnpaid).length,
    overdue: facet.filter(isOverdue).length,
  };

  const role = sessionStorage.getItem('userRole') || 'sales';
  const canCreate = role === 'sales' || role === 'admin' || role === 'manager';
  const th = getLang() === 'th';
  const tech = role === 'technician';
  const sub = tech
    ? Lf('approvalsSub', { n: quotations.filter(q => q.status === 'pending').length, all: quotations.length })
    : (th ? Lf('billsSub', { n: scoped.length }) : `${scoped.length} ${scoped.length === 1 ? 'document' : 'documents'}`);

  return `
    <div class="view-head">
      <div><h1>${L('bills')}</h1><p>${esc(sub)}</p></div>
      ${canCreate ? `<button class="btn btn-primary" onclick="switchView('new')">${icon('plus')}${L('newDoc')}</button>` : ''}
    </div>

    ${role === 'sales' || tech ? tasksPanel() : ''}

    <div class="card card-pad stack">
      <div class="spread" style="flex-wrap:wrap;">
        <div class="desk-only" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <div class="seg">
            ${seg('list', L('listView'))}${seg('date', L('byDate'))}${seg('customer', L('byCustomer'))}
          </div>
          <button class="btn btn-secondary btn-sm" onclick="exportFilteredCSV()" title="${th ? 'ส่งออกรายการที่กรองเป็น CSV' : 'Export the filtered list as CSV'}">${icon('download', '')}CSV</button>
        </div>
        <div class="chips">
          ${chip('all', L('allFilter'), c.all)}${chip('draft', L('draft'), c.draft)}${chip('pending', L('pending'), c.pending)}${chip('approved', L('approved'), c.approved)}${chip('rejected', L('rejected'), c.rejected)}
          ${tech ? '' : `<span class="chips-sep" aria-hidden="true"></span>${chip('unpaid', L('chipUnpaid'), c.unpaid)}${chip('overdue', L('chipOverdue'), c.overdue)}`}
        </div>
      </div>
      ${searchBox('bills', th ? 'ค้นหาด้วยเลขที่ ลูกค้า หรือรายการ…' : 'Search by ID, customer, item…')}
      ${filterBar('bills', L('customer2'), quotations.map(q => q.customer), `
        <div class="field phone-only"><span class="field-label">${L('viewAs')}</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;"><div class="seg">${seg('list', L('listView'))}${seg('date', L('byDate'))}${seg('customer', L('byCustomer'))}</div>
          <button class="btn btn-secondary btn-sm" onclick="exportFilteredCSV()">${icon('download', '')}CSV</button></div></div>
        <label class="field"><span class="field-label">${L('docType')}</span>
          <select class="select" onchange="setListFilter('bills','docType',this.value)">
            <option value="">${L('allTypes')}</option>
            ${['quotation', 'bill', 'invoice', 'tax-invoice'].map(v => `<option value="${v}" ${listFilters.bills.docType === v ? 'selected' : ''}>${esc(docTypeName(v))}</option>`).join('')}
          </select>
        </label>`)}
    </div>

    <div id="searchResults">${billsResultsHTML()}</div>`;
}

// ── COMBINED FILTERS ──────────────────────────────────────────
// Name + date range (+ any extra selects) shared by Documents, POs and Materials.
// Changing a filter re-renders the view; the search box keeps its own state.
function inDateRange(date, f) {
  let { from, to } = f;
  if (from && to && from > to) [from, to] = [to, from];  // forgive a reversed range
  return (!from || (date || '') >= from) && (!to || (date || '') <= to);  // ISO dates compare as strings
}
function filtersActive(key) {
  return Object.values(listFilters[key]).some(Boolean);
}
function setListFilter(key, field, value) {
  listFilters[key][field] = value;
  billsLimit = PAGE_SIZE;
  renderApp();
}
function clearListFilters(key) {
  Object.keys(listFilters[key]).forEach(k => { listFilters[key][k] = ''; });
  billsLimit = PAGE_SIZE;
  renderApp();
}
// The extra filters fold away behind one button so the list comes first;
// they open by themselves while a filter is in use.
let filtersOpen = {};
function toggleFilters(key) {
  filtersOpen[key] = !filtersShown(key);
  renderApp();
  document.getElementById('ft-' + key)?.focus();
}
function filtersShown(key) { return filtersOpen[key] ?? filtersActive(key); }
function filterBar(key, nameLabel, names, extra = '') {
  const f = listFilters[key];
  const opts = [...new Set(names.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'th'));
  const n = Object.values(f).filter(Boolean).length;
  const open = filtersShown(key);
  return `
    <div class="filters-toggle-row">
      <button id="ft-${key}" type="button" class="btn btn-secondary btn-sm" aria-expanded="${open}" aria-controls="fp-${key}" onclick="toggleFilters('${key}')">${icon('filter', '')}${L('filtersBtn')}${n ? ` <span class="filters-n tnum">${n}</span>` : ''}</button>
      ${n ? `<button class="btn btn-secondary btn-sm filters-clear" onclick="clearListFilters('${key}')">${icon('x', '')}${L('clearFilters')}</button>` : ''}
    </div>
    <div id="fp-${key}" class="filters"${open ? '' : ' hidden'}>
      <label class="field"><span class="field-label">${esc(nameLabel)}</span>
        <select class="select" onchange="setListFilter('${key}','name',this.value)">
          <option value="">${L('allFilter')}</option>
          ${opts.map(n => `<option value="${esc(n)}" ${f.name === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}
        </select>
      </label>
      <label class="field"><span class="field-label">${L('dateFrom')}</span>
        <input type="date" class="input" value="${esc(f.from)}" onchange="setListFilter('${key}','from',this.value)">
      </label>
      <label class="field"><span class="field-label">${L('dateTo')}</span>
        <input type="date" class="input" value="${esc(f.to)}" onchange="setListFilter('${key}','to',this.value)">
      </label>
      ${extra}
    </div>`;
}
// "3 results · Customer + date range" — shown whenever search text or a filter narrows the list.
function resultCount(key, n) {
  const th = getLang() === 'th';
  const s = getSearch(key).trim();
  const f = listFilters[key];
  const parts = [];
  if (s) parts.push(`“${esc(s)}”`);
  if (f.name) parts.push(esc(f.name));
  if (f.from || f.to) parts.push(`${esc(f.from || '…')} → ${esc(f.to || '…')}`);
  if (f.docType) parts.push(esc(docTypeName(f.docType)));
  if (!parts.length) return '';
  return `<div style="font-size:var(--t-micro);color:var(--ink-3);margin-bottom:8px;">${n} ${th ? 'ผลลัพธ์' : (n === 1 ? 'result' : 'results')} · ${parts.join(' + ')}</div>`;
}

function seg(mode, label) {
  return `<button aria-pressed="${billViewMode === mode}" onclick="billViewMode='${mode}';renderApp()">${esc(label)}</button>`;
}
function chip(val, label, n) {
  return `<button class="chip" aria-pressed="${statusFilter === val}" onclick="statusFilter='${val}';billsLimit=PAGE_SIZE;renderApp()">${esc(label)} <span class="n">${n}</span></button>`;
}

// ── LIVE SEARCH ───────────────────────────────────────────────
// Typing must not rebuild the whole page — that flashes the layout and
// drops focus on every keystroke. Instead we update only #searchResults
// in place and leave the input untouched.
function setSearch(key, val) {
  if (key === 'bills') searchQuery = val;
  else if (key === 'po') poSearchQuery = val;
  else if (key === 'mat') matSearchQuery = val;
  else if (key === 'stock') stockSearchQuery = val;
}
function getSearch(key) {
  return key === 'bills' ? searchQuery : key === 'po' ? poSearchQuery : key === 'stock' ? stockSearchQuery : matSearchQuery;
}
function searchResultsHTML(key) {
  return key === 'bills' ? billsResultsHTML()
    : key === 'po' ? poResultsHTML()
    : key === 'mat' ? matResultsHTML()
    : key === 'stock' ? stockResultsHTML() : '';
}
function onSearch(el, key) {
  setSearch(key, el.value);
  if (key === 'bills') billsLimit = PAGE_SIZE;
  const btn = document.querySelector('[data-search-clear="' + key + '"]');
  if (btn) btn.classList.toggle('hidden', !el.value);
  const host = document.getElementById('searchResults');
  if (host) host.innerHTML = searchResultsHTML(key);
  else renderApp();
}
function clearSearch(key) {
  setSearch(key, '');
  const input = document.querySelector('input[data-search="' + key + '"]');
  if (input) { input.value = ''; onSearch(input, key); input.focus(); }
  else renderApp();
}
function searchBox(key, placeholder) {
  const val = getSearch(key);
  return `
    <div class="search-wrap">
      ${icon('search', '')}
      <input class="input input-search" type="text" data-search="${key}" placeholder="${esc(placeholder)}" value="${esc(val)}"
        oninput="onSearch(this,'${key}')">
      <button class="search-clear${val ? '' : ' hidden'}" data-search-clear="${key}" onclick="clearSearch('${key}')" aria-label="Clear search">${icon('x', '')}</button>
    </div>`;
}

function renderBillsList(list) {
  if (!list.length) return emptyState(L('noDocuments'), L('tryFilter'), 'bills');
  return `
  <div class="card">
    <div class="table-wrap">
      <table class="table phone-cards" style="min-width:720px;">
        <thead><tr>
          <th>${L('docCol')}</th><th>${L('docType')}</th><th>${L('customer2')}</th><th>${L('itemsCol')}</th>
          <th class="num">${L('total')}</th><th>${L('statusCol')}</th><th>${L('actionsCol')}</th>
        </tr></thead>
        <tbody>${list.map(q => `
          <tr>
            <td class="c-sub" style="white-space:nowrap;"><div class="cell-strong">${esc(q.id)}</div><div class="cell-accent">${esc(q.date)}</div></td>
            <td class="c-sub">${getDocTypeBadge(q.docType)}</td>
            <td class="c-main"><div class="cell-strong">${esc(q.customer)}</div>${q.customerEmail ? `<div class="cell-sub">${esc(q.customerEmail)}</div>` : ''}</td>
            <td class="muted c-hide">${itemsText(q.items.length)}</td>
            <td class="num c-val"><div class="cell-strong tnum">${baht(q.total)}</div><div class="cell-sub tnum">VAT ฿${fmt(q.tax)}</div></td>
            <td class="c-status">${getStatusPill(q.status)}${q.status === 'rejected' && q.rejectionReason ? `<div style="margin-top:3px;font-size:var(--t-micro);color:var(--st-rejected);">“${esc(q.rejectionReason)}”</div>` : ''}${payCell(q)}${quoteCell(q)}</td>
            <td class="c-act" style="white-space:nowrap;">${getActionButtons(q)}</td>
          </tr>`).join('')}</tbody>
      </table>
    </div>
  </div>`;
}

function renderBillsGrouped(list, limit = Infinity) {
  if (!list.length) return emptyState(L('noDocuments'), L('tryFilter'), 'bills');
  const gk = billViewMode === 'date' ? 'date' : 'customer';
  const grouped = {};
  list.forEach(q => { const k = q[gk] || '—'; (grouped[k] = grouped[k] || []).push(q); });
  // Group totals use every document; only whole groups are drawn until `limit` rows are on screen.
  let drawn = 0;
  const groups = Object.entries(grouped).filter(([, items]) => { const take = drawn === 0 || drawn + items.length <= limit; if (take) drawn += items.length; return take; });
  return `<div class="stack">${groups.map(([key, items]) => {
    const tot = items.reduce((s, q) => s + q.total, 0);
    const tax = items.reduce((s, q) => s + q.tax, 0);
    return `
    <div class="card">
      <div class="card-head">
        <div><div style="font-weight:600;">${esc(key)}</div><div class="cell-sub">${items.length} doc${items.length === 1 ? '' : 's'}</div></div>
        <div style="text-align:right;"><div class="cell-strong tnum">${baht(tot)}</div><div class="cell-sub tnum">VAT ฿${fmt(tax)}</div></div>
      </div>
      ${items.map(q => `
        <div class="row">
          <div class="row-main">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span style="font-weight:600;font-size:var(--t-meta);">${esc(q.id)}</span>
              ${getDocTypeBadge(q.docType)}${getStatusPill(q.status)}${payPill(q)}${quotePill(q)}
            </div>
            <div class="s">${gk === 'date' ? esc(q.customer) : esc(q.date)} · ${esc(q.items.map(i => i.name).join(', '))}</div>
          </div>
          <div class="row-end">
            <div class="tnum" style="font-weight:600;">${baht(q.total)}</div>
            <div style="margin-top:3px;">${getActionButtons(q)}</div>
          </div>
        </div>`).join('')}
    </div>`;
  }).join('')}</div>`;
}

// ═══════════════════════════════════════════════════════════════
// CUSTOMERS
// ═══════════════════════════════════════════════════════════════
function renderCustomersView() {
  return `
    <div class="view-head">
      <div><h1>${L('customers')}</h1><p>${esc(Lf('customersSub', { c: customers.length, p: products.length }))}</p></div>
      <button class="btn btn-primary" onclick="showAddCustomerModal()">${icon('plus')}${L('addCustomer')}</button>
    </div>
    ${!customers.length ? emptyState(L('noCustomers'), L('addFirstCustomer'), 'users') : `
    <div class="card">
      <div class="table-wrap">
        <table class="table phone-cards" style="min-width:600px;">
          <thead><tr>
            <th>${L('name')}</th><th>${L('type')}</th><th>${L('email')}</th><th>${L('phone')}</th><th>${L('taxId')}</th><th>${L('actions')}</th>
          </tr></thead>
          <tbody>${customers.map(c => `
            <tr>
              <td class="c-main"><div class="cell-strong">${esc(c.name)}</div><div class="cell-sub">${esc(c.id)}</div></td>
              <td class="c-sub">${c.type === 'company'
                ? `<span class="pill pill-plain pill-neutral">${L('company')}</span>`
                : `<span class="pill pill-plain pill-brand">${L('individual')}</span>`}</td>
              <td class="muted c-sub">${esc(c.email) || '—'}</td>
              <td class="muted c-sub">${esc(c.phone) || '—'}</td>
              <td class="muted tnum c-sub">${esc(c.taxId) || '—'}</td>
              <td class="c-act" style="white-space:nowrap;">
                <button class="act act-primary" onclick="viewCustomer('${c.id}')">${L('view')}</button>
                <button class="act act-warn" onclick="editCustomer('${c.id}')">${L('edit')}</button>
                <button class="act act-danger" onclick="deleteCustomer('${c.id}')">${L('delete')}</button>
              </td>
            </tr>`).join('')}</tbody>
        </table>
      </div>
    </div>`}
    ${renderProductsPanel()}`;
}

// ═══════════════════════════════════════════════════════════════
// NEW DOCUMENT
// ═══════════════════════════════════════════════════════════════
function renderNewQuotation() {
  const role = sessionStorage.getItem('userRole') || 'sales';
  if (role === 'technician') {
    return `<div class="card"><div class="empty">
      <span class="empty-ico">${icon('shield','')}</span>
      <h3>${L('techView')}</h3>
    </div></div>`;
  }
  const editing = !!editingQuotationId;
  const dt = (val, t, s) => `
    <div class="dt-opt${val === 'bill' ? ' is-on' : ''}" id="dtc-${val}" onclick="selectDocType('${val}');markDocDirty()">
      <input type="radio" name="docType" value="${val}" ${val === 'bill' ? 'checked' : ''} style="display:none;">
      <div class="dt-t">${t}</div><div class="dt-s">${s}</div>
    </div>`;

  return `
  <div style="max-width:820px;margin:0 auto;width:100%;" class="stack">
    <button class="act act-primary" style="align-self:flex-start;" onclick="switchView('bills')">← ${L('bills')}</button>
    <div class="card">
      <div class="sheet-head" style="border-radius:var(--r-card) var(--r-card) 0 0;">
        <div><div class="k">${editing ? esc(editingQuotationId) : L('bills')}</div><div class="h">${L(editing ? 'editDocument' : 'newDoc')}</div></div>
      </div>
      <form id="docForm" onsubmit="submitQuotation(event)" oninput="markDocDirty(event)" onchange="markDocDirty(event)" class="sheet-body">
        <div class="field">
          <span class="field-label">${L('documentType')}</span>
          <div class="doctype" id="docTypeGroup">
            ${dt('quotation','Quotation','ใบเสนอราคา')}
            ${dt('bill','Bill','ใบเสร็จ')}
            ${dt('invoice','Invoice','ใบแจ้งหนี้')}
            ${dt('tax-invoice','Tax Invoice','ใบกำกับภาษี')}
          </div>
        </div>

        <div class="grid-2" style="max-width:500px;">
          <div class="field">
            <span class="field-label">${L('date')}</span>
            <input type="date" id="docDate" class="input" value="${localDateISO()}" required oninput="syncDueDate()">
          </div>
          <!-- Invoices: due date. Quotations: valid until. A bill is a receipt, already paid. -->
          <div class="field hidden" id="dueDateField">
            <span class="field-label" id="dueLabel">${L('dueDate')}</span>
            <input type="date" id="dueDate" class="input" value="${addDaysISO(localDateISO(), PAYMENT_TERM_DAYS)}" oninput="this.dataset.manual='1'">
            <span class="field-hint" id="dueHintText">${esc(Lf('dueHint', { n: PAYMENT_TERM_DAYS }))}</span>
          </div>
        </div>

        <div class="fieldset">
          <h3>${L('customerInfo')}</h3>
          <div class="grid-2">
            <div class="field">
              <span class="field-label">${L('customer2')} *</span>
              <input type="text" id="customerName" class="input" list="customerSuggestions" autocomplete="off" required
                placeholder="${esc(L('customerPh'))}" oninput="fillCustomerInfo(this)">
              <div id="customerHint" class="field-hint"></div>
            </div>
            <div class="field"><span class="field-label">${L('email')}</span><input type="email" id="customerEmail" class="input" placeholder="email@example.com"></div>
          </div>
          <datalist id="customerSuggestions">
            ${customers.map(c => `<option value="${esc(c.name)}">${esc([c.email, c.taxId].filter(Boolean).join(' · '))}</option>`).join('')}
          </datalist>
          <div class="field hidden" id="taxIdField"><span class="field-label">${L('taxId')}</span><input type="text" id="taxId" class="input" placeholder="0-1234-56789-01-2"></div>
          <div class="field"><span class="field-label">${L('address')}</span><textarea id="customerAddress" rows="2" class="textarea" placeholder="${esc(L('addressPh'))}"></textarea></div>
        </div>

        <div class="fieldset">
          <div class="spread"><h3>${L('itemsServices')}</h3>
            <button type="button" class="btn btn-secondary btn-sm" onclick="addItemRow();markDocDirty()">${icon('plus')}${L('addItem')}</button></div>
          <div id="itemsList" class="stack">${itemRowMarkup(1)}</div>
          <datalist id="itemSuggestions">
            ${itemSuggestions().map(s => `<option value="${esc(s.name)}">${s.price != null ? '฿' + fmt(s.price) : ''}${s.description ? ' · ' + esc(s.description) : ''}</option>`).join('')}
          </datalist>
        </div>

        <div class="fieldset" style="background:var(--surface-2);">
          <h3>${L('summary')}</h3>
          <div class="spread"><span class="muted" style="font-size:var(--t-meta);">${L('subtotal')}</span><span id="previewSubtotal" class="tnum" style="font-weight:600;">฿0.00</span></div>
          <div class="spread">
            <label style="display:flex;align-items:center;gap:7px;cursor:pointer;font-size:var(--t-meta);color:var(--ink-2);">
              <input type="checkbox" id="applyVat" checked onchange="updatePreview()" style="width:15px;height:15px;accent-color:var(--brand);">
              ${L('applyVat')}
            </label>
            <span id="previewTax" class="tnum" style="font-weight:600;">฿0.00</span>
          </div>
          <div class="spread" style="border-top:1px solid var(--line-2);padding-top:10px;">
            <b>${L('total')}</b>
            <span id="previewTotal" class="tnum" style="font-size:var(--t-h2);font-weight:700;color:var(--accent);">฿0.00</span>
          </div>
        </div>

        <div class="field"><span class="field-label">${L('notesTerms')}</span><textarea id="notes" rows="3" class="textarea" placeholder="${esc(L('notesPh'))}"></textarea></div>

        <!-- Sticky: keeps the running total and Save in reach on long documents -->
        <div class="doc-dock">
          <div class="doc-dock-total"><span>${L('total')}</span><b id="dockTotal" class="tnum">฿0.00</b></div>
          <button type="button" class="btn btn-secondary" onclick="switchView('bills')">${L('cancel')}</button>
          <button type="submit" class="btn btn-primary">${L(editing ? 'updateDocument' : 'saveDocument')}</button>
        </div>
      </form>
    </div>
  </div>`;
}

function itemRowMarkup(n) {
  return `
  <div class="item-row" style="border:1px solid var(--line-2);border-radius:var(--r-control);padding:12px;display:flex;flex-direction:column;gap:9px;">
    <div class="spread">
      <span class="item-no" style="font-size:var(--t-micro);font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--ink-3);">${L('itemN')}${n}</span>
      <button type="button" class="act act-danger" onclick="removeItemRow(this);markDocDirty()">${L('delete')}</button>
    </div>
    <div class="field"><span class="field-label">${L('productService')}</span><input type="text" class="item-name input" list="itemSuggestions" autocomplete="off" placeholder="${esc(L('itemPh'))}" required oninput="fillProductInfo(this)"></div>
    <div class="field"><span class="field-label">${L('descriptionLbl')}</span><input type="text" class="item-description input" placeholder="${esc(L('optionalDetail'))}"></div>
    <div class="grid-3">
      <div class="field"><span class="field-label">${L('qty')}</span><input type="number" class="item-qty input" min="1" value="1" required oninput="updateItemTotal(this)"></div>
      <div class="field"><span class="field-label">${L('unitPrice')}</span><input type="number" class="item-price input" min="0" step="0.01" required oninput="updateItemTotal(this)"></div>
      <div class="field"><span class="field-label">${L('amount')}</span><input type="text" class="item-total input" readonly tabindex="-1" value="฿0.00" style="background:var(--surface-2);color:var(--accent);font-weight:600;"></div>
    </div>
  </div>`;
}

function selectDocType(value) {
  ['quotation', 'bill', 'invoice', 'tax-invoice'].forEach(v => {
    const el = document.getElementById('dtc-' + v);
    if (el) { el.classList.toggle('is-on', v === value); const r = el.querySelector('input'); if (r) r.checked = (v === value); }
  });
  updateFormFields();
}
function updateFormFields() {
  const type = document.querySelector('input[name="docType"]:checked')?.value || 'bill';
  const taxField = document.getElementById('taxIdField');
  if (taxField) taxField.classList.toggle('hidden', type !== 'tax-invoice');
  const dueField = document.getElementById('dueDateField');
  if (dueField) dueField.classList.toggle('hidden', type === 'bill');
  const quote = type === 'quotation';
  const lbl = document.getElementById('dueLabel'), hint = document.getElementById('dueHintText');
  if (lbl) lbl.textContent = L(quote ? 'validUntil' : 'dueDate');
  if (hint) hint.textContent = Lf(quote ? 'validHint' : 'dueHint', { n: dueDays(type) });
  syncDueDate();
}
function dueDays(type) { return type === 'quotation' ? QUOTE_VALID_DAYS : PAYMENT_TERM_DAYS; }
// The due / valid-until date follows the document date until the user sets it by hand.
function syncDueDate() {
  const due = document.getElementById('dueDate');
  const date = document.getElementById('docDate')?.value;
  const type = document.querySelector('input[name="docType"]:checked')?.value || 'bill';
  if (due && date && !due.dataset.manual) due.value = addDaysISO(date, dueDays(type));
}
// legacy alias
function dtc() { return ''; }

// ═══════════════════════════════════════════════════════════════
// USERS
// ═══════════════════════════════════════════════════════════════
function renderUsersView() {
  const role = sessionStorage.getItem('userRole') || 'sales';
  const th = getLang() === 'th';

  if (role !== 'admin') {
    // Manager: team panel only
    return `<div style="max-width:960px;margin:0 auto;width:100%;" class="stack">
      <div class="view-head">
        <div><h1>${L('teamRoles')}</h1><p>${th ? 'ผู้จัดการ — เพิ่มได้เฉพาะ Sales และ Technician' : 'Manager — can add Sales & Technician only'}</p></div>
      </div>
      ${renderTeamPanel(false)}
    </div>`;
  }

  const t = adminTab || 'team';
  const sub = (id, label) => `<button ${t === id ? 'aria-current="page"' : ''} onclick="switchAdminTab('${id}')">${esc(label)}</button>`;
  const body = t === 'company' ? renderCompanyPanel() : t === 'audit' ? renderAuditPanel()
    : t === 'archive' ? renderArchivePanel() : renderTeamPanel(true);

  return `
  <div style="max-width:960px;margin:0 auto;width:100%;" class="stack">
    <div class="view-head">
      <div>
        <h1>${L('grpAdmin')}</h1>
        <p>${th ? 'จัดการทีมงาน สิทธิ์ ข้อมูลบริษัท บันทึกการใช้งาน และคลังข้อมูลเก่า' : 'Team, roles, company profile, activity log and archive'}</p>
      </div>
    </div>
    <div class="subtabs">
      ${sub('team',    L('teamRoles'))}
      ${sub('company', L('companyTab'))}
      ${sub('audit',   L('activityLog'))}
      ${sub('archive', L('archiveTab'))}
    </div>
    ${body}
  </div>`;
}

function renderTeamPanel(showRoleBar) {
  const role = sessionStorage.getItem('userRole') || 'sales';
  const isManager = role === 'manager';
  const th = getLang() === 'th';
  return `
  <div class="stack">
    ${showRoleBar ? `<div class="rolebar" id="au_rolecounts">
      <div class="rc"><div class="n">–</div><div class="l">${th ? 'สมาชิก' : 'Members'}</div></div>
      <div class="rc"><div class="n">–</div><div class="l">Sales</div></div>
      <div class="rc"><div class="n">–</div><div class="l">Technician</div></div>
      <div class="rc"><div class="n">–</div><div class="l">Manager</div></div>
      <div class="rc"><div class="n">–</div><div class="l">Director</div></div>
    </div>` : ''}

    <div class="card card-pad stack">
      <span class="card-title">${th ? 'สร้างบัญชีผู้ใช้ใหม่' : 'Create new user account'}</span>
      <div class="notice">${th ? 'หลังสร้างบัญชีแล้ว แจ้งอีเมลและรหัสผ่านให้ผู้ใช้เพื่อเข้าสู่ระบบ' : 'After creating a user, share their email and password so they can sign in.'}</div>
      <div class="grid-2">
        <div class="field"><span class="field-label">${L('fullName')} *</span><input type="text" id="au_name" class="input" placeholder="${th ? 'เช่น สมหญิง จันทร์เพ็ญ' : 'e.g. Somying Chanpen'}"></div>
        <div class="field"><span class="field-label">${L('email')} *</span><input type="email" id="au_email" class="input" placeholder="name@baigamgab.co"></div>
      </div>
      <div class="grid-2">
        <div class="field"><span class="field-label">${L('password')} *</span><input type="password" id="au_pass" class="input" placeholder="${th ? 'อย่างน้อย 6 ตัวอักษร' : 'Min 6 characters'}"></div>
        <div class="field"><span class="field-label">${L('roleLbl')} *</span>
          <select id="au_role" class="select">
            <option value="sales">Sales</option>
            <option value="technician">Technician</option>
            ${!isManager ? '<option value="manager">Manager</option><option value="admin">Director</option>' : ''}
          </select>
        </div>
      </div>
      <div><button class="btn btn-primary" onclick="adminCreateUser()">${L('createUser')}</button></div>
      <div id="au_error" class="alert-err hidden"></div>
      <div id="au_success" class="alert-ok hidden"></div>
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title">${L('allUsers')}</span></div>
      <div id="au_table" class="card-pad"><p class="muted" style="font-size:var(--t-meta);">${L('loadingUsers')}</p></div>
    </div>
  </div>`;
}

function renderCompanyPanel() {
  const th = getLang() === 'th';
  const line = (id, label, val) => `<div class="field"><span class="field-label">${label}</span><input id="${id}" class="input" value="${esc(val || '')}"></div>`;
  return `
  <div class="card card-pad stack">
    <span class="card-title">${th ? 'ข้อมูลบริษัทและภาษี' : 'Company & tax details'}</span>
    <div class="notice">${th ? 'ข้อมูลนี้จะแสดงบนหัวเอกสารและใบกำกับภาษี PDF' : 'Shown on document headers and tax-invoice PDFs.'}</div>
    <div class="field"><span class="field-label">${th ? 'ชื่อบริษัท' : 'Company name'}</span><input id="ci_name" class="input" value="${esc(companyInfo.name)}"></div>
    <div class="field"><span class="field-label">${th ? 'ที่อยู่' : 'Address'}</span><textarea id="ci_address" rows="2" class="textarea">${esc(companyInfo.address)}</textarea></div>
    <div class="grid-2">
      ${line('ci_phone', th ? 'โทรศัพท์' : 'Phone', companyInfo.phone)}
      ${line('ci_email', th ? 'อีเมล' : 'Email', companyInfo.email)}
    </div>
    <div class="grid-2">
      ${line('ci_taxId', th ? 'เลขประจำตัวผู้เสียภาษี' : 'Tax ID', companyInfo.taxId)}
      ${line('ci_website', th ? 'เว็บไซต์' : 'Website', companyInfo.website)}
    </div>
    <div><button class="btn btn-primary" onclick="saveCompanyInfo()">${L('saveChanges')}</button></div>
  </div>
  ${renderLimitsCard()}`;
}

// Purchase approval limits are changed on the Purchase Requests page (purchasing.js), where
// a Manager can change the limits for technicians too. This card only points there.
function renderLimitsCard() {
  const lim = purchaseLimits();
  return `<div class="card card-pad stack">
    <span class="card-title">${L('limitsTitle')}</span>
    <p class="tnum">${esc(Lf('limitsSavedDetail', { a: money0(lim.autoApprove), t: money0(lim.techMonthly), m: money0(lim.managerMax) }))}</p>
    <div class="notice">${esc(L('limitsMoved'))}</div>
    <div><button class="btn btn-secondary" onclick="switchView('purchases')">${L('limGoTo')} ${icon('arrowR', '')}</button></div>
  </div>`;
}

function saveCompanyInfo() {
  const g = id => (document.getElementById(id) || {}).value || '';
  companyInfo.name    = g('ci_name').trim();
  companyInfo.address = g('ci_address').trim();
  companyInfo.phone   = g('ci_phone').trim();
  companyInfo.email   = g('ci_email').trim();
  companyInfo.taxId   = g('ci_taxId').trim();
  companyInfo.website = g('ci_website').trim();
  if (typeof saveToLocalStorage === 'function') saveToLocalStorage();
  if (typeof syncCompanyInfoToFirebase === 'function') syncCompanyInfoToFirebase();
  showNotification(getLang() === 'th' ? 'บันทึกข้อมูลบริษัทแล้ว' : 'Company details saved');
}

function renderAuditPanel() {
  const th = getLang() === 'th';
  const ev = [];
  quotations.forEach(q => {
    if (q.submittedAt) ev.push({ t: q.submittedAt, who: q.submittedBy, act: th ? 'ส่งตรวจสอบ' : 'submitted', doc: q.id });
    if (q.approvedAt)  ev.push({ t: q.approvedAt,  who: q.approvedBy,  act: th ? 'อนุมัติ'    : 'approved',  doc: q.id });
    if (q.rejectedAt)  ev.push({ t: q.rejectedAt,  who: q.rejectedBy,  act: th ? 'ปฏิเสธ'     : 'rejected',  doc: q.id, note: q.rejectionReason });
    if (q.acceptedAt) ev.push({ t: q.acceptedAt, who: q.acceptedBy, act: L('evQAccepted'), doc: `${q.id} → ${q.jobId || ''}` });
    if (q.declinedAt) ev.push({ t: q.declinedAt, who: q.declinedBy, act: L('evQDeclined'), doc: q.id, note: q.declineReason });
    allPayments(q).forEach(p => {
      const doc = `${q.id} (฿${fmt(p.amount)}${Number(p.wht) > 0 ? ` + ${L('whtShort')} ฿${fmt(p.wht)}` : ''})`;
      if (p.at)       ev.push({ t: p.at,       who: p.by,       act: L('evPaid'),   doc });
      if (p.voidedAt) ev.push({ t: p.voidedAt, who: p.voidedBy, act: L('evVoided'), doc, note: p.voidReason });
    });
  });
  purchaseRequests.forEach(p => {
    const doc = `${p.id} (${p.itemName}, ฿${fmt(p.total)})`;
    if (p.requestedAt) ev.push({ t: p.requestedAt, who: p.requestedBy, act: L('evRequested'), doc });
    if (p.approvedAt)  ev.push({ t: p.approvedAt,  who: p.approvedBy,  act: L(p.approvedBy === 'system' ? 'evAutoApproved' : 'evApproved'), doc: p.id });
    if (p.rejectedAt)  ev.push({ t: p.rejectedAt,  who: p.rejectedBy,  act: th ? 'ไม่อนุมัติ' : 'rejected', doc: p.id, note: p.rejectReason });
    if (p.orderedAt)   ev.push({ t: p.orderedAt,   who: p.orderedBy,   act: L('evOrdered'), doc: p.id });
    if (p.receivedAt)  ev.push({ t: p.receivedAt,  who: p.receivedBy,  act: L('evReceived'), doc: p.id });
    if (p.cancelledAt) ev.push({ t: p.cancelledAt, who: p.cancelledBy, act: L('evCancelled'), doc: p.id });
  });
  // Deletes and archiving live in the archive, which is fetched on demand.
  if (!archiveLoaded) loadArchive().then(() => { if (currentView === 'users' && adminTab === 'audit') renderApp(); });
  ARCHIVE_LISTS.forEach(listName => Object.values(archive[listName] || {}).forEach(r => {
    if (r.inactiveAt) ev.push({ t: r.inactiveAt, who: r.inactiveBy, doc: r.id,
      act: r.inactiveReason === 'archived' ? (th ? 'เก็บเข้าคลัง' : 'archived') : (th ? 'ลบ' : 'deleted') });
  }));
  ev.sort((a, b) => (a.t < b.t ? 1 : -1));
  const rows = ev.slice(0, 40).map(e => {
    const d = new Date(e.t);
    const tm = d.toLocaleDateString(th ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short' }) +
      ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    return `<div class="le">
      <span class="tm">${esc(tm)}</span>
      <span><span class="who">${esc((e.who || '').split('@')[0] || '—')}</span> ${esc(e.act)} <b>${esc(e.doc)}</b>${e.note ? ` — <span class="note">“${esc(e.note)}”</span>` : ''}</span>
    </div>`;
  }).join('');
  return `<div class="card">
    <div class="card-head"><span class="card-title">${th ? 'บันทึกการใช้งาน' : 'Activity log'}</span><span class="cell-sub">${ev.length} ${th ? 'รายการ' : 'events'}</span></div>
    ${ev.length ? `<div class="log">${rows}</div>` : emptyBody(th ? 'ยังไม่มีบันทึก' : 'No activity yet', '')}
  </div>`;
}

// ── ARCHIVE (soft-deleted + archived records) ─────────────────
const ARCHIVE_KIND = {
  quotations:     ['Document', 'เอกสาร'],
  purchaseOrders: ['Purchase order', 'ใบสั่งซื้อ'],
  customers:      ['Customer', 'ลูกค้า'],
  products:       ['Product', 'สินค้า'],
  poCosts:        ['PO cost', 'ค่าใช้จ่าย PO'],
  materialPrices: ['Material price', 'ราคาวัสดุ'],
  stockItems:     ['Stock item', 'รายการสต็อก'],
};

function renderArchivePanel() {
  const th = getLang() === 'th';
  if (!archiveLoaded) loadArchive().then(() => { if (currentView === 'users' && adminTab === 'archive') renderApp(); });

  const dead = findDeadRecords(archiveMonths);
  const deadN = dead.quotations.length + dead.purchaseOrders.length;
  const all = ARCHIVE_LISTS.flatMap(listName => Object.values(archive[listName] || {}).map(r => ({ listName, r })));
  const n = { all: all.length, deleted: 0, archived: 0 };
  all.forEach(({ r }) => { if (n[r.inactiveReason] !== undefined) n[r.inactiveReason]++; });
  const shown = all
    .filter(({ r }) => archiveFilter === 'all' || r.inactiveReason === archiveFilter)
    .sort((a, b) => (a.r.inactiveAt < b.r.inactiveAt ? 1 : -1));
  const fchip = (val, label) => `<button class="chip" aria-pressed="${archiveFilter === val}" onclick="setArchiveFilter('${val}')">${esc(label)} <span class="n">${n[val]}</span></button>`;

  const rows = shown.map(({ listName, r }) => {
    const title = r.customer || r.name || r.materialName || r.description || '—';
    const amount = r.total ?? r.amount ?? r.pricePerUnit ?? r.price;
    const when = new Date(r.inactiveAt);
    return `<tr>
      <td><div class="cell-strong">${esc(r.id)}</div><div class="cell-sub">${esc(ARCHIVE_KIND[listName][th ? 1 : 0])}</div></td>
      <td><div class="cell-strong">${esc(title)}</div><div class="cell-sub">${esc(r.date || '')}</div></td>
      <td class="num tnum">${amount != null ? baht(amount) : '—'}</td>
      <td><span class="pill ${r.inactiveReason === 'archived' ? 'pill-neutral' : 'pill-rejected'}">${r.inactiveReason === 'archived' ? (th ? 'เก็บเข้าคลัง' : 'Archived') : (th ? 'ลบแล้ว' : 'Deleted')}</span>
        <div class="cell-sub">${esc(when.toLocaleDateString(th ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }))} · ${esc((r.inactiveBy || '').split('@')[0] || '—')}</div></td>
      <td><button class="act act-pos" onclick="restoreFromArchive('${listName}','${esc(r.id)}')">${th ? 'กู้คืน' : 'Restore'}</button></td>
    </tr>`;
  }).join('');

  return `<div class="stack">
    <div class="card card-pad stack">
      <span class="card-title">${th ? 'เก็บข้อมูลเก่าเข้าคลัง' : 'Archive old records'}</span>
      <div class="notice">${th
        ? 'ค้นหาเอกสารที่ปิดแล้ว (อนุมัติ/ปฏิเสธ) และใบสั่งซื้อที่เสร็จสิ้นซึ่งเก่ากว่าที่กำหนด แล้วย้ายเข้าคลัง ข้อมูลไม่ถูกลบ แต่จะไม่ถูกโหลดตอนเปิดแอป ทำให้แอปเร็วขึ้นเมื่อข้อมูลมากขึ้น'
        : 'Finds closed documents (approved or rejected) and completed purchase orders older than the cut-off and moves them to the archive. Nothing is erased, but archived records are no longer downloaded when the app starts, so it stays fast as data grows.'}</div>
      <div class="filters">
        <label class="field"><span class="field-label">${th ? 'เก่ากว่า' : 'Older than'}</span>
          <select class="select" onchange="setArchiveMonths(this.value)">
            ${[3, 6, 12, 24].map(m => `<option value="${m}" ${archiveMonths === m ? 'selected' : ''}>${m} ${th ? 'เดือน' : 'months'}</option>`).join('')}
          </select>
        </label>
        <div class="field"><span class="field-label">${th ? 'ตรงเงื่อนไข' : 'Matches'}</span>
          <div style="padding:8px 0;font-size:var(--t-meta);"><b>${dead.quotations.length}</b> ${th ? 'เอกสาร' : 'documents'} · <b>${dead.purchaseOrders.length}</b> POs <span class="cell-sub">(${th ? 'ก่อน' : 'before'} ${esc(dead.cutoff)})</span></div>
        </div>
        <button class="btn btn-primary" ${deadN ? '' : 'disabled'} onclick="archiveOldRecords()">${icon('box', '')}${th ? `เก็บเข้าคลัง ${deadN} รายการ` : `Archive ${deadN} record${deadN === 1 ? '' : 's'}`}</button>
      </div>
    </div>

    <div class="card">
      <div class="card-head" style="flex-wrap:wrap;gap:8px;">
        <span class="card-title">${th ? 'ข้อมูลที่ลบและเก็บเข้าคลัง' : 'Deleted & archived records'}</span>
        <div class="chips">${fchip('all', L('allFilter'))}${fchip('deleted', th ? 'ลบแล้ว' : 'Deleted')}${fchip('archived', th ? 'เก็บเข้าคลัง' : 'Archived')}
          <button class="chip" onclick="refreshArchive()">${th ? 'รีเฟรช' : 'Refresh'}</button></div>
      </div>
      ${!archiveLoaded ? `<div class="card-pad"><p class="muted" style="font-size:var(--t-meta);">${th ? 'กำลังโหลด…' : 'Loading…'}</p></div>`
        : shown.length ? `<div class="table-wrap"><table class="table" style="min-width:680px;">
            <thead><tr><th>${th ? 'รายการ' : 'Record'}</th><th>${th ? 'ชื่อ / วันที่' : 'Name / date'}</th><th class="num">${L('total')}</th><th>${L('statusCol')}</th><th></th></tr></thead>
            <tbody>${rows}</tbody></table></div>`
        : emptyBody(th ? 'คลังว่างเปล่า' : 'Archive is empty', th ? 'รายการที่ลบหรือเก็บเข้าคลังจะแสดงที่นี่และกู้คืนได้' : 'Deleted and archived records appear here and can be restored.')}
    </div>
  </div>`;
}

function adminLoadUsers() {
  const container = document.getElementById('au_table');
  if (!container) return;
  const role = sessionStorage.getItem('userRole');
  const isManager = role === 'manager';
  if (typeof database === 'undefined' || !database) {
    container.innerHTML = `<p class="alert-err">${L('notConnected')}</p>`;
    return;
  }
  container.innerHTML = `<p class="muted" style="font-size:var(--t-meta);">${L('loading')}</p>`;

  let done = false;
  const unsub = auth.onAuthStateChanged(user => {
    if (done) return;
    if (!user) return;
    done = true; unsub(); doLoad();
  });
  if (auth.currentUser) { done = true; doLoad(); }

  function doLoad() {
    // Photos are a bonus: without them (or before the rules are published) the list still shows.
    const photos = database.ref('userPhotos').once('value').then(s => s.val() || {}).catch(() => ({}));
    Promise.all([database.ref('users').once('value'), photos]).then(([snap, faces]) => {
      const data = snap.val();
      if (!data) { container.innerHTML = `<p class="muted" style="font-size:var(--t-meta);">${L('noUsers')}</p>`; return; }
      const me = auth.currentUser && auth.currentUser.uid;
      // People with access first; removed ones stay listed at the end so the Director can put them back.
      const rows = Object.entries(data)
        .sort(([, a], [, b]) => hasAccess(b) - hasAccess(a))
        .map(([uid, u]) => userRow(uid, u || {}, { me, isManager, photo: faces[uid] })).join('');
      container.innerHTML = `<div class="table-wrap"><table class="table" style="min-width:${isManager ? 620 : 760}px;">
        <thead><tr><th>Name</th><th>${L('email')}</th><th>Role</th><th>Created</th><th>Change role</th>${isManager ? '' : `<th>${L('accessCol')}</th>`}</tr></thead>
        <tbody>${rows}</tbody></table></div>`;

      const rc = document.getElementById('au_rolecounts');
      if (rc) {
        const k = { total: 0, sales: 0, technician: 0, manager: 0, admin: 0 };
        Object.values(data).filter(hasAccess).forEach(u => { k.total++; k[u.role]++; });
        const th = getLang() === 'th';
        rc.innerHTML = `
          <div class="rc"><div class="n">${k.total}</div><div class="l">${th ? 'สมาชิก' : 'Members'}</div></div>
          <div class="rc"><div class="n">${k.sales}</div><div class="l">Sales</div></div>
          <div class="rc"><div class="n">${k.technician}</div><div class="l">Technician</div></div>
          <div class="rc"><div class="n">${k.manager}</div><div class="l">Manager</div></div>
          <div class="rc"><div class="n">${k.admin}</div><div class="l">Director</div></div>`;
      }
    }).catch(err => {
      container.innerHTML = `<p class="alert-err">Error: ${esc(err.message)}</p>`;
    });
  }
}

// One person in the team table. Only the Director sees Remove / Restore access, and never for themselves.
function userRow(uid, u, { me, isManager, photo } = {}) {
  const rolePill = { admin:'pill-rejected', manager:'pill-open', sales:'pill-approved', technician:'pill-draft' };
  const active = hasAccess(u), removed = !active && !!u.removedAt;
  const ids = `data-uid="${esc(uid)}" data-who="${esc(u.name || u.email || uid)}"`;
  const opt = (v, label) => `<option value="${v}" ${u.role === v ? 'selected' : ''}>${label}</option>`;
  const note = removed ? Lf('accessRemovedBy', { d: new Date(u.removedAt).toLocaleDateString(), who: u.removedBy || '—' }) : '';
  const roleSelect = `<select class="select" style="width:auto;padding:5px 8px;font-size:var(--t-micro);" data-uid="${esc(uid)}" data-role="${esc(u.role)}" onchange="adminSaveRole(this.dataset.uid,this.dataset.role,this)">
              ${active ? '' : `<option value="" selected disabled>${L('chooseRole')}</option>`}
              ${opt('sales', 'Sales')}${opt('technician', 'Technician')}${isManager ? '' : opt('manager', 'Manager') + opt('admin', 'Director')}
            </select>`;
  const access = uid === me ? `<span class="muted">${L('accessYou')}</span>`
    : active ? `<button class="act act-danger" ${ids} onclick="adminRemoveAccess(this.dataset.uid,this.dataset.who)">${L('removeAccess')}</button>`
    : removed ? `<button class="act act-primary" ${ids} onclick="adminRestoreAccess(this.dataset.uid,this.dataset.who)">${L('restoreAccess')}</button>` : '—';
  return `
        <tr>
          <td class="cell-strong"><span class="with-thumb">${avatar(u.name || u.email, photo)}<span>${esc(u.name) || '—'}</span></span></td>
          <td class="muted">${esc(u.email) || '—'}</td>
          <td><span class="pill pill-plain ${(active && rolePill[u.role]) || 'pill-neutral'}">${active ? getRoleLabel(u.role) : L('noAccess')}</span></td>
          <td class="muted">${u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
          <td>${removed ? `<span class="muted">${esc(note)}</span>` : roleSelect}</td>
          ${isManager ? '' : `<td style="white-space:nowrap;">${access}</td>`}
        </tr>`;
}

// Read the record just before writing, so a change made meanwhile on another device is not lost.
async function changeAccess(uid, build) {
  const ref = database.ref('users/' + uid);
  const record = (await ref.once('value')).val();
  const change = record && build(record);
  if (change) await ref.update(change);
}

async function adminRemoveAccess(uid, who) {
  if (sessionStorage.getItem('userRole') !== 'admin' || (auth.currentUser && auth.currentUser.uid === uid)) return;
  if (!(await confirmDialog({ title: Lf('removeAccessTitle', { who }), message: L('removeAccessMsg'), confirmLabel: L('removeAccess'), danger: true }))) return;
  try {
    await changeAccess(uid, r => hasAccess(r) && removedRecord(r, sessionStorage.getItem('userEmail')));
    showNotification('✅ ' + Lf('accessRemoved', { who }), { action: { label: L('undo'), onClick: () => adminRestoreAccess(uid, who) } });
  } catch (err) {
    showNotification('❌ ' + L('accessFailed'), { detail: err.message });
  }
  adminLoadUsers();
}

async function adminRestoreAccess(uid, who) {
  if (sessionStorage.getItem('userRole') !== 'admin') return;
  try {
    await changeAccess(uid, r => !hasAccess(r) && restoredRecord(r));
    showNotification('✅ ' + Lf('accessRestored', { who }));
  } catch (err) {
    showNotification('❌ ' + L('accessFailed'), { detail: err.message });
  }
  adminLoadUsers();
}

function adminSaveRole(uid, currentRole, sel) {
  const newRole = sel.value;
  const isManager = sessionStorage.getItem('userRole') === 'manager';
  if (isManager && (newRole === 'admin' || newRole === 'manager')) {
    showNotification('⚠️ Managers cannot assign Director or Manager roles');
    sel.value = currentRole; return;
  }
  database.ref('users/' + uid + '/role').set(newRole)
    .then(() => showNotification('Role updated to ' + getRoleLabel(newRole)))
    .catch(err => showNotification('❌ Could not update role', { detail: err.message }));
}

async function adminCreateUser() {
  const name  = document.getElementById('au_name').value.trim();
  const email = document.getElementById('au_email').value.trim();
  const pass  = document.getElementById('au_pass').value;
  const role  = document.getElementById('au_role').value;
  const errEl = document.getElementById('au_error');
  const okEl  = document.getElementById('au_success');
  errEl.classList.add('hidden'); okEl.classList.add('hidden');

  if (!name || !email || !pass) { errEl.textContent = 'Please fill all fields.'; errEl.classList.remove('hidden'); return; }
  if (pass.length < 6) { errEl.textContent = 'Password must be at least 6 characters.'; errEl.classList.remove('hidden'); return; }

  try {
    let sec;
    try { sec = firebase.app('sec'); } catch (e) { sec = firebase.initializeApp(firebase.app().options, 'sec'); }
    const secAuth = sec.auth();
    let uid;
    try {
      const cred = await secAuth.createUserWithEmailAndPassword(email, pass);
      uid = cred.user.uid;
    } catch (e) {
      if (e.code === 'auth/email-already-in-use') {
        const cred = await secAuth.signInWithEmailAndPassword(email, pass);
        uid = cred.user.uid;
      } else throw e;
    }
    await secAuth.signOut();
    const before = (await database.ref('users/' + uid).once('value')).val();
    if (before && before.removedAt && sessionStorage.getItem('userRole') !== 'admin') throw new Error(L('accessDirectorOnly'));
    await database.ref('users/' + uid).set({ name, email, role, createdAt: new Date().toISOString() });
    okEl.textContent = 'User "' + name + '" created as ' + getRoleLabel(role) + '.';
    okEl.classList.remove('hidden');
    document.getElementById('au_name').value = '';
    document.getElementById('au_email').value = '';
    document.getElementById('au_pass').value = '';
    adminLoadUsers();
  } catch (err) {
    const msgs = { 'auth/invalid-email':'Invalid email.', 'auth/weak-password':'Password too short.', 'auth/wrong-password':'Email exists but password is wrong.' };
    errEl.textContent = msgs[err.code] || err.message;
    errEl.classList.remove('hidden');
  }
}

// ═══════════════════════════════════════════════════════════════
// PURCHASE ORDERS
// ═══════════════════════════════════════════════════════════════
function poResultsHTML() {
  const role = sessionStorage.getItem('userRole') || 'sales';
  const canEdit = role === 'sales' || role === 'admin' || role === 'manager';

  let list = poFiltered();
  if (poStatusFilter !== 'all') list = list.filter(p => p.status === poStatusFilter);
  if (poSearchQuery) {
    const s = poSearchQuery.toLowerCase();
    list = list.filter(p => p.id.toLowerCase().includes(s) || (p.customer || '').toLowerCase().includes(s) || p.items.some(i => (i.name || '').toLowerCase().includes(s)));
  }
  const poPill = { 'open':'pill-open', 'in-progress':'pill-progress', 'completed':'pill-completed' };
  const poLbl  = { 'open':L('open'), 'in-progress':L('inProgress'), 'completed':L('completed') };

  const rows = list.map(po => {
    const actions = [];
    if (canEdit && po.status === 'open') actions.push(`<button class="act act-warn" onclick="updatePOStatus('${po.id}','in-progress')">${L('start')}</button>`);
    if (canEdit && po.status === 'in-progress') actions.push(`<button class="act act-pos" onclick="convertPOToInvoice('${po.id}')">${L('convertInvoice')}</button>`);
    actions.push(`<button class="act act-pos" onclick="openPOCostPanel('${po.id}')">${L('costs')}</button>`);
    if (canEdit && po.status !== 'completed') actions.push(`<button class="act act-warn" onclick="openPOForm('${po.id}')">${L('edit')}</button>`);
    if (canEdit && po.status !== 'completed') actions.push(`<button class="act act-danger" onclick="deletePO('${po.id}')">${L('delete')}</button>`);
    return `
    <tr>
      <td class="c-sub"><div class="cell-strong" style="color:var(--accent);">${esc(po.id)}</div>${po.fromQuotation ? `<button class="act act-primary" style="padding-left:0;" onclick="viewQuotation('${esc(po.fromQuotation)}')">${esc(Lf('qFrom', { id: po.fromQuotation }))}</button>` : ''}</td>
      <td class="muted c-sub">${esc(po.date)}</td>
      <td class="cell-strong c-main">${esc(po.customer)}</td>
      <td class="muted c-hide">${itemsText(po.items.length)}</td>
      <td class="num cell-strong tnum c-val">${baht(po.total)}</td>
      <td class="c-status">${`<span class="pill ${poPill[po.status] || 'pill-neutral'}">${poLbl[po.status] || po.status}</span>`}
        ${po.linkedInvoiceId ? `<div style="margin-top:3px;"><button class="act act-primary" onclick="viewQuotation('${esc(po.linkedInvoiceId)}')">→ ${esc(po.linkedInvoiceId)}</button></div>` : ''}</td>
      <td class="c-act" style="white-space:nowrap;">${orderActions(actions.join(''))}</td>
    </tr>`;
  }).join('');

  return resultCount('po', list.length) + (list.length === 0
    ? emptyState(purchaseOrders.length === 0 ? L('noOrders') : 'No orders match your filter.', canEdit ? 'Create a purchase order to get started.' : '', 'po')
    : `<div class="card"><div class="table-wrap"><table class="table phone-cards" style="min-width:760px;">
        <thead><tr>
          <th>${L('poId')}</th><th>${L('date')}</th><th>${L('customer')}</th><th>${L('itemsCol')}</th>
          <th class="num">${L('total')}</th><th>${L('statusCol')}</th><th>${L('actions')}</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table></div></div>`);
}

// Customer + date range filters for POs (status and search are applied on top).
function poFiltered() {
  const f = listFilters.po;
  return purchaseOrders.filter(p => (!f.name || p.customer === f.name) && inDateRange(p.date, f));
}

function renderPOView() {
  const role = sessionStorage.getItem('userRole') || 'sales';
  const canEdit = role === 'sales' || role === 'admin' || role === 'manager';

  const facet = poFiltered();
  const counts = { all: facet.length, open: 0, 'in-progress': 0, completed: 0 };
  facet.forEach(p => { if (counts[p.status] !== undefined) counts[p.status]++; });
  const poChip = (val, label) => `<button class="chip" aria-pressed="${poStatusFilter === val}" onclick="poStatusFilter='${val}';renderApp()">${esc(label)} <span class="n">${counts[val]}</span></button>`;

  return `
    <div class="view-head">
      <div><h1>${L('po')}</h1><p>${esc(L('poSub'))} · ${purchaseOrders.length} ${L('ordersCount')}</p></div>
      ${canEdit ? `<button class="btn btn-primary" onclick="openPOForm()">${icon('plus')}${L('newPO')}</button>` : ''}
    </div>

    <div class="card card-pad stack">
      ${searchBox('po', 'Search by PO ID, customer, item…')}
      ${filterBar('po', L('customer2'), purchaseOrders.map(p => p.customer))}
      <div class="chips">
        ${poChip('all', L('allFilter'))}${poChip('open', L('open'))}${poChip('in-progress', L('inProgress'))}${poChip('completed', L('completed'))}
      </div>
    </div>

    <div id="searchResults">${poResultsHTML()}</div>`;
}

// ═══════════════════════════════════════════════════════════════
// MATERIAL COST PER SUPPLIER
// ═══════════════════════════════════════════════════════════════
function matGrouped() {
  const f = listFilters.mat;
  let list = materialPrices.filter(m => (!f.name || m.supplier === f.name) && inDateRange(m.date, f));
  if (matSearchQuery) {
    const s = matSearchQuery.toLowerCase();
    list = list.filter(m => (m.materialName || '').toLowerCase().includes(s) || (m.supplier || '').toLowerCase().includes(s));
  }
  const grouped = {};
  list.forEach(m => { (grouped[m.materialName] = grouped[m.materialName] || []).push(m); });
  return grouped;
}

function matResultsHTML() {
  const grouped = matGrouped();
  const blocks = Object.entries(grouped).map(([matName, entries]) => {
    const minPrice = Math.min(...entries.map(e => e.pricePerUnit));
    const maxPrice = Math.max(...entries.map(e => e.pricePerUnit));
    const saving = entries.length > 1 ? maxPrice - minPrice : 0;
    const rows = entries.slice().sort((a, b) => a.pricePerUnit - b.pricePerUnit).map(e => {
      const cheap = e.pricePerUnit === minPrice && entries.length > 1;
      return `<tr>
        <td class="cell-strong">${esc(e.supplier)}</td>
        <td class="num tnum" style="${cheap ? 'color:var(--pos);font-weight:700;' : ''}">฿${fmt(e.pricePerUnit)}
          ${cheap ? `<span class="pill pill-plain pill-approved" style="margin-left:6px;">${L('cheapest')}</span>` : ''}</td>
        <td class="muted">${esc(e.date)}</td>
        <td class="cell-accent">${esc(e.poId) || '—'}</td>
        <td><button class="icon-btn" onclick="deleteMaterialPrice('${e.id}')">${icon('trash','')}</button></td>
      </tr>`;
    }).join('');
    return `
    <div class="card">
      <div class="card-head">
        <span style="font-weight:600;">${esc(matName)}</span>
        ${saving > 0 ? `<span class="pill pill-plain pill-approved">฿${fmt(saving)} ${L('saveVs')}</span>` : ''}
      </div>
      <div class="table-wrap"><table class="table" style="min-width:520px;">
        <thead><tr><th>${L('supplierCol')}</th><th class="num">${L('priceUnitCol')}</th><th>${L('dateCol')}</th><th>${L('fromPOCol')}</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
    </div>`;
  }).join('');

  const n = Object.values(grouped).reduce((s, e) => s + e.length, 0);
  if (Object.keys(grouped).length === 0 && materialPrices.length) {
    return resultCount('mat', 0) + emptyState(L('noResults'), L('tryFilter2'), 'box');
  }
  return Object.keys(grouped).length === 0
    ? `<div class="card"><div class="empty">
        <span class="empty-ico">${icon('box','')}</span>
        <h3>${L('noMaterialsMsg')}</h3>
        <p>Open a Purchase Order → <b>${L('costs')}</b> → add a <b>${L('material')}</b> cost with a supplier name.</p>
      </div></div>`
    : resultCount('mat', n) + `<div class="stack">${blocks}</div>`;
}

function renderMaterialsView() {
  return `
    <div class="view-head">
      <div><h1>${L('materialCostTitle')}</h1><p>${esc(L('matSub'))} · ${Object.keys(matGrouped()).length} ${L('materialsTracked')}</p></div>
      <button class="btn btn-primary" onclick="openAddMaterialForm()">${icon('plus')}${L('addMaterial')}</button>
    </div>

    <div class="card card-pad stack">
      ${searchBox('mat', 'Search by material or supplier…')}
      ${filterBar('mat', L('supplierCol'), materialPrices.map(m => m.supplier))}
    </div>

    <div id="searchResults">${matResultsHTML()}</div>`;
}

function deleteMaterialPrice(id) {
  removeWithUndo('materialPrices', id, L('entryDeleted'));
}

function openAddMaterialForm() {
  const today = new Date().toISOString().slice(0, 10);
  const modal = `
  <div id="matModal" class="scrim" onclick="if(event.target.id==='matModal')closeMatModal()">
    <div class="sheet" style="max-width:460px;">
      <div class="sheet-head">
        <div class="h">${L('addMaterialTitle')}</div>
        <button class="sheet-x" onclick="closeMatModal()">${icon('x','')}</button>
      </div>
      <div class="sheet-body">
        <div class="field"><span class="field-label">${L('materialName')} *</span><input id="matName" class="input" placeholder="e.g. Steel Pipe, Copper Wire"></div>
        <div class="field"><span class="field-label">${L('supplier')} *</span><input id="matSupplier" class="input" placeholder="e.g. Supplier A"></div>
        <div class="grid-2">
          <div class="field"><span class="field-label">${L('pricePerUnit')} *</span><input id="matPrice" type="number" min="0" class="input" placeholder="0.00"></div>
          <div class="field"><span class="field-label">${L('dateCol')}</span><input id="matDate" type="date" class="input" value="${today}"></div>
        </div>
        <div class="field"><span class="field-label">Notes (optional)</span><input id="matNotes" class="input" placeholder="e.g. per piece, per kg, per meter"></div>
      </div>
      <div class="sheet-foot">
        <button class="btn btn-primary btn-block" onclick="saveManualMaterialPrice()">${L('saveDocument2')}</button>
        <button class="btn btn-secondary" onclick="closeMatModal()">${L('cancel')}</button>
      </div>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', modal);
}

function saveManualMaterialPrice() {
  const name = document.getElementById('matName')?.value?.trim();
  const supplier = document.getElementById('matSupplier')?.value?.trim();
  const price = parseFloat(document.getElementById('matPrice')?.value) || 0;
  const date = document.getElementById('matDate')?.value;
  const notes = document.getElementById('matNotes')?.value?.trim();
  if (!name) { showNotification('Please enter material name'); return; }
  if (!supplier) { showNotification('Please enter supplier name'); return; }
  if (price <= 0) { showNotification('Please enter a valid price'); return; }
  materialPrices.push({ id:'MAT-' + Date.now(), materialName:name, supplier, pricePerUnit:price, date: date || new Date().toISOString().slice(0, 10), notes, poId:null });
  syncMaterialPricesToFirebase();
  closeMatModal();
  renderApp();
  showNotification('Material price saved');
}
function closeMatModal() { document.getElementById('matModal')?.remove(); }

// ═══════════════════════════════════════════════════════════════
// SHARED PRESENTATION HELPERS
// ═══════════════════════════════════════════════════════════════
// legacy inline-style helpers kept for functions.js modals still using them
function card()  { return 'background:var(--surface);border-radius:var(--r-card);border:1px solid var(--line);padding:16px;'; }
function th()    { return 'padding:10px 14px;text-align:left;font-size:var(--t-micro);font-weight:700;color:var(--ink-3);text-transform:uppercase;letter-spacing:0.06em;white-space:nowrap;'; }
function td()    { return 'padding:11px 14px;vertical-align:middle;'; }
function ctitle(){ return 'font-size:var(--t-micro);font-weight:700;color:var(--ink-3);text-transform:uppercase;letter-spacing:0.07em;margin:0 0 12px;'; }
function fl()    { return 'display:block;font-size:var(--t-micro);font-weight:600;color:var(--ink-2);margin-bottom:4px;'; }
function fi()    { return 'width:100%;padding:9px 12px;border:1px solid var(--line-2);border-radius:var(--r-control);font-size:var(--t-sm);color:var(--ink);background:var(--surface);outline:none;box-sizing:border-box;font-family:inherit;'; }
function ab(c)   { return `background:none;border:none;color:${c};font-size:var(--t-micro);font-weight:600;cursor:pointer;padding:2px 5px;border-radius:4px;font-family:inherit;`; }
function abColor(c){ return ab(c); }

function emptyBody(title, sub) {
  return `<div class="empty">
    <span class="empty-ico">${icon('bills','')}</span>
    <h3>${esc(title)}</h3>${sub ? `<p>${esc(sub)}</p>` : ''}
  </div>`;
}
function emptyState(title, sub, ico) {
  return `<div class="card"><div class="empty">
    <span class="empty-ico">${icon(ico || 'bills','')}</span>
    <h3>${esc(title)}</h3>${sub ? `<p>${esc(sub)}</p>` : ''}
  </div></div>`;
}

function getStatusPill(status) {
  const label = { draft:L('draft'), pending:L('pending'), approved:L('approved'), rejected:L('rejected') }[status] || status;
  const cls = { draft:'pill-draft', pending:'pill-pending', approved:'pill-approved', rejected:'pill-rejected' }[status] || 'pill-neutral';
  return `<span class="pill ${cls}">${label}</span>`;
}
function getStatusBadge(s) { return getStatusPill(s); }

function getDocTypeBadge(docType) {
  return `<span class="pill pill-plain pill-neutral">${esc(docTypeName(docType || 'bill'))}</span>`;
}
// "3 items" / "3 รายการ"
function itemsText(n) { return getLang() === 'th' ? `${n} รายการ` : `${n} item${n === 1 ? '' : 's'}`; }
function getRoleLabel(role) {
  return { admin:'Director', manager:'Manager', sales:'Sales', technician:'Technician' }[role] || 'Sales';
}

// One order for row buttons everywhere, whatever the role: the main action first,
// then View, PDF and the rest, and anything that deletes or rejects last, set apart.
function orderActions(html) {
  const rank = b => /act-danger/.test(b) ? 9 : /act-strong/.test(b) ? 0 : /viewQuotation|openStockHistory/.test(b) ? 1 : /generatePDF/.test(b) ? 2 : 3;
  return String(html || '').split(/(?=<button)/).filter(b => b.trim())
    .map((b, i) => ({ b, i })).sort((x, y) => rank(x.b) - rank(y.b) || x.i - y.i).map(x => x.b).join('');
}

function getActionButtons(q) {
  const role = sessionStorage.getItem('userRole') || 'sales';
  const b = [];
  const mk = (label, onclick, cls) => `<button class="act ${cls || ''}" onclick="${onclick}">${label}</button>`;

  b.push(mk(L('pdf'), `generatePDF('${q.id}')`, ''));
  b.push(mk(L('view'), `viewQuotation('${q.id}')`, 'act-primary'));

  if (role === 'sales') {
    if (q.status === 'draft') {
      b.push(mk(L('edit'), `editQuotation('${q.id}')`, 'act-warn'));
      b.push(mk(L('del'), `deleteQuotation('${q.id}')`, 'act-danger'));
      b.push(mk(L('submit'), `submitForApproval('${q.id}')`, 'act-primary act-strong'));
    } else if (q.status === 'pending' || q.status === 'rejected') {
      b.push(mk(L('edit'), `editQuotation('${q.id}')`, 'act-warn'));
      b.push(mk(L('del'), `deleteQuotation('${q.id}')`, 'act-danger'));
      // A rejected document goes back to the approver once fixed (it used to be a dead end for Sales).
      if (q.status === 'rejected') b.push(mk(L('resubmit'), `fixAndResubmit('${q.id}')`, 'act-primary act-strong'));
    }
  }
  if (role === 'technician' && canDecide(q)) {
    b.push(mk(L('approve'), `approveQuotation('${q.id}')`, 'act-pos act-strong'));
    b.push(mk(L('reject'), `rejectQuotation('${q.id}')`, 'act-danger act-strong'));
  }
  if (role === 'manager' || role === 'admin') {
    if (q.status === 'draft' || q.status === 'rejected') {
      b.push(mk(L('edit'), `editQuotation('${q.id}')`, 'act-warn'));
      b.push(q.status === 'rejected'
        ? mk(L('resubmit'), `fixAndResubmit('${q.id}')`, 'act-primary act-strong')   // keeps the old reason
        : mk(L('submit'), `submitForApproval('${q.id}')`, 'act-primary act-strong'));
      b.push(mk(L('del'), `deleteQuotation('${q.id}')`, 'act-danger'));
    }
    if (canDecide(q)) {
      b.push(mk(L('edit'), `editQuotation('${q.id}')`, 'act-warn'));
      b.push(mk(L('approve'), `approveQuotation('${q.id}')`, 'act-pos act-strong'));
      b.push(mk(L('reject'), `rejectQuotation('${q.id}')`, 'act-danger act-strong'));
      b.push(mk(L('del'), `deleteQuotation('${q.id}')`, 'act-danger'));
    }
    if (q.status === 'approved') b.push(mk(L('del'), `deleteQuotation('${q.id}')`, 'act-danger'));
  }
  b.push(quoteActions(q));
  if (isUnpaid(q) && canRecordPayment()) b.push(mk(L('recordPay'), `openPaymentForm('${q.id}')`, 'act-pos act-strong'));
  return orderActions(b.join(''));
}

// legacy stubs referenced elsewhere
function renderGroupedView() { return renderBillsGrouped(quotations); }
function renderListView()    { return renderBillsList(quotations); }
function renderStatCard(t, v){ return stat(t, v, 'var(--brand)'); }
function renderProductsView(){ return emptyState('Products', 'Product catalog.', 'box'); }
function renderThemeSwitcher(){ return ''; }
function sc(label, value)  { return stat(label, value, 'var(--brand)'); }
function tRow(label, value, color) { return kv(label, value, color); }

// ═══════════════════════════════════════════════════════════════
// CONFIRM DIALOG — styled replacement for confirm() / prompt()
// Resolves true/false, or with `input` the entered text (null on cancel).
// ═══════════════════════════════════════════════════════════════
function confirmDialog({ title, message = '', confirmLabel, cancelLabel = L('cancel'), danger = false, input = null }) {
  return new Promise(resolve => {
    document.getElementById('confirmModal')?.remove();
    const wrap = document.createElement('div');
    wrap.id = 'confirmModal';
    wrap.className = 'scrim scrim-dialog';
    wrap.innerHTML = `
      <div class="sheet dialog" role="alertdialog" aria-modal="true" aria-labelledby="cfTitle" aria-describedby="cfMsg">
        <form class="sheet-body">
          <div>
            <div id="cfTitle" class="dialog-title">${esc(title)}</div>
            ${message ? `<p id="cfMsg" class="dialog-msg">${esc(message)}</p>` : ''}
          </div>
          ${input ? `<div class="field"><span class="field-label">${esc(input.label)}</span><textarea id="cfInput" class="textarea" rows="3" required></textarea></div>` : ''}
          <div class="dialog-foot">
            <button type="button" class="btn btn-secondary" data-cf="cancel">${esc(cancelLabel)}</button>
            <button type="submit" class="btn ${danger ? 'btn-danger-solid' : 'btn-primary'}">${esc(confirmLabel || 'OK')}</button>
          </div>
        </form>
      </div>`;

    const cancelValue = input ? null : false;
    const done = value => {
      document.removeEventListener('keydown', onKey, true);
      wrap.remove();
      resolve(value);
    };
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); done(cancelValue); } };
    wrap.addEventListener('click', e => {
      if (e.target === wrap || e.target.closest('[data-cf="cancel"]')) done(cancelValue);
    });
    wrap.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      if (!input) return done(true);
      const v = wrap.querySelector('#cfInput').value.trim();
      if (v) done(v);
    });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(wrap);
    (wrap.querySelector('#cfInput') || wrap.querySelector('button[type="submit"]')).focus();
  });
}

// ═══════════════════════════════════════════════════════════════
// CUSTOMER PANEL — side drawer (bottom sheet on phones)
// ═══════════════════════════════════════════════════════════════
function viewCustomer(id) {
  const c = customers.find(x => x.id === id);
  if (!c) return;
  closeCustomerPanel();
  const key = (c.name || '').trim().toLowerCase();
  const docs = quotations.filter(q => (q.customer || '').trim().toLowerCase() === key);
  const billed = docs.filter(q => !isQuote(q)).reduce((s, q) => s + (q.total || 0), 0);
  const owed = owedSummary(receivables(docs));
  const line =(label, value, cls = '') => value
    ? `<div class="kv"><span class="field-label">${label}</span><span class="${cls}">${esc(value)}</span></div>` : '';

  const html = `
  <div id="customerPanel" class="scrim scrim-side" onclick="if(event.target.id==='customerPanel')closeCustomerPanel()">
    <aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="cpName">
      <div class="sheet-head">
        <div><div class="k">${L(c.type === 'company' ? 'company' : 'individual')}</div><div id="cpName" class="h">${esc(c.name)}</div></div>
        <button class="sheet-x" onclick="closeCustomerPanel()" aria-label="${L('close')}">${icon('x','')}</button>
      </div>
      <div class="sheet-body">
        <div class="grid-2">
          <div class="stat" style="--stat-accent:var(--accent);"><div class="stat-label">${L('docsCount')}</div><div class="stat-value">${docs.length}</div></div>
          <div class="stat" style="--stat-accent:var(--pos);"><div class="stat-label">${L('totalBilled')}</div><div class="stat-value tnum">${baht(billed)}</div></div>
        </div>
        ${owed.count ? `<div class="pay-owed${owed.lateCount ? ' is-late' : ''}">
          <b class="tnum">${esc(Lf('custOwes', { amt: '฿' + fmt(owed.total) }))}</b>
          ${owed.lateCount ? `<span>${esc(Lf('custLate', { n: owed.lateCount }))} · ฿${fmt(owed.lateTotal)}</span>` : ''}
        </div>` : ''}
        <div class="stack" style="gap:10px;">
          ${line(L('email'), c.email)}
          ${line(L('phone'), c.phone)}
          ${line(L('taxId'), c.taxId, 'tnum')}
          ${line(L('address'), c.address)}
        </div>
        <div>
          <div class="card-title" style="margin-bottom:6px;">${L('recentDocs')}</div>
          ${docs.length ? `<div class="card">${docs.slice(0, 6).map(q => `
            <button class="row row-btn" onclick="closeCustomerPanel();viewQuotation('${q.id}')">
              <div class="row-main"><div class="t">${esc(q.id)}</div><div class="s">${esc(q.date)} · ${(q.items || []).length} ${L('itemsCol')}</div></div>
              <div class="row-end"><div class="tnum" style="font-weight:600;">${baht(q.total)}</div>${payPill(q) || quotePill(q) || getStatusPill(q.status)}</div>
            </button>`).join('')}</div>`
          : `<p class="muted" style="font-size:var(--t-meta);">${L('noDocsYet')}</p>`}
        </div>
      </div>
      <div class="sheet-foot drawer-foot">
        <button class="btn btn-primary btn-block" onclick="startDocForCustomer('${c.id}')">${icon('plus')}${L('newDocForCustomer')}</button>
        <button class="btn btn-secondary" onclick="editCustomer('${c.id}')">${icon('edit')}${L('edit')}</button>
      </div>
    </aside>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
  document.addEventListener('keydown', customerPanelKey);
}

function customerPanelKey(e) { if (e.key === 'Escape') closeCustomerPanel(); }

function closeCustomerPanel() {
  document.getElementById('customerPanel')?.remove();
  document.removeEventListener('keydown', customerPanelKey);
}

async function startDocForCustomer(id) {
  const c = customers.find(x => x.id === id);
  closeCustomerPanel();
  await switchView('new');
  const input = document.getElementById('customerName');
  if (c && input) { input.value = c.name; fillCustomerInfo(input); }
}

// ═══════════════════════════════════════════════════════════════
// PRODUCTS — list shown under Customers
// ═══════════════════════════════════════════════════════════════
function renderProductsPanel() {
  return `
    <div class="view-head" style="margin-top:var(--s3);">
      <div><h2 class="section-title">${L('products')}</h2><p>${L('productsHint')}</p></div>
      <button class="btn btn-secondary" onclick="showAddProductModal()">${icon('plus')}${L('addProduct')}</button>
    </div>
    ${!products.length ? emptyState(L('noProducts'), L('productsHint'), 'box') : `
    <div class="card">
      <div class="table-wrap">
        <table class="table phone-cards" style="min-width:560px;">
          <thead><tr>
            <th>${L('name')}</th><th>${L('descriptionLbl')}</th><th>${L('unit')}</th><th class="num">${L('priceCol')}</th><th>${L('actions')}</th>
          </tr></thead>
          <tbody>${products.map(p => `
            <tr>
              <td class="cell-strong c-main">${esc(p.name)}</td>
              <td class="muted c-sub">${esc(p.description) || '—'}</td>
              <td class="muted c-sub">${esc(p.unit) || '—'}</td>
              <td class="num cell-strong tnum c-val">${baht(p.price)}</td>
              <td class="c-act" style="white-space:nowrap;">
                <button class="act act-warn" onclick="editProduct('${p.id}')">${L('edit')}</button>
                <button class="act act-danger" onclick="deleteProduct('${p.id}')">${L('delete')}</button>
              </td>
            </tr>`).join('')}</tbody>
        </table>
      </div>
    </div>`}`;
}

// ═══════════════════════════════════════════════════════════════
// COMMAND PALETTE — Ctrl/⌘ + K: jump to any document, customer,
// product or view, or run a quick action.
// ═══════════════════════════════════════════════════════════════
let paletteItems = [];
let paletteIndex = 0;

function isMac() { return /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent); }

function paletteSource() {
  const role = sessionStorage.getItem('userRole') || 'sales';
  const canDocs = role === 'sales' || role === 'admin' || role === 'manager';
  const go = L('goTo') + ' ';
  const out = [];
  const add = (group, ico, label, sub, run, keywords = '') =>
    out.push({ group, ico, label, sub, run, hay: (label + ' ' + sub + ' ' + keywords).toLowerCase() });

  const A = L('actionsGrp');
  if (canDocs) add(A, 'plus', L('newDoc'), '', () => switchView('new'), 'create new document bill invoice');
  // "Go to" entries come from the same per-role model as the sidebar.
  navModel(role).flat.forEach(it => add(A, it.ico, go + it.label, '',
    () => (it.sub ? switchAdminTab(it.sub) : switchView(it.view)), it.view));
  if (canDocs) add(A, 'plus', L('addCustomer'), '', () => showAddCustomerModal());
  if (canDocs) add(A, 'plus', L('addProduct'), '', () => showAddProductModal());
  if (canEditStock()) add(A, 'plus', L('addStockItem'), L('stock'), () => openStockItemForm(), 'stock material inventory');
  add(A, 'access', L('a11y'), L('a11ySub'), () => openA11y('a11yBtn'), 'accessibility text size font colour color blind contrast ตาบอดสี ตัวอักษร');
  add(A, 'user', L('myPhoto'), L('account'), () => openAccount(), 'photo picture profile account รูป');
  add(A, getMode() === 'dark' ? 'sun' : 'moon', L('toggleTheme'), '', toggleMode, 'theme dark light');
  add(A, 'dot', L('switchLang'), '', () => setLang(getLang() === 'en' ? 'th' : 'en'), 'language thai english ภาษา');

  quotations.forEach(q => add(L('bills'), 'bills', q.id, `${q.customer} · ${q.date} · ฿${fmt(q.total)}`,
    () => viewQuotation(q.id), (q.items || []).map(i => i.name).join(' ') + ' ' + q.status));
  if (canDocs) {
    customers.forEach(c => add(L('customers'), 'user', c.name, [c.email, c.phone].filter(Boolean).join(' · '),
      () => viewCustomer(c.id), c.taxId || ''));
    products.forEach(p => add(L('products'), 'box', p.name, `฿${fmt(p.price)}${p.unit ? ' / ' + p.unit : ''}`,
      () => editProduct(p.id), p.description || ''));
  }
  if (canMoveStock()) {
    stockItems.forEach(s => add(L('stock'), 'stock', s.name, `${L('onHand')} ${fmtQty(s.qty)} ${s.unit} · ${stockStatusLabel(s)}`,
      () => openStockMove(s.id, 'out'), categoryLabel(s.category)));
  }
  return out;
}

function openPalette() {
  if (document.getElementById('cmdk')) return;
  const html = `
  <div id="cmdk" class="scrim scrim-top" onclick="if(event.target.id==='cmdk')closePalette()">
    <div class="cmdk" role="dialog" aria-modal="true" aria-label="${L('search')}">
      <div class="cmdk-search">
        ${icon('search', '')}
        <input id="cmdkInput" autocomplete="off" spellcheck="false" placeholder="${esc(L('palettePh'))}"
          role="combobox" aria-expanded="true" aria-controls="cmdkList" oninput="renderPalette()">
        <kbd>Esc</kbd>
      </div>
      <div id="cmdkList" class="cmdk-list" role="listbox"></div>
      <div class="cmdk-foot"><kbd>↑</kbd><kbd>↓</kbd> <kbd>↵</kbd> <kbd>Esc</kbd> <span>${L('paletteHint')}</span></div>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
  const input = document.getElementById('cmdkInput');
  input.addEventListener('keydown', paletteKey);
  renderPalette();
  input.focus();
}

function closePalette() { document.getElementById('cmdk')?.remove(); }

function renderPalette() {
  const q = (document.getElementById('cmdkInput')?.value || '').trim().toLowerCase();
  const terms = q.split(/\s+/).filter(Boolean);
  const all = paletteSource();
  // No query: actions + a few recent documents. With a query: every term must match.
  paletteItems = terms.length
    ? all.filter(it => terms.every(t => it.hay.includes(t))).slice(0, 40)
    : all.filter(it => it.group === L('actionsGrp')).concat(all.filter(it => it.group === L('bills')).slice(0, 5));
  paletteIndex = 0;

  const list = document.getElementById('cmdkList');
  if (!paletteItems.length) { list.innerHTML = `<div class="cmdk-empty">${L('noResults')}</div>`; return; }
  let lastGroup = '';
  list.innerHTML = paletteItems.map((it, i) => {
    const head = it.group !== lastGroup ? `<div class="cmdk-group">${esc(it.group)}</div>` : '';
    lastGroup = it.group;
    return `${head}<div class="cmdk-item" role="option" id="cmdk-${i}" data-i="${i}" aria-selected="${i === 0}"
        onmousemove="setPaletteIndex(${i})" onclick="runPaletteItem(${i})">
      <span class="cmdk-ico">${icon(it.ico, '')}</span>
      <span class="cmdk-text"><span class="cmdk-label">${esc(it.label)}</span>${it.sub ? `<span class="cmdk-sub">${esc(it.sub)}</span>` : ''}</span>
    </div>`;
  }).join('');
}

function setPaletteIndex(i) {
  if (i === paletteIndex) return;
  document.getElementById('cmdk-' + paletteIndex)?.setAttribute('aria-selected', 'false');
  paletteIndex = i;
  const el = document.getElementById('cmdk-' + i);
  el?.setAttribute('aria-selected', 'true');
  el?.scrollIntoView({ block: 'nearest' });
}

function runPaletteItem(i) {
  const it = paletteItems[i];
  if (!it) return;
  closePalette();
  it.run();
}

function paletteKey(e) {
  if (e.key === 'ArrowDown') { e.preventDefault(); setPaletteIndex(Math.min(paletteIndex + 1, paletteItems.length - 1)); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); setPaletteIndex(Math.max(paletteIndex - 1, 0)); }
  else if (e.key === 'Enter') { e.preventDefault(); runPaletteItem(paletteIndex); }
  else if (e.key === 'Escape') { e.preventDefault(); closePalette(); }
}

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    if (!document.getElementById('app')?.children.length) return;   // not signed in / not rendered
    e.preventDefault();
    document.getElementById('cmdk') ? closePalette() : openPalette();
  }
});
