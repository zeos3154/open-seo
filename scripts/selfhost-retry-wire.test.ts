import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("selfhost guarded Worker upload replay", () => {
  it("rejects mismatches and permits only the exact AgentTurn upgrade PUT", () => {
    const output = execFileSync(
      process.execPath,
      ["scripts/selfhost-retry-wire.mjs"],
      {
        cwd: process.cwd(),
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    expect(output).toContain("Guarded Alchemy wire replay passed");
  }, 30_000);
});
