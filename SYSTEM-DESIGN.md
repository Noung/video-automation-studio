# Video Automation Studio — PSU-aligned UI Design System

Status: owner-approved PSU Summer Color / OAR brand baseline, implemented in the release candidate.
Scope: visual identity, interaction and frontend components, not backend architecture.

## 1. Source of truth

Local reference collection: `psu-brand/`, supplied by the project owner.

- Both PSU_PPTX Template 16-9.pptx and PSU_PPTX Template 4-3.pptx contain the same PSU theme in ppt/theme/theme1.xml; they remain the typography reference.
- The owner selected the "PSU - Summer Color" palette shown in the supplied PSU Colors reference (psu_color.png / psu_color.webp). Use the printed HEX labels, not compressed-image pixel samples. This selection supersedes the previous PowerPoint-derived application palette.
- Webfont archives contain PSU Stidti and DB Chuanpim PSU in WOFF2 and other formats. Desktop archives are also supplied.
- Logo assets include PSU Thai/English horizontal (H), S and vertical (V) variants, Pattani and OAR variants, and official emblem variants.
- DESIGN.md records the Impeccable-based application design. Retain its functional principles; this document defines the brand overrides.

No formal logo clear-space, minimum-size or redistribution license was identified in the inspected source files. The rules below are application design decisions, not claims of official university policy.

## 2. Product identity

Calm, precise, trustworthy local production workspace. Use PSU identity without turning the tool into a promotional website. Keep Video Automation Studio as the product name. Prefer a light workspace with a dark blue header, restrained borders, and clear production states.

## 3. Brand palette

Exact colors from the selected PSU - Summer Color palette:

| Palette color (descriptive name) | HEX | Application role |
|---|---|---|
| Deep blue | #001BB7 | Header, primary hover/active |
| Bright blue | #0046FF | Primary buttons, links, focus and checked controls |
| Orange | #FF8040 | Reserved for restrained decorative accents; not used in the header |
| Cream | #F5F1DC | Page background |
| White | #FFFFFF | Workspace surfaces and inverse text |

The palette's HEX values are from the source; descriptive names and UI roles are application decisions. Do not assume all combinations satisfy WCAG.

### Semantic CSS tokens

```css
:root {
  --psu-summer-deep: #001BB7;
  --psu-summer-blue: #0046FF;
  --psu-summer-orange: #FF8040;
  --psu-summer-cream: #F5F1DC;
  --psu-summer-white: #FFFFFF;
  --brand: var(--psu-summer-blue);
  --brand-strong: var(--psu-summer-deep);
  --brand-soft: #EEF2FF;
  --ink: #17243B;
  --muted: #56657B;
  --surface: var(--psu-summer-white);
  --surface-subtle: #FBFAF3;
  --surface-tint: #EEF2FF;
  --page: var(--psu-summer-cream);
  --line: #D8E0EB;
  --line-strong: #C5D0DF;
  --success: #13795B;
  --danger: #B42335;
  --warning: #9A6700;
}
```

Neutral, derived and semantic colors are application tokens, not official PSU swatches. Keep success, warning and recording/destructive colors independent of the brand palette. Use orange as a restrained accent on deep blue (4.57:1 contrast) or with dark text; avoid white text on orange. Verify actual contrast before release.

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
| App header | Summer deep blue, white OAR logo and product name, pale blue metadata (#E1E7FF), AI/OBS settings and About link with clear focus |
| Project sidebar | White surface, selected row with pale blue tint and border |
| Workspace | White surface, clear heading, section dividers |
| Forms | Visible labels, 44px input height minimum, readable Thai helper text |
| Element Library / Scenario | Flat rows, clear step numbers, accessible reorder/delete controls |
| AI Generator | Distinct preview and explicit apply; never auto-run |
| Validation | Text plus semantic color, counts and stale-result warning |
| Action dock | Sticky Save, Run Demo, Run & Record; green demo, red recording |
| Alerts | Text and semantic color; dismissible notifications, success and inactive non-error run status auto-hide after 8 seconds; active controls, errors and OBS output remain available |

Keep Vue 3 Options API and Bootstrap 5; map CSS variables in public/style.css. Preserve all existing event bindings, API contracts, browser automation, and project storage. No new paid dependency.

## 7. Accessibility and release gates

- WCAG AA target: 4.5:1 normal text, 3:1 large text and relevant non-text controls; check computed styles including Bootstrap.
- Visible keyboard focus, meaningful labels, no color-only state, reduced-motion support.
- Test at 1440px and 390px; no horizontal overflow; ensure sticky dock does not obscure controls or focus.
- Verify actual Thai webfont rendering and logo contrast visually if approved.
- Run npm run test:studio, node scripts/test-library-ui.js, npm run test:ui, and npx impeccable detect public --json. Detector results are supplementary; its static scan may not resolve Bootstrap's dynamically served CSS. The cream-palette warning is an intentional exception: #F5F1DC is the owner-selected PSU Summer Color swatch, not a default neutral chosen by the designer.
- Run existing regression suite after implementation; no changes to runtime behavior in a brand-only revision.

## 8. Implementation sequence

1. Owner approved PSU palette, PSU Stidti and OAR lockup.
2. Prepare only necessary local assets; redistribution permission remains unverified.
3. Semantic tokens, typography and header identity implemented in public/style.css and public/index.html.
4. Test desktop/mobile layout, local asset loading and fallback; owner reviews visual result.
5. Complete release regression and confirm distribution permissions before any asset-inclusive release.

DESIGN.md describes the current UI and SYSTEM-DESIGN.md provides the PSU-aligned design rationale and target standards.
