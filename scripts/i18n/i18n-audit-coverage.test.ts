import { spawnSync } from "node:child_process";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const script = join(dirname(fileURLToPath(import.meta.url)), "i18n-audit.mjs");
let workspace: string;
let check: { status: number | null; output: string };
let changes: { status: number | null; output: string };

beforeAll(async () => {
  workspace = await mkdtemp(join(tmpdir(), "open-seo-i18n-coverage-"));
  await mkdir(join(workspace, "src/client/lib"), { recursive: true });
  await mkdir(join(workspace, "src/routes"), { recursive: true });
  await mkdir(join(workspace, "src/shared"), { recursive: true });
  await mkdir(join(workspace, "src/types/schemas"), { recursive: true });
  await mkdir(join(workspace, "src/client/navigation"), { recursive: true });
  await writeFile(
    join(workspace, "src/client/lib/i18n-messages.ts"),
    'export const zhCN = { Fine: "好" };',
  );
  await writeFile(
    join(workspace, "src/client/navigation/items.ts"),
    'export enum Tool { Keywords = "Keywords" }',
  );
  await writeFile(
    join(workspace, "src/shared/researchScope.ts"),
    'export const RESEARCH_SCOPE_LABELS = { exact_url: "Exact URL" };',
  );
  await writeFile(
    join(workspace, "src/types/schemas/projectContext.ts"),
    'export const PROJECT_CONTEXT_SECTION_LABELS = { business_overview: "Business overview" };',
  );
  await writeFile(
    join(workspace, "src/client/Value.tsx"),
    `
      import { translateCurrent } from "@/client/lib/i18n";
      export const values = [
        translateCurrent("button.o-irow"),
        translateCurrent("Path=/"),
        translateCurrent("&amp;"),
        translateCurrent("$exception_list"),
        translateCurrent("Line {arg0}", { wrong: 1 }),
        translateCurrent("Hello {arg0}", { arg0: "world" }),
      ];
    `,
  );
  await writeFile(
    join(workspace, "src/routes/Route.tsx"),
    `
      import { useT } from "@/client/lib/i18n";
      import { pageHead } from "@/client/lib/pageHead";
      export const Route = { head: () => pageHead("Route title") };
      export function RouteCopy({ flags }: { flags: boolean }) {
        const t = useT();
        return (
          <div>
            <p>Route copy</p>
            <p>OpenSEO Agent will suggest changes.</p>
            <Button cta="Join community" hint="Helpful hint" note="A note" />
            <p>{flags ? "Fallback branch" : t("Fine")}</p>
            <p>{t("Route used key")}</p>
          </div>
        );
      }
    `,
  );
  spawnSync("git", ["init", "--quiet"], { cwd: workspace });
  spawnSync(
    "git",
    [
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@example.com",
      "-c",
      "commit.gpgsign=false",
      "commit",
      "--allow-empty",
      "--quiet",
      "-m",
      "baseline",
    ],
    { cwd: workspace },
  );
  const checkRun = spawnSync(process.execPath, [script, "check"], {
    cwd: workspace,
    encoding: "utf8",
  });
  check = { status: checkRun.status, output: checkRun.stdout };
  const changesRun = spawnSync(
    process.execPath,
    [script, "changes", "--base", "HEAD"],
    { cwd: workspace, encoding: "utf8" },
  );
  changes = { status: changesRun.status, output: changesRun.stdout };
});

afterAll(async () => {
  await rm(workspace, { recursive: true, force: true });
});

describe("i18n audit coverage", () => {
  it("scans route files and pageHead titles for missing copy", () => {
    expect(check.output).toContain("Missing zh-CN (11)");
    expect(check.output).toContain("Route title");
    expect(check.output).toContain("Route used key");
    expect(check.output).toContain("Exact URL");
    expect(check.output).toContain("Business overview");
    expect(check.output).toContain("Keywords");
  });

  it("flags non-display constants wrapped for translation", () => {
    expect(check.output).toContain("Non-display translation candidates (4)");
    for (const key of ["button.o-irow", "Path=/", "&amp;", "$exception_list"]) {
      expect(check.output).toContain(JSON.stringify(key));
    }
  });

  it("checks variable names and rejects raw English variable fragments", () => {
    expect(check.output).toContain("Translation variable mismatches (1)");
    expect(check.output).toContain("missing: arg0; extra: wrong");
    expect(check.output).toContain("Raw translation variable literals (1)");
    expect(check.output).toContain('arg0="world"');
  });

  it("reports full branded sentences, UI attributes and JSX ternaries", () => {
    expect(changes.output).toContain("Route copy");
    expect(changes.output).toContain("OpenSEO Agent will suggest changes.");
    expect(changes.output).toContain("Join community");
    expect(changes.output).toContain("Helpful hint");
    expect(changes.output).toContain("A note");
    expect(changes.output).toContain("Fallback branch");
    expect(changes.output).not.toContain(
      "[product-brand] OpenSEO Agent will suggest changes.",
    );
  });
});
