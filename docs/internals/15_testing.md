# Testing

## What we test

- **Registry rules** (`tests/registry.test.ts`, Vitest): the defaults, adding an app without mutating them, and rejecting duplicate IDs and destinations that are not plain HTTPS URLs.
- **The shell in a real browser** (`tests/shell.spec.ts`, Playwright in Chromium): keyboard behavior, focus return, the account callback, compiled console colours in a production Vite build, host theme isolation, and the axe gate (no serious or critical violations in either panel, light and dark, at a 320px viewport).
- **The distribution** (CI): `dist/` matches `src/`, and a Git install with scripts disabled resolves every declared export.

## What to test

TODO(owner): the keep bar for new tests, and what is not worth testing.

## Running

- `vp test run tests/registry.test.ts` for the unit tests.
- `vp exec playwright test` for the browser tests; it builds and previews the fixture itself.
- `vp run -r test` runs both, plus the lint plugin's tests.
