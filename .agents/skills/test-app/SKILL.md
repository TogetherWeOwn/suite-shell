---
name: test-app
description: Verify a suite-shell change in a real browser. Use after changing a component, the registry, or the styles, before handing back.
---

# Test suite-shell

1. `vp i`, then `vp exec playwright install chromium` once per machine.
2. Serve the fixture with `vp run dev`. It prints a URL on a port unique to this worktree. `tests/fixture/Fixture.svelte` renders every shell component.
3. Open the URL in a browser. Walk the changed flow with the keyboard as well as the mouse: open and close the app switcher and account menu, arrows and Home/End in the grid, Tab order, Escape returning focus to the trigger.
4. Check light and dark (`data-suite-theme` on an ancestor, or the system theme) and a narrow viewport (320px).
5. Run `vp exec playwright test` for the production-build browser suite and the axe gate.
6. If you changed `src/`, run `vp run build` and include the updated `dist/`.

Report what you checked, in which theme and viewport, and anything that looked wrong.
