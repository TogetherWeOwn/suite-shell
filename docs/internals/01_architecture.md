# Architecture

suite-shell is one Svelte 5 component package at the repository root. Consumers are other suite apps (Mail, Drive, Account, and later Docs and Sheets) that need the same navigation without depending on one another's code.

## Boundaries

- **The shell presents; the host acts.** The shell does not manage sessions, route requests, or call any backend. Sign-out, account links, and search are supplied by the host app (`onSignOut`, `accountHref`, the `search` snippet). No sign-out action renders without a callback.
- **The registry is the only list of destinations.** Links come from trusted configuration passed through `createAppRegistry`, which rejects duplicate IDs and any destination that is not an absolute HTTPS URL without credentials. Unreleased apps are omitted, not shown disabled.
- **Styles are opt-in and scoped.** `styles.css` styles the shell; `tokens.css` exposes only the `--suite-color-*` variables. The shell follows the system theme, honours `data-theme` on `<html>`, and `data-suite-theme` on an ancestor overrides it without restyling host controls.

## Distribution

Consumers install a Git tag with lifecycle scripts disabled (`npm install --ignore-scripts github:TogetherWeOwn/suite-shell#<tag>`, or the tag's codeload tarball). Nothing is built at install time, so the build output in `dist/` is committed: `svelte-package` compiles `src/` into it, and CI fails when the committed `dist/` does not match the source or when a Git install without scripts lacks any declared export. The package is not published on npm.

## Accessibility

Both panels must pass the serious-or-critical axe gate in light and dark mode on a narrow viewport, and keep keyboard behavior: arrows within the switcher grid, Home and End, normal Tab order, and Escape returning focus to the trigger.
