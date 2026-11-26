import { spawnSync } from "node:child_process";
import { lstatSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const url = "https://pre-openseo.willship.dev";
const unexpected = process.argv.slice(2);
if (
  unexpected.length &&
  (unexpected.length !== 1 || unexpected[0] !== "--check")
) {
  throw new Error(
    "PRE preparation only accepts --check; stage and domain are fixed.",
  );
}

// Vite loads shared dotenv files in addition to mode-specific files. Reject
// even empty files/symlinks rather than have two sources of build settings.
for (const name of [
  ".env",
  ".env.local",
  ".env.pre",
  ".env.pre.local",
  ".dev.vars",
]) {
  if (lstatSync(`${root}${name}`, { throwIfNoEntry: false })) {
    throw new Error(`Move ${name} out of this checkout before preparing PRE.`);
  }
}

// Never forward ambient app credentials, build flags, or provider settings.
const env = {
  PATH: process.env.PATH,
  HOME: process.env.HOME,
  CI: "true",
  AUTH_MODE: "password",
  BETTER_AUTH_URL: url,
  VITE_SHOW_DEVTOOLS: "false",
  WRANGLER_SEND_METRICS: "false",
};
console.log(`PRE preflight OK: pre / ${url} (local build only).`);
if (unexpected.length === 0) {
  for (const args of [
    ["run", "build:report-widgets"],
    ["exec", "vite", "build", "--mode", "pre"],
  ]) {
    const result = spawnSync("pnpm", args, {
      cwd: root,
      env,
      stdio: "inherit",
    });
    if (result.error) throw result.error;
    if (result.status !== 0) process.exit(result.status ?? 1);
  }
}
