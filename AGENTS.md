# suite-shell

suite-shell is the shared Svelte 5 navigation for the Riaklo suite: a top bar, an app switcher, an account menu, and the light and dark Kofra console colours. It is one package at the repository root (`src/`), built into a committed `dist/` that consumers install from Git tags.

## What makes suite-shell special?

- Every suite app gets the same navigation without depending on another app's code.
- Accessibility is a gate, not a goal: keyboard behavior and the axe check in light and dark mode.
- The shell presents and the host acts; sessions, routing, and sign-out stay in the host app.

## A note from Ricky

I like ambitious ideas, simple systems, and software that feels obvious. Do not preserve complexity just because it already exists. Do not introduce machinery because it looks architecturally impressive. Understand the real constraint, then fight for the smallest model that makes the correct behavior unsurprising.

Channel both "measure twice, cut once" and "yagni". Fight scope creep. Try to honor the dev's intent in both a minimal and realistic fashion.

The rest of this document is meant to help you navigate the codebase and make changes effectively. Think of these instructions less as "hard rules", more as "good defaults". The developer's preferences should be able to override anything here.

Of note: Most suite-shell changes come from AI agents running on a shared machine that also runs other projects' dev servers and agents. Be careful with processes, ports and data that are not yours. Every suite app ships this package, so a change here lands everywhere: when you find a problem, fix its cause here rather than working around it in one app.

## Terminology

- **Consumers** are the suite apps that install this package; **users** are the people using those apps. **we / us / maintainers** are Ricky and the agents building the Riaklo suite.
- Domain terms (shell, registry, host app, console colours): [00_glossary.md](docs/internals/00_glossary.md).

## The ways to hurt yourself

1. **Killing by pattern.** Never `pkill -f`, `pgrep | kill`, or `kill` a PID you found by matching a name, path, or worktree string. Your own agent process has this worktree's path in its argv, and this machine runs several other dev servers at once. Kill only a PID you captured at spawn, or the owner of your port from `ss -H -ltnp` after confirming `/proc/<pid>/cwd` is your worktree.
1. **Forgetting `dist/`.** Consumers install the tag, not the source, and nothing builds at install time. A `src/` change without `vp run build` and the updated `dist/` ships nothing; CI fails the PR.
1. **Owning host behavior.** The shell never signs out, fetches, or routes. Add a callback or prop the host supplies instead.
1. **Weakening the registry check.** Destinations must stay absolute HTTPS URLs without credentials and IDs unique; links come from trusted configuration only.
1. **Breaking the axe gate or keyboard model.** Both panels must stay free of serious or critical axe findings in light and dark mode, and Escape must return focus to the trigger.

## Hit every surface

The most common defect in this repo is a change that works on the path you tested and is missing everywhere else. Before calling shell work done, walk this list and say which entries applied:

- **dist/.** Rebuild with `vp run build` and commit the result whenever `src/` changes.
- **Exports.** A new component, type, or CSS file must be exported from `src/index.ts` or `package.json` `exports`, and CI's Git-install check must still pass.
- **Both themes and a narrow viewport.** Light, dark, and 320px.
- **Keyboard and screen readers.** Arrows, Home/End, Tab, Escape, and accessible names that match visible labels.
- **README.** The Use section is the consumer's contract; update it when props or behavior change.
- **Docs.** Check whether the change makes existing guidance inaccurate. Follow [Documentation](#documentation).

## Dev servers and test data

See [00_development.md](docs/operations/00_development.md) for setup, the fixture, and the committed dist. Agent-specific rules:

- **Ports:** `vp run dev` picks a port from the worktree path; the Playwright preview uses `SUITE_SHELL_TEST_PORT` (default 45537). Set a different one when another checkout is running browser tests.
- **Process lifecycle:** Start dev servers, and builds from your own shell so they exit with your session—never detach with `systemd-run`, `nohup`, `setsid`, or `tmux` unless asked. Stop background tasks with your harness's own stop.
- **Consumers:** try a change in the fixture, never by editing a suite app's installed copy of this package.
- **Extra checkouts:** Put `git worktree add` next to this worktree, not in `/tmp`, and remove it when done.

## Verifying

- Before you push, run `vp run check:changed`. **Do not run repo-wide checks** (`vp run -r test`, `vp run -r typecheck`) unless asked—CI owns the full suite.
- Iterate with `vp test run <file>` (add `-t "<name>"` for large files) and `vp run -r typecheck`.
- Proof of a fix is not automatically a permanent test: commit a new test only when it clears the keep bar in [15_testing.md](docs/internals/15_testing.md) (zero new tests is valid, and almost never add a new standalone test file for a single bug fix). Follow [15_testing.md](docs/internals/15_testing.md).
- Give user-visible shell changes one integrated pass in a real client: `test-app` (primary agent only; subagents do not launch dev servers). Inspect the rendered result and walk the flow as a user using the feature—checking layout, visual hierarchy, and ergonomics—and fix anything rough until you are satisfied before handing back. Report the themes and viewport you checked.

## Pull requests

- Never make a PR unless the developer explicitly asks you to do so.
- Conventional commit titles, plain language: `fix(switcher): Escape returns focus to the trigger`.
- Body: the problem in a sentence or two, then how you fixed it. In Verification, list your proof (including ephemeral repro output or captures); `Tests kept: none` is normal when a fix does not clear the keep bar. End with the model and harness that did the work.
- UI changes need before/after images; motion or timing needs a short video. Upload PR evidence to GitHub—never commit PR-only screenshots or assets.
- One request is one PR. Split only when asked. Outside contributions follow [CONTRIBUTING.md](CONTRIBUTING.md#one-problem).
- When babysitting: watch the PR with your forge tooling and end your turn. Do not poll or sleep. Verify each bot finding against the source, fix real ones, dismiss false positives with a written reason. Stay quiet when nothing is new; stop when bots are green on the latest commit.

## Documentation

Most code changes do not need an internal documentation change. Agents can read the code.

- `docs/internals/` is for architectural decisions and their reasons, constraints that span components, and implementation traps that are hard to discover from the source. Before adding a paragraph, ask what a maintainer would get wrong without it. If reading the relevant code answers the question, leave it out.
- Do not document every feature, enumerate fields, methods, constants, timeouts, or migration numbers, narrate control flow, maintain file catalogs, or append PR summaries. Anything that can drift will drift; types, tests, and code already record the implementation. The glossary defines shared vocabulary; it is not a feature index.
- Use an internal doc when the reasoning crosses boundaries or needs context the code cannot carry well. Link to the relevant source instead of copying it.
- When a documented decision or constraint changes, rewrite or remove the affected text. Do not append another account of the new behavior. A new internal page needs a distinct, durable reason to exist.
- `docs/user/` helps users accomplish tasks in the shipped product's voice, without implementation details or contributor tooling. Focus on what a feature does, how to start, and anything unintuitive—not descriptions of buttons, layouts, or UI tweaks.
- `docs/operations/` holds maintainer setup, release, and debugging runbooks. Keep end-user server instructions in `docs/user/`.

## Plans and work artifacts

- Do not commit implementation plans, research notes, or agent scratch files (keep temporary material outside the worktree).
- Track active maintainer work in its GitHub issue or project item; external proposals belong in Ideas discussions. A merged PR is the implementation record.

## Where code lives

- `src/`: the package source. `index.ts` is the public entry; `registry.ts` validates app destinations; `TopBar`, `AppSwitcher`, `AccountMenu`, `Avatar`, `Popover`, and `Icon` are the components; `styles.css` and `tokens.css` are the CSS exports.
- `dist/`: build output of `src/`, committed because consumers install Git tags with scripts disabled. Never edit by hand; run `vp run build`.
- `tests/`: `registry.test.ts` (Vitest), `shell.spec.ts` (Playwright and axe), and `fixture/`, the page the browser tests build and serve.
- `oxlint-plugin-suite-shell/`: this repo's lint rules.
- `scripts/`: repository tooling (changed-file checks, dev runner, reference repos).

### Internal docs by area

Read the matching doc before changing code in that area; code review enforces them.

| Area                            | Read first                                                                                               |
| ------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Components, registry, theming   | [00_glossary.md](docs/internals/00_glossary.md), [01_architecture.md](docs/internals/01_architecture.md) |
| Testing                         | [15_testing.md](docs/internals/15_testing.md)                                                            |
| Releases and the committed dist | [03_release.md](docs/operations/03_release.md), [00_development.md](docs/operations/00_development.md)   |

## Taste

- Small, composable components over configuration flags; host behavior comes in as props, callbacks, and snippets.
- Inferred types over annotations. `any` is the enemy.
- Use the pstack Comment Sicko exceptions. Make internal constraints clear in the code. Keep legal notices, public API contracts, necessary external constraints, permitted directives and issue or RFC links for constraints the code cannot express. The `suite-shell/no-low-value-comments` lint rule limits comments to four content lines. It exempts license notices and recognized directives.
- Real links and native controls before ARIA re-creations. Colours come from the `--suite-color-*` tokens.
- Security matters, but do not over-index on dev-mode or maintainer-only features. Read [SECURITY.md](SECURITY.md) before auditing or triaging reports.
- If a rule here fights the task in front of you, say so loudly and get a human sign-off before breaking it.
