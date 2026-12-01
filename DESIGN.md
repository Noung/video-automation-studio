# Video Automation Studio — UI Design Guide

For the PSU-aligned standard, see [SYSTEM-DESIGN.md](SYSTEM-DESIGN.md). The release candidate uses the owner-approved OAR identity, PSU Summer Color palette and PSU Stidti font.

## Product character

Video Automation Studio is a local production tool, not a marketing site. The interface should feel calm, precise, trustworthy, and operational. Prioritize scanability and clear state over decoration.

## Visual hierarchy

- Use the Summer deep blue application header, pale blue metadata (#E1E7FF), white OAR logo alongside the product name, cream page and white work surfaces. Reserve orange for future restrained accents.
- Keep the project list visually separate from the active workspace.
- Use section dividers and spacing instead of nested cards.
- Keep the primary production actions (Save, Run Demo, Run & Record) in the sticky action dock.
- Reserve red for destructive actions and active recording actions.

## Tokens

- Brand: `#0046FF`; strong brand: `#001BB7`; decorative accent: `#FF8040`.
- Ink: `#17243b`; muted text: `#56657b`.
- Page: `#F5F1DC`; surface: `#FFFFFF`; subtle surface: `#FBFAF3`; selected tint: `#EEF2FF`.
- Border: `#d8e0eb`; strong border: `#c5d0df`.
- Success: `#13795b`; danger: `#b42335`; warning: `#9a6700`.
- Corners are restrained: 6px controls, no decorative pill buttons except compact state badges.
- Shadows use neutral ink values; avoid colored glows.

## Typography

- PSU Stidti regular/bold, locally hosted after `npm run setup:brand`; fallback: `Leelawadee UI`, `Noto Sans Thai`, Tahoma, sans-serif.
- Body and functional text should remain at least 14px in normal contexts.
- Avoid tiny uppercase kicker labels above headings; headings should carry hierarchy themselves.

## Interaction

- Every destructive action must remain visually distinct and require confirmation where data loss is possible.
- Disabled states should remain legible.
- Settings panels can appear above the workspace but should not obscure active work.
- Success notices and new inactive non-error run statuses dismiss automatically after 8 seconds; historical stopped/completed statuses are hidden on page load. OBS metadata updates do not restart the demo notice timer. Errors and OBS output can be dismissed manually. Never hide active Stop/Resume controls. About opens in the current tab with the same brand subtitle; warn before leaving an unsaved project and prevent navigation while work is active.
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

Impeccable detector output should have no unreviewed findings. The cream-palette warning is an intentional exception for the owner-selected PSU Summer Color page background. Bootstrap is served dynamically from `/vendor/bootstrap`, so the detector may print a linked-stylesheet resolution notice when scanning static files; this notice is expected and is not itself a finding.
