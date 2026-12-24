# Development

## First checkout

Install [Vite+](https://viteplus.dev) (`vp`), then from the repository root:

```sh
vp i
vp exec playwright install chromium
vp run dev          # serve tests/fixture, every shell component on one page
```

Use Node.js 24. `vp i` installs with pnpm and sets up the pre-commit hook.

## The commands CI runs

```sh
vp check            # format and lint
vp run knip:check   # unused files, exports, and dependencies
vp run -r typecheck # svelte-check for the package, effect-tsgo for the lint plugin
vp run build        # svelte-package src -> dist
vp run pack         # npm pack -> packed/suite-shell-<version>.tgz
vp run -r test      # Vitest unit tests, then Playwright and axe in Chromium
```

## The committed dist

Consumers install a Git tag with lifecycle scripts disabled, so `dist/` is committed. After changing `src/`, run `vp run build` and commit the updated `dist/` files. CI rebuilds and fails when `dist/` differs from the source, and installs the commit from Git with `--ignore-scripts` to check every export resolves.

## Browser tests

`playwright.config.ts` builds `tests/fixture` with Vite and serves it with `vite preview` on `SUITE_SHELL_TEST_PORT` (default 45537). The tests run in Chromium against that production build and fail on serious or critical axe findings in light and dark mode.
