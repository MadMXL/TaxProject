// Draws every logo file in icons/ from js/brand.js, so the icons always match the app.
//   node icons/make-icons.mjs        (from project/bills-tax-SAFE; needs Google Chrome)
import { writeFileSync, readFileSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { launchChrome } from '../tests/integration/cdp.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const brandJs = readFileSync(join(here, '..', 'js', 'brand.js'), 'utf8');
// [file, size px, tile options]
const PNGS = [
  ['icon-192x192.png', 192, { tile: true }],               // manifest "any": rounded tile
  ['icon-512x512.png', 512, { tile: true }],
  ['icon-maskable-512.png', 512, { tile: true, bleed: true }],   // manifest "maskable": full bleed
  ['apple-touch-icon.png', 180, { tile: true, bleed: true }],    // iOS rounds the corners itself
  ['favicon-32.png', 32, { tile: true }],
  ['logo-128.png', 128, { tile: true }],                   // PDF header
];

const chrome = await launchChrome({ port: 9396, profile: mkdtempSync(join(tmpdir(), 'icons-')) });
try {
  await chrome.goto('about:blank');
  await chrome.ev(brandJs.replace(/^const /gm, 'var ') + ';window.brandSvg = brandSvg; return true');
  for (const [file, size, opts] of PNGS) {
    const b64 = await chrome.ev(`
      const img = new Image();
      await new Promise((ok, bad) => { img.onload = ok; img.onerror = bad; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(brandSvg(${JSON.stringify(opts)})); });
      const c = document.createElement('canvas'); c.width = c.height = ${size};
      c.getContext('2d').drawImage(img, 0, 0, ${size}, ${size});
      return c.toDataURL('image/png').split(',')[1];`);
    writeFileSync(join(here, file), Buffer.from(b64, 'base64'));
    console.log(file, size + 'px');
  }
  const svg = await chrome.ev(`return brandSvg({ tile: true })`);
  writeFileSync(join(here, 'favicon.svg'), svg.replace(' aria-hidden="true" focusable="false"', '') + '\n');
  console.log('favicon.svg');
  if (chrome.errors.length) { console.log('errors:', chrome.errors); process.exitCode = 1; }
} finally {
  await chrome.close();
}
