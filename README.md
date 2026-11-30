# Video Automation Studio

Local Windows tool for repeatable web application training demos using Node.js, Playwright and Chrome.

## Getting started

Run `npm ci`, then `npm run setup:browser` and choose Light in Chrome Appearance.
Run `npm run demo:local` to view the sample, or `npm run test:local` for the automated test.

## Current capabilities

Start the local Studio with `npm start`, then open http://127.0.0.1:3210.
Projects can be created, edited, duplicated, searched and deleted. Data is stored locally in `projects/` and excluded from Git.
Run `npm run test:studio` to test the project API.

- Smooth cursor, click ripple, Thai grapheme typing and scrolling.
- Dedicated persistent Chrome profile, translation disabled, sandbox enabled.
- Direct navigation and page preparation.

## Roadmap

- Scenario step editor and demo runner in the local Studio.
- Manual address-bar navigation via Windows automation.
- AI-assisted script creation and OBS recording workflow.

Browser profiles and recordings are local only and must never be committed.
