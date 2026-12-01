// Integration test harness: serves the app folder, opens it in headless Chrome
// with Firebase blocked (data stays in the browser's localStorage), and lets a
// test sign in as any role. Data carries over between roles in one browser, so
// one test can follow a document from Sales to the approver and back.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdtempSync } from 'node:fs';
import { join, extname, dirname, normalize } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { createServer as netServer } from 'node:net';
import { launchChrome } from './cdp.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };

function serve() {
  return new Promise(ok => {
    const srv = createServer(async (req, res) => {
      const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([\\/])+/, '');
      if (path.startsWith('..')) { res.writeHead(403).end(); return; }
      try {
        const body = await readFile(join(ROOT, path || 'index.html'));
        res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(body);
      } catch { res.writeHead(404).end('not found'); }
    });
    srv.listen(0, '127.0.0.1', () => ok(srv));
  });
}
const freePort = () => new Promise(ok => { const s = netServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });

export const USERS = {
  sales:      { uid: 'u-sales', email: 'sales@example.com', name: 'Somying Sales' },
  technician: { uid: 'u-tech',  email: 'tech@example.com',  name: 'Wichai Tech' },
  manager:    { uid: 'u-mgr',   email: 'manager@example.com', name: 'Preecha Manager' },
  admin:      { uid: 'u-admin', email: 'owner@example.com', name: 'Owner Admin' },
};

export async function openApp() {
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}/`;
  const chrome = await launchChrome({
    port: await freePort(), profile: mkdtempSync(join(tmpdir(), 'sl-it-')),
    block: ['*gstatic.com/firebasejs*', '*firebasedatabase.app*', '*firebaseio.com*', '*identitytoolkit*', '*googleapis.com*'],
  });
  // Skip the one-time sign-in notices so they never cover what a test clicks.
  await chrome.beforeLoad(`try{['prWaitingShown','overdueShown','lowStockShown'].forEach(k=>sessionStorage.setItem(k,'1'));
    const d=new Date();localStorage.setItem('reportSeen',d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'));}catch(e){}`);
  const { ev, waitFor } = chrome;

  /** Sign in as a role (sets what login.html would) and load the app. */
  async function as(role) {
    const u = USERS[role];
    await chrome.goto(base + 'manifest.json');   // any page of the app's origin, to set sessionStorage
    await ev(`sessionStorage.setItem('userId','${u.uid}');sessionStorage.setItem('userEmail','${u.email}');
      sessionStorage.setItem('userRole','${role}');sessionStorage.setItem('userName','${u.name}');`);
    await chrome.goto(base + 'index.html', `return typeof renderApp==='function' && !!document.querySelector('#app .view-head')`);
    await ev(`document.querySelectorAll('.island').forEach(n=>n.remove())`);
  }
  /** Answer the app's confirm dialog: type a reason if it asks, then press the confirm button. */
  async function confirm(reason = 'Test reason') {
    if (!(await waitFor(`return !!document.querySelector('[data-cf="cancel"]')`, 3000))) throw new Error('no confirm dialog');
    await ev(`const t=document.getElementById('cfInput');if(t){t.value=${JSON.stringify(reason)};t.dispatchEvent(new Event('input',{bubbles:true}));}
      document.querySelector('[data-cf="cancel"]').closest('form').querySelector('button[type=submit]').click();`);
    await waitFor(`return !document.querySelector('[data-cf="cancel"]')`, 3000);
    await new Promise(r => setTimeout(r, 150));
  }
  /** Click the first visible button whose onclick contains `call`, e.g. "approveQuotation('DOC-1')". */
  async function press(call) {
    const ok = await ev(`const b=[...document.querySelectorAll('button')].find(b=>(b.getAttribute('onclick')||'').includes(${JSON.stringify(call)})&&b.offsetParent);
      if(!b)return false;b.click();return true;`);
    if (!ok) throw new Error('no visible button for ' + call);
    await new Promise(r => setTimeout(r, 150));
  }
  const view = name => ev(`await switchView(${JSON.stringify(name)});await new Promise(r=>setTimeout(r,150));return currentView;`);
  const text = () => ev(`return document.getElementById('app').innerText`);
  const close = async () => { await chrome.close(); server.close(); };
  return { ...chrome, base, as, confirm, press, view, text, close };
}
