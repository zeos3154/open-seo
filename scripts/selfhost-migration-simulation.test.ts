import {
  copyFileSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";

const MIGRATIONS_DIR = resolve("drizzle/sqlite");
const migrations = readdirSync(MIGRATIONS_DIR)
  .filter((name) => name.endsWith(".sql"))
  .sort((a, b) => a.localeCompare(b));

type Row = Record<string, unknown>;

function executeMigrationSql(db: DatabaseSync, name: string) {
  const sql = readFileSync(resolve(MIGRATIONS_DIR, name), "utf8");
  for (const chunk of sql.split("--> statement-breakpoint")) {
    if (chunk.trim()) db.exec(chunk);
  }
}

function applyMigrations(
  db: DatabaseSync,
  names: string[],
  { stopAfter }: { stopAfter?: number } = {},
) {
  db.exec(`CREATE TABLE IF NOT EXISTS d1_migrations (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    applied_at TEXT NOT NULL
  );`);
  const applied = new Set(
    (db.prepare("SELECT name FROM d1_migrations").all() as Row[]).map((row) =>
      String(row.name),
    ),
  );
  const ids = (db.prepare("SELECT id FROM d1_migrations").all() as Row[]).map(
    (row) => String(row.id),
  );
  let next = ids.reduce((max, id) => {
    const value = Number.parseInt(id, 10);
    return Number.isNaN(value) ? max : Math.max(max, value + 1);
  }, 0);
  let appliedNow = 0;
  for (const name of names) {
    if (applied.has(name)) continue;
    db.exec("BEGIN IMMEDIATE");
    try {
      executeMigrationSql(db, name);
      db.prepare(
        "INSERT INTO d1_migrations (id, name, applied_at) VALUES (?, ?, datetime('now'))",
      ).run(String(next).padStart(5, "0"), name);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
    next += 1;
    appliedNow += 1;
    if (stopAfter !== undefined && appliedNow >= stopAfter) break;
  }
}

function seedLegacyData(db: DatabaseSync) {
  db.exec(`
    INSERT INTO organization (id, name, slug, created_at)
      VALUES ('org-1', 'Synthetic Org', 'synthetic', 1);
    INSERT INTO projects (id, organization_id, name, domain)
      VALUES ('proj-1', 'org-1', 'Synthetic Project', 'example.com');
    INSERT INTO project_context_sections
      (project_id, key, title, content, updated_at, updated_by)
      VALUES
        ('proj-1', 'sam-section', 'Title', 'Content', '2026-01-01', 'sam'),
        ('proj-1', 'agent-section', 'Title', 'Content', '2026-01-01', 'agent'),
        ('proj-1', 'user-section', 'Title', 'Content', '2026-01-01', 'user'),
        ('proj-1', 'case-section', 'Title', 'Content', '2026-01-01', 'Sam');
    INSERT INTO project_competitors
      (id, project_id, domain, updated_at, updated_by)
      VALUES
        ('comp-sam', 'proj-1', 'a.example', '2026-01-01', 'sam'),
        ('comp-agent', 'proj-1', 'b.example', '2026-01-01', 'agent');
    INSERT INTO project_key_pages
      (id, project_id, url, role, updated_at, updated_by)
      VALUES
        ('page-sam', 'proj-1', 'https://example.com/a', 'target', '2026-01-01', 'sam'),
        ('page-user', 'proj-1', 'https://example.com/b', 'target', '2026-01-01', 'user');
    INSERT INTO project_research_log
      (id, project_id, entry_date, summary, created_by)
      VALUES
        ('log-sam', 'proj-1', '2026-01-01', 'Sam research', 'sam'),
        ('log-agent', 'proj-1', '2026-01-01', 'Agent research', 'agent');
  `);
}

function createLegacyDatabase(file = ":memory:") {
  const db = new DatabaseSync(file);
  applyMigrations(db, migrations.slice(0, 75));
  seedLegacyData(db);
  return db;
}

function column(db: DatabaseSync, table: string, name: string) {
  return (db.prepare(`PRAGMA table_info(${table})`).all() as Row[]).some(
    (row) => row.name === name,
  );
}

function migrationRows(db: DatabaseSync) {
  return (
    db.prepare("SELECT id, name FROM d1_migrations ORDER BY id").all() as Row[]
  ).map((row) => ({ id: String(row.id), name: String(row.name) }));
}

function logicalSnapshot(db: DatabaseSync) {
  const tables = (
    db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
      )
      .all() as Row[]
  ).map((row) => String(row.name));
  return Object.fromEntries(
    tables.map((table) => [
      table,
      db.prepare(`SELECT * FROM ${table} ORDER BY 1`).all() as Row[],
    ]),
  );
}

function expectIntegrity(db: DatabaseSync) {
  const integrity = db.prepare("PRAGMA integrity_check").all() as Row[];
  expect(integrity).toEqual([{ integrity_check: "ok" }]);
  expect(db.prepare("PRAGMA foreign_key_check").all()).toEqual([]);
}

function expectUpgraded(db: DatabaseSync) {
  expect(migrations).toHaveLength(92);
  expect(migrations.slice(0, 75)).toHaveLength(75);
  const rows = migrationRows(db);
  expect(rows).toHaveLength(92);
  expect(rows[0]).toEqual({ id: "00000", name: "0000_fantastic_vanisher.sql" });
  expect(rows[74]?.name).toBe("0074_user_distance_unit.sql");
  expect(rows[75]?.name).toBe("0075_member_projects.sql");
  expect(rows[91]?.name).toBe("0091_natural_kate_bishop.sql");
  expect(rows.slice(0, 92).map((row) => row.id)).toEqual(
    Array.from({ length: 92 }, (_, index) => String(index).padStart(5, "0")),
  );

  const sections = db
    .prepare(
      "SELECT key, updated_by FROM project_context_sections ORDER BY key",
    )
    .all() as Row[];
  expect(sections).toEqual([
    { key: "agent-section", updated_by: "agent" },
    { key: "case-section", updated_by: "Sam" },
    { key: "sam-section", updated_by: "agent" },
    { key: "user-section", updated_by: "user" },
  ]);
  expect(
    db
      .prepare("SELECT id, updated_by FROM project_competitors ORDER BY id")
      .all(),
  ).toEqual([
    { id: "comp-agent", updated_by: "agent" },
    { id: "comp-sam", updated_by: "agent" },
  ]);
  expect(
    db
      .prepare("SELECT id, updated_by FROM project_key_pages ORDER BY id")
      .all(),
  ).toEqual([
    { id: "page-sam", updated_by: "agent" },
    { id: "page-user", updated_by: "user" },
  ]);
  expect(
    db
      .prepare("SELECT id, created_by FROM project_research_log ORDER BY id")
      .all(),
  ).toEqual([
    { id: "log-agent", created_by: "agent" },
    { id: "log-sam", created_by: "agent" },
  ]);

  expect(
    db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='member_projects'",
      )
      .get(),
  ).toEqual({ name: "member_projects" });
  expect(column(db, "reports", "skills_outdated")).toBe(true);
  expect(column(db, "user", "currency")).toBe(true);
  expect(column(db, "audits", "trigger")).toBe(true);
  expect(column(db, "agent_turns", "started_at")).toBe(true);
  expect(
    column(db, "user_onboarding_answers", "sidebar_notice_dismissed_at"),
  ).toBe(true);
  expectIntegrity(db);
}

describe("selfhost v0.1.37 migration simulation (isolated SQLite, synthetic data)", () => {
  it("applies 0075..0091, converts 0084 authors, and is idempotent", () => {
    const db = createLegacyDatabase();
    expect(migrationRows(db)).toHaveLength(75);
    expect(column(db, "reports", "skills_outdated")).toBe(false);
    applyMigrations(db, migrations);
    expectUpgraded(db);

    const before = logicalSnapshot(db);
    applyMigrations(db, migrations);
    applyMigrations(db, migrations);
    expect(logicalSnapshot(db)).toEqual(before);
    expect(migrationRows(db)).toHaveLength(92);
    expectIntegrity(db);
  });

  it.each([5, 10])(
    "recovers after an interruption %i migrations into the upgrade",
    (stopAfter) => {
      const directory = mkdtempSync(join(tmpdir(), "openseo-migration-"));
      try {
        const file = join(directory, "interrupted.db");
        const first = createLegacyDatabase(file);
        applyMigrations(first, migrations.slice(75), { stopAfter });
        expect(migrationRows(first)).toHaveLength(75 + stopAfter);
        expect(column(first, "reports", "skills_outdated")).toBe(true);
        expect(
          first
            .prepare(
              "SELECT updated_by FROM project_context_sections WHERE key='sam-section'",
            )
            .get(),
        ).toEqual({ updated_by: stopAfter >= 10 ? "agent" : "sam" });
        first.close();

        const resumed = new DatabaseSync(file);
        applyMigrations(resumed, migrations);
        expectUpgraded(resumed);
        expect(migrationRows(resumed)).toHaveLength(92);
        resumed.close();
      } finally {
        rmSync(directory, { recursive: true, force: true });
      }
    },
  );

  it("restores a pre-upgrade local backup and can reapply the upgrade", () => {
    const directory = mkdtempSync(join(tmpdir(), "openseo-rollback-"));
    try {
      const file = join(directory, "database.db");
      const backup = join(directory, "before-upgrade.db");
      const original = createLegacyDatabase(file);
      expectIntegrity(original);
      original.close();
      copyFileSync(file, backup);

      const upgraded = new DatabaseSync(file);
      applyMigrations(upgraded, migrations);
      expectUpgraded(upgraded);
      upgraded
        .prepare(
          "INSERT INTO projects (id, organization_id, name, domain) VALUES ('post-upgrade', 'org-1', 'Post', 'post.example')",
        )
        .run();
      upgraded.close();

      copyFileSync(backup, file);
      const restored = new DatabaseSync(file);
      expect(migrationRows(restored)).toHaveLength(75);
      expect(column(restored, "reports", "skills_outdated")).toBe(false);
      expect(
        restored
          .prepare(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='member_projects'",
          )
          .get(),
      ).toBeUndefined();
      expect(
        restored
          .prepare(
            "SELECT updated_by FROM project_context_sections WHERE key='sam-section'",
          )
          .get(),
      ).toEqual({ updated_by: "sam" });
      expect(
        restored.prepare("SELECT id FROM projects ORDER BY id").all(),
      ).toEqual([{ id: "proj-1" }]);
      expectIntegrity(restored);

      applyMigrations(restored, migrations);
      expectUpgraded(restored);
      restored.close();
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
