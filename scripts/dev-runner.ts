// Serves the test fixture (every shell component on one page) on a port unique to this worktree,
// so parallel checkouts never collide.
// @effect-diagnostics nodeBuiltinImport:off - standalone Node tooling.
import * as NodeChildProcess from "node:child_process";
import * as NodeCrypto from "node:crypto";

import { vitePlusCommand } from "./check-changed-command.ts";

const offset = NodeCrypto.createHash("sha256").update(process.cwd()).digest().readUInt16BE(0) % 500;
const port = String(5000 + offset);
const [command, args] = vitePlusCommand([
  "dev",
  "tests/fixture",
  "--host",
  "127.0.0.1",
  "--port",
  port,
  "--strictPort",
]);
const child = NodeChildProcess.spawn(command, args, { stdio: "inherit" });
console.log(`dev: http://127.0.0.1:${port}`);
child.on("exit", (code) => process.exit(code ?? 1));
