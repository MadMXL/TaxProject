// Loads the app's real scripts into a Node `vm` sandbox, in the same order and
// shared global scope as index.html, so unit tests call the shipped functions.
// The browser is replaced by small stand-ins: storage is an in-memory Map, the
// DOM answers "nothing here", and Firebase is off (isFirebaseEnabled = false).
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const APP = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
// index.html order, without firebase-config.js (needs the Firebase SDK) and app.js (boots the page).
const SCRIPTS = ['a11y', 'brand', 'access', 'data', 'functions', 'ui', 'prefs', 'stock', 'purchasing', 'payments', 'quotes', 'report', 'tasks'];

function storage() {
  const m = new Map();
  return {
    getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)),
    removeItem: k => m.delete(k), clear: () => m.clear(), key: i => [...m.keys()][i] ?? null,
    get length() { return m.size; },
  };
}
function fakeElement() {
  return {
    dataset: {}, style: { setProperty() {}, removeProperty() {} }, classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute() {}, removeAttribute() {}, getAttribute: () => null, addEventListener() {}, removeEventListener() {},
    appendChild() {}, remove() {}, insertAdjacentHTML() {}, querySelector: () => null, querySelectorAll: () => [],
    getContext: () => null, focus() {}, click() {}, innerHTML: '', textContent: '', value: '',
  };
}

/**
 * @param {object} o
 * @param {string} [o.role]   value of sessionStorage.userRole
 * @param {string} [o.email]  value of sessionStorage.userEmail
 * @param {string} [o.today]  'YYYY-MM-DD' — fixes the clock (local midnight + 10 h) so date rules are repeatable
 */
export function loadApp({ role = 'admin', email = 'tester@example.com', today } = {}) {
  const local = storage(), session = storage();
  session.setItem('userRole', role);
  session.setItem('userEmail', email);
  session.setItem('userId', 'u-test');
  const notes = [];
  const documentStub = {
    documentElement: fakeElement(), body: fakeElement(), head: fakeElement(),
    getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    createElement: () => fakeElement(), addEventListener() {}, removeEventListener() {},
    readyState: 'complete',
  };
  const sandbox = {
    console, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    requestAnimationFrame: () => 0, localStorage: local, sessionStorage: session, document: documentStub,
    navigator: { language: 'en-US', onLine: true }, location: { href: 'http://localhost/', search: '', hash: '' },
    matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
    Intl, URL, URLSearchParams, structuredClone, TextEncoder, TextDecoder, atob, btoa,
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  if (today) {
    const [y, m, d] = today.split('-').map(Number);
    const fixed = new Date(y, m - 1, d, 10, 0, 0).getTime();
    const RealDate = Date;
    class FixedDate extends RealDate {
      constructor(...a) { if (a.length) super(...a); else super(fixed); }
      static now() { return fixed; }
    }
    sandbox.Date = FixedDate;
  }
  const ctx = vm.createContext(sandbox);
  // What firebase-config.js would provide, with Firebase switched off.
  vm.runInContext(`var isFirebaseEnabled = false; var database = null; var auth = null;
    function debouncedRender() {} function syncToFirebase() {} function saveToLocalStorage() {}
    function showNotification(msg, opts) { __notes.push({ msg, opts }); }`, Object.assign(ctx, { __notes: notes }));
  for (const name of SCRIPTS) {
    vm.runInContext(readFileSync(join(APP, 'js', name + '.js'), 'utf8'), ctx, { filename: `js/${name}.js` });
  }
  // Rendering is not unit-tested: make it a no-op so actions can run.
  vm.runInContext('renderApp = function () {};', ctx);
  /** Evaluate an expression (or statements ending in an expression) inside the app. */
  const run = code => vm.runInContext(code, ctx);
  return { run, ctx, notes, local, session };
}
