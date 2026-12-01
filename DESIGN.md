# Video Automation Studio — UI Design Guide

For the proposed PSU-aligned target standard, see [SYSTEM-DESIGN.md](SYSTEM-DESIGN.md). The values below describe the existing release candidate until the brand revision is implemented.

## Product character

Video Automation Studio is a local production tool, not a marketing site. The interface should feel calm, precise, trustworthy, and operational. Prioritize scanability and clear state over decoration.

## Visual hierarchy

- Use one dark PSU-adjacent blue application header and neutral work surfaces.
- Keep the project list visually separate from the active workspace.
- Use section dividers and spacing instead of nested cards.
- Keep the primary production actions (Save, Run Demo, Run & Record) in the sticky action dock.
- Reserve red for destructive actions and active recording actions.

## Tokens

- Brand: `#174b8b`; strong brand: `#103a70`.
- Ink: `#17243b`; muted text: `#56657b`.
- Page: `#eef2f7`; surface: `#ffffff`; subtle surface: `#f7f9fc`.
- Border: `#d8e0eb`; strong border: `#c5d0df`.
- Success: `#13795b`; danger: `#b42335`; warning: `#9a6700`.
- Corners are restrained: 6px controls, no decorative pill buttons except compact state badges.
- Shadows use neutral ink values; avoid colored glows.

## Typography

- Windows-first Thai stack: `Leelawadee UI`, `Noto Sans Thai`, Tahoma, sans-serif.
- Body and functional text should remain at least 14px in normal contexts.
- Avoid tiny uppercase kicker labels above headings; headings should carry hierarchy themselves.

## Interaction

- Every destructive action must remain visually distinct and require confirmation where data loss is possible.
- Disabled states should remain legible.
- Settings panels can appear above the workspace but should not obscure active work.
- Element Library, AI Generator, Scenario Editor, Validation, and recording controls retain their existing behavior; UI work must not change automation semantics.

## Responsive behavior

- Desktop: project sidebar + workspace two-column layout.
- Tablet/mobile: stack project sidebar above workspace.
- Sticky action dock becomes a compact grid on narrow screens.
- No horizontal page scrolling at 390px viewport width.

## Release checks

Run these before UI-related releases:

```text
npm run test:studio
node scripts/test-library-ui.js
npm run test:ui
npx impeccable detect public --json
```

Impeccable detector output should be empty. Bootstrap is served dynamically from `/vendor/bootstrap`, so the detector may print a linked-stylesheet resolution notice when scanning static files; this notice is expected and is not itself a finding.
