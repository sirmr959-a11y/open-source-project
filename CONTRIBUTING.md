# Contributing

Thank you for helping improve OpenSource Workspace.

## Before opening a change

- Keep the application usable on mobile, tablet, and desktop.
- Prefer browser-native APIs and avoid unnecessary dependencies.
- Validate untrusted input and handle errors without crashing the interface.
- Do not introduce telemetry, remote data collection, or hidden network requests.
- Never claim that local browser storage is cloud-synchronized or a secure vault.
- Update the README when behaviour, limitations, or setup steps change.
- Add or update Playwright tests for user-visible behaviour.

## Local checks

```sh
npm install
npx playwright install chromium
npm test
```

## Pull requests

Explain the user problem, the change, how it was tested, and any known limitations. Include screenshots for significant interface changes where possible.
