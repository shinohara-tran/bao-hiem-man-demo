---
name: MẶN
description: Parametric rice insurance against salinity, shown as a dark environmental dashboard whose ground follows the salt.
colors:
  river-teal: "#0e3836"
  river-teal-raised: "#154643"
  brackish-olive: "#3b3a1c"
  brackish-olive-raised: "#4a4826"
  rust-earth: "#46201a"
  rust-earth-raised: "#572b23"
  mist-ink: "#f3f5ef"
  mist-ink-soft: "rgba(243, 245, 239, .84)"
  mist-ink-quiet: "rgba(243, 245, 239, .72)"
  panel-tint: "rgba(255, 255, 255, .075)"
  panel-tint-raised: "rgba(255, 255, 255, .12)"
  hairline: "rgba(255, 255, 255, .14)"
  paddy-green: "#8fd694"
  dry-amber: "#f2c15d"
  salt-coral: "#ff8a6b"
  deep-channel: "#0a2524"
  river-water: "#2b6f68"
  receipt-teal: "#152826"
typography:
  numeral-hero:
    fontFamily: "Fraunces, Georgia, Times New Roman, serif"
    fontSize: "clamp(120px, 13vw, 190px)"
    fontWeight: 300
    lineHeight: 0.95
    letterSpacing: "-0.02em"
  display-heading:
    fontFamily: "Fraunces, Georgia, Times New Roman, serif"
    fontSize: "clamp(40px, 5vw, 72px)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  numeral:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "64px"
    fontWeight: 300
    lineHeight: 1
    letterSpacing: "-0.04em"
  amount:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "clamp(36px, 4vw, 50px)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "clamp(28px, 3.2vw, 42px)"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  station:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "36px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  body-small:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
  label:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
  wordmark:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 800
    letterSpacing: "-0.02em"
  mono:
    fontFamily: "ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "13px"
    fontWeight: 500
rounded:
  hairline: "3px"
  key: "6px"
  track: "8px"
  field: "12px"
  cell: "14px"
  panel: "18px"
  modal: "22px"
  pill: "999px"
spacing:
  gap-tight: "6px"
  gap: "16px"
  panel-y: "22px"
  panel-x: "24px"
  gutter: "24px"
components:
  panel:
    backgroundColor: "{colors.panel-tint}"
    textColor: "{colors.mist-ink}"
    rounded: "{rounded.panel}"
    padding: "22px 24px"
  button-primary:
    backgroundColor: "{colors.mist-ink}"
    textColor: "{colors.river-teal}"
    rounded: "{rounded.pill}"
    padding: "12px 22px"
    height: "46px"
  button-primary-hover:
    backgroundColor: "#ffffff"
  button-secondary:
    backgroundColor: "{colors.panel-tint-raised}"
    textColor: "{colors.mist-ink}"
    rounded: "{rounded.pill}"
    padding: "12px 22px"
    height: "46px"
  chip:
    backgroundColor: "{colors.panel-tint-raised}"
    textColor: "{colors.mist-ink}"
    rounded: "{rounded.pill}"
    padding: "9px 16px"
  chip-selected:
    backgroundColor: "{colors.mist-ink}"
    textColor: "{colors.river-teal}"
  input:
    backgroundColor: "{colors.panel-tint-raised}"
    textColor: "{colors.mist-ink}"
    rounded: "{rounded.field}"
    padding: "12px 14px"
  round-cell-current:
    backgroundColor: "{colors.panel-tint-raised}"
    rounded: "{rounded.cell}"
    padding: "10px 4px 12px"
  tag-loss:
    textColor: "{colors.salt-coral}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
---

# Design System: MẶN

## Overview

**Creative North Star: "The Salinity Sky"**

The page is a dark environmental dashboard built to the craft of Apple Weather. Its ground is not a fixed colour: the whole page takes the tint of the selected cooperative's salinity level, the way a weather app's sky follows the conditions. Below threshold A the ground is river teal over a rice-field photo; between A and B it turns brackish olive over the river; from B it becomes rust earth over cracked, salted soil. A viewer reads the state before reading a single number.

Everything above the ground is flat and quiet so the ground can speak. Panels are lighter tints of whatever ground is showing, with an 18px radius, no blur and no shadow. Huge numerals are set in Be Vietnam Pro Light so the index S reads like a temperature; titles carry SemiBold, body text stays Regular at 16 to 17px so it reads from the back of a classroom. Colour that means something (green, amber, coral) appears only where it carries a salinity level or a payout state.

The system rejects the template look it replaced: floating glass cards with blur, 11px tracked uppercase labels, eyebrows above headings, and 01/02 section numbering.

**Key Characteristics:**
- Three state grounds swap on `body[data-muc]` with a 1.2s eased crossfade, photo included.
- Flat translucent-white panels on the ground; depth comes from tint, not shadow.
- Light 300 numerals at weather-app scale; tabular figures for every number.
- Level colours reserved for level; mist ink carries everything else.
- Pill buttons and chips; the inverse (ink-filled) pill marks the primary or selected action.

## Colors

A three-state ground with one warm-white ink and a traffic-light trio held back for meaning.

### Primary (state grounds)
- **River Teal** (#0e3836, raised #154643): ground when S is below threshold A; the default and the `theme-color`.
- **Brackish Olive** (#3b3a1c, raised #4a4826): ground between A and B, when payout is rising.
- **Rust Earth** (#46201a, raised #572b23): ground from B upward, full payout territory.

The raised variant (`--g-2`) backs sticky table heads. `--g-rgb` feeds the sky overlay, the sticky bar (92% opacity) and the basis-risk band scrim, so every overlay re-tints with the state.

### Secondary (level colours)
- **Paddy Green** (#8fd694): safe, below A. Level dot, range fill, scale segment, checklist ticks.
- **Dry Amber** (#f2c15d): between A and B, flagged oracle values, pending states.
- **Salt Coral** (#ff8a6b): at or above B, excluded data, tampered ledger rows.

Tinted backgrounds of these use low alpha (amber .10 to .16, coral .14 to .18) behind text in the same hue.

### Neutral
- **Mist Ink** (#f3f5ef): all primary text, the primary pill's fill, the payout progress bar, focus outline.
- **Mist Ink Soft** (84%) and **Mist Ink Quiet** (72%): secondary text and captions/asides. Panel body text (`.hint`) uses full Mist Ink at 90% opacity, not these.
- **Panel Tint** (white 7.5%) and **Panel Tint Raised** (white 12%): panel ground and controls/selected rows.
- **Hairline** (white 14%): every divider and table rule.
- **Deep Channel** (#0a2524) and **River Water** (#2b6f68): the river diagram SVG only.
- **Receipt Teal** (#152826): the receipt modal surface as shipped. It stays teal in every level, a known exception to the Ground Is the Weather Rule, not a pattern to copy.

### Named Rules
**The Ground Is the Weather Rule.** The page background is always `var(--g)` for the current level; any new surface tints from `--g` or white alpha over it, never from a fixed dark hex.

**The Colour Means Level Rule.** Green, amber and coral appear only where they encode a salinity level, a payout band or a data state. Decorative accents use mist ink.

## Typography

**Font:** Be Vietnam Pro (Light 300, Regular 400, SemiBold 600, Bold 700, ExtraBold 800), self-hosted from `font/` so a projector with no network renders the right glyphs, falling back to `system-ui, -apple-system, 'Segoe UI', sans-serif`. Built for Vietnamese diacritics; the Light weight gives numerals the airy weather-app feel. Monospace (`ui-monospace, 'Cascadia Mono', Consolas`) is reserved for hashes and identifiers.

### Hierarchy
- **Numeral Hero** (300, clamp(110px, 12vw, 168px), 0.95, -0.04em; 112px under 640px): the station's S index. Unit sits at 0.32em, raised, in soft ink.
- **Numeral** (300, 64px try value; 34px oracle values): every other big reading.
- **Amount** (700, clamp(36px, 4vw, 50px), -0.03em): money paid. Money is bold; readings are light.
- **Headline** (700, clamp(28px, 3.2vw, 42px), max 22ch): the basis-risk band only.
- **Station** (600, 36px; 30px on phone): station name in the hero.
- **Title** (600, 20px): panel `h2`; level line at 21px/600.
- **Body** (400, 17px/1.55): base; long text 15 to 16px in soft ink, measure 56 to 80ch.
- **Label** (400, 13 to 14px, quiet ink): asides, axis ticks, captions. No uppercase, no tracking.
- **Wordmark** (800, 26px bar; 40px footer): "MẶN".

**The Light Reading Rule.** Measured values (S, oracle readings, the try slider) are Light 300; payout money is Bold 700. The weight tells the viewer which numbers are observations and which are consequences.

## Layout

Single column inside `.wrap` (min(1200px, 100% - 48px); 28px gutters under 640px). First viewport: sticky slim bar, centred hero (station, km, numeral, level line, peak and paid line, play controls), then a full-width round strip and the river panel. Below, panels stack with a 16px gap; `.duo` pairs split 1:1 or 7:5 and collapse to one column at 980px. The round strip is a horizontal grid of 84px-minimum cells that scrolls on overflow, the hourly strip of a weather app. Station rows use a fixed three-column grid (9.5em, range, 7.5em) so range bars align like a 10-day forecast. Breakpoints: 980px and 640px.

## Elevation & Depth

Flat by default. Panels, cards, rows and bars have no shadow and no blur; depth is tonal: ground, then white 7.5%, then white 12% for raised or selected. Only two things float above the page, and both use soft ambient shadow.

**Shadow Vocabulary**
- `0 30px 80px rgba(0,0,0,.45)`: receipt modal, over a `rgba(4,12,12,.66)` scrim.
- `0 2px 8px rgba(0,0,0,.3)`: range slider thumb (WebKit).

**The Tint Not Shadow Rule.** A surface rises by getting lighter, never by casting a shadow; shadows are reserved for things that genuinely sit above the page.

## Shapes

One family of soft rounds keyed off the 18px panel (`--r`). Panels and the basis-risk band 18px; modal 22px; round cells 14px; fields, select, tabs container, station rows 12px; scale bar 10px; tracks 8px; keycaps and focus ring 6px. All buttons, chips, tags and chain status are full pills (999px). Message bubbles round three corners at 16px and pinch the sender corner to 4px. Bars and range tracks are 4 to 5px radius with matching heights. Dividers are 1px hairlines; table footers 2px.

## Components

### Buttons
Confident pills. Bold 700, 16px, 12px 22px padding, min height 46px (42px in the bar), 16px inline SVG icons.
- **Primary** (`.btn-salt`): mist ink fill, ground-coloured text, hover pure white. One per area (Play).
- **Secondary** (`.btn-ghost`, `.btn-ink`): raised panel tint, ink text, hover white 20%.
- **Press** scale(.97) over .15s; **disabled** 40% opacity, no transform; **focus** 3px mist-ink outline, 3px offset.

### Chips
Selectable pills (15px/600, 9px 16px, raised tint). Hover white 20%; `aria-pressed="true"` inverts to ink fill with ground text. Used for oracle cases and the tamper toggle.

### Panels
Flat tint block, 18px radius, 22px 24px padding (18px 16px on phone). Head row: 20px SemiBold title (optionally with a 20px stroked SVG icon at 80% opacity) and a quiet aside on the right.

### Round strip (signature)
Transparent cells with the round label, a 10x64px column whose fill height and colour show S by level, and the value at 18px/600. Hover panel tint; current round raised tint and bold label.

### Station range rows (signature)
Name and km, an 8px range bar with green, amber, coral stops clipped to the season's low and high, a white dot with a ground-coloured ring at the current round, and payout right-aligned. Hover panel tint; pressed raised tint.

### Inputs
Raised tint field, 12px radius, 19px/600 value, 2px transparent border that turns mist ink on focus. The range slider is a 10px level-gradient track with a 30px ink thumb ringed in the ground colour.

### Tags and status
Small pills (13px/700, 4px 10px): ok on raised tint, warn and loss on their hue at low alpha with hued text.

### Ledger table
15px body, 14px quiet SemiBold sticky heads on the raised ground, hairline rows, mono hashes, rows tinted amber (pending) or coral (tampered, hash struck through). New rows slide in.

### Receipt modal
Receipt Teal box, 22px radius, 28px padding, with a 40px round close button and a segmented tab control whose selected tab inverts to ink.

## Do's and Don'ts

### Do:
- **Do** set the page ground from `body[data-muc]` (#0e3836, #3b3a1c, #46201a) and let panels, bar and scrims tint from `--g` / `--g-rgb`.
- **Do** keep panels flat: white 7.5% on the ground, 18px radius, no blur, no shadow.
- **Do** set measured values in Be Vietnam Pro Light 300 with tabular figures, and payout money in Bold 700.
- **Do** use #8fd694, #f2c15d and #ff8a6b only to encode level, payout band or data state.
- **Do** animate state changes with `var(--ease)` (cubic-bezier(.16, 1, .3, 1)): 1.2s for ground and photo, .6 to .9s for bars and the salt front, .15 to .25s for controls; collapse all motion under `prefers-reduced-motion`.
- **Do** make primary and selected actions the inverse pill: mist ink fill, ground-coloured text.

### Don't:
- **Don't** use floating glass cards, `backdrop-filter` blur, or drop shadows on panels.
- **Don't** use 11px tracked uppercase labels, eyebrows above headings, or 01/02 section numbering.
- **Don't** use green, amber or coral as decoration, brand accent or hover colour.
- **Don't** introduce a fixed dark surface hex that ignores the current level ground.
- **Don't** set anything a projector audience must read below 14px; 13px is for hashes, keycaps and fine print only.

## Emphasis (added after first review)

- **Chapter heads** (`.chap`): 36–60px SemiBold headline with a 19px deck, set on the open ground (no panel), 88px above. They split the page into acts; panels inside an act stay 16px apart, so the rhythm is tight inside, generous between.
- **The bright tile** (`.tile-hi`, "Đã chi"): the only light surface, #eef1ea with #10201f ink. Money arriving is the payoff of the demo, so it gets the single tone inversion. Do not add a second bright tile.
- **Level pill** (`.level`): the hero level is a filled pill in the level colour with dark ink. It is the one place the level colour is used as a fill on text.
- **One lead number per module**: hero reading, "Đã chi" amount, the try-a-reading numeral, the ledger total (`.lead-num`) and the Oracle's settled S (`.or-big`). Everything else in a module is body size.

## Display face: Fraunces

Chosen by the user after a side-by-side of four Vietnamese-complete display faces. Self-hosted as `font/Fraunces-var.ttf` (variable opsz 9–144, wght 100–900, SOFT, WONK), subset to Latin plus Vietnamese. Settings: `font-optical-sizing: auto; font-variation-settings: 'SOFT' 50, 'WONK' 0`, tracking -.01 to -.02em (never the tighter sans values).

- Fraunces: station name (600, 46px), hero reading (300, up to 190px), hero stats (500, 32px), panel titles (600, 25px), chapter heads and band headline (500, up to 72px), money and lead numbers (400–500), try-a-reading and Oracle numerals (300).
- Be Vietnam Pro: body, labels, buttons, tables, chart labels, the round strip and the MẶN wordmark.
- Fraunces has no tabular figures; keep tables and aligned columns in Be Vietnam Pro.
