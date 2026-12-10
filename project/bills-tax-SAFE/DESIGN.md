---
name: Baigamgab SmartLedger
description: Bilingual billing, jobs and stock ledger for a Thai engineering SME, set as an instrument panel.
colors:
  paper: "#F4F6F8"
  surface: "#FFFFFF"
  surface-2: "#EEF1F5"
  surface-3: "#E6EAF0"
  ink: "#1A2230"
  ink-2: "#4A5468"
  ink-3: "#7A8496"
  line: "#E4E8EE"
  line-2: "#CFD6E0"
  line-3: "#AEB8C6"
  brand: "#16233E"
  brand-2: "#101A30"
  brand-ink: "#EAF0F8"
  brand-ink-2: "#9FB0CC"
  accent: "#1F49A8"
  accent-wash: "#E9EEF9"
  focus: "#2F6FE0"
  st-draft: "#8A6D2F"
  st-pending: "#A6690B"
  st-approved: "#1C7A5A"
  st-rejected: "#C23B3B"
  st-info: "#1F49A8"
typography:
  h1:
    fontFamily: "Sarabun, system-ui, 'Segoe UI', 'Noto Sans Thai', sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  h2:
    fontFamily: "Sarabun, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.1
  body:
    fontFamily: "Sarabun, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "tnum"
  label:
    fontFamily: "Sarabun, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    letterSpacing: "0.07em"
rounded:
  control: "8px"
  card: "12px"
  sheet: "16px"
  pill: "999px"
spacing:
  s1: "4px"
  s2: "8px"
  s3: "12px"
  s4: "16px"
  s5: "24px"
  s6: "32px"
  s7: "48px"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.brand-ink}"
    rounded: "{rounded.control}"
    padding: "8px 14px"
  button-primary-hover:
    backgroundColor: "{colors.brand-2}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "8px 14px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "9px 12px"
  chip-selected:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.brand-ink}"
    rounded: "{rounded.pill}"
---

# Design System: Baigamgab SmartLedger

<!-- Inferred from css/styles.css on 2026-11-09. The descriptive language is mine (Claude), not confirmed by the user; revise freely. -->

## Overview

**Creative North Star: "The Site Ledger"**

SmartLedger is a ledger you trust at a glance, like a well-kept instrument panel in a site office. Navy chrome frames a cool, tinted paper ground. The data sits on white cards, and colour appears only when something has a state: draft, pending, approved, rejected, low. Hierarchy comes from size and weight in a single sans family (Sarabun), which carries Thai and English equally.

Density is moderate. The tables are real tables with tabular numerals, and filters sit in one card above the results they narrow. Motion only confirms that something changed: a view fades in over 220ms, sheets rise, and the toast "island" springs open.

**Key Characteristics:**
- One family (Sarabun) for everything, with tabular numerals throughout
- Navy chrome (sidebar, top bar, sheet heads) around a cool paper ground
- State colours as tokens, each paired with a wash for pills and notices
- Ring-plus-shadow elevation that reads in light and dark
- Bilingual by construction: every label lives in `LANG.en` and `LANG.th`

## Colors

A restrained cool palette: navy for chrome and primary actions, one blue accent, and state colours that appear only when a fact needs them.

### Primary
- **Site-Office Navy** (#16233E): the sidebar, top bar, sheet headers, primary buttons and selected chips. In dark mode it shifts slightly (#17233B) and stays the chrome colour.
- **Ledger Blue** (#1F49A8; #7FA8F5 in dark): links, the current bar in charts, selected palette rows, the running total. Never used for decoration.

### Neutral
- **Cool Paper** (#F4F6F8): the page ground. Never pure white.
- **Card White** (#FFFFFF), **Panel Mist** (#EEF1F5), **Panel Shade** (#E6EAF0): the surfaces, table headers and empty fills.
- **Ink ramp** (#1A2230 / #4A5468 / #7A8496): primary, secondary and tertiary text.
- **Line ramp** (#E4E8EE / #CFD6E0 / #AEB8C6): dividers, input borders and axis lines.

### State
- **Draft Ochre** (#8A6D2F), **Pending Amber** (#A6690B), **Approved Green** (#1C7A5A), **Rejected Red** (#C23B3B), **Info Blue** (#1F49A8). Each has a `-wash` background. Low stock reuses Rejected Red for "out" and Pending Amber for "low".

**The State-Only Rule.** Saturated colour means a state. If an element has no state, it is ink, line or navy.

## Typography

**Body and display font:** Sarabun (fallbacks: system-ui, Segoe UI, Noto Sans Thai)

**Character:** a plain, legible Thai-Latin sans. One family, weight steps only (400 / 500 / 600 / 700).

### Hierarchy
- **H1** (700, 1.75rem, 1.25): the page title in `.view-head`.
- **H2 / stat value** (700, 1.375rem, 1.1): KPI numbers and dialog titles.
- **Lede** (700, 1.125rem): section titles and sheet headings.
- **Body** (400, 0.875rem, 1.55): table cells and form text.
- **Label** (700, 0.75rem, 0.06–0.07em, UPPERCASE): card titles and table headers. Thai text ignores the uppercase.

**The Tabular Rule.** Every number that can be compared, including money, counts and quantities, uses `font-variant-numeric: tabular-nums`, and money columns are right-aligned.

## Layout

Desktop has a fixed 240px navy sidebar (208px between 769 and 900px) beside a fluid main column capped at 1180px with 24px gutters. At 768px and below the sidebar is replaced by a sticky top bar and a fixed bottom tab bar (60px, at most five items), and gutters drop to 12px. Each view stacks vertically with 24px gaps: a view header (title, one-line count, primary action on the right), then a filter card, then results. Two-column grids (`.grid-2`) collapse to one column at 520px. KPI rows (`.kpi-grid`) are four across, or two by two below 1080px (phones included), never three and an orphan. Wide tables scroll horizontally inside `.table-wrap` and never widen the page. When a main table would not fit its box (`.phone-cards`: Bills & Invoices, Stock, Purchase Requests, Jobs & Costs, Customers, Products, Overview recent documents) it turns each row into a card. This is a container query on `.table-wrap` at 62rem. Because the limit is in rem, it also applies on a laptop with the larger text settings, so row buttons are never cut off at the right edge. The Overview list switches only at phone width (640px and below). Each card has the name and amount on top, details and status below, then the actions as 44px buttons, with the main action first and Delete / Reject apart on the right. At 768px and below every control is at least 44px tall and small text is never under 12px (`--t-micro` becomes .8125rem).

## Elevation & Depth

Depth is a ring plus a soft shadow, so cards stay crisp in both themes. Surfaces are flat at rest.

- **lift-1** (`0 0 0 1px var(--line), 0 1px 2px rgba(16,24,40,.04)`): cards, KPIs, stat tiles.
- **lift-2** (`0 0 0 1px var(--line), 0 10px 28px rgba(16,24,40,.10)`): the auth card.
- **lift-3** (`0 24px 56px rgba(16,24,40,.20)`): sheets, drawers, the palette, the island.

## Shapes

Radius depends on role: 8px for controls, 12px for cards, 16px for sheets, and pills for chips and status. Inputs and fieldsets use 1px line borders. Accent stripes are limited to the existing 3px left bar on KPI and stat tiles, and new components should not add more.

## Components

### Buttons
- **Primary:** navy fill, brand-ink text, 8px radius, 8×14 padding, 600 weight. Darker navy on hover, `scale(.98)` when pressed.
- **Secondary:** white fill with a line-2 border.
- **Danger:** a red wash that becomes solid red on hover.
- **Row actions (`.act`):** small text buttons in ink. The row's one main action (`.act-strong`: Approve, Submit, Resubmit…) is Ledger Blue on a mist fill; only destroying (`.act-danger`: Delete, Reject) is red. Receive / Use / Edit / Start are not states, so they carry no colour (State-Only Rule). On phones they become 44px bordered buttons, main action first, red ones apart on the right.
- **Document view footer:** for whoever may decide a pending document, Reject (danger) sits apart on the left, then PDF (secondary), then Approve (primary) last; on a phone the footer is sticky at the bottom of the sheet. Everyone else gets Export PDF and Close.
- **Dark mode primary:** the navy fill disappears on dark cards, so in dark mode `.btn-primary` and the selected chip use the light accent (#7FA8F5) with dark text.

### Chips
Pill filters with a count (`.n`). Selected chips are navy with light text.

### Cards / Containers
White, 12px radius, lift-1. `.card-head` holds an uppercase label title and a right-aligned meta or action, above a line.

### Inputs / Fields
1px line-2 border, 8px radius. On focus the border turns focus blue with a 3px 18% halo. The label sits above the field at 0.75rem, weight 600.

### Navigation
Sidebar items are 17px stroke icons with labels. The current item gets a white 11% wash and a 3px accent-ink inset on the left. Group labels are 0.75rem, uppercase and tracked in English; in Thai (`:lang(th)`) they are 0.8125rem with no tracking, as are all small uppercase labels, because tracking pulls Thai vowel and tone marks apart. Badges are red pills with white numerals.

### Brand mark
A white B inside a round blue seal (Seal Blue #4F86F0) on the navy tile: B for Baigamgab (ใบกำกับ), the seal for a stamped, approved document. It is defined once in `js/brand.js` and used in the sidebar, the phone top bar, the sign-in page, the PDF header and every icon in `icons/` (favicon, Apple touch icon, 192/512 px manifest icons and a maskable version with the mark inside the safe zone). Redraw the icon files with `node icons/make-icons.mjs`.

### Front page (welcome.html)
The page visitors see before signing in, and the only dark-by-design page. It uses a night version of the chrome: ground #0B1322, panels #16233E, hairlines #22314F / #2F4268, text #EAF0F8 / #B4C2D8 / #8C9DBA, and Seal Blue (#4F86F0, #8FB3F7 for text) as its one colour. Sarabun only. The top bar holds the mark, three anchor links, an EN / ไทย switch (the same `appLang` the app reads) and a light pill Sign in button. A centred two-line headline (second line in Seal Blue) sits over a sample of the real app in its light theme: sidebar, an open tax invoice and the Waiting-for-you list, with a huge faint seal ring behind its top edge. Its one motion is the stamp: the invoice steps Draft → Pending → Approved, the round APPROVED seal lands with a short ease-out press, the QR code appears and the task is ticked off. It plays once when the window is on screen, has a Play again button, and shows the end state at once with reduced motion. Below: how a job runs (one ruled line, four stations), who does what (a ruled table) and six facts in ruled columns, then a closing Sign in. Everything in the sample is labelled as sample data. Signed-in users, `?doc=` QR links and the installed app skip this page.

### Signature: the Island toast
A 40px dark dot that springs open to fit its message (success, error, warn, info), with an optional action such as Undo.

## Do's and Don'ts

### Do:
- **Do** add every new label to both `LANG.en` and `LANG.th`.
- **Do** build new pages from the existing primitives: `.view-head`, `.card`, `.table`, `.chips`, `.pill`, `.kpi`, `.notice`, `.sheet`.
- **Do** use state tokens (`--st-*` and their washes) for any warning, and pair colour with words and an icon.
- **Do** keep money right-aligned with tabular numerals, formatted with `fmt()` or `baht()`.

### Don't:
- **Don't** introduce a second font family or display face.
- **Don't** use colour on elements that have no state.
- **Don't** nest cards, or use same-size icon cards as page structure.
- **Don't** add decorative motion. Transitions stay at 120–250ms and only confirm a state change.
