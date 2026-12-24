# Release runbook

How suite-shell ships. The whole flow lives in `.github/workflows/release.yml`; this page explains the parts a person has to know or set up once.

## Channels

| Channel | Trigger                                      | What it produces                                                                                                            |
| ------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| nightly | Scheduled (`17 9 * * *`) or manual `nightly` | A prerelease tagged `vX.Y.Z-nightly.YYYYMMDD.N`, only when `main` is at least 20 hours and one commit past the last nightly |
| stable  | Push a `vX.Y.Z` tag, or manual `stable`      | The latest nightly's exact commit, promoted. Stable never ships a commit nightly has not run                                |
| preview | Manual only                                  | An untagged draft release for any branch, never published                                                                   |

Set the repository variable `PAUSE_NIGHTLY=true` to stop scheduled nightlies. Manual runs still work.

Agents may start a release themselves (a manual `nightly`, `stable` or `preview` run of `release.yml`) whenever they are working toward a specific release; it needs no separate approval. The scheduled nightly stays daily at 09:17 UTC.

## How a version is decided

The version comes from the tag and is stamped into the build in memory. Nothing is committed before the release. After a stable release, the `finalize` job pushes the version to the branch `release/record-<tag>` and opens the pull request `chore(release): prepare <tag>`. `main` records the version once that pull request merges.

## How consumers get a release

Consumers install the release tag from Git with lifecycle scripts disabled (`npm install --ignore-scripts github:TogetherWeOwn/suite-shell#vX.Y.Z`), so a release is its tag plus the committed `dist/`. CI keeps `dist/` equal to `src/` on every pull request. Nothing is published to npm. Each GitHub release also carries the tarball from `vp run pack`, with the release version stamped in, and its `SHA256SUMS`.

The tagged commit still carries the previous version in `package.json`, because the version pull request opens after the tag exists.

## One-time setup

1. Keep **Allow GitHub Actions to create and approve pull requests** on under Settings > Actions > General. `finalize` opens the version pull request with the workflow's own token, so it needs no app or key.
2. Optional: add `DISCORD_RELEASE_WEBHOOK_URL` for announcements.

## Cutting a stable release

1. Confirm the latest nightly is healthy.
2. Run the workflow with channel `stable` (or push the tag).
3. Watch `release` and `finalize`.

## Merging the version pull request

After a stable release, open the pull request that `finalize` prints.

1. Select **Approve workflows to run**. GitHub holds CI because a workflow opened the pull request, and drops the held runs after 30 days.
2. Review and merge it like any other change. If `main` already records a later version, close it instead.

`finalize` opens nothing when `main` already records the same version or a later one. It cannot see a later version that merges after it opened the pull request, so check before you merge.

### Two version pull requests overlap

Merge only the newest one and close the others. If an older one merged first, the newest conflicts in `package.json`. A re-run of `finalize` does not fix that, because it reuses the branch. Merge `main` into the branch instead. This keeps every commit on it and needs no force push. For the release `X.Y.Z`:

```sh
git fetch origin
git switch --detach origin/release/record-vX.Y.Z
git merge --no-commit origin/main
git checkout origin/main -- package.json
node .github/scripts/set-release-version.cjs X.Y.Z
git commit --all --message "chore(release): merge main into the vX.Y.Z record"
git push origin HEAD:refs/heads/release/record-vX.Y.Z
```

Start from a clean checkout. The merge reports the conflict in `package.json`, and the next command resolves it. If another file conflicts, run `git merge --abort` and ask whoever changed the branch. If the push is rejected, someone else updated the branch, so start again from `git fetch`.

## Recovering

- A running release is never cancelled by a newer run. Fix the cause and re-run the failed jobs.
- A release stuck as a draft holds no tag. Delete it and start again.
- If `finalize` fails, re-run the failed jobs. The new attempt picks up the branch and the open pull request that already exist, then posts the Discord announcement. If the pull request was closed and `main` still records an older version, it opens a new one from the same branch. If `finalize` reports that the branch holds other changes, rename that branch first, which keeps its commits.
- If `finalize` still cannot open the pull request, open one by hand from `release/record-<tag>` to `main`.
