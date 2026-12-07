---
title: Project Conventions
model: gpt-6-1-sol
reasoning: low
input: incremental
tools:
  - browse_code
  - modify_pr
include:
  - "src/**/*.{ts,svelte}"
  - "tests/**/*.ts"
exclude:
  - "dist/**"
requires:
  - Check
maxBudgetPerRun: 5
maxBudgetPerPR: 25
conclusion: neutral
showToolCalls: true
---

# Project conventions review

- The shell never owns sessions, routing, or backend calls; host behavior arrives as props, callbacks, or snippets.
- Destinations go through `createAppRegistry`; never accept an unvalidated URL.
- A `src/` change ships with the matching `dist/` from `vp run build`.
- New public components, types, or CSS files are exported from `src/index.ts` or `package.json` `exports`.
- No new runtime dependencies; the shell ships Svelte components, CSS and nothing else.
