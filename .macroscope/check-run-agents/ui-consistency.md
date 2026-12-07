---
title: UI Consistency
include:
  - "src/**/*.svelte"
  - "src/**/*.css"
---

Review shell UI changes for consistency with the existing components.

- Colours come from the `--suite-color-*` tokens in `src/tokens.css`; no hard-coded colours in components.
- Light and dark must both work, and `data-suite-theme` must still override the system theme without restyling host controls.
- Panels fit a 320px viewport and scroll when their contents exceed the available height.
- Interactive elements keep visible focus, accessible names that match their visible labels, and the existing keyboard model (arrows and Home/End in the switcher grid, Escape returns focus to the trigger).
- Motion is short and respects `prefers-reduced-motion`; no decorative animation.
