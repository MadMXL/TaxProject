// Writes <id>.svg and <id>.png (2× scale): the main processes here, the detailed ones in detailed/.
// Needs Google Chrome (or set CHROME=path). No npm packages.
//   node docs/process-flows/export.mjs
import { writeFileSync, mkdtempSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launchChrome } from '../../tests/integration/cdp.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const chrome = await launchChrome({ port: 9390, profile: mkdtempSync(join(tmpdir(), 'flows-')) });
try {
  await chrome.goto(pathToFileURL(join(here, 'index.html')).href);
  const list = await chrome.ev(`
    const out = [];
    for (const [set, dir] of [[MAIN, ''], [DETAILED, 'detailed/']]) for (const d of set) {
      const r = renderDiagram(d);
      const img = new Image();
      await new Promise((ok, bad) => { img.onload = ok; img.onerror = bad; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(r.svg); });
      const c = document.createElement('canvas'); c.width = r.width * 2; c.height = r.height * 2;
      const g = c.getContext('2d'); g.scale(2, 2); g.drawImage(img, 0, 0);
      out.push({ id: dir + d.id, svg: r.svg, png: c.toDataURL('image/png').split(',')[1], warnings: r.warnings, size: r.width + 'x' + r.height });
    }
    return out;`);
  // Start clean so a removed or renamed diagram leaves no old picture behind.
  for (const dir of [here, join(here, 'detailed')]) {
    mkdirSync(dir, { recursive: true });
    for (const f of readdirSync(dir)) if (/\.(svg|png)$/.test(f)) rmSync(join(dir, f));
  }
  let warned = 0;
  for (const d of list) {
    writeFileSync(join(here, d.id + '.svg'), '<?xml version="1.0" encoding="UTF-8"?>\n' + d.svg + '\n');
    writeFileSync(join(here, d.id + '.png'), Buffer.from(d.png, 'base64'));
    console.log(`${d.id}  ${d.size}${d.warnings.length ? '  ⚠ ' + d.warnings.join('; ') : ''}`);
    warned += d.warnings.length;
  }
  if (chrome.errors.length) { console.log('Page errors:', chrome.errors.join(' / ')); process.exitCode = 1; }
  if (warned) process.exitCode = 1;
} finally {
  await chrome.close();
}
