# Video Automation Studio

[ภาษาไทย](README.th.md) · [Development status](DEVELOPMENT-STATUS.md) · [Changelog](CHANGELOG.md) · [Deployment guide (Thai)](DEPLOYMENT.th.md)

**v1.0.0 — PSU Edition.** Local Windows release; not a public or multi-user web service.

Local Windows tool for repeatable web application training demos using Node.js, Playwright and Chrome.

## System architecture

![Local-first architecture: static OAR portal links to the private GitHub release; Studio runs on Windows with Chrome, AutoHotkey, OBS and optional HTTPS AI provider.](portal/assets/architecture.svg)

The [project portal source](portal/) is a standalone static site for information and downloads, not a remote-control interface. Studio runs locally on Windows. See [deployment guidance](DEPLOYMENT.th.md) for publishing the portal at the planned URL https://secret.oas.psu.ac.th/vidauto-studio/.

## Getting started

Run `npm ci`, then `npm run setup:browser` and choose Light in Chrome Appearance.
Run `npm run demo:local` to view the sample, or `npm run test:local` for the automated test.

Start with `npm start`, then open http://127.0.0.1:3210. The About link opens the Thai project overview, installation and usage guide in the current tab. Save your project before leaving; the Studio warns if there are unsaved project changes.

## Current capabilities

### PSU/OAR brand assets (local setup)

The release uses PSU Summer Color and the OAR identity. With the authorized PSU reference collection in `psu-brand/`, run `npm run setup:brand` on Windows to prepare the white OAR logo and PSU Stidti regular/bold webfonts locally. Both the reference collection and generated `public/brand-local/` are Git-ignored. The app remains usable with an OAR text label and system fonts when assets are absent. Do not redistribute the original assets without confirming permission. See SYSTEM-DESIGN.md.

### OBS Integration (Phase 6)

Open OBS Studio and enable Tools > WebSocket Server Settings > Enable WebSocket server. Use authentication and enter the port (default 4455) and password in OBS Settings in Studio, test and save. Only localhost is supported. Select the desired scene and capture source in OBS and verify its preview, recording directory, format and audio mixer before recording. Run Demo remains unrecorded; Run & Record starts OBS after the dedicated blank Chrome tab is ready, waits the configurable lead-in, runs the scenario, waits the configurable tail, and stops recording before leaving the final Chrome window open. Stop/Close or scenario failures also attempt to stop a recording started by Studio. Existing OBS recordings are refused. Do not manually restart recordings during Studio runs. If a connection or command fails, verify OBS recording status manually. The output path returned by OBS appears in Studio. OBS owns the actual recording settings and files; Studio does not launch OBS, select scenes, configure sources, mute audio or change OBS output paths. The local password file `local-settings/obs.json` is Git-ignored but not encrypted. Test with `npm run test:obs` (mock, no recording).

### Advanced Scenario Validation (Phase 5.5)

Use Validate Scenario in the project editor to check configuration, step parameters, library compatibility and CSS syntax. Syntax is checked in an isolated headless Chrome blank page, not the target website. Reports show per-step statuses, warnings and errors, plus estimated animation/explicit wait duration, conditional wait budgets and manual pause counts. Run Demo in the editor checks again, blocks errors and requires confirmation for warnings. Static checks cannot confirm that elements exist or are unique on the real page, that authentication is valid, or that the estimated duration matches the recording. The existing run API still performs its own basic structure validation. Run `npm run test:validation` for offline tests.

### JSON Import / Export (Phase 5.4)

The project editor supports exporting the current draft as a versioned JSON file (project or scenario). Project import creates a new unsaved draft; saving assigns a new project ID. Scenario import replaces only the current draft steps after confirmation. Raw project objects, raw step arrays, and objects with a steps array are also accepted. Import files are limited to 240 KB; all transfers are validated by the backend and use an explicit field allowlist. API settings, browser cookies, session files and project IDs are not exported. URLs, selectors, descriptions and typed demo text may themselves contain confidential information; review before sharing. No import executes a demo. Run `npm run test:transfer` to test round trips.

### AI Scenario Generator (Phase 5.3)

Open a project and name its library elements clearly. Open AI Scenario Generator, describe the demo in Thai, then Generate Scenario. The saved AI provider receives the project URL, instruction and element metadata with short IDs, but not CSS selectors or fallback selectors. The backend maps returned IDs to local selectors, validates action compatibility and parameters, and rejects malformed plans. Missing targets are shown instead of applying a partial plan. Review the preview, append or replace the scenario, then save. Nothing runs automatically. Do not submit passwords, OTPs or confidential project metadata. AI may misunderstand instructions even when the JSON is valid; review all actions before execution. Test with `npm run test:ai-scenario`; append `-- --real` to test the configured API with a synthetic catalog (consumes provider usage).

### Element Library (Phase 5.2)

Each project has its own library. Open Element Library, add an element, name it, select its type, page/module, description and supported actions, then use Pick Element or enter a CSS selector. Add up to five optional fallback selectors, one per line. Save the project to persist the library. In a scenario step, choose an element matching its action to copy its primary and fallback selectors, or save an existing step target to the library. Editing a library entry does not retroactively change copied steps. The runner uses the first unique visible match in priority order and never retries a completed click or typing action. Older projects without a library remain compatible. Keep alternative selectors specific to the same target and verify them manually.

### AI provider settings (Phase 5.1)

Open AI Provider Settings in Studio. Defaults: dotBLUE AI, https://ai.psu.blue/v1, PSU-LLM/psu-gemma, temperature 0.1, timeout 120 seconds. Enter your API key locally, use Test Connection to send a small chat completion request, then Save Settings. The test consumes provider usage. Node's built-in fetch implements the OpenAI-compatible Chat Completions request without an extra SDK. The settings file at `local-settings/ai.json` is excluded from Git, but is not encrypted at rest; protect access to your Windows account and workspace. The saved key is never returned by the settings API. Changing the endpoint requires a new key. Only HTTPS endpoints are accepted. Model IDs are entered manually. Run `npm run test:ai` for mock API tests.

Start the local Studio with `npm start`, then open http://127.0.0.1:3210.
Projects can be created, edited, duplicated, searched and deleted. Data is stored locally in `projects/` and excluded from Git.
Run `npm run test:studio` to test the project API.

### Scenario editor

Click Pick Element beside a selector field to open the project URL in a separate picker session using the same Chrome profile. Hover to highlight and click to choose a unique CSS selector; the browser closes and the selector fills the original step. Escape in picker mode or Stop / Close cancels. Alt+P toggles navigation mode, allowing normal page interactions; after a full page load picker mode resets. Save the project afterward. Picker is limited to the main document of the original tab; iframe and shadow DOM are not supported. Structural selectors can change when a site is redesigned. Run `npm run test:picker` to test with the local fixture.

Advanced actions: Manual Pause waits for Resume in Studio, Wait for URL matches the full URL exactly, and Wait for Element waits for a visible selector. Both wait actions use a timeout in milliseconds (100–300000). Stop / Close cancels paused runs too.

### Manual navigation (Windows)

Install AutoHotkey v2 with `winget install --id AutoHotkey.AutoHotkey --exact`. Studio detects the standard per-user or Program Files installation; set AUTOHOTKEY_EXE for a custom path.

Choose Manual Navigation in project settings, save and run. Studio opens a blank tab in the dedicated Chrome profile, identifies its window by a unique title, focuses the omnibox using Ctrl+L, types the URL and presses Enter. Do not switch windows or use the keyboard during this stage. Losing window focus stops the typing. Direct Access remains the default for existing projects. Manual navigation requires a visible interactive Windows desktop and must be tested there; it is not supported in headless mode.

For SSO/MFA sites select Manual Login / MFA under Authentication Settings. Click Prepare Login Session, sign in yourself, and click Close Login Browser. Reopen to verify session reuse before recording. All projects share the dedicated local Chrome profile; do not store credentials or OTPs in scenario steps. The Studio does not verify authentication automatically or bypass MFA. Run `npm run test:auth` for the mock browser lifecycle test.

Save a project, add ordered actions, then click Run Demo. The runner opens the project URL automatically. Click, type and scroll actions use CSS or Playwright selectors; select uses the option label; wait uses milliseconds. Navigate opens another URL, and press sends a supported keyboard key. Stop / Close cancels execution and closes the dedicated browser. The completed demo stays open until closed. Use a test account and review actions before running against live systems.

Try the local fixture at `file:///D:/Video-Automation/fixtures/demo-form.html` with selectors `#name`, `#subject`, `#detail`, `button`, and `#result`. Run `npm run test:scenario` for the headless integration test.

- Smooth cursor, click ripple, Thai grapheme typing and scrolling.
- Dedicated persistent Chrome profile, translation disabled, sandbox enabled.
- Direct navigation and page preparation.

## Release status

The initial roadmap is complete. See DEVELOPMENT-STATUS.md for limitations and future work. Run npm test for the full offline regression suite.

Browser profiles and recordings are local only and must never be committed.
