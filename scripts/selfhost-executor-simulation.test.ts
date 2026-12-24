import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("selfhost guarded executor simulation", () => {
  it("executes the real guarded Plan.make + Apply.apply replay against an isolated mock Cloudflare", () => {
    const repo = process.cwd();
    const workspace = mkdtempSync(
      join(tmpdir(), "openseo-executor-workspace-"),
    );
    const home = mkdtempSync(join(tmpdir(), "openseo-executor-home-"));
    try {
      // The replay uses the real stack definition but reads only synthetic,
      // prebuilt fixtures from the temporary workspace so it never depends on
      // or writes to the checkout's dist/ directory.
      const buildConfigPattern =
        /^(?:vite.*\.(?:ts|js|mjs)|tsconfig.*\.json|(?:cloudflare|everyapp)\.config\.ts)$/;
      mkdirSync(join(workspace, "src"), { recursive: true });
      for (const entry of readdirSync(join(repo, "src"))) {
        symlinkSync(join(repo, "src", entry), join(workspace, "src", entry));
      }
      for (const entry of ["deploy", "drizzle"]) {
        symlinkSync(join(repo, entry), join(workspace, entry));
      }
      for (const entry of [
        "package.json",
        "pnpm-lock.yaml",
        "wrangler.jsonc",
        "wrangler.audit.jsonc",
      ]) {
        copyFileSync(join(repo, entry), join(workspace, entry));
      }
      for (const entry of readdirSync(repo).filter((name) =>
        buildConfigPattern.test(name),
      )) {
        copyFileSync(join(repo, entry), join(workspace, entry));
      }
      mkdirSync(join(workspace, "dist", "server"), { recursive: true });
      mkdirSync(join(workspace, "dist", "client"), { recursive: true });
      mkdirSync(join(workspace, "dist", "open_seo_audit"), {
        recursive: true,
      });
      writeFileSync(
        join(workspace, "dist", "server", "index.js"),
        "export default { fetch() {} }; export { SearchNotificationsWorkflow, WeeklyReportWorkflow, AgentTurn };",
      );
      writeFileSync(
        join(workspace, "dist", "open_seo_audit", "index.js"),
        "export default { fetch() {} };",
      );
      writeFileSync(
        join(workspace, "dist", "client", "index.html"),
        "<!doctype html><title>fixture</title>",
      );
      const credentialsDir = join(home, ".alchemy", "credentials", "default");
      mkdirSync(credentialsDir, { recursive: true });
      writeFileSync(
        join(credentialsDir, "cloudflare-state-store.json"),
        JSON.stringify({
          url: "https://state-store.invalid",
          authToken: "fake-bearer",
        }),
      );
      const output = execFileSync(
        process.execPath,
        [resolve(repo, "scripts/selfhost-executor-simulation.mjs")],
        {
          cwd: workspace,
          env: {
            ...process.env,
            HOME: home,
            SELFHOST_SIM_MUTABLE_WORKSPACE: "1",
          },
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
          maxBuffer: 16 * 1024 * 1024,
        },
      );
      expect(output).toMatch(
        /Selfhost executor simulation passed \(\d+ scenarios\)/,
      );
    } finally {
      rmSync(workspace, { recursive: true, force: true });
      rmSync(home, { recursive: true, force: true });
    }
  }, 120_000);
});
