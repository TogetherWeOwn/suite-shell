const assert = require("node:assert/strict");
const { execFileSync, spawnSync } = require("node:child_process");
const fs = require("node:fs");
const { tmpdir } = require("node:os");
const { delimiter, dirname, join } = require("node:path");
const { test } = require("node:test");

const ROOT = join(__dirname, "..", "..");
const SCRIPT = join(__dirname, "open-version-pr.cjs");
const TAG = "v987.6.5";
const VERSION = "987.6.5";
const BRANCH = `release/record-${TAG}`;
// A git hook exports GIT_DIR and friends, which would point these tests at the real checkout.
const CLEAN_ENV = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")),
);
const IDENTITY = {
  GIT_AUTHOR_NAME: "Test",
  GIT_AUTHOR_EMAIL: "test@example.test",
  GIT_COMMITTER_NAME: "Test",
  GIT_COMMITTER_EMAIL: "test@example.test",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
};

// Stands in for GitHub: pull requests live in a JSON file. `failCreates` rejects that many
// creates, `loseReply` opens the pull request but reports a failure, and `otherRunOpensAt` is the
// create call that another run's pull request beats.
const FAKE_GH = `#!${process.execPath}
const fs = require("node:fs");
const [group, command, ...rest] = process.argv.slice(2);
const flag = (name) => rest[rest.indexOf(name) + 1];
const state = JSON.parse(fs.readFileSync(process.env.FAKE_GH_STATE, "utf8"));
const save = () => fs.writeFileSync(process.env.FAKE_GH_STATE, JSON.stringify(state));
const fail = (message) => { save(); console.error(message); process.exit(1); };
if (group !== "pr") fail("unexpected gh " + group);
if (command === "list") {
  const matches = (pr) => ["head", "base", "state"].every((name) => pr[name] === flag("--" + name));
  console.log(JSON.stringify(state.prs.filter(matches)));
} else if (command === "create") {
  state.creates = (state.creates ?? 0) + 1;
  const url = "https://github.test/pull/" + (state.prs.length + 1);
  if (state.creates === state.otherRunOpensAt) {
    const [head, base] = [flag("--head"), flag("--base")];
    state.prs.push({ url, isCrossRepository: false, state: "open", head, base });
    fail("a pull request for this branch already exists");
  }
  if (state.failCreates > 0) { state.failCreates -= 1; fail("HTTP 502"); }
  const pr = { url, isCrossRepository: false, state: "open" };
  for (const name of ["head", "base", "title", "body"]) pr[name] = flag("--" + name);
  state.prs.push(pr);
  if (state.loseReply) { state.loseReply = false; fail("connection reset"); }
  save();
  console.log(url);
} else fail("unexpected gh pr " + command);
`;

function setup(t, gh = {}) {
  const dir = fs.mkdtempSync(join(tmpdir(), "open-version-pr-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const work = join(dir, "work");
  const git = (...args) =>
    execFileSync("git", args, {
      cwd: work,
      encoding: "utf8",
      env: { ...CLEAN_ENV, ...IDENTITY },
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();

  // The fixture is this repository's own version files and version script.
  const patterns = ["*package.json", "*set-release-version.cjs"];
  const files = execFileSync("git", ["ls-files", "-z", "--", ...patterns], {
    cwd: ROOT,
    env: CLEAN_ENV,
  });
  for (const file of files.toString().split("\0").filter(Boolean)) {
    fs.mkdirSync(join(work, dirname(file)), { recursive: true });
    fs.copyFileSync(join(ROOT, file), join(work, file));
  }
  execFileSync("git", ["init", "--quiet", "--bare", join(dir, "origin.git")], { env: CLEAN_ENV });
  git("init", "--quiet", "--initial-branch", "main");
  git("remote", "add", "origin", join(dir, "origin.git"));
  git("add", "--all", "--force");
  git("commit", "--quiet", "--message", "base");
  git("push", "--quiet", "origin", "main");

  const statePath = join(dir, "gh.json");
  fs.writeFileSync(statePath, JSON.stringify({ prs: [], failCreates: 0, ...gh }));
  fs.mkdirSync(join(dir, "bin"));
  fs.writeFileSync(join(dir, "bin", "gh"), FAKE_GH, { mode: 0o755 });

  const remote = (branch) => git("ls-remote", "origin", `refs/heads/${branch}`).split("\t")[0];
  const commit = (file, text) => {
    fs.writeFileSync(join(work, file), text);
    git("add", "--force", file);
    git("commit", "--quiet", "--message", `change ${file}`);
  };
  const run = (version = VERSION) =>
    spawnSync(process.execPath, [SCRIPT], {
      cwd: work,
      encoding: "utf8",
      env: {
        ...CLEAN_ENV,
        // The script must bring its own commit identity, as on a runner.
        GIT_CONFIG_GLOBAL: "/dev/null",
        GIT_CONFIG_NOSYSTEM: "1",
        PATH: `${join(dir, "bin")}${delimiter}${process.env.PATH}`,
        FAKE_GH_STATE: statePath,
        PR_RETRY_MS: "1",
        RELEASE_TAG: `v${version}`,
        RELEASE_VERSION: version,
        GITHUB_SERVER_URL: "https://github.test",
        GITHUB_REPOSITORY: "owner/repo",
        GITHUB_RUN_ID: "42",
      },
    });
  const pulls = () => JSON.parse(fs.readFileSync(statePath, "utf8")).prs;
  const closePull = (url) => {
    const state = JSON.parse(fs.readFileSync(statePath, "utf8"));
    state.prs.find((pr) => pr.url === url).state = "closed";
    fs.writeFileSync(statePath, JSON.stringify(state));
  };
  const applyVersion = (version = VERSION) =>
    execFileSync(process.execPath, [".github/scripts/set-release-version.cjs", version], {
      cwd: work,
    });
  const recordOnMain = (version) => {
    git("checkout", "--quiet", "main");
    applyVersion(version);
    git("commit", "--quiet", "--all", "--message", `record ${version}`);
    git("push", "--quiet", "origin", "main");
  };
  const recordedAt = (commit) => JSON.parse(git("show", `${commit}:package.json`)).version;
  return {
    applyVersion,
    closePull,
    commit,
    git,
    pulls,
    recordedAt,
    recordOnMain,
    remote,
    run,
    work,
  };
}

function assertSucceeded(result) {
  assert.equal(result.status, 0, result.stderr);
}

test("puts the version on its own branch, opens one pull request and leaves main alone", (t) => {
  const repo = setup(t);
  const main = repo.remote("main");
  assertSucceeded(repo.run());

  assert.equal(repo.remote("main"), main);
  const tip = repo.remote(BRANCH);
  assert.equal(repo.git("rev-parse", `${tip}^`), main);
  assert.equal(
    repo.git("log", "-1", "--format=%an|%s", tip),
    `github-actions[bot]|chore(release): prepare ${TAG}`,
  );
  repo.applyVersion();
  assert.equal(
    repo.git("diff", tip),
    "",
    "the branch holds exactly what the version script writes",
  );

  const [pr, ...others] = repo.pulls();
  assert.deepEqual(others, []);
  assert.deepEqual(
    [pr.base, pr.head, pr.title],
    ["main", BRANCH, `chore(release): prepare ${TAG}`],
  );
  assert.match(pr.body, /Approve workflows to run/);
});

test("does nothing when main already records the version", (t) => {
  const repo = setup(t);
  repo.recordOnMain(VERSION);
  assertSucceeded(repo.run());
  assert.equal(repo.remote(BRANCH), "");
  assert.deepEqual(repo.pulls(), []);
});

function assertProposesNothing(t, { recorded, released }) {
  const repo = setup(t);
  repo.recordOnMain(recorded);
  const refs = repo.git("ls-remote", "origin");
  assertSucceeded(repo.run(released));
  assert.equal(repo.git("ls-remote", "origin"), refs, "nothing was pushed");
  assert.deepEqual(repo.pulls(), []);
}

function assertProposes(t, { recorded, released }) {
  const repo = setup(t);
  repo.recordOnMain(recorded);
  assertSucceeded(repo.run(released));
  assert.equal(repo.recordedAt(repo.remote(`release/record-v${released}`)), released);
  assert.equal(repo.pulls().length, 1);
}

test("proposes nothing for a release older than the version on main", (t) => {
  assertProposesNothing(t, { recorded: "1.2.0", released: "1.1.0" });
});

test("compares version parts as numbers when the release is older", (t) => {
  assertProposesNothing(t, { recorded: "1.10.0", released: "1.9.0" });
});

test("compares version parts as numbers when the release is newer", (t) => {
  assertProposes(t, { recorded: "1.9.0", released: "1.10.0" });
});

test("a suffixed version is older than the plain version it leads to", (t) => {
  assertProposesNothing(t, { recorded: "1.2.0", released: "1.2.0-rc.1" });
  assertProposes(t, { recorded: "1.2.0-rc.1", released: "1.2.0" });
});

test("suffixes of one version compare by number", (t) => {
  assertProposesNothing(t, { recorded: "1.2.0-rc.10", released: "1.2.0-rc.9" });
  assertProposes(t, { recorded: "1.2.0-rc.9", released: "1.2.0-rc.10" });
});

test("a re-run that became stale does not reopen the version pull request someone closed", (t) => {
  const repo = setup(t);
  assertSucceeded(repo.run("1.1.0"));
  repo.closePull("https://github.test/pull/1");
  repo.recordOnMain("1.2.0");
  const [refs, pulls] = [repo.git("ls-remote", "origin"), repo.pulls()];
  assertSucceeded(repo.run("1.1.0"));
  assert.equal(repo.git("ls-remote", "origin"), refs);
  assert.deepEqual(repo.pulls(), pulls);
});

test("a re-run opens a new pull request from the same branch when the earlier one is closed", (t) => {
  const repo = setup(t);
  assertSucceeded(repo.run());
  const tip = repo.remote(BRANCH);
  repo.closePull("https://github.test/pull/1");
  assertSucceeded(repo.run());
  const third = repo.run();
  assertSucceeded(third);
  assert.match(third.stdout, /https:\/\/github\.test\/pull\/2$/m, "the open one is reused");
  assert.equal(repo.remote(BRANCH), tip);
  assert.deepEqual(
    repo.pulls().map((pr) => pr.state),
    ["closed", "open"],
  );
});

// The commands are the ones in docs/operations/03_release.md, "Two version pull requests overlap".
test("a newer version branch that conflicts after an older one merged is recovered by a merge", (t) => {
  const repo = setup(t);
  assertSucceeded(repo.run("1.2.0"));
  const branch = "release/record-v1.2.0";
  const conflicting = repo.remote(branch);
  repo.recordOnMain("1.1.0");
  assertSucceeded(repo.run("1.2.0"));
  assert.equal(repo.remote(branch), conflicting, "a re-run reuses the conflicting branch");

  repo.git("fetch", "--quiet", "origin");
  repo.git("switch", "--quiet", "--detach", `origin/${branch}`);
  assert.throws(() => repo.git("merge", "--no-commit", "origin/main"));
  assert.equal(repo.git("diff", "--name-only", "--diff-filter=U"), "package.json");
  repo.git("checkout", "origin/main", "--", "package.json");
  repo.applyVersion("1.2.0");
  repo.git("commit", "--quiet", "--all", "--message", "merge main");
  repo.git("push", "--quiet", "origin", `HEAD:refs/heads/${branch}`);

  const recovered = repo.remote(branch);
  assertSucceeded(repo.run("1.2.0"));
  assert.equal(repo.remote(branch), recovered);
  assert.equal(repo.recordedAt(recovered), "1.2.0");
  assert.equal(repo.git("diff", "--name-only", "origin/main", recovered), "package.json");
  repo.git("merge-base", "--is-ancestor", conflicting, recovered);
  repo.git("merge-base", "--is-ancestor", "origin/main", recovered);
  assert.equal(repo.pulls().length, 1);
});

test("a second run keeps the branch and pull request, even after main moved", (t) => {
  const repo = setup(t);
  assertSucceeded(repo.run());
  const tip = repo.remote(BRANCH);
  repo.commit("later.txt", "later\n");
  repo.git("push", "--quiet", "origin", "main");
  assertSucceeded(repo.run());
  assert.equal(repo.remote(BRANCH), tip);
  assert.equal(repo.pulls().length, 1);
});

test("keeps a branch that was brought up to date with main", (t) => {
  const repo = setup(t);
  assertSucceeded(repo.run());
  repo.commit("later.txt", "later\n");
  repo.git("push", "--quiet", "origin", "main");
  repo.git("checkout", "--quiet", "--detach", repo.remote(BRANCH));
  repo.git("merge", "--quiet", "--no-edit", "main");
  repo.git("push", "--quiet", "origin", `HEAD:refs/heads/${BRANCH}`);
  const tip = repo.remote(BRANCH);
  assertSucceeded(repo.run());
  assert.equal(repo.remote(BRANCH), tip);
  assert.equal(repo.pulls().length, 1);
});

test("retries a failed create", (t) => {
  const repo = setup(t, { failCreates: 2 });
  assertSucceeded(repo.run());
  assert.equal(repo.pulls().length, 1);
});

test("does not open a second pull request when GitHub's reply is lost", (t) => {
  const repo = setup(t, { loseReply: true });
  assertSucceeded(repo.run());
  assert.equal(repo.pulls().length, 1);
});

test("finds the pull request another run opens between the last lookup and the last create", (t) => {
  const repo = setup(t, { failCreates: 2, otherRunOpensAt: 3 });
  const result = repo.run();
  assertSucceeded(result);
  assert.deepEqual(
    repo.pulls().map((pr) => pr.url),
    ["https://github.test/pull/1"],
  );
  assert.match(result.stdout, /https:\/\/github\.test\/pull\/1$/m);
});

test("a run that pushed but could not open the pull request fails, and a re-run finishes it", (t) => {
  const repo = setup(t, { failCreates: 3 });
  const failed = repo.run();
  assert.equal(failed.status, 1);
  assert.match(failed.stderr, /Re-run this job/);
  const tip = repo.remote(BRANCH);
  assert.notEqual(tip, "");
  assert.deepEqual(repo.pulls(), []);

  assertSucceeded(repo.run());
  assert.equal(repo.remote(BRANCH), tip);
  assert.equal(repo.pulls().length, 1);
});

test("refuses a branch that holds anything else and leaves it as it was", (t) => {
  const repo = setup(t);
  assertSucceeded(repo.run());
  repo.git("checkout", "--quiet", "--detach", repo.remote(BRANCH));
  repo.commit("extra.txt", "someone's work\n");
  repo.git("push", "--quiet", "origin", `HEAD:refs/heads/${BRANCH}`);
  const tip = repo.remote(BRANCH);
  const result = repo.run();
  assert.equal(result.status, 1);
  assert.match(result.stderr, /holds changes other than version/);
  assert.equal(repo.remote(BRANCH), tip);
});

test("a fork's pull request from the same branch name does not count", (t) => {
  const fork = { url: "https://github.test/pull/1", isCrossRepository: true, state: "open" };
  const repo = setup(t, { prs: [{ ...fork, head: BRANCH, base: "main" }] });
  assertSucceeded(repo.run());
  assert.equal(repo.pulls().filter((pr) => !pr.isCrossRepository).length, 1);
});
