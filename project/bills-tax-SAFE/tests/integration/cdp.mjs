// Minimal headless Chrome driver over the DevTools protocol (no npm packages).
// Used by the integration tests and by docs/process-flows/export.mjs.
import { spawn } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';

const CANDIDATES = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].filter(Boolean);

export function findChrome() {
  const p = CANDIDATES.find(c => existsSync(c));
  if (!p) throw new Error('Chrome not found. Set CHROME=/path/to/chrome');
  return p;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

// block: URL patterns that fail at once (e.g. Firebase), so tests never reach the real database.
export async function launchChrome({ port, profile, block = [], width = 1280, height = 800 }) {
  const proc = spawn(findChrome(), ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
  let target;
  for (let i = 0; i < 75 && !target; i++) {
    await sleep(200);
    try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page'); } catch {}
  }
  if (!target) { proc.kill(); throw new Error('Chrome did not start'); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, bad) => { ws.addEventListener('open', ok, { once: true }); ws.addEventListener('error', bad, { once: true }); });

  let seq = 0;
  const pending = new Map(), errors = [], on = {};
  const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); return; }
    if (m.method === 'Fetch.requestPaused') send('Fetch.failRequest', { requestId: m.params.requestId, errorReason: 'BlockedByClient' });
    if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || '').split('\n')[0]);
    on[m.method]?.(m.params);
  });
  if (block.length) await send('Fetch.enable', { patterns: block.map(urlPattern => ({ urlPattern })) });
  await send('Network.enable');
  await send('Network.setBypassServiceWorker', { bypass: true });
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  const dims = (w, h = 800) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 });
  await dims(width, height);

  // Run JS in the page (as the body of an async function) and return the value.
  const ev = async (body, userGesture = false) => {
    const r = await send('Runtime.evaluate', { expression: `(async()=>{${body}})()`, awaitPromise: true, returnByValue: true, userGesture });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'evaluate failed');
    return r.result.value;
  };
  const waitFor = async (body, ms = 5000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) { if (await ev(body).catch(() => false)) return true; await sleep(100); }
    return false;
  };
  const goto = async (url, readyCheck = `return document.readyState==='complete'`) => {
    await send('Page.navigate', { url });
    await sleep(300);
    await waitFor(readyCheck, 10000);
  };
  const beforeLoad = source => send('Page.addScriptToEvaluateOnNewDocument', { source });
  const shot = async () => Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64');
  const close = async () => {
    try { ws.close(); } catch {}
    proc.kill();
    await sleep(500);
    try { rmSync(profile, { recursive: true, force: true }); } catch {}
  };
  return { send, ev, waitFor, goto, beforeLoad, shot, dims, errors, on, close };
}
