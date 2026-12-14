# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- Primary, presenting: the student team demonstrating the PoC live on a projector to lecturers and classmates (course "Đổi mới sáng tạo Tài chính"). Text must read from the back of a classroom; the presenter drives it with Space, ← →, 1–5.
- Primary, self-guided: lecturers or a grading panel opening the GitHub Pages link alone on a laptop or phone, with nobody explaining it. Confirmed by the user: both scenes matter equally.

## Product Purpose
MẶN demonstrates parametric (index-based) rice insurance against salinity intrusion in the Mekong Delta: when a 72-hour rolling salinity index S at a station passes threshold A, the contract pays linearly up to 100% at threshold B, by VNĐ bank transfer, with no field loss assessment. Success: a viewer understands within a minute how salt moving up the river turns into money paid to a cooperative, and trusts the mechanism (oracle consensus, no double payment, tamper-evident ledger).

## Positioning
Pays by a measured index per station cluster, not by per-field damage assessment. Multi-source oracle (3 sources, 2/3 consensus, ±15% around median), linear payout between station-specific thresholds, only the increment is paid, records chained by hash. Farmers only see a text message and VNĐ, never a wallet or token.

## Operating Context
Single static page (`index.html` + `data.js` + `payout.js`), opened from file or GitHub Pages, no network needed. Used during a mid-term presentation and afterwards for grading. Companion docs: README, `kiem_thu/` test report, `bao_cao_nang_cap_demo.md`, referenced table numbers (Bảng KC.x, mục 4.x).

## Capabilities and Constraints
- Replay a dry season across 5 stations (scenario select), river diagram with salinity front, per-station contract, "try another index" slider, payout ledger with hash chain and tamper demo, multi-source oracle with 4 failure cases, basis-risk comparison (station cluster vs regional average), receipt modal with blockchain / bank / SMS tabs.
- All logic and element ids in the inline script must keep working; `payout.js` and `data.js` unchanged.
- Vietnamese UI copy; factual copy (thresholds, table references, legal references, limitations) must not change meaning.

## Brand Commitments
- Name and wordmark "MẶN" stays (user-confirmed).
- Photos in `anh/` stay in use (user-confirmed): rice field with coconut palms, cracked salted earth, Mekong river with boat, farmer, Mekong landscape.
- Font Be Vietnam Pro and section order 01–05 are NOT binding (user did not select them).

## Evidence on Hand
- Illustrative salinity scenarios in `data.js` (labelled as simulation); one Sơn Đốc backtest 1996–2016 in `kiem_thu/`.
- Mock cooperative names, accounts, block numbers and bank transaction ids (labelled synthetic).
- No real customers, partners or deployments: do not invent any.

## Product Principles
- Show the mechanism working, not claims about it.
- Every number on screen traces to a rule the viewer can see.
- Honest labelling: simulated data and mock identifiers are always marked as such.
- Readable from a projector and on a phone without a guide.

## Accessibility & Inclusion
Keyboard operation (existing shortcuts and focusable stations/rows), visible focus, prefers-reduced-motion respected, contrast readable on a projector.
