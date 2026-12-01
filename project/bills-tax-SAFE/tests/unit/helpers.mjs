import { loadApp } from './load-app.mjs';

export const TODAY = '2026-11-20';

/** A fresh app with empty lists, then the given data put in. Every test gets its own copy. */
export function setup({ role = 'admin', email = 'me@example.com', today = TODAY, data = {} } = {}) {
  const app = loadApp({ role, email, today });
  app.run(`quotations = []; purchaseOrders = []; poCosts = []; materialPrices = []; purchaseRequests = [];
           stockItems = []; stockMoves = []; customers = []; purchaseLimitsDoc = null; delete companyInfo.purchaseLimits;`);
  for (const [name, value] of Object.entries(data)) app.run(`${name} = ${JSON.stringify(value)};`);
  // Dialogs answer "yes" (or give a reason when they ask for one); tests can replace this.
  app.run(`confirmDialog = async o => (o && o.input ? 'Test reason' : true);`);
  app.get = expr => JSON.parse(JSON.stringify(app.run(expr) ?? null));
  return app;
}

export const doc = (over = {}) => ({
  id: 'DOC-1', date: '2026-11-01', customer: 'ACME Co., Ltd.', docType: 'invoice', status: 'approved',
  items: [{ name: 'Service', qty: 1, price: 1000 }], subtotal: 1000, tax: 70, total: 1070, vat: true, ...over,
});
