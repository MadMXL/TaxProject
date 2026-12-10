// ═══════════════════════════════════════════════════════════════
// Baigamgab · SmartLedger — brand mark
//
// A B (Baigamgab, ใบกำกับ) inside a round company seal (ตราประทับ), the
// stamp on an approved document. One source for every place the logo appears:
//   brandSvg()                 the mark on its own (sidebar, phone top bar, sign-in);
//                              the navy tile behind it is the .brand-mark CSS
//   brandSvg({ tile: true })   the full app icon (icons/make-icons.mjs draws the
//                              favicon and home-screen PNGs from this)
//   brandLogo                  the 128px PNG, preloaded for the PDF header
// ═══════════════════════════════════════════════════════════════

const BRAND = { navy: '#16233E', navy2: '#2C4673', seal: '#4F86F0', ink: '#FFFFFF' };

// Drawn on a 64 x 64 grid, centred on 32, 32.
const BRAND_MARK = `<circle cx="32" cy="32" r="21" fill="none" stroke="${BRAND.seal}" stroke-width="3.4"/>`
  + `<path d="M25.5 19.5h8a6.4 6.4 0 0 1 0 12.8h-8zM25.5 32.3h9a7.1 7.1 0 0 1 0 14.2h-9z" fill="none" stroke="${BRAND.ink}" stroke-width="4.2" stroke-linejoin="round"/>`;

// tile: draw the navy square behind the mark (rounded, or full-bleed for maskable icons,
// where the mark shrinks into the safe zone so Android's circle crop never cuts it).
function brandSvg({ tile = false, bleed = false } = {}) {
  const mark = bleed ? `<g transform="translate(32 32) scale(.78) translate(-32 -32)">${BRAND_MARK}</g>` : BRAND_MARK;
  const bg = tile
    ? `<defs><linearGradient id="brandGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${BRAND.navy2}"/><stop offset="1" stop-color="${BRAND.navy}"/></linearGradient></defs>`
      + `<rect width="64" height="64" rx="${bleed ? 0 : 14}" fill="url(#brandGrad)"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${bg}${mark}</svg>`;
}

// The PNG for jsPDF (generatePDF adds it next to the company name once it has loaded).
const brandLogo = (typeof Image !== 'undefined') ? Object.assign(new Image(), { src: 'icons/logo-128.png' }) : null;
function brandLogoReady() { return !!(brandLogo && brandLogo.complete && brandLogo.naturalWidth > 0); }
