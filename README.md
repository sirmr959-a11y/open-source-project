# OpenSource Workspace

A responsive, browser-based workspace that combines developer utilities with a lightweight personal productivity studio.

**Live site:** https://sirmr959-a11y.github.io/open-source-project/

## Features

### Built-in utilities
The main toolbox includes JSON formatting, Base64 and URL encoding, JWT decoding (without signature verification), SHA hashing, password generation, regex testing, XML and CSV helpers, Unicode inspection, URL inspection, text analysis, case conversion, date/time tools, number and unit conversion, colour tools, calculators and more.

### Workspace Studio
The Studio extension adds 13 extra utilities:
- Average, median, mode and sum
- Tip and bill splitting
- BMI screening estimate
- Precision rounding
- Word frequency
- Line sorting and cleanup
- JSON path exploration and structure summary
- CSS minification
- Date countdown
- Colour palette generation
- Number-base conversion

It also provides:
- Personal task list
- Private notes
- Reusable code snippet library
- JSON backup export and import

## Privacy and data

- The included tools run in the user's browser.
- Tasks, notes, snippets, favourites and recent items are stored locally in browser storage.
- Local data does **not** automatically sync between devices.
- No account system, cloud database, server-side encryption or AI API is included.
- Do not store passwords, API keys, private tokens or sensitive information in notes or snippets.
- JWT decoding only displays the token's header and payload. It does not validate signatures or establish trust.
- Password strength is a simple estimate, not a security audit.
- BMI is a screening measure and not a medical diagnosis.

## Install and offline use

The project includes a web app manifest and service worker. On supported browsers, use the browser menu's **Install app** or **Add to Home Screen** option. The service worker caches the application shell and its local scripts for offline access after a successful visit. Some browser features may still require an internet connection or a secure context.

## Technology

- HTML, CSS and vanilla JavaScript
- Browser Web APIs
- No third-party JavaScript libraries
- Responsive layouts for mobile, tablet and desktop
- MIT License

## Development and testing

The main page is `index.html`; the Studio extension is `workspace-studio.js`; offline caching is handled by `sw.js`.

Before publishing changes:
1. Check JavaScript syntax.
2. Test each changed utility with valid and invalid inputs.
3. Test navigation, local storage, backup import/export and mobile layouts.
4. Confirm the GitHub Pages deployment after the commit.

## License

MIT. See [LICENSE](./LICENSE).
