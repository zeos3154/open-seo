import { execFileSync } from "node:child_process";
import {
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
      const entries = [
        "src",
        "deploy",
        "drizzle",
        "wrangler.jsonc",
        "wrangler.audit.jsonc",
        "package.json",
        "pnpm-lock.yaml",
        ...readdirSync(repo).filter((entry) => buildConfigPattern.test(entry)),
      ];
      for (const entry of entries) {
        symlinkSync(join(repo, entry), join(workspace, entry));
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
          env: { ...process.env, HOME: home },
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
          maxBuffer: 16 * 1024 * 1024,
        },
      );
      expect(output).toContain(
        "Selfhost executor simulation passed (20 scenarios)",
      );
    } finally {
      rmSync(workspace, { recursive: true, force: true });
      rmSync(home, { recursive: true, force: true });
    }
  }, 120_000);
});
