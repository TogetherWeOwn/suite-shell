# Security

Report vulnerabilities privately through GitHub:
[report a vulnerability](https://github.com/TogetherWeOwn/suite-shell/security/advisories/new). The
[security policy](.github/SECURITY.md) covers disclosure and safe harbor.

The rest of this file is for agents and maintainers auditing suite-shell or triaging
reports. It defines who is trusted with what, which boundaries a real finding
crosses, and what is intended. The reasoning behind each boundary lives in
[architecture](docs/internals/01_architecture.md),
in their area.

## The model in one paragraph

suite-shell is a client-side component package. It holds no credentials, makes no requests of its own (avatar images load without a referrer), and owns no session: the host app supplies the account, the destinations, and the sign-out callback. Destinations and URL props are trusted configuration; `createAppRegistry` rejects duplicate IDs and anything but absolute HTTPS URLs without credentials. TODO(owner): what is out of scope.

## How to audit and triage

- Name the precondition first. A report that needs the attacker to control the host app's configuration (registry, URL props, account data) is a host bug, not a shell bug. TODO(owner): any other actors the report may assume.
- Read tests and comments beside the code before calling a behaviour a defect.
  They show author intent and are evidence, not a decision: a test can pin a
  behaviour nobody chose, and a comment can be stale. Only this file and the
  docs say what is intended. If only a test or comment supports a behaviour,
  report it and say so.
- Follow the claim to its effect. A guard in a caller, a schema, or a version
  check elsewhere often means the cited lines cannot do what the report says.
- Rate severity by what the attacker gains.
- Score severity with CVSS v3.1 and report it with GitHub's advisory levels: critical (9.0–10.0),
  high (7.0–8.9), moderate (4.0–6.9) or low (0.1–3.9).
- Check the reported commit against `main`. Reports often trail fixes.
- Prove a finding with a failing test at the lowest layer that shows it, as
  [Verifying](AGENTS.md#verifying) describes. Do not run a PoC against
  TODO(owner): path to live user data or any live environment; use a dev server on seeded data.
- Treat report attachments as untrusted. Extract them into an empty directory
  outside the worktree and read PoCs before running anything.
- Fix confirmed findings rather than filing them. Keep advisory details out of
  public PRs until the fix ships.
- When a boundary here changes, update this file and the internal doc that
  explains it in the same PR.
