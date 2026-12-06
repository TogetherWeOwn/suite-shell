# Testing

## What we test

- **Registry rules** (`tests/registry.test.ts`, Vitest): the defaults, adding an app without mutating them, and rejecting duplicate IDs and destinations that are not plain HTTPS URLs.
- **The shell in a real browser** (`tests/shell.spec.ts`, Playwright in Chromium): keyboard behavior, focus return, the account callback, compiled console colours in a production Vite build, host theme isolation, and the axe gate (no serious or critical violations in either panel, light and dark, at a 320px viewport).
- **The distribution** (CI): `dist/` matches `src/`, and a Git install with scripts disabled resolves every declared export.

## What to test

- **Proof is not a permanent test.** Every fix needs proof in the PR: a repro, a temporary test, or before/after captures. Zero new tests is a valid outcome for a narrow fix.
- **Keep bar.** Commit a new test only when it catches a realistic regression that types, lint and existing tests miss, and either a user would hit it in every suite app or it guards keyboard and screen reader behaviour, the axe gate, theme isolation, or registry URL checks.
- **Leave out:** copy, spacing and colour tweaks (captures are the proof), what types guarantee, and dev tooling.
- **Extend before you add.** Add a case to `tests/shell.spec.ts` or `tests/registry.test.ts` before writing a new file. Browser tests are slow; logic gets a unit test.

## Running

- `vp test run tests/registry.test.ts` for the unit tests.
- `vp exec playwright test` for the browser tests; it builds and previews the fixture itself.
- `vp run -r test` runs both, plus the lint plugin's tests.
