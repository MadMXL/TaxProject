// ═══════════════════════════════════════════════════════════════
// Seed data — sample Thai SME billing records. Every customer is made up
// (names marked ตัวอย่าง, example.com emails, 000 phone numbers, tax IDs 0-0000-00000-…).
// VAT is a flat 7%; every subtotal/tax/total below is exact to 2dp.
// Live data overrides this on load (localStorage → Firebase).
// ═══════════════════════════════════════════════════════════════
let quotations = [
    {
        id: 'DOC-2026-1101', date: '2026-11-12', validUntil: '2026-12-12',
        customer: 'บริษัท ตัวอย่างวิศวกรรม จำกัด', customerEmail: 'account@engineering.example.com',
        taxId: '0-0000-00000-02-2', docType: 'quotation',
        items: [
            { name: 'งานติดตั้งรางเคเบิลและเดินสายไฟ', description: 'อาคารผลิต 2 ความยาว 120 ม.', qty: 1, price: 36000 },
            { name: 'ตู้ควบคุมย่อย (DB)', description: 'พร้อมเบรกเกอร์ 12 ช่อง', qty: 2, price: 7000 }
        ],
        subtotal: 50000, tax: 3500, total: 53500, vat: true,
        status: 'approved', createdBy: 'somying@baigamgab.co',
        submittedAt: '2026-11-12T03:00:00.000Z', submittedBy: 'somying@baigamgab.co',
        approvedAt: '2026-11-12T04:10:00.000Z', approvedBy: 'preecha@baigamgab.co'
    },
    {
        id: 'DOC-2026-0913', date: '2026-09-15',
        customer: 'หจก. ตัวอย่างพาณิชย์', customerEmail: 'sales@trading.example.com',
        taxId: '0-0000-00000-03-3', docType: 'bill',
        items: [{ name: 'ค่าที่ปรึกษาโครงการ', description: 'สำรวจหน้างานและประเมินแบบ', qty: 4, price: 1500 }],
        subtotal: 6000, tax: 420, total: 6420,
        status: 'draft', createdBy: 'somying@baigamgab.co'
    },
    {
        id: 'DOC-2026-0912', date: '2026-09-13',
        customer: 'บริษัท ตัวอย่างก่อสร้าง จำกัด', customerEmail: 'contact@construction.example.com',
        taxId: '0-0000-00000-01-1', docType: 'tax-invoice',
        items: [{ name: 'งานเชื่อมโครงเหล็กอาคารโกดัง', description: 'ช่วงเสา 6 ต้น พร้อมค้ำยัน', qty: 1, price: 45000 }],
        subtotal: 45000, tax: 3150, total: 48150,
        status: 'approved', createdBy: 'somying@baigamgab.co',
        submittedAt: '2026-09-13T02:15:00.000Z', submittedBy: 'somying@baigamgab.co',
        approvedAt: '2026-09-13T02:42:00.000Z', approvedBy: 'preecha@baigamgab.co',
        payments: [{ id: 'PAY-SEED-0912A', date: '2026-10-10', amount: 20000, wht: 0, method: 'transfer', ref: 'KBank 1010-552', note: '', by: 'somying@baigamgab.co', at: '2026-10-10T03:20:00.000Z' }]
    },
    {
        id: 'DOC-2026-0911', date: '2026-09-12',
        customer: 'บริษัท ตัวอย่างวิศวกรรม จำกัด', customerEmail: 'account@engineering.example.com',
        taxId: '0-0000-00000-02-2', docType: 'invoice',
        items: [
            { name: 'งานบำรุงรักษาเครื่องจักร', description: 'บำรุงรักษาเชิงป้องกัน 1 ครั้ง', qty: 1, price: 20000 },
            { name: 'อะไหล่ปั๊มน้ำหล่อเย็น', description: 'ชุดซีลและใบพัด', qty: 1, price: 5000 }
        ],
        subtotal: 25000, tax: 1750, total: 26750,
        status: 'pending', createdBy: 'anucha@baigamgab.co',
        submittedAt: '2026-09-12T07:05:00.000Z', submittedBy: 'anucha@baigamgab.co'
    },
    {
        id: 'DOC-2026-0910', date: '2026-09-11',
        customer: 'หจก. ตัวอย่างพาณิชย์', customerEmail: 'sales@trading.example.com',
        taxId: '0-0000-00000-03-3', docType: 'bill',
        items: [{ name: 'ค่าที่ปรึกษาโครงการ', description: 'ให้คำปรึกษา 6 ชั่วโมง', qty: 6, price: 1500 }],
        subtotal: 9000, tax: 630, total: 9630,
        status: 'approved', createdBy: 'somying@baigamgab.co',
        submittedAt: '2026-09-11T03:20:00.000Z', submittedBy: 'somying@baigamgab.co',
        approvedAt: '2026-09-11T04:00:00.000Z', approvedBy: 'preecha@baigamgab.co'
    },
    {
        id: 'DOC-2026-0909', date: '2026-09-10',
        customer: 'บริษัท ตัวอย่างโลหะการ จำกัด', customerEmail: 'purchasing@metal.example.com',
        taxId: '0-0000-00000-04-4', docType: 'tax-invoice',
        items: [
            { name: 'งานติดตั้งระบบไฟฟ้าโรงงาน', description: 'เดินระบบเมนและไลน์การผลิต', qty: 1, price: 90000 },
            { name: 'ตู้ควบคุมไฟฟ้า (MDB)', description: 'ตู้เมนพร้อมเบรกเกอร์', qty: 1, price: 15000 },
            { name: 'สายไฟและอุปกรณ์ประกอบ', description: 'สาย THW, ราง, ท่อร้อยสาย', qty: 1, price: 5000 }
        ],
        subtotal: 110000, tax: 7700, total: 117700,
        status: 'pending', createdBy: 'anucha@baigamgab.co',
        submittedAt: '2026-09-10T08:30:00.000Z', submittedBy: 'anucha@baigamgab.co'
    },
    {
        id: 'DOC-2026-0908', date: '2026-09-09',
        customer: 'คุณสมมติ ตัวอย่าง', customerEmail: 'customer.a@example.com',
        taxId: '', docType: 'invoice',
        items: [{ name: 'ค่าออกแบบและเขียนแบบ', description: 'แบบต่อเติมโรงจอดรถ', qty: 1, price: 5000 }],
        subtotal: 5000, tax: 350, total: 5350,
        status: 'rejected', createdBy: 'somying@baigamgab.co',
        submittedAt: '2026-09-09T01:10:00.000Z', submittedBy: 'somying@baigamgab.co',
        rejectedAt: '2026-09-09T01:50:00.000Z', rejectedBy: 'thanakorn@baigamgab.co',
        rejectionReason: 'ราคาต่อหน่วยไม่ตรงกับใบเสนอราคาที่ตกลงไว้'
    },
    {
        id: 'DOC-2026-0807', date: '2026-08-22',
        customer: 'บริษัท ตัวอย่างก่อสร้าง จำกัด', customerEmail: 'contact@construction.example.com',
        taxId: '0-0000-00000-01-1', docType: 'tax-invoice',
        items: [{ name: 'งานเทพื้นคอนกรีตเสริมเหล็ก', description: 'พื้นโรงงาน 400 ตร.ม. หนา 15 ซม.', qty: 1, price: 120000 }],
        subtotal: 120000, tax: 8400, total: 128400,
        status: 'approved', createdBy: 'somying@baigamgab.co',
        submittedAt: '2026-08-22T02:00:00.000Z', submittedBy: 'somying@baigamgab.co',
        approvedAt: '2026-08-22T06:15:00.000Z', approvedBy: 'preecha@baigamgab.co',
        payments: [{ id: 'PAY-SEED-0807A', date: '2026-09-18', amount: 124800, wht: 3600, method: 'transfer', ref: 'SCB 0918-114', note: '', by: 'somying@baigamgab.co', at: '2026-09-18T02:05:00.000Z' }]
    },
    {
        id: 'DOC-2026-0806', date: '2026-08-08',
        customer: 'บริษัท ตัวอย่างโลหะการ จำกัด', customerEmail: 'purchasing@metal.example.com',
        taxId: '0-0000-00000-04-4', docType: 'invoice',
        items: [{ name: 'งานกลึงชิ้นส่วนโลหะ', description: 'ชิ้นงานตามแบบ 200 ชิ้น', qty: 200, price: 250 }],
        subtotal: 50000, tax: 3500, total: 53500,
        status: 'approved', createdBy: 'anucha@baigamgab.co',
        submittedAt: '2026-08-08T03:30:00.000Z', submittedBy: 'anucha@baigamgab.co',
        approvedAt: '2026-08-08T04:10:00.000Z', approvedBy: 'preecha@baigamgab.co'
    },
    {
        id: 'DOC-2026-0705', date: '2026-07-18',
        customer: 'หจก. ตัวอย่างพาณิชย์', customerEmail: 'sales@trading.example.com',
        taxId: '0-0000-00000-03-3', docType: 'bill',
        items: [{ name: 'ค่าบริการซ่อมบำรุงรายเดือน', description: 'สัญญาดูแลระบบ เดือนกรกฎาคม', qty: 1, price: 8000 }],
        subtotal: 8000, tax: 560, total: 8560,
        status: 'approved', createdBy: 'somying@baigamgab.co',
        submittedAt: '2026-07-18T02:00:00.000Z', submittedBy: 'somying@baigamgab.co',
        approvedAt: '2026-07-18T03:00:00.000Z', approvedBy: 'preecha@baigamgab.co'
    },
    {
        id: 'DOC-2026-0704', date: '2026-07-05',
        customer: 'บริษัท ตัวอย่างวิศวกรรม จำกัด', customerEmail: 'account@engineering.example.com',
        taxId: '0-0000-00000-02-2', docType: 'tax-invoice',
        items: [
            { name: 'งานออกแบบระบบระบายอากาศ', description: 'คำนวณโหลดและวางผังท่อ', qty: 1, price: 35000 },
            { name: 'ค่าติดตั้งพัดลมอุตสาหกรรม', description: 'พัดลมโรงงาน 4 ชุด', qty: 4, price: 12000 }
        ],
        subtotal: 83000, tax: 5810, total: 88810,
        status: 'approved', createdBy: 'anucha@baigamgab.co',
        submittedAt: '2026-07-05T04:00:00.000Z', submittedBy: 'anucha@baigamgab.co',
        approvedAt: '2026-07-05T07:30:00.000Z', approvedBy: 'preecha@baigamgab.co',
        payments: [{ id: 'PAY-SEED-0704A', date: '2026-08-01', amount: 86320, wht: 2490, method: 'cheque', ref: 'BBL 0045821', note: '', by: 'somying@baigamgab.co', at: '2026-08-01T04:30:00.000Z' }]
    },
    {
        id: 'DOC-2026-0603', date: '2026-06-20',
        customer: 'บริษัท ตัวอย่างก่อสร้าง จำกัด', customerEmail: 'contact@construction.example.com',
        taxId: '0-0000-00000-01-1', docType: 'invoice',
        items: [{ name: 'งานก่อสร้างรั้วคอนกรีตสำเร็จรูป', description: 'รั้วรอบโครงการ ยาว 180 เมตร', qty: 1, price: 65000 }],
        subtotal: 65000, tax: 4550, total: 69550,
        status: 'approved', createdBy: 'somying@baigamgab.co',
        submittedAt: '2026-06-20T02:00:00.000Z', submittedBy: 'somying@baigamgab.co',
        approvedAt: '2026-06-20T05:00:00.000Z', approvedBy: 'preecha@baigamgab.co',
        payments: [{ id: 'PAY-SEED-0603A', date: '2026-07-15', amount: 69550, wht: 0, method: 'transfer', ref: 'KTB 0715-208', note: '', by: 'somying@baigamgab.co', at: '2026-07-15T06:10:00.000Z' }]
    },
    {
        id: 'DOC-2026-0502', date: '2026-05-14',
        customer: 'คุณสมมติ ตัวอย่าง', customerEmail: 'customer.a@example.com',
        taxId: '', docType: 'bill',
        items: [{ name: 'ค่าที่ปรึกษาโครงการ', description: 'ตรวจแบบและประเมินราคา', qty: 2, price: 1500 }],
        subtotal: 3000, tax: 210, total: 3210,
        status: 'approved', createdBy: 'somying@baigamgab.co',
        submittedAt: '2026-05-14T02:00:00.000Z', submittedBy: 'somying@baigamgab.co',
        approvedAt: '2026-05-14T02:40:00.000Z', approvedBy: 'preecha@baigamgab.co'
    },
    {
        id: 'DOC-2026-0401', date: '2026-04-09',
        customer: 'บริษัท ตัวอย่างโลหะการ จำกัด', customerEmail: 'purchasing@metal.example.com',
        taxId: '0-0000-00000-04-4', docType: 'tax-invoice',
        items: [{ name: 'งานเชื่อมประกอบโครงสร้างเหล็ก', description: 'โครงหลังคาคลุมลานสินค้า', qty: 1, price: 78000 }],
        subtotal: 78000, tax: 5460, total: 83460,
        status: 'approved', createdBy: 'anucha@baigamgab.co',
        submittedAt: '2026-04-09T03:00:00.000Z', submittedBy: 'anucha@baigamgab.co',
        approvedAt: '2026-04-09T06:00:00.000Z', approvedBy: 'preecha@baigamgab.co',
        payments: [{ id: 'PAY-SEED-0401A', date: '2026-05-06', amount: 81120, wht: 2340, method: 'transfer', ref: 'KBank 0506-031', note: '', by: 'somying@baigamgab.co', at: '2026-05-06T02:45:00.000Z' }]
    },
    {
        id: 'DOC-2026-0312', date: '2026-03-15',
        customer: 'บริษัท ตัวอย่างวิศวกรรม จำกัด', customerEmail: 'account@engineering.example.com',
        taxId: '0-0000-00000-02-2', docType: 'invoice',
        items: [{ name: 'งานปรับปรุงระบบไฟฟ้าสำนักงาน', description: 'เปลี่ยนตู้โหลดและเดินสายใหม่', qty: 1, price: 42000 }],
        subtotal: 42000, tax: 2940, total: 44940,
        status: 'approved', createdBy: 'somying@baigamgab.co',
        submittedAt: '2026-03-15T02:00:00.000Z', submittedBy: 'somying@baigamgab.co',
        approvedAt: '2026-03-15T04:30:00.000Z', approvedBy: 'preecha@baigamgab.co',
        payments: [{ id: 'PAY-SEED-0312A', date: '2026-04-10', amount: 44940, wht: 0, method: 'cash', ref: '', note: '', by: 'somying@baigamgab.co', at: '2026-04-10T08:00:00.000Z' }]
    }
];

// Customer database
let customers = [
    {
        id: 'CUST001',
        name: 'บริษัท ตัวอย่างก่อสร้าง จำกัด',
        email: 'contact@construction.example.com',
        phone: '02-000-0001',
        address: '1 ถนนตัวอย่าง แขวงตัวอย่าง เขตตัวอย่าง กรุงเทพมหานคร 10000',
        taxId: '0-0000-00000-01-1',
        type: 'company'
    },
    {
        id: 'CUST002',
        name: 'บริษัท ตัวอย่างวิศวกรรม จำกัด',
        email: 'account@engineering.example.com',
        phone: '02-000-0002',
        address: '2 อาคารตัวอย่าง ถนนตัวอย่าง แขวงตัวอย่าง เขตตัวอย่าง กรุงเทพมหานคร 10000',
        taxId: '0-0000-00000-02-2',
        type: 'company'
    },
    {
        id: 'CUST003',
        name: 'หจก. ตัวอย่างพาณิชย์',
        email: 'sales@trading.example.com',
        phone: '038-000-003',
        address: '3 หมู่ 1 ตำบลตัวอย่าง อำเภอตัวอย่าง ชลบุรี 20000',
        taxId: '0-0000-00000-03-3',
        type: 'company'
    },
    {
        id: 'CUST004',
        name: 'บริษัท ตัวอย่างโลหะการ จำกัด',
        email: 'purchasing@metal.example.com',
        phone: '02-000-0004',
        address: '4 นิคมอุตสาหกรรมตัวอย่าง ตำบลตัวอย่าง อำเภอตัวอย่าง สมุทรปราการ 10000',
        taxId: '0-0000-00000-04-4',
        type: 'company'
    },
    {
        id: 'CUST005',
        name: 'คุณสมมติ ตัวอย่าง',
        email: 'customer.a@example.com',
        phone: '080-000-0005',
        address: '5 ซอยตัวอย่าง แขวงตัวอย่าง เขตตัวอย่าง กรุงเทพมหานคร 10000',
        taxId: '',
        type: 'individual'
    }
];

// Product/Service catalog
let products = [
    {
        id: 'PROD001',
        name: 'งานติดตั้งระบบไฟฟ้า',
        description: 'ติดตั้งระบบไฟฟ้าโรงงานและอาคาร',
        price: 90000,
        unit: 'งาน'
    },
    {
        id: 'PROD002',
        name: 'ค่าที่ปรึกษาโครงการ',
        description: 'ที่ปรึกษาด้านวิศวกรรม คิดตามชั่วโมง',
        price: 1500,
        unit: 'ชั่วโมง'
    },
    {
        id: 'PROD003',
        name: 'งานเชื่อมโครงเหล็ก',
        description: 'เชื่อมประกอบโครงสร้างเหล็กตามแบบ',
        price: 45000,
        unit: 'งาน'
    },
    {
        id: 'PROD004',
        name: 'ค่าออกแบบและเขียนแบบ',
        description: 'ออกแบบและเขียนแบบวิศวกรรม',
        price: 5000,
        unit: 'งาน'
    },
    {
        id: 'PROD005',
        name: 'งานบำรุงรักษาเครื่องจักร',
        description: 'บำรุงรักษาเชิงป้องกันรายครั้ง',
        price: 20000,
        unit: 'ครั้ง'
    }
];

let currentView = 'dashboard';
let billViewMode = 'list'; // 'list', 'date', 'customer'
let statusFilter = 'all'; // 'all', 'draft', 'pending', 'approved', 'rejected'
let searchQuery = ''; // search text in bills view
let adminTab = 'team'; // 'team', 'company', 'audit', 'archive' — Admin section subtab

// Extra filters per list. They combine (AND) with each other, the status chips
// and the search box, e.g. customer = X and date between 1–30 Sep.
const listFilters = {
    bills: { name: '', from: '', to: '', docType: '' },  // name = customer
    po:    { name: '', from: '', to: '' },               // name = customer
    mat:   { name: '', from: '', to: '' },               // name = supplier
};

// ── PURCHASE ORDERS ──────────────────────────────────────────
let purchaseOrders = [];
let poStatusFilter = 'all'; // 'all', 'open', 'in-progress', 'completed'
let poSearchQuery = '';
let groupBy = 'date';

const companyInfo = {
    name: 'บริษัท ภูธรการช่าง จำกัด',
    // Sample contact details (the real ones are not kept in this public repo).
    address: '1 ถนนตัวอย่าง ตำบลตลาดเหนือ อำเภอเมืองภูเก็ต จังหวัดภูเก็ต 83000',
    phone: '076-000-000',
    email: 'info@example.com',
    taxId: '0-0000-00000-00-0',
    website: 'www.baigamgab.co',
    // Purchase approval limits in THB (Admin → Company). Totals up to autoApprove are
    // approved automatically, up to managerMax by a Manager, above that by the Owner.
    purchaseLimits: { autoApprove: 3000, managerMax: 30000, techMonthly: 10000 },
    _seed: 4   // bump when these defaults change — stale localStorage below this is ignored
};



// ── COST TRACKING ─────────────────────────────────────────────
let poCosts = [];          // cost entries per PO
let materialPrices = [];   // material cost per supplier records
let matSearchQuery = '';   // search in material costs tab

// ── STOCK ─────────────────────────────────────────────────────
// Materials the company keeps on hand. qty changes only through stockMoves
// (Receive adds, Use subtracts, Count sets an exact figure). An item is "low"
// when qty <= minQty and "out" when qty <= 0. maxQty is the "full" level a purchase
// request tops it up to; supplier / unitCost are the usual supplier and last price paid
// (demo figures).
let stockItems = [
    { id: 'STK-001', name: 'สายไฟ THW 1×2.5 ตร.มม. (ม้วน 100 ม.)', category: 'electrical',   unit: 'ม้วน',   qty: 6,  minQty: 4, maxQty: 10, supplier: 'ร้านตัวอย่างการไฟฟ้า', unitCost: 1150, updatedAt: '2026-11-03T03:10:00.000Z' },
    { id: 'STK-002', name: 'สายไฟ VCT 2×2.5 ตร.มม. (ม้วน 100 ม.)', category: 'electrical',   unit: 'ม้วน',   qty: 2,  minQty: 3, maxQty: 6, supplier: 'ร้านตัวอย่างการไฟฟ้า', unitCost: 2850, updatedAt: '2026-11-05T08:40:00.000Z' },
    { id: 'STK-003', name: 'เบรกเกอร์ลูกย่อย 1P 20A',              category: 'electrical',   unit: 'ตัว',    qty: 24, minQty: 10, maxQty: 30, supplier: 'ร้านตัวอย่างการไฟฟ้า', unitCost: 145, updatedAt: '2026-10-28T02:00:00.000Z' },
    { id: 'STK-004', name: 'ท่อร้อยสาย EMT 1/2 นิ้ว',               category: 'electrical',   unit: 'เส้น',   qty: 40, minQty: 20, maxQty: 60, supplier: 'ร้านตัวอย่างการไฟฟ้า', unitCost: 95, updatedAt: '2026-10-20T04:30:00.000Z' },
    { id: 'STK-005', name: 'ลวดเชื่อม 2.6 มม. (กล่อง 5 กก.)',        category: 'steel',        unit: 'กล่อง',  qty: 0,  minQty: 3, maxQty: 6, supplier: 'บจก. ตัวอย่างเหล็กไทย', unitCost: 420, updatedAt: '2026-11-06T09:15:00.000Z' },
    { id: 'STK-006', name: 'เหล็กกล่อง 2×2 นิ้ว หนา 2.3 มม.',        category: 'steel',        unit: 'เส้น',   qty: 12, minQty: 10, maxQty: 20, supplier: 'บจก. ตัวอย่างเหล็กไทย', unitCost: 520, updatedAt: '2026-10-30T07:00:00.000Z' },
    { id: 'STK-007', name: 'ใบตัดเหล็ก 4 นิ้ว',                      category: 'steel',        unit: 'ใบ',     qty: 35, minQty: 20, maxQty: 50, supplier: 'บจก. ตัวอย่างเหล็กไทย', unitCost: 25, updatedAt: '2026-10-22T01:45:00.000Z' },
    { id: 'STK-008', name: 'ปูนซีเมนต์ปอร์ตแลนด์ 50 กก.',             category: 'construction', unit: 'ถุง',    qty: 8,  minQty: 10, maxQty: 30, supplier: 'หจก. ตัวอย่างวัสดุ', unitCost: 155, updatedAt: '2026-11-04T06:20:00.000Z' },
    { id: 'STK-009', name: 'ชุดซีลปั๊มน้ำหล่อเย็น',                  category: 'maintenance',  unit: 'ชุด',    qty: 3,  minQty: 2, maxQty: 4, supplier: 'ร้านตัวอย่างการไฟฟ้า', unitCost: 1800, updatedAt: '2026-10-15T03:00:00.000Z' },
    { id: 'STK-010', name: 'น้ำมันหล่อลื่นเครื่องจักร ISO 68',        category: 'maintenance',  unit: 'แกลลอน', qty: 5,  minQty: 2, maxQty: 6, supplier: 'หจก. ตัวอย่างวัสดุ', unitCost: 650, updatedAt: '2026-10-12T02:30:00.000Z' },
];

// Every change to stock, newest last. type: 'in' (receive) | 'out' (use) | 'count' (stock-take).
let stockMoves = [
    { id: 'MOV-1001', itemId: 'STK-008', itemName: 'ปูนซีเมนต์ปอร์ตแลนด์ 50 กก.', type: 'out', qty: 12, after: 8, jobId: '', note: 'งานเทพื้น ตัวอย่างก่อสร้าง', date: '2026-11-04', at: '2026-11-04T06:20:00.000Z', by: 'wichai@baigamgab.co' },
    { id: 'MOV-1002', itemId: 'STK-002', itemName: 'สายไฟ VCT 2×2.5 ตร.มม. (ม้วน 100 ม.)', type: 'out', qty: 2, after: 2, jobId: '', note: 'เดินไฟไลน์ผลิต ตัวอย่างโลหะการ', date: '2026-11-05', at: '2026-11-05T08:40:00.000Z', by: 'wichai@baigamgab.co' },
    { id: 'MOV-1003', itemId: 'STK-005', itemName: 'ลวดเชื่อม 2.6 มม. (กล่อง 5 กก.)', type: 'out', qty: 2, after: 0, jobId: '', note: 'งานโครงหลังคา', date: '2026-11-06', at: '2026-11-06T09:15:00.000Z', by: 'wichai@baigamgab.co' },
];
let stockFilter = 'all';     // 'all' | 'low' | 'out' | 'ok'

// ── PURCHASE REQUESTS ─────────────────────────────────────────
// Buying stock: request → approval by total (see purchasing.js) → ordered → received.
// status: 'pending' | 'approved' | 'ordered' | 'received' | 'rejected' | 'cancelled'.
// approvalLevel: 'auto' | 'manager' | 'owner'. Requests are never deleted, only cancelled.
let purchaseRequests = [
    { id: 'PR-2026-0003', date: '2026-10-27', itemId: 'STK-003', itemName: 'เบรกเกอร์ลูกย่อย 1P 20A', unit: 'ตัว', qty: 20,
      supplier: 'ร้านตัวอย่างการไฟฟ้า', unitPrice: 145, total: 2900, jobId: '', note: '', source: 'manual',
      approvalLevel: 'auto', status: 'received',
      requestedBy: 'wichai@baigamgab.co', requestedAt: '2026-10-27T02:10:00.000Z',
      approvedBy: 'system', approvedAt: '2026-10-27T02:10:00.000Z',
      orderedBy: 'preecha@baigamgab.co', orderedAt: '2026-10-27T03:00:00.000Z',
      receivedBy: 'wichai@baigamgab.co', receivedAt: '2026-10-28T02:00:00.000Z', receivedQty: 20, receivedPrice: 145, receivedTotal: 2900 },
    { id: 'PR-2026-0004', date: '2026-11-06', itemId: 'STK-005', itemName: 'ลวดเชื่อม 2.6 มม. (กล่อง 5 กก.)', unit: 'กล่อง', qty: 6,
      supplier: 'บจก. ตัวอย่างเหล็กไทย', unitPrice: 420, total: 2520, jobId: '', note: 'สร้างอัตโนมัติ: สต็อกถึงระดับสต็อกสำรอง', source: 'auto',
      approvalLevel: 'auto', status: 'ordered',
      requestedBy: 'system', requestedAt: '2026-11-06T09:15:00.000Z',
      approvedBy: 'system', approvedAt: '2026-11-06T09:15:00.000Z',
      orderedBy: 'preecha@baigamgab.co', orderedAt: '2026-11-06T10:05:00.000Z' },
    { id: 'PR-2026-0005', date: '2026-11-07', itemId: 'STK-002', itemName: 'สายไฟ VCT 2×2.5 ตร.มม. (ม้วน 100 ม.)', unit: 'ม้วน', qty: 4,
      supplier: 'ร้านตัวอย่างการไฟฟ้า', unitPrice: 2850, total: 11400, jobId: '', note: 'เดินไฟไลน์ผลิต ตัวอย่างโลหะการ', source: 'manual',
      approvalLevel: 'manager', status: 'pending',
      requestedBy: 'wichai@baigamgab.co', requestedAt: '2026-11-07T01:40:00.000Z' },
];
let purchaseFilter = 'open';  // 'open' | 'pending' | 'approved' | 'ordered' | 'received' | 'closed' | 'all'
let stockSearchQuery = '';

// ── MONTHLY REPORT ────────────────────────────────────────────
let reportMonth = '';        // 'YYYY-MM'; empty = latest month that has documents

// The seed exactly as shipped, kept before stored data replaces the lists above.
// scrubSeedRecords() (functions.js) uses it to put sample values back on seed records.
const SEED = JSON.parse(JSON.stringify({ quotations, customers, stockItems, stockMoves, purchaseRequests }));
