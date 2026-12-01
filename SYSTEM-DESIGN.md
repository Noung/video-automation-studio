# Video Automation Studio — PSU-aligned UI Design System

Status: owner-approved PSU/OAR brand baseline, implemented in the release candidate.
Scope: visual identity, interaction and frontend components, not backend architecture.

## 1. Source of truth

Local reference collection: `psu-brand/`, supplied by the project owner.

- Both PSU_PPTX Template 16-9.pptx and PSU_PPTX Template 4-3.pptx contain the same PSU theme in ppt/theme/theme1.xml. The exact theme colors and font below are extracted from that XML.
- psu_color.png is a broader color reference. Pixel sampling confirms additional swatches, including #009CDE, #59CBE8 and #0085AD. Sampling alone does not establish official color names or usage hierarchy; use the explicitly named PSU presentation theme as the baseline for this application.
- Webfont archives contain PSU Stidti and DB Chuanpim PSU in WOFF2 and other formats. Desktop archives are also supplied.
- Logo assets include PSU Thai/English horizontal (H), S and vertical (V) variants, Pattani and OAR variants, and official emblem variants.
- DESIGN.md records the Impeccable-based application design. Retain its functional principles; this document defines the brand overrides.

No formal logo clear-space, minimum-size or redistribution license was identified in the inspected source files. The rules below are application design decisions, not claims of official university policy.

## 2. Product identity

Calm, precise, trustworthy local production workspace. Use PSU identity without turning the tool into a promotional website. Keep Video Automation Studio as the product name. Prefer a light workspace with a dark blue header, restrained borders, and clear production states.

## 3. Brand palette

Exact colors from both supplied PowerPoint themes:

| Theme slot | HEX | Proposed web role |
|---|---|---|
| dk1/dk2 | #FFFFFF | White surface and inverse text |
| lt1/lt2 | #1D3B6D | Primary brand, header, primary button |
| accent1 | #406CB3 | Secondary brand, focus and selected states |
| accent2 / hlink | #0190BA | Informational accent, not small white-on-cyan text |
| accent3 | #52B3E6 | Decorative/data accent |
| accent4 | #5CC5E5 | Light informational accent |
| accent5 | #4472C4 | Secondary data series |
| accent6 / folHlink | #C9C6DC | Subtle accent and backgrounds |

These slot names are from the source, not semantic web roles. Do not assume all combinations satisfy WCAG.

### Proposed semantic CSS tokens

```css
:root {
  --psu-blue: #1D3B6D;
  --psu-blue-secondary: #406CB3;
  --psu-cyan: #0190BA;
  --psu-sky: #52B3E6;
  --psu-light-cyan: #5CC5E5;
  --psu-data-blue: #4472C4;
  --psu-lavender: #C9C6DC;
  --brand: var(--psu-blue);
  --brand-strong: #142B50;
  --brand-soft: #E8F0FB;
  --ink: #17243B;
  --muted: #56657B;
  --surface: #FFFFFF;
  --surface-subtle: #F7F9FC;
  --surface-tint: #EEF4FB;
  --page: #EEF2F7;
  --line: #D8E0EB;
  --line-strong: #C5D0DF;
  --success: #13795B;
  --danger: #B42335;
  --warning: #9A6700;
}
```

Neutral, derived and semantic colors are application tokens, not official PSU swatches. Keep success, warning and recording/destructive colors independent of the brand palette. Use dark text on light cyan; verify actual contrast before release.

## 4. Typography

Both supplied presentation themes specify PSU Stidti for major and minor Latin/complex-script fonts. PSU Stidti is the owner-approved UI family. Use regular 400 and bold 700 from the supplied WOFF2 archive (psu-stidti-regular.woff2, psu-stidti-bold.woff2); use italic only where needed. DB Chuanpim PSU is an available alternative, not required for this workspace.

Fallback: "PSU Stidti", "Leelawadee UI", "Noto Sans Thai", Tahoma, sans-serif.
Prefer local hosting, font-display: swap, no external font requests. Do not publish font archives or extracted font files until distribution permission is confirmed.

| Role | Proposed size / line height |
|---|---|
| Product heading | 28–36px / 1.25 |
| Workspace heading | 24px / 1.35 |
| Section heading | 20px / 1.4 |
| Body and input | 16px / 1.55 |
| Labels and helper text | 14–16px / 1.5 |
| Metadata | 14px / 1.5 |

Check Thai glyph rendering, tone marks, mixed Thai/English, and clipping with the actual webfont before adoption. Avoid tiny uppercase kickers.

## 5. Logo and identity

Available assets: PSU_TH-H.png, PSU_EN-H.png, PSU_TH-S.png, PSU_EN-S.png, PSU_TH-V.png, PSU_EN-V.png; PSU_PATTANI-TH.png and PSU_PATTANI-EN.png; Logo-PSU-OAR-th.png and other OAR variants, including white variants; official emblem PNGs.

Owner-approved identity: OAR logo alongside Video Automation Studio, using PSU colors and fonts. Implementation uses the supplied white Thai OAR logo (Logo-oar-th-white.png) on the PSU blue header, at 190px width on desktop and 170px on narrow screens, preserving its 3:1 aspect ratio. The product name is separate; the logo stacks above it on narrow screens. Do not recolor, stretch, crop or recreate the official emblem. No official endorsement beyond the owner's approved attribution is implied.

Local assets are prepared with `npm run setup:brand` from the supplied psu-brand folder into public/brand-local. Both directories are Git-ignored; no font or logo binary is redistributed by the repository. Without the assets, the UI falls back to system fonts and an OAR text label.

## 6. Layout and component standards

Retain existing desktop sidebar/workspace layout (260–330px sidebar, max workspace container 1380px), stacked below 992px, compact action grid below 576px. Use 4/8/12/16/24/32px spacing scale, 6px control corners, neutral elevation only. Separate sections with spacing and dividers, not nested cards.

| Component | Standard |
|---|---|
| App header | PSU blue, white product name, AI/OBS settings with clear focus |
| Project sidebar | White surface, selected row with pale blue tint and border |
| Workspace | White surface, clear heading, section dividers |
| Forms | Visible labels, 44px input height minimum, readable Thai helper text |
| Element Library / Scenario | Flat rows, clear step numbers, accessible reorder/delete controls |
| AI Generator | Distinct preview and explicit apply; never auto-run |
| Validation | Text plus semantic color, counts and stale-result warning |
| Action dock | Sticky Save, Run Demo, Run & Record; green demo, red recording |
| Alerts | Text and semantic color; clear recovery action when available |

Keep Vue 3 Options API and Bootstrap 5; map CSS variables in public/style.css. Preserve all existing event bindings, API contracts, browser automation, and project storage. No new paid dependency.

## 7. Accessibility and release gates

- WCAG AA target: 4.5:1 normal text, 3:1 large text and relevant non-text controls; check computed styles including Bootstrap.
- Visible keyboard focus, meaningful labels, no color-only state, reduced-motion support.
- Test at 1440px and 390px; no horizontal overflow; ensure sticky dock does not obscure controls or focus.
- Verify actual Thai webfont rendering and logo contrast visually if approved.
- Run npm run test:studio, node scripts/test-library-ui.js, npm run test:ui, and npx impeccable detect public --json. Detector results are supplementary; its static scan may not resolve Bootstrap's dynamically served CSS.
- Run existing regression suite after implementation; no changes to runtime behavior in a brand-only revision.

## 8. Implementation sequence

1. Owner approved PSU palette, PSU Stidti and OAR lockup.
2. Prepare only necessary local assets; redistribution permission remains unverified.
3. Semantic tokens, typography and header identity implemented in public/style.css and public/index.html.
4. Test desktop/mobile layout, local asset loading and fallback; owner reviews visual result.
5. Complete release regression and confirm distribution permissions before any asset-inclusive release.

DESIGN.md describes the current UI and SYSTEM-DESIGN.md provides the PSU-aligned design rationale and target standards.
