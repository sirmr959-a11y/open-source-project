# OpenSource Workspace

A responsive, browser-based developer and productivity workspace. It combines a 32-tool core toolbox with Workspace Studio's 13 additional utilities and local productivity features.

**Author and maintainer:** Elvine Gombedza

**Live site:** https://sirmr959-a11y.github.io/open-source-project/

## Experience

- Responsive desktop, tablet and mobile layouts.
- Professional visual layer with improved spacing, contrast, cards and navigation.
- Quick-open command palette (Ctrl/Cmd + K) and slash-to-search shortcut.
- Light and dark appearance.
- Keyboard focus visibility and skip-to-workspace navigation.
- Installable web app shell with service-worker caching after the first successful visit.

## Tools

### Core toolbox — 32 tools

JSON, Base64, URL encoding, text analysis, JWT inspection, SHA hashing, password generation, regex, XML, CSV, HTML escaping, Unicode, UUID, timestamps, colour conversion, text comparison, case conversion, Lorem Ipsum, query strings, Markdown, slugs, number bases, percentages, units, byte sizes, random numbers, password-strength estimate, JSON-to-CSV, URL inspection, CSS gradients, date differences and HTML source escaping.

### Workspace Studio — 13 additional utilities

Average and statistics, tip and bill splitting, BMI screening estimate, precision rounding, word frequency, line sorting, line cleanup, JSON path exploration, JSON structure summary, CSS minification, date countdown, colour palette generation and number-base conversion.

Studio also includes:
- Personal task manager
- Notes editor
- Reusable code snippet library
- JSON backup export and import

## Recruitment Desk prototype

The optional Recruitment Desk page is an early user-interface demonstration for a future recruitment workflow. It includes sample job listings, a demo application form, a local review queue, status changes (received, approved for next stage, interview, rejected), email-response draft generation, and CSV export.

**Prototype limitation:** applications are stored only in the current browser's local storage. They are not uploaded to the project owner, shared between devices, or sent to an employer. The email feature only creates a draft for copying; it does not send messages. Sample vacancies are not verified job openings. Do not enter real applicant data or sensitive documents.

Before using this for real recruitment, the project needs a secure server-side database, authenticated role-based access for applicants and reviewers, private document storage, consent and retention controls, server-side validation and abuse protection, and a verified email provider. The public static GitHub Pages site alone cannot provide those private multi-user functions safely.

## Privacy and limitations

- The production application runs in the browser and has no third-party runtime libraries.
- Favourites, recent items, tasks, notes and snippets are stored locally in browser storage.
- Local data does **not** automatically synchronize between devices.
- There is no user account system, cloud database, server-side encryption, team collaboration service or AI API in this release.
- Browser-local storage is not a secure vault. Do not store passwords, API keys, access tokens or sensitive information in notes or snippets.
- JWT inspection decodes header and payload only; it does not verify the signature.
- Password strength feedback is heuristic, not a security audit.
- BMI is a screening measure, not a diagnosis.

## Offline and installation

The web app manifest and service worker cache the application shell and local scripts after a successful visit. On supported browsers, choose **Install app** or **Add to Home Screen**. Some browser APIs and network-dependent features still require a connection or a secure browser context.

## Development

- `index.html`: main application and core tools
- `workspace-studio.js`: additional tools and local productivity features
- `pro-workspace.css` / `pro-workspace.js`: progressive professional interface enhancements
- `sw.js`: offline application-shell caching
- `tests/`: browser end-to-end tests

### Run checks locally

```sh
npm install
npx playwright install chromium
npm test
```

GitHub Actions runs the Playwright suite on pushes to the main and feature branches and on pull requests to main. Browser tests cover application loading, core tool execution, search and command palette, Studio utility/task flows, and a mobile viewport.

## Public release checklist

Before describing a change as production-ready, verify:
1. Automated browser tests pass.
2. Valid and invalid inputs are handled safely.
3. Navigation, keyboard access and responsive layouts work.
4. Backup export/import and local storage are tested.
5. GitHub Pages has published the intended commit and is checked in a real browser.

## License

MIT. See [LICENSE](./LICENSE).
