# Testing

## What to test

"Assert what the code's users can observe, so that the test fails when that behavior breaks and keeps passing when only the internals change." ([pstack](https://github.com/backnotprop/pstack/blob/main/skills/principle-test-behavior-not-implementation/SKILL.md))

## Running

- `vp test run tests/registry.test.ts` for the unit tests.
- `vp exec playwright test` for the browser tests; it builds and previews the fixture itself.
- `vp run -r test` runs both, plus the lint plugin's tests.

## What we test

- **Registry rules** (`tests/registry.test.ts`, Vitest): the defaults, adding an app without mutating them, and rejecting duplicate IDs and destinations that are not plain HTTPS URLs.
- **The shell in a real browser** (`tests/shell.spec.ts`, Playwright in Chromium): keyboard behavior, focus return, the account callback, compiled console colours in a production Vite build, host theme isolation, and the axe gate (no serious or critical violations in either panel, light and dark, at a 320px viewport).
- **The distribution** (CI): `dist/` matches `src/`, `vp run pack` produces an archive that holds the manifest and every exported file, and a Git install with scripts disabled resolves every declared export.
