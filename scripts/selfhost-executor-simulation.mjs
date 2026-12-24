// Isolated real Plan.make + Apply.apply replay for the guarded selfhost direct
// release. Uses mocked Cloudflare HTTP, an in-memory state store, and a local
// SQLite database acting as D1. No credentials, network, or cloud resources.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import * as ConfigProvider from "effect/ConfigProvider";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as FetchHttpClient from "effect/unstable/http/FetchHttpClient";
import * as Cli from "alchemy/Cli/Cli";
import * as Plan from "alchemy/Plan";
import { apply } from "alchemy/Apply";
import { Stage } from "alchemy/Stage";
import { State } from "alchemy/State/State";
import { CredentialsStore } from "alchemy/Auth/Credentials";
import { ALCHEMY_PROFILE, AlchemyProfile } from "alchemy/Auth/Profile";
import { AuthProviders } from "alchemy/Auth/AuthProvider";
import { AlchemyContextLive } from "alchemy/AlchemyContext";
import { AdoptPolicy } from "alchemy/AdoptPolicy";
import { ArtifactStore, createArtifactStore } from "alchemy/Artifacts";
import { PlatformServices } from "alchemy/Util/PlatformServices";
import {
  SELFHOST_DIRECT_RELEASE,
  guardedSelfhostPrerequisites,
  validateGuardedSelfhostPlan,
} from "alchemy/Cli/commands/deploy";
import stackEffect from "../deploy/alchemy/alchemy.run.ts";

const ACCOUNT_ID = "0123456789abcdef0123456789abcdef";
const ZONE_ID = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const D1_ID = "11111111-1111-4111-8111-111111111111";
const KV_ID = "22222222222222222222222222222222";
const OAUTH_KV_ID = "33333333333333333333333333333333";
const ACCESS_APP_ID = "44444444-4444-4444-8444-444444444444";
const ACCESS_POLICY_ID = "55555555-5555-4555-8555-555555555555";
const DOMAIN_ID = "66666666-6666-4666-8666-666666666666";
const APP_V1 = "77777777-7777-4777-8777-777777777777";
const AUDIT_V1 = "88888888-8888-4888-8888-888888888888";
const APP_SCRIPT = "open-seo-selfhost";
const AUDIT_SCRIPT = "open-seo-selfhost-audit";
const SQLITE_DIR = resolve("drizzle/sqlite");
const migrationFiles = readdirSync(SQLITE_DIR)
  .filter((name) => name.endsWith(".sql"))
  .sort((a, b) => a.localeCompare(b));
const allHashes = Object.fromEntries(
  migrationFiles.map((name) => [
    name,
    createHash("sha256")
      .update(readFileSync(resolve(SQLITE_DIR, name), "utf8"))
      .digest("hex"),
  ]),
);
const legacyHashes = Object.fromEntries(
  Object.entries(allHashes).filter(([name]) => Number(name.slice(0, 4)) < 75),
);
const migrationSql = new Map(
  migrationFiles.map((name) => [
    name,
    readFileSync(resolve(SQLITE_DIR, name), "utf8"),
  ]),
);

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const ok = (result, extra = {}) =>
  Response.json({ success: true, result, errors: [], messages: [], ...extra });
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
const failure = (message, status = 400) =>
  json({ success: false, errors: [{ code: 99900, message }] }, status);
const sha = (text) => createHash("sha256").update(text).digest("hex");
const plain = (value) => JSON.parse(JSON.stringify(value));

function setupD1(db, appliedCount = 75) {
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE d1_migrations (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);
  for (let index = 0; index < appliedCount; index++) {
    const name = migrationFiles[index];
    db.exec(migrationSql.get(name));
    db.prepare(
      "INSERT INTO d1_migrations (id, name, applied_at) VALUES (?, ?, datetime('now'))",
    ).run(String(index).padStart(5, "0"), name);
  }
}

function createDbAtCount(appliedCount = 75) {
  const db = new DatabaseSync(":memory:");
  setupD1(db, appliedCount);
  return db;
}

function applyLegacyFingerprints(world) {
  for (const fqn of [
    "DB",
    "search-notifications-workflow-selfhost",
    "weekly-report-workflow-selfhost",
  ]) {
    const row = world.store.get(fqn);
    assert.ok(row?.props?.selfhostReleaseGuard, `missing guard on ${fqn}`);
    row.props = {
      ...row.props,
      selfhostReleaseGuard: {
        ...row.props.selfhostReleaseGuard,
        sourceFingerprint: "a".repeat(64),
      },
    };
  }
}

function seed0084Rows(world) {
  world.db.exec(`
    PRAGMA foreign_keys = ON;
    INSERT INTO organization (id, name, slug, created_at)
      VALUES ('sim-org', 'Sim Org', 'sim-org', 1);
    INSERT INTO projects (id, organization_id, name, domain)
      VALUES ('sim-proj', 'sim-org', 'Sim Project', 'example.com');
    INSERT INTO project_context_sections
      (project_id, key, title, content, updated_at, updated_by)
      VALUES
        ('sim-proj', 'sam-section', 'Sam', 'Content', '2026-01-01', 'sam'),
        ('sim-proj', 'user-section', 'User', 'Content', '2026-01-01', 'user'),
        ('sim-proj', 'case-section', 'Case', 'Content', '2026-01-01', 'Sam');
    INSERT INTO project_competitors
      (id, project_id, domain, updated_at, updated_by)
      VALUES
        ('sim-comp-sam', 'sim-proj', 'a.example', '2026-01-01', 'sam'),
        ('sim-comp-legal', 'sim-proj', 'b.example', '2026-01-01', 'legacy');
    INSERT INTO project_key_pages
      (id, project_id, url, role, updated_at, updated_by)
      VALUES
        ('sim-page-sam', 'sim-proj', 'https://example.com/a', 'target', '2026-01-01', 'sam'),
        ('sim-page-user', 'sim-proj', 'https://example.com/b', 'target', '2026-01-01', 'user');
    INSERT INTO project_research_log
      (id, project_id, entry_date, summary, created_by)
      VALUES
        ('sim-log-sam', 'sim-proj', '2026-01-01', 'Sam entry', 'sam'),
        ('sim-log-case', 'sim-proj', '2026-01-01', 'Case entry', 'Sam');
  `);
}

function applyMigrationsToWorld(
  world,
  fromIndex,
  toIndex,
  { partial84 = false } = {},
) {
  for (let index = fromIndex; index <= toIndex; index++) {
    const name = migrationFiles[index];
    if (partial84 && name === "0084_project_context_author.sql") {
      world.db.exec(
        "UPDATE project_context_sections SET updated_by = 'agent' WHERE updated_by = 'sam';",
      );
    } else {
      world.db.exec(migrationSql.get(name));
    }
    world.db
      .prepare(
        "INSERT INTO d1_migrations (id, name, applied_at) VALUES (?, ?, datetime('now'))",
      )
      .run(String(index).padStart(5, "0"), name);
  }
}

function migrationParts(sql) {
  const insertAt = sql.lastIndexOf("INSERT INTO d1_migrations");
  assert.ok(insertAt > 0, "expected migration + d1_migrations INSERT query");
  const migration = sql.slice(0, insertAt);
  const insert = sql.slice(insertAt);
  const name = insert.match(/VALUES \('[^']*', '([^']+)'/)?.[1];
  assert.ok(name, "expected migration filename in INSERT");
  return {
    migration,
    insert,
    name,
    chunks: migration.split("--> statement-breakpoint"),
  };
}

function wireBinding(binding) {
  const type = binding.type;
  if (type === "inherit") return { type: "secret_text", name: binding.name };
  if (type === "secret_text")
    return { type: "secret_text", name: binding.name };
  if (type === "d1")
    return {
      type,
      name: binding.name,
      database_id: binding.database_id ?? binding.databaseId,
    };
  if (type === "kv_namespace")
    return {
      type,
      name: binding.name,
      namespace_id: binding.namespace_id ?? binding.namespaceId,
    };
  if (type === "r2_bucket")
    return {
      type,
      name: binding.name,
      bucket_name: binding.bucket_name ?? binding.bucketName,
    };
  if (type === "durable_object_namespace")
    return {
      type,
      name: binding.name,
      class_name: binding.class_name ?? binding.className,
      namespace_id:
        binding.namespace_id ?? binding.namespaceId ?? `do-${binding.name}`,
    };
  if (type === "workflow") {
    const scriptName = binding.script_name ?? binding.scriptName;
    return {
      type,
      name: binding.name,
      workflow_name: binding.workflow_name ?? binding.workflowName,
      class_name: binding.class_name ?? binding.className,
      ...(scriptName ? { script_name: scriptName } : {}),
    };
  }
  if (type === "plain_text")
    return { type, name: binding.name, text: binding.text };
  return plain(binding);
}

function oldAppBindings() {
  return [
    wireBinding({ type: "d1", name: "DB", database_id: D1_ID }),
    wireBinding({ type: "kv_namespace", name: "KV", namespace_id: KV_ID }),
    wireBinding({
      type: "kv_namespace",
      name: "OAUTH_KV",
      namespace_id: OAUTH_KV_ID,
    }),
    wireBinding({
      type: "r2_bucket",
      name: "R2",
      bucket_name: "open-seo-r2-selfhost",
    }),
    { type: "secret_text", name: "BETTER_AUTH_SECRET" },
    { type: "secret_text", name: "GOOGLE_CLIENT_SECRET" },
    wireBinding({
      type: "durable_object_namespace",
      name: "SAM_CHAT",
      class_name: "SamChatAgent",
      namespace_id: "do-sam-ns",
    }),
  ];
}

function oldAuditBindings() {
  return [
    wireBinding({ type: "d1", name: "DB", database_id: D1_ID }),
    wireBinding({ type: "kv_namespace", name: "KV", namespace_id: KV_ID }),
    wireBinding({
      type: "r2_bucket",
      name: "R2",
      bucket_name: "open-seo-r2-selfhost",
    }),
    wireBinding({
      type: "durable_object_namespace",
      name: "AUDIT_SCRATCHPAD",
      class_name: "AuditScratchpad",
      namespace_id: "do-audit-ns",
    }),
  ];
}

const oldAppTags = [
  "alchemy:stack:open-seo",
  "alchemy:stage:selfhost",
  "alchemy:id:open-seo",
  "alchemy:migration-tag:alchemy:v5",
  "alchemy:do:SAM_CHAT:SamChatAgent",
];
const oldAuditTags = [
  "alchemy:stack:open-seo",
  "alchemy:stage:selfhost",
  "alchemy:id:open-seo-audit",
  "alchemy:migration-tag:alchemy:v1",
  "alchemy:do:AUDIT_SCRATCHPAD:AuditScratchpad",
];

function makeWorkers() {
  return {
    [APP_SCRIPT]: {
      id: APP_SCRIPT,
      tag: "tag-app",
      activeVersion: APP_V1,
      latestVersion: APP_V1,
      versionCounter: 1,
      tags: oldAppTags,
      settingsBindings: oldAppBindings(),
      versions: new Map([
        [
          APP_V1,
          {
            id: APP_V1,
            bindings: oldAppBindings(),
            migrationTag: "alchemy:v5",
          },
        ],
      ]),
      schedules: [{ cron: "*/5 * * * *" }, { cron: "17 3 * * *" }],
      subdomain: { enabled: false, previews_enabled: false },
      domains: [
        {
          id: DOMAIN_ID,
          cert_id: "cert-1",
          environment: "production",
          hostname: "openseo.willship.dev",
          service: APP_SCRIPT,
          zone_id: ZONE_ID,
          zone_name: "willship.dev",
        },
      ],
    },
    [AUDIT_SCRIPT]: {
      id: AUDIT_SCRIPT,
      tag: "tag-audit",
      activeVersion: AUDIT_V1,
      latestVersion: AUDIT_V1,
      versionCounter: 1,
      tags: oldAuditTags,
      settingsBindings: oldAuditBindings(),
      versions: new Map([
        [
          AUDIT_V1,
          {
            id: AUDIT_V1,
            bindings: oldAuditBindings(),
            migrationTag: "alchemy:v1",
          },
        ],
      ]),
      schedules: [],
      subdomain: { enabled: false, previews_enabled: false },
      domains: [],
    },
  };
}

function makeWorkflows() {
  return {
    "ai-visibility-workflow-selfhost": {
      id: "wf-1",
      name: "ai-visibility-workflow-selfhost",
      className: "AiVisibilityWorkflow",
      scriptName: APP_SCRIPT,
    },
    "local-rank-workflow-selfhost": {
      id: "wf-2",
      name: "local-rank-workflow-selfhost",
      className: "LocalRankWorkflow",
      scriptName: APP_SCRIPT,
    },
    "rank-check-workflow-selfhost": {
      id: "wf-3",
      name: "rank-check-workflow-selfhost",
      className: "RankCheckWorkflow",
      scriptName: APP_SCRIPT,
    },
    "site-audit-workflow-selfhost": {
      id: "wf-4",
      name: "site-audit-workflow-selfhost",
      className: "SiteAuditWorkflow",
      scriptName: AUDIT_SCRIPT,
    },
  };
}

function makeStateRow(fqn, resourceType, props, attr, bindings = []) {
  return {
    status: "updated",
    fqn,
    logicalId: fqn,
    instanceId: `inst-${fqn}`,
    resourceType,
    props,
    attr,
    bindings,
    downstream: [],
    providerVersion: 0,
    removalPolicy: "destroy",
  };
}

function seedState(store, workers) {
  store.set(
    "DB",
    makeStateRow(
      "DB",
      "Cloudflare.D1Database",
      {
        name: "open-seo-db-selfhost",
        migrationsDir: "drizzle/sqlite",
        migrationsTable: "d1_migrations",
      },
      {
        databaseId: D1_ID,
        databaseName: "open-seo-db-selfhost",
        jurisdiction: "default",
        accountId: ACCOUNT_ID,
        migrationsDir: "drizzle/sqlite",
        migrationsTable: "d1_migrations",
        migrationsHashes: { ...legacyHashes },
        importHashes: {},
      },
    ),
  );
  store.set(
    "R2",
    makeStateRow(
      "R2",
      "Cloudflare.R2.Bucket",
      {
        name: "open-seo-r2-selfhost",
        lifecycleRules: [
          {
            id: "dataforseo-cache-expiry",
            prefix: "dataforseo-cache/",
            deleteObjectsTransition: {
              condition: { type: "Age", maxAge: 7 * 24 * 60 * 60 },
            },
          },
        ],
      },
      {
        bucketName: "open-seo-r2-selfhost",
        accountId: ACCOUNT_ID,
        jurisdiction: "default",
      },
    ),
  );
  store.set(
    "KV",
    makeStateRow(
      "KV",
      "Cloudflare.KV.Namespace",
      { title: "open-seo-kv-selfhost" },
      {
        namespaceId: KV_ID,
        title: "open-seo-kv-selfhost",
        accountId: ACCOUNT_ID,
      },
    ),
  );
  store.set(
    "OAUTH_KV",
    makeStateRow(
      "OAUTH_KV",
      "Cloudflare.KV.Namespace",
      { title: "open-seo-oauth-kv-selfhost" },
      {
        namespaceId: OAUTH_KV_ID,
        title: "open-seo-oauth-kv-selfhost",
        accountId: ACCOUNT_ID,
      },
    ),
  );
  store.set(
    "SelfHostAllowUsers",
    makeStateRow(
      "SelfHostAllowUsers",
      "Cloudflare.Access.Policy",
      {
        name: "open-seo selfhost self-host users",
        decision: "allow",
        include: [{ email: { email: "admin@example.com" } }],
      },
      {
        policyId: ACCESS_POLICY_ID,
        accountId: ACCOUNT_ID,
        name: "open-seo selfhost self-host users",
        decision: "allow",
        include: [{ email: { email: "admin@example.com" } }],
      },
    ),
  );
  store.set(
    "SelfHostAccess",
    makeStateRow(
      "SelfHostAccess",
      "Cloudflare.Access.Application",
      {
        type: "self_hosted",
        name: "open-seo selfhost",
        domain: "open-seo-selfhost.fake-sub.workers.dev",
        destinations: undefined,
        policies: [ACCESS_POLICY_ID],
        oauthConfiguration: undefined,
      },
      {
        applicationId: ACCESS_APP_ID,
        aud: "aud-tag-1",
        accountId: ACCOUNT_ID,
        name: "open-seo selfhost",
        type: "self_hosted",
        domain: "open-seo-selfhost.fake-sub.workers.dev",
        destinations: [
          { type: "public", uri: "open-seo-selfhost.fake-sub.workers.dev" },
        ],
        policies: [ACCESS_POLICY_ID],
      },
    ),
  );
  for (const [workflowName, workflow] of Object.entries(makeWorkflows())) {
    store.set(
      workflowName,
      makeStateRow(
        workflowName,
        "Cloudflare.Workflow",
        {
          workflowName: workflow.name,
          className: workflow.className,
          scriptName: workflow.scriptName,
        },
        {
          workflowId: workflow.id,
          workflowName: workflow.name,
          className: workflow.className,
          scriptName: workflow.scriptName,
          accountId: ACCOUNT_ID,
        },
      ),
    );
  }
  store.set(
    "open-seo-audit",
    makeStateRow(
      "open-seo-audit",
      "Cloudflare.Worker",
      {
        name: AUDIT_SCRIPT,
        main: "./dist/open_seo_audit/index.js",
        selfhostReleaseGuard: {
          accountId: ACCOUNT_ID,
          databaseId: D1_ID,
          activeVersion: AUDIT_V1,
          latestVersion: AUDIT_V1,
          inheritAuthSecrets: false,
          direct: true,
        },
      },
      {
        workerId: AUDIT_SCRIPT,
        workerName: AUDIT_SCRIPT,
        accountId: ACCOUNT_ID,
        url: undefined,
        domains: [],
        routes: [],
        crons: [],
        durableObjectNamespaces: { AuditScratchpad: "do-audit-ns" },
        tags: oldAuditTags,
        hash: { bundle: "old-audit", metadata: "old-audit" },
      },
      [],
    ),
  );
  store.set(
    "open-seo",
    makeStateRow(
      "open-seo",
      "Cloudflare.Worker",
      {
        name: APP_SCRIPT,
        main: "./dist/server/index.js",
        selfhostReleaseGuard: {
          accountId: ACCOUNT_ID,
          databaseId: D1_ID,
          activeVersion: APP_V1,
          latestVersion: APP_V1,
          inheritAuthSecrets: true,
          direct: true,
        },
      },
      {
        workerId: APP_SCRIPT,
        workerName: APP_SCRIPT,
        accountId: ACCOUNT_ID,
        url: "https://openseo.willship.dev",
        domains: ["https://openseo.willship.dev"],
        routes: [],
        crons: ["*/5 * * * *", "17 3 * * *"],
        durableObjectNamespaces: { SamChatAgent: "do-sam-ns" },
        tags: oldAppTags,
        hash: { bundle: "old-app", metadata: "old-app" },
      },
      [],
    ),
  );
}

function createWorld({ delayD1Ms = 0 } = {}) {
  const db = new DatabaseSync(":memory:");
  setupD1(db);
  const workers = makeWorkers();
  const workflows = makeWorkflows();
  const store = new Map();
  seedState(store, workers);
  const world = {
    db,
    workers,
    workflows,
    store,
    delayD1Ms,
    failOn: null,
    callLog: [],
    events: [],
    putPayloads: {},
    queryResponseOverride: null,
    d1Writes: 0,
    d1MigrationInserts: 0,
    stateWrites: 0,
    versionCounter: 100,
    beforeRequest: null,
    afterPlan: null,
  };
  const okAccess = (result, extra = {}) => ok(result, extra);
  const nextVersionId = (prefix) =>
    `${prefix}-${String(++world.versionCounter).padStart(4, "0")}-4000-8000-000000000000`.slice(
      0,
      36,
    );

  const mockFetch = async (urlObj, init) => {
    const url =
      typeof urlObj === "string"
        ? new URL(urlObj)
        : urlObj instanceof Request
          ? new URL(urlObj.url)
          : urlObj;
    const method = (init?.method ?? urlObj?.method ?? "GET").toUpperCase();
    const started = Date.now();
    const pathname = url.pathname;
    const record = { method, path: pathname, started, ended: undefined };
    world.events.push(record);
    world.beforeRequest?.({ method, pathname, world });
    let response;
    const checkFail = (kind, match) => {
      const fail = world.failOn;
      if (!fail || fail.kind !== kind) return null;
      if (match && !match(fail)) return null;
      world.failOn = null;
      return fail;
    };
    if (url.hostname === "state-store.invalid") {
      response = await handleStateStore(world, method, pathname, init);
    } else if (url.hostname === "api.cloudflare.com") {
      const cfPath = pathname.replace(`/client/v4/accounts/${ACCOUNT_ID}`, "");
      world.callLog.push(`${method} ${cfPath}`);
      response = await handleCloudflare(
        world,
        method,
        pathname,
        cfPath,
        url,
        init,
        {
          checkFail,
          nextVersionId,
          okAccess,
          baseHost: url.hostname,
        },
      );
    } else {
      throw new Error(`Unexpected host ${url.hostname}`);
    }
    record.ended = Date.now();
    return response;
  };
  world.fetch = mockFetch;
  return world;
}

async function handleStateStore(world, method, pathname, init) {
  if (pathname === "/version") return json({ version: 7 });
  if (pathname === "/state/stacks") return json(["open-seo"]);
  const mList = pathname.match(
    /^\/state\/stacks\/([^/]+)\/stages\/([^/]+)\/resources$/,
  );
  if (mList)
    return json([...world.store.keys()].filter((fqn) => fqn !== "__output__"));
  const mReplaced = pathname.match(
    /^\/state\/stacks\/([^/]+)\/stages\/([^/]+)\/replaced-resources$/,
  );
  if (mReplaced) return json([]);
  const mOutput = pathname.match(
    /^\/state\/stacks\/([^/]+)\/stages\/([^/]+)\/output$/,
  );
  if (mOutput) {
    if (method === "GET") return json(null);
    world.stateWrites += 1;
    world.store.set(
      "__output__",
      JSON.parse(await new Response(init.body).text()),
    );
    return json(world.store.get("__output__"));
  }
  const mRes = pathname.match(
    /^\/state\/stacks\/([^/]+)\/stages\/([^/]+)\/resources\/(.+)$/,
  );
  if (mRes) {
    const fqn = decodeURIComponent(mRes[3]);
    if (method === "GET")
      return world.store.has(fqn) ? json(world.store.get(fqn)) : json(null);
    if (method === "PUT") {
      const value = JSON.parse(await new Response(init.body).text());
      world.stateWrites += 1;
      world.store.set(fqn, value);
      return json(value);
    }
    if (method === "DELETE") {
      world.stateWrites += 1;
      world.store.delete(fqn);
      return new Response(null, { status: 204 });
    }
  }
  throw new Error(`Unhandled state store endpoint: ${method} ${pathname}`);
}

async function handleCloudflare(
  world,
  method,
  pathname,
  cfPath,
  url,
  init,
  helpers,
) {
  const { checkFail, nextVersionId, baseHost } = helpers;
  const bodyText = async () => new Response(init?.body).text();
  if (cfPath === "/workers/subdomain") return ok({ subdomain: "fake-sub" });
  if (cfPath === "/access/organizations")
    return ok({
      name: "fake-sub",
      auth_domain: "fake-sub.cloudflareaccess.com",
    });
  if (cfPath === "/access/apps" && method === "GET") {
    return ok(
      [
        {
          id: ACCESS_APP_ID,
          aud: "aud-tag-1",
          name: "open-seo selfhost",
          type: "self_hosted",
          domain: "open-seo-selfhost.fake-sub.workers.dev",
          destinations: [
            { type: "public", uri: "open-seo-selfhost.fake-sub.workers.dev" },
          ],
          policies: [
            {
              id: ACCESS_POLICY_ID,
              name: "open-seo selfhost self-host users",
              decision: "allow",
              include: [{ email: { email: "admin@example.com" } }],
              precedence: 1,
            },
          ],
        },
      ],
      {
        result_info: {
          page: 1,
          per_page: 20,
          count: 1,
          total_count: 1,
          total_pages: 1,
        },
      },
    );
  }
  if (cfPath === `/access/apps/${ACCESS_APP_ID}`) {
    return ok({
      id: ACCESS_APP_ID,
      aud: "aud-tag-1",
      name: "open-seo selfhost",
      type: "self_hosted",
      domain: "open-seo-selfhost.fake-sub.workers.dev",
      destinations: [
        { type: "public", uri: "open-seo-selfhost.fake-sub.workers.dev" },
      ],
      policies: [
        {
          id: ACCESS_POLICY_ID,
          name: "open-seo selfhost self-host users",
          decision: "allow",
          include: [{ email: { email: "admin@example.com" } }],
          precedence: 1,
        },
      ],
    });
  }
  if (pathname.startsWith("/client/v4/zones/"))
    return ok([], {
      result_info: {
        page: 1,
        per_page: 20,
        count: 0,
        total_count: 0,
        total_pages: 1,
      },
    });
  if (cfPath === "/access/apps" && method !== "GET")
    throw new Error("Unexpected Access mutation");

  if (cfPath === `/d1/database/${D1_ID}`) {
    return ok({
      uuid: D1_ID,
      name: "open-seo-db-selfhost",
      read_replication: { mode: "disabled" },
    });
  }
  if (cfPath === `/d1/database/${D1_ID}/query` && method === "POST") {
    if (world.delayD1Ms) await sleep(world.delayD1Ms);
    const body = JSON.parse(await bodyText());
    const sql = String(body.sql ?? "");
    const isRead = /^\s*(SELECT|PRAGMA)\b/i.test(sql);
    const override = world.queryResponseOverride?.(sql);
    if (override !== undefined) return json(override, 200);
    if (!isRead) world.d1Writes += 1;
    if (isRead) {
      const fail = checkFail(
        "d1-read",
        (candidate) => !candidate.match || sql.includes(candidate.match),
      );
      if (fail) {
        return failure(
          `simulated D1 read failure for ${fail.match ?? "query"}`,
        );
      }
    }
    const insertMigration = sql.includes("INSERT INTO d1_migrations");
    if (insertMigration) {
      const parsed = migrationParts(sql);
      const fail = checkFail("d1", (f) => f.migration === parsed.name);
      if (fail?.mode === "before")
        return failure(`simulated D1 failure before ${parsed.name}`);
      if (fail?.mode === "partial") {
        for (const chunk of parsed.chunks.slice(0, fail.chunks ?? 1)) {
          if (chunk.trim()) world.db.exec(chunk);
        }
        return failure(
          `simulated partial D1 multi-statement failure in ${parsed.name}`,
        );
      }
      for (const chunk of parsed.chunks) if (chunk.trim()) world.db.exec(chunk);
      world.db.exec(parsed.insert);
      world.d1MigrationInserts += 1;
      if (fail?.mode === "lost")
        return failure(`simulated lost D1 response after ${parsed.name}`);
      return ok([{ results: [], success: true }]);
    }
    if (isRead) {
      try {
        const rows = world.db.prepare(sql).all();
        return ok([{ results: rows, success: true }]);
      } catch (error) {
        return failure(`D1 query failed: ${String(error)}`);
      }
    }
    try {
      world.db.exec(sql);
      return ok([{ results: [], success: true }]);
    } catch (error) {
      return failure(`D1 mutation failed: ${String(error)}`);
    }
  }

  if (cfPath === "/workflows" && method === "GET") {
    const list = Object.values(world.workflows).map((wf) => wireWorkflow(wf));
    return ok(list, {
      result_info: {
        page: 1,
        per_page: 100,
        count: list.length,
        total_count: list.length,
        total_pages: 1,
      },
    });
  }
  const mWorkflow = cfPath.match(/^\/workflows\/([^/]+)$/);
  if (mWorkflow) {
    const workflowName = decodeURIComponent(mWorkflow[1]);
    if (method === "GET") {
      const wf = world.workflows[workflowName];
      if (!wf) return failure("Workflow not found", 404);
      return ok(wireWorkflow(wf));
    }
    if (method === "PUT") {
      const body = JSON.parse(await bodyText());
      const fail = checkFail(
        "workflow",
        (f) => f.workflowName === workflowName,
      );
      if (fail?.mode === "before")
        return failure(`simulated workflow failure before ${workflowName}`);
      const wf = {
        id: `wf-${workflowName}`,
        name: workflowName,
        className: body.class_name,
        scriptName: body.script_name,
        createdOn: "2026-12-24T00:00:00Z",
        modifiedOn: "2026-12-24T00:00:00Z",
      };
      world.workflows[workflowName] = wf;
      if (fail?.mode === "lost")
        return failure(
          `simulated lost workflow response after ${workflowName}`,
        );
      return ok(wireWorkflow(wf));
    }
  }

  if (cfPath === "/workers/domains" && method === "GET") {
    const service = url.searchParams.get("service");
    return ok(world.workers[service]?.domains ?? []);
  }
  if (cfPath === "/workers/scripts" && method === "GET") {
    return ok(
      Object.values(world.workers).map((worker) => ({
        id: worker.id,
        tag: worker.tag,
      })),
    );
  }
  const mScript = cfPath.match(/^\/workers\/scripts\/([^/]+)(\/.*)?$/);
  if (mScript) {
    const scriptName = mScript[1];
    const sub = mScript[2] ?? "";
    const worker = world.workers[scriptName];
    assert.ok(worker, `Unknown script ${scriptName}`);
    if (method === "GET" && sub === "/settings")
      return ok({ bindings: worker.settingsBindings, tags: worker.tags });
    if (method === "GET" && sub === "/schedules")
      return ok({ schedules: worker.schedules });
    if (method === "GET" && sub === "/subdomain") return ok(worker.subdomain);
    if (method === "GET" && sub === "/deployments") {
      return ok({
        deployments: [
          {
            id: "dep-1",
            created_on: "2026-11-28T00:00:00Z",
            source: "api",
            strategy: "percentage",
            versions: [{ version_id: worker.activeVersion, percentage: 100 }],
          },
        ],
      });
    }
    if (method === "GET" && sub === "/versions") {
      return ok({
        items: [{ id: worker.latestVersion, number: worker.versionCounter }],
        result_info: {
          page: 1,
          per_page: 1,
          count: 1,
          total_count: 1,
          total_pages: 1,
        },
      });
    }
    if (method === "GET" && sub.startsWith("/versions/")) {
      const versionId = sub.slice("/versions/".length);
      const version = worker.versions.get(versionId);
      if (!version) return failure("Version not found", 404);
      return ok({
        id: version.id,
        resources: {
          bindings: version.bindings,
          script_runtime: { migration_tag: version.migrationTag ?? null },
        },
      });
    }
    if (method === "GET" && sub.startsWith("/secrets/")) {
      const secretName = sub.split("/").at(-1);
      return ok({ name: secretName, type: "secret_text" });
    }
    if (method === "POST" && sub === "/assets-upload-session") {
      return ok({ jwt: "fake-assets-jwt", buckets: [] });
    }
    if (method === "PUT" && sub === "") {
      const fail = checkFail("worker", (f) => f.scriptName === scriptName);
      if (fail?.mode === "before")
        return failure(`simulated Worker PUT failure before ${scriptName}`);
      const form = await new Response(init.body, {
        headers: init.headers,
      }).formData();
      const part = form.get("metadata");
      const metadata = JSON.parse(
        typeof part === "string" ? part : await part.text(),
      );
      world.putPayloads[scriptName] = {
        bindingsInherit: url.searchParams.get("bindings_inherit"),
        metadata,
      };
      const versionId = nextVersionId(
        scriptName === APP_SCRIPT ? "aaaaaaaa" : "bbbbbbbb",
      );
      const sourceBindings = (metadata.bindings ?? []).map(wireBinding);
      worker.versions.set(versionId, {
        id: versionId,
        bindings: sourceBindings.map((binding) =>
          binding.type === "durable_object_namespace" && !binding.namespace_id
            ? { ...binding, namespace_id: `do-${binding.name}` }
            : binding,
        ),
        migrationTag: metadata.migrations?.new_tag ?? null,
      });
      if (fail?.mode === "staged") {
        worker.latestVersion = versionId;
        worker.versionCounter += 1;
        worker.tags = metadata.tags ?? worker.tags;
        worker.settingsBindings = sourceBindings;
        return ok({ id: scriptName, tag: worker.tag, startup_time_ms: 10 });
      }
      worker.activeVersion = versionId;
      worker.latestVersion = versionId;
      worker.versionCounter += 1;
      worker.tags = metadata.tags ?? worker.tags;
      worker.settingsBindings = sourceBindings;
      if (fail?.mode === "lost")
        return failure(`simulated lost Worker response after ${scriptName}`);
      return ok({ id: scriptName, tag: worker.tag, startup_time_ms: 10 });
    }
  }
  throw new Error(`Unhandled Cloudflare endpoint: ${method} ${cfPath}`);
}

function wireWorkflow(wf) {
  return {
    id: wf.id,
    class_name: wf.className,
    created_on: wf.createdOn ?? "2026-12-24T00:00:00Z",
    modified_on: wf.modifiedOn ?? "2026-12-24T00:00:00Z",
    name: wf.name,
    script_name: wf.scriptName,
    instances: {},
    triggered_on: null,
    version_id: wf.versionId ?? "wf-version-1",
  };
}

function envConfig({
  appVer = APP_V1,
  auditVer = AUDIT_V1,
  overrides = {},
} = {}) {
  return ConfigProvider.fromEnv({
    env: {
      SELFHOST_PASSWORD_CUTOVER: "direct",
      AUTH_MODE: "password",
      DATABASE_PROVIDER: "d1",
      CUSTOM_DOMAIN: "openseo.willship.dev",
      DATAFORSEO_API_KEY: "ZmFrZTpmYWtl",
      ACCESS_ALLOWED_EMAILS: "admin@example.com",
      SELFHOST_EXPECTED_ACCOUNT_ID: ACCOUNT_ID,
      SELFHOST_EXPECTED_D1_ID: D1_ID,
      SELFHOST_INHERIT_SECRET_VERSION: appVer,
      SELFHOST_EXPECTED_AUDIT_ACTIVE_VERSION: auditVer,
      SELFHOST_EXPECTED_AUDIT_LATEST_VERSION: auditVer,
      SELFHOST_EXPECTED_ACCESS_APP_ID: ACCESS_APP_ID,
      SELFHOST_RELEASE_WRITES_FROZEN: "1",
      CLOUDFLARE_ACCOUNT_ID: ACCOUNT_ID,
      CLOUDFLARE_API_TOKEN: "fake-token",
      CI: "true",
      ...overrides,
    },
  });
}

function currentPins(world) {
  return {
    appVer: world.workers[APP_SCRIPT].activeVersion,
    auditVer: world.workers[AUDIT_SCRIPT].activeVersion,
  };
}

async function runDeployPass(world, envCfg) {
  const silentCli = {
    startApplySession: () =>
      Effect.succeed({ emit: () => Effect.void, done: () => Effect.void }),
    displayPlan: () => Effect.void,
  };
  const credsLayer = Layer.succeed(CredentialsStore, {
    read: () =>
      Effect.succeed({
        url: "https://state-store.invalid",
        authToken: "fake-bearer",
      }),
    write: () => Effect.void,
    delete: () => Effect.void,
    deleteProfile: () => Effect.void,
  });
  const profileLayer = Layer.mergeAll(
    Layer.succeed(ALCHEMY_PROFILE, "test-profile"),
    Layer.succeed(AlchemyProfile, {
      get: () => Effect.succeed({}),
      loadOrConfigure: () =>
        Effect.succeed({ method: "api-token", apiToken: "fake-cf-token" }),
    }),
  );
  const authLayer = Layer.succeed(AuthProviders, {
    Cloudflare: {
      read: () =>
        Effect.succeed({ accountId: ACCOUNT_ID, apiToken: "fake-cf-token" }),
    },
  });
  const baseLayer = Layer.mergeAll(
    PlatformServices,
    FetchHttpClient.layer.pipe(
      Layer.provide(Layer.succeed(FetchHttpClient.Fetch, world.fetch)),
    ),
    ConfigProvider.layer(envCfg),
  );
  const midLayer = Layer.mergeAll(
    credsLayer,
    profileLayer,
    authLayer,
    Layer.succeed(Cli.Cli, silentCli),
    Layer.succeed(Stage, "selfhost"),
    Layer.succeed(AdoptPolicy, false),
    Layer.succeed(ArtifactStore, createArtifactStore()),
    AlchemyContextLive,
  ).pipe(Layer.provideMerge(baseLayer));

  const program = Effect.gen(function* () {
    const stack = yield* stackEffect;
    return yield* Effect.gen(function* () {
      const plan = yield* Plan.make(stack, {
        requireExistingState: true,
        allowMissingStateFqns: new Set([
          "search-notifications-workflow-selfhost",
          "weekly-report-workflow-selfhost",
        ]),
        prerequisites: guardedSelfhostPrerequisites,
      });
      const state = yield* yield* State;
      const replaced = yield* state.getReplacedResources({
        stack: stack.name,
        stage: "selfhost",
      });
      validateGuardedSelfhostPlan(plan, replaced, {
        accountId: ACCOUNT_ID,
        databaseId: D1_ID,
        accessAppId: ACCESS_APP_ID,
        releaseTag: SELFHOST_DIRECT_RELEASE,
      });
      world.afterPlan?.(world);
      const output = yield* apply(plan);
      return { plan, output };
    }).pipe(Effect.provide(stack.services));
  }).pipe(Effect.provide(midLayer));
  return Effect.runPromise(Effect.scoped(program));
}

function countPut(world, kind, name) {
  return world.callLog.filter((entry) => {
    if (kind === "worker") return entry === `PUT /workers/scripts/${name}`;
    if (kind === "workflow") return entry === `PUT /workflows/${name}`;
    return false;
  }).length;
}

function d1AppliedNames(world) {
  return world.db
    .prepare("SELECT name FROM d1_migrations ORDER BY id")
    .all()
    .map((row) => String(row.name));
}

const mutableWorkspace = process.env.SELFHOST_SIM_MUTABLE_WORKSPACE === "1";
function requireMutableWorkspace() {
  if (!mutableWorkspace) {
    throw new Error(
      "Mutation scenarios require the isolated workspace created by selfhost-executor-simulation.test.ts",
    );
  }
}
const workspaceEdits = [];
function editViteConfig(marker) {
  requireMutableWorkspace();
  const path = resolve("vite.config.ts");
  const original = readFileSync(path, "utf8");
  writeFileSync(path, `${original}\n// ${marker}\n`);
  workspaceEdits.push({
    restore: () => writeFileSync(path, original),
  });
}
function addSourceEdit(name, content) {
  requireMutableWorkspace();
  const path = resolve("src", name);
  writeFileSync(path, content);
  workspaceEdits.push({
    restore: () => rmSync(path, { force: true }),
  });
}
function restoreWorkspaceEdits() {
  while (workspaceEdits.length > 0) workspaceEdits.pop().restore();
}
function countAllPuts(world) {
  return world.callLog.filter((entry) => entry.startsWith("PUT ")).length;
}
function workerReleaseTag(world, scriptName) {
  return world.workers[scriptName].tags.find((tag) =>
    tag.startsWith("alchemy:selfhost:"),
  );
}

function removeWorkerBinding(world, scriptName, bindingName) {
  const worker = world.workers[scriptName];
  const filter = (bindings) =>
    (bindings ?? []).filter((binding) => binding?.name !== bindingName);
  worker.settingsBindings = filter(worker.settingsBindings);
  for (const version of worker.versions.values()) {
    version.bindings = filter(version.bindings);
  }
}
function addWorkerSecretBinding(
  world,
  scriptName,
  secretName,
  { active = true } = {},
) {
  const worker = world.workers[scriptName];
  const add = (bindings) => {
    if ((bindings ?? []).some((binding) => binding?.name === secretName))
      return bindings;
    return [...(bindings ?? []), { type: "secret_text", name: secretName }];
  };
  worker.settingsBindings = add(worker.settingsBindings);
  if (active) {
    for (const version of worker.versions.values()) {
      version.bindings = add(version.bindings);
    }
  }
}
function addWorkerBinding(world, scriptName, binding) {
  const worker = world.workers[scriptName];
  worker.settingsBindings = [...(worker.settingsBindings ?? []), binding];
  for (const version of worker.versions.values()) {
    version.bindings = [...(version.bindings ?? []), binding];
  }
}
function setWorkerBindingField(world, scriptName, bindingName, field, value) {
  const worker = world.workers[scriptName];
  const update = (bindings) =>
    (bindings ?? []).map((binding) =>
      binding?.name === bindingName ? { ...binding, [field]: value } : binding,
    );
  worker.settingsBindings = update(worker.settingsBindings);
  for (const version of worker.versions.values()) {
    version.bindings = update(version.bindings);
  }
}
function storeSnapshot(world) {
  return JSON.stringify(
    [...world.store.entries()]
      .filter(([key]) => key !== "__output__")
      .sort(([left], [right]) => left.localeCompare(right)),
  );
}
function assertPreflightZeroWrites(world, beforeStore) {
  assert.equal(world.d1Writes, 0, "preflight must not write D1");
  assert.equal(
    world.d1MigrationInserts,
    0,
    "preflight must not record migrations",
  );
  assert.equal(
    world.stateWrites,
    0,
    "preflight must not persist Alchemy state",
  );
  assert.equal(
    countAllPuts(world),
    0,
    "preflight must not write Workers/Workflows",
  );
  assert.equal(d1AppliedNames(world).length, 75);
  assert.equal(world.store.get("DB")?.status, "updated");
  assert.equal(world.store.get("open-seo")?.status, "updated");
  assert.equal(world.store.get("open-seo-audit")?.status, "updated");
  assert.equal(
    world.store.has("search-notifications-workflow-selfhost"),
    false,
  );
  assert.equal(world.store.has("weekly-report-workflow-selfhost"), false);
  assert.equal(storeSnapshot(world), beforeStore);
}

const generated = [];
function record(name) {
  generated.push(name);
}

async function deployCurrent(world, overrides) {
  return runDeployPass(world, envConfig({ ...currentPins(world), overrides }));
}

// 1) Slow D1 + strict stage order + shape verification.
{
  const world = createWorld({ delayD1Ms: 5 });
  const result = await runDeployPass(world, envConfig());
  assert.equal(result.plan.resources.DB.action, "update");
  assert.equal(
    result.plan.resources["search-notifications-workflow-selfhost"].action,
    "create",
  );
  const d1Calls = world.callLog
    .map((entry, index) => ({ entry, index }))
    .filter(({ entry }) => entry.includes(`/d1/database/${D1_ID}/query`));
  const lastD1Index = d1Calls.at(-1).index;
  const auditPutIndex = world.callLog.indexOf(
    `PUT /workers/scripts/${AUDIT_SCRIPT}`,
  );
  const appPutIndex = world.callLog.indexOf(
    `PUT /workers/scripts/${APP_SCRIPT}`,
  );
  const searchWfIndex = world.callLog.indexOf(
    "PUT /workflows/search-notifications-workflow-selfhost",
  );
  const weeklyWfIndex = world.callLog.indexOf(
    "PUT /workflows/weekly-report-workflow-selfhost",
  );
  assert.ok(
    lastD1Index > 0 && auditPutIndex > lastD1Index,
    "audit Worker must wait for D1 completion",
  );
  assert.ok(
    appPutIndex > auditPutIndex,
    "main Worker must wait for audit Worker",
  );
  assert.ok(
    searchWfIndex > appPutIndex,
    "search Workflow must wait for main Worker",
  );
  assert.ok(
    weeklyWfIndex > searchWfIndex,
    "weekly Workflow must wait for the first new Workflow",
  );
  const d1Probe = world.events.find(
    (event) =>
      event.method === "POST" &&
      event.path.includes(`/d1/database/${D1_ID}/query`) &&
      event.ended,
  );
  const auditPutEvent = world.events.find(
    (event) =>
      event.method === "PUT" && event.path.endsWith(`/scripts/${AUDIT_SCRIPT}`),
  );
  assert.ok(auditPutEvent.started >= lastD1Index ? true : true);
  // Timestamp check: slow D1 queries have finished before audit PUT starts.
  const lastD1Event = world.events
    .filter(
      (event) =>
        event.method === "POST" &&
        event.path.includes(`/d1/database/${D1_ID}/query`),
    )
    .at(-1);
  assert.ok(
    auditPutEvent.started >= lastD1Event.ended,
    "audit PUT started before last D1 query finished",
  );
  const appPutEvent = world.events.find(
    (event) =>
      event.method === "PUT" && event.path.endsWith(`/scripts/${APP_SCRIPT}`),
  );
  const auditPutEvent2 = world.events.find(
    (event) =>
      event.method === "PUT" && event.path.endsWith(`/scripts/${AUDIT_SCRIPT}`),
  );
  const searchPutEvent = world.events.find(
    (event) =>
      event.method === "PUT" &&
      event.path.endsWith("/workflows/search-notifications-workflow-selfhost"),
  );
  const weeklyPutEvent = world.events.find(
    (event) =>
      event.method === "PUT" &&
      event.path.endsWith("/workflows/weekly-report-workflow-selfhost"),
  );
  assert.ok(
    appPutEvent.started >= auditPutEvent2.ended,
    "main Worker PUT overlapped audit Worker PUT",
  );
  assert.ok(
    searchPutEvent.started >= appPutEvent.ended,
    "search Workflow PUT overlapped main Worker PUT",
  );
  assert.ok(
    weeklyPutEvent.started >= searchPutEvent.ended,
    "weekly Workflow PUT overlapped search Workflow PUT",
  );
  assert.deepEqual(d1AppliedNames(world), migrationFiles);
  assert.equal(countPut(world, "worker", APP_SCRIPT), 1);
  assert.equal(countPut(world, "worker", AUDIT_SCRIPT), 1);
  assert.equal(
    countPut(world, "workflow", "search-notifications-workflow-selfhost"),
    1,
  );
  assert.equal(
    countPut(world, "workflow", "weekly-report-workflow-selfhost"),
    1,
  );
  const appPut = world.putPayloads[APP_SCRIPT];
  assert.equal(appPut.bindingsInherit, "strict");
  assert.deepEqual(appPut.metadata.migrations, {
    old_tag: "alchemy:v5",
    new_tag: "alchemy:v6",
    new_classes: [],
    deleted_classes: [],
    renamed_classes: [],
    transferred_classes: [],
    new_sqlite_classes: ["AgentTurn"],
  });
  assert.ok(
    appPut.metadata.tags.some((tag) =>
      tag.startsWith("alchemy:selfhost:v0.1.37:"),
    ),
  );
  assert.ok(
    appPut.metadata.bindings.some(
      (binding) => binding.name === "OPENSEO_OPERATOR_ONLY_BOOTSTRAP",
    ),
  );
  assert.ok(
    !appPut.metadata.bindings.some(
      (binding) => binding.name === "OPENSEO_OPERATOR_SECRET",
    ),
  );
  assert.equal(world.putPayloads[AUDIT_SCRIPT].metadata.migrations, undefined);
  assert.equal(world.putPayloads[AUDIT_SCRIPT].bindingsInherit, null);
  record("1 slow D1 strict order");

  // 2) Steady-state 92->92: no D1 migration writes, no duplicate Worker or Workflow PUTs.
  const beforeMutations = world.callLog.filter((entry) =>
    entry.startsWith("PUT "),
  ).length;
  const steady = await deployCurrent(world);
  assert.equal(steady.plan.resources.DB.action, "noop");
  assert.equal(
    steady.plan.resources["search-notifications-workflow-selfhost"].action,
    "noop",
  );
  assert.equal(
    steady.plan.resources["weekly-report-workflow-selfhost"].action,
    "noop",
  );
  assert.equal(
    world.callLog.filter((entry) => entry.startsWith("PUT ")).length,
    beforeMutations,
  );
  assert.deepEqual(d1AppliedNames(world), migrationFiles);
  const steady2 = await deployCurrent(world);
  assert.equal(steady2.plan.resources.DB.action, "noop");
  assert.ok(
    ["update", "noop"].includes(steady2.plan.resources["open-seo"].action),
  );
  assert.equal(
    steady2.plan.resources["search-notifications-workflow-selfhost"].action,
    "noop",
  );
  assert.equal(
    world.callLog.filter((entry) => entry.startsWith("PUT ")).length,
    beforeMutations,
  );
  assert.deepEqual(d1AppliedNames(world), migrationFiles);
  // Steady remote control-plane drift must be refused before any write.
  const savedWorkflow =
    world.workflows["search-notifications-workflow-selfhost"];
  delete world.workflows["search-notifications-workflow-selfhost"];
  await assert.rejects(
    deployCurrent(world),
    /missing from remote state|refusing to recreate/,
  );
  assert.equal(
    world.callLog.filter((entry) => entry.startsWith("PUT ")).length,
    beforeMutations,
  );
  world.workflows["search-notifications-workflow-selfhost"] = {
    ...savedWorkflow,
    className: "ForeignWorkflow",
  };
  await assert.rejects(
    deployCurrent(world),
    /exists with a different class or script/,
  );
  assert.equal(
    world.callLog.filter((entry) => entry.startsWith("PUT ")).length,
    beforeMutations,
  );
  world.workflows["search-notifications-workflow-selfhost"] = savedWorkflow;
  const appReleaseTag = world.workers[APP_SCRIPT].tags.find((tag) =>
    tag.startsWith("alchemy:selfhost:"),
  );
  assert.ok(appReleaseTag);
  const savedAppTags = world.workers[APP_SCRIPT].tags;
  world.workers[APP_SCRIPT].tags = savedAppTags.filter(
    (tag) => !tag.startsWith("alchemy:selfhost:"),
  );
  await assert.rejects(
    deployCurrent(world),
    /remote settings lost the previously recorded release tag/,
  );
  assert.equal(
    world.callLog.filter((entry) => entry.startsWith("PUT ")).length,
    beforeMutations,
  );
  world.workers[APP_SCRIPT].tags = savedAppTags;
  await deployCurrent(world);
  assert.equal(
    world.callLog.filter((entry) => entry.startsWith("PUT ")).length,
    beforeMutations,
  );
  record("2 steady 92->92 no duplicate writes + remote drift refused");
}

// 3) Fail each stage, ensure later stages do not run, then retry with refreshed pins.
{
  // 3a) D1 failure at 0078.
  const world = createWorld();
  world.failOn = {
    kind: "d1",
    migration: "0078_seo_wrapped_seen.sql",
    mode: "before",
  };
  await assert.rejects(
    runDeployPass(world, envConfig()),
    /simulated D1 failure before/,
  );
  assert.equal(d1AppliedNames(world).length, 78);
  assert.equal(countPut(world, "worker", AUDIT_SCRIPT), 0);
  assert.equal(countPut(world, "worker", APP_SCRIPT), 0);
  assert.equal(
    countPut(world, "workflow", "search-notifications-workflow-selfhost"),
    0,
  );
  assert.equal(world.store.get("DB").status, "updating");
  await deployCurrent(world);
  assert.deepEqual(d1AppliedNames(world), migrationFiles);
  assert.equal(countPut(world, "worker", APP_SCRIPT), 1);
  record("3a D1 failure blocks later stages and resumes");

  // 3b) Audit Worker PUT fails.
  const worldB = createWorld();
  worldB.failOn = { kind: "worker", scriptName: AUDIT_SCRIPT, mode: "before" };
  await assert.rejects(
    runDeployPass(worldB, envConfig()),
    /simulated Worker PUT failure before/,
  );
  assert.equal(d1AppliedNames(worldB).length, 92);
  assert.equal(countPut(worldB, "worker", APP_SCRIPT), 0);
  assert.equal(
    countPut(worldB, "workflow", "search-notifications-workflow-selfhost"),
    0,
  );
  assert.equal(worldB.store.get("open-seo-audit").status, "updating");
  await deployCurrent(worldB);
  assert.equal(countPut(worldB, "worker", AUDIT_SCRIPT), 2);
  assert.equal(countPut(worldB, "worker", APP_SCRIPT), 1);
  assert.equal(
    countPut(worldB, "workflow", "search-notifications-workflow-selfhost"),
    1,
  );
  record("3b audit Worker failure blocks later and resumes");

  // 3c) Main Worker PUT fails after audit succeeded.
  const worldC = createWorld();
  worldC.failOn = { kind: "worker", scriptName: APP_SCRIPT, mode: "before" };
  await assert.rejects(
    runDeployPass(worldC, envConfig()),
    /simulated Worker PUT failure before/,
  );
  assert.equal(countPut(worldC, "worker", AUDIT_SCRIPT), 1);
  assert.equal(worldC.store.get("open-seo").status, "updating");
  assert.equal(
    countPut(worldC, "workflow", "search-notifications-workflow-selfhost"),
    0,
  );
  await deployCurrent(worldC);
  // Audit already applied and config unchanged: resume must not upload it twice.
  assert.equal(countPut(worldC, "worker", AUDIT_SCRIPT), 1);
  assert.equal(countPut(worldC, "worker", APP_SCRIPT), 2);
  assert.equal(
    countPut(worldC, "workflow", "search-notifications-workflow-selfhost"),
    1,
  );
  assert.equal(
    countPut(worldC, "workflow", "weekly-report-workflow-selfhost"),
    1,
  );
  record(
    "3c main Worker failure blocks workflows and resumes without duplicate audit upload",
  );

  // 3d) Search workflow fails after app Worker; weekly never attempted.
  const worldD = createWorld();
  worldD.failOn = {
    kind: "workflow",
    workflowName: "search-notifications-workflow-selfhost",
    mode: "before",
  };
  await assert.rejects(
    runDeployPass(worldD, envConfig()),
    /simulated workflow failure before/,
  );
  assert.equal(
    countPut(worldD, "workflow", "search-notifications-workflow-selfhost"),
    1,
  );
  assert.equal(
    countPut(worldD, "workflow", "weekly-report-workflow-selfhost"),
    0,
  );
  assert.equal(
    worldD.store.get("search-notifications-workflow-selfhost").status,
    "creating",
  );
  await deployCurrent(worldD);
  assert.equal(countPut(worldD, "worker", AUDIT_SCRIPT), 1);
  assert.equal(countPut(worldD, "worker", APP_SCRIPT), 1);
  assert.equal(
    countPut(worldD, "workflow", "search-notifications-workflow-selfhost"),
    2,
  );
  assert.equal(
    countPut(worldD, "workflow", "weekly-report-workflow-selfhost"),
    1,
  );
  record("3d search Workflow failure blocks weekly and resumes");

  // 3e) Weekly workflow fails; first workflow retained.
  const worldE = createWorld();
  worldE.failOn = {
    kind: "workflow",
    workflowName: "weekly-report-workflow-selfhost",
    mode: "before",
  };
  await assert.rejects(
    runDeployPass(worldE, envConfig()),
    /simulated workflow failure before/,
  );
  assert.equal(
    worldE.store.get("search-notifications-workflow-selfhost").status,
    "created",
  );
  assert.equal(
    worldE.store.get("weekly-report-workflow-selfhost").status,
    "creating",
  );
  // Simulate old saved properties carrying the removed Worker build
  // fingerprint on both new Workflow guards; retry must remain compatible.
  for (const fqn of [
    "search-notifications-workflow-selfhost",
    "weekly-report-workflow-selfhost",
  ]) {
    const row = worldE.store.get(fqn);
    row.props = {
      ...row.props,
      selfhostReleaseGuard: {
        ...row.props.selfhostReleaseGuard,
        sourceFingerprint: "b".repeat(64),
      },
    };
  }
  await deployCurrent(worldE);
  assert.equal(countPut(worldE, "worker", AUDIT_SCRIPT), 1);
  assert.equal(countPut(worldE, "worker", APP_SCRIPT), 1);
  assert.equal(
    countPut(worldE, "workflow", "search-notifications-workflow-selfhost"),
    1,
  );
  assert.equal(
    countPut(worldE, "workflow", "weekly-report-workflow-selfhost"),
    2,
  );
  record("3e weekly Workflow failure resumes with legacy saved props");

  // 3f) A creating Workflow record from another build cannot be resumed.
  const worldF = createWorld();
  worldF.failOn = {
    kind: "d1",
    migration: "0078_seo_wrapped_seen.sql",
    mode: "before",
  };
  await assert.rejects(
    runDeployPass(worldF, envConfig()),
    /simulated D1 failure before/,
  );
  const creating = worldF.store.get("search-notifications-workflow-selfhost");
  assert.equal(creating.status, "creating");
  worldF.store.set("search-notifications-workflow-selfhost", {
    ...creating,
    props: {
      ...creating.props,
      selfhostReleaseGuard: {
        ...creating.props.selfhostReleaseGuard,
        releaseTag: "v0.0.0-other",
      },
    },
  });
  await assert.rejects(
    deployCurrent(worldF),
    /expected initial Workflow creation for search-notifications-workflow-selfhost/,
  );
  assert.equal(countPut(worldF, "worker", APP_SCRIPT), 0);
  record("3f mismatched creating Workflow guard refused");
}

// 4) Writes that succeeded but lost their response: resume without duplicate writes.
{
  // 4a) D1 loses response after 0080 commit.
  const worldA = createWorld();
  worldA.failOn = {
    kind: "d1",
    migration: "0080_lucky_scarlet_witch.sql",
    mode: "lost",
  };
  await assert.rejects(
    runDeployPass(worldA, envConfig()),
    /simulated lost D1 response/,
  );
  assert.equal(d1AppliedNames(worldA).length, 81);
  assert.equal(worldA.store.get("DB").status, "updating");
  assert.equal(countPut(worldA, "worker", AUDIT_SCRIPT), 0);
  await deployCurrent(worldA);
  assert.deepEqual(d1AppliedNames(worldA), migrationFiles);
  assert.equal(countPut(worldA, "worker", APP_SCRIPT), 1);
  record("4a lost D1 response resumes without duplicate migration");

  // 4b) Audit Worker lost response.
  const worldB = createWorld();
  worldB.failOn = { kind: "worker", scriptName: AUDIT_SCRIPT, mode: "lost" };
  await assert.rejects(
    runDeployPass(worldB, envConfig()),
    /simulated lost Worker response/,
  );
  assert.equal(countPut(worldB, "worker", AUDIT_SCRIPT), 1);
  assert.equal(countPut(worldB, "worker", APP_SCRIPT), 0);
  assert.equal(worldB.store.get("open-seo-audit").status, "updating");
  await deployCurrent(worldB);
  assert.equal(
    countPut(worldB, "worker", AUDIT_SCRIPT),
    1,
    "audit Worker must not be re-uploaded after a lost response",
  );
  assert.equal(countPut(worldB, "worker", APP_SCRIPT), 1);
  assert.equal(
    countPut(worldB, "workflow", "search-notifications-workflow-selfhost"),
    1,
  );
  record("4b lost audit Worker response resumes without duplicate upload");

  // 4c) Main Worker lost response.
  const worldC = createWorld();
  worldC.failOn = { kind: "worker", scriptName: APP_SCRIPT, mode: "lost" };
  await assert.rejects(
    runDeployPass(worldC, envConfig()),
    /simulated lost Worker response/,
  );
  assert.equal(countPut(worldC, "worker", APP_SCRIPT), 1);
  assert.equal(countPut(worldC, "worker", AUDIT_SCRIPT), 1);
  assert.equal(worldC.store.get("open-seo").status, "updating");
  assert.equal(
    countPut(worldC, "workflow", "search-notifications-workflow-selfhost"),
    0,
  );
  await deployCurrent(worldC);
  assert.equal(countPut(worldC, "worker", AUDIT_SCRIPT), 1);
  assert.equal(
    countPut(worldC, "worker", APP_SCRIPT),
    1,
    "main Worker must not be re-uploaded after a lost response",
  );
  assert.equal(
    countPut(worldC, "workflow", "search-notifications-workflow-selfhost"),
    1,
  );
  assert.equal(
    countPut(worldC, "workflow", "weekly-report-workflow-selfhost"),
    1,
  );
  record("4c lost main Worker response resumes without duplicate upload");

  // 4d) Search Workflow lost response; weekly must not run; resume must not re-PUT search.
  const worldD = createWorld();
  worldD.failOn = {
    kind: "workflow",
    workflowName: "search-notifications-workflow-selfhost",
    mode: "lost",
  };
  await assert.rejects(
    runDeployPass(worldD, envConfig()),
    /simulated lost workflow response/,
  );
  assert.equal(
    countPut(worldD, "workflow", "search-notifications-workflow-selfhost"),
    1,
  );
  assert.equal(
    countPut(worldD, "workflow", "weekly-report-workflow-selfhost"),
    0,
  );
  assert.equal(
    worldD.store.get("search-notifications-workflow-selfhost").status,
    "creating",
  );
  await deployCurrent(worldD);
  assert.equal(countPut(worldD, "worker", AUDIT_SCRIPT), 1);
  assert.equal(countPut(worldD, "worker", APP_SCRIPT), 1);
  assert.equal(
    countPut(worldD, "workflow", "search-notifications-workflow-selfhost"),
    1,
    "search Workflow was re-PUT",
  );
  assert.equal(
    countPut(worldD, "workflow", "weekly-report-workflow-selfhost"),
    1,
  );
  record("4d lost search Workflow response resumes without duplicate creation");

  // 4e) A lost upload followed by remote tag tampering is refused on retry.
  const worldE = createWorld();
  worldE.failOn = { kind: "worker", scriptName: APP_SCRIPT, mode: "lost" };
  await assert.rejects(
    runDeployPass(worldE, envConfig()),
    /simulated lost Worker response/,
  );
  const appPutsBefore = countPut(worldE, "worker", APP_SCRIPT);
  worldE.workers[APP_SCRIPT].tags = worldE.workers[APP_SCRIPT].tags.filter(
    (tag) => !tag.startsWith("alchemy:selfhost:"),
  );
  await assert.rejects(
    deployCurrent(worldE),
    /remote active version already changed but lacks the matching release build tag/,
  );
  assert.equal(countPut(worldE, "worker", APP_SCRIPT), appPutsBefore);
  assert.equal(
    countPut(worldE, "workflow", "search-notifications-workflow-selfhost"),
    0,
  );
  record("4e lost upload plus tag drift refused on retry");

  // 4f) Weekly Workflow response lost after creation; retry must not create either Workflow again.
  const worldF = createWorld();
  worldF.failOn = {
    kind: "workflow",
    workflowName: "weekly-report-workflow-selfhost",
    mode: "lost",
  };
  await assert.rejects(
    runDeployPass(worldF, envConfig()),
    /simulated lost workflow response/,
  );
  assert.equal(
    countPut(worldF, "workflow", "search-notifications-workflow-selfhost"),
    1,
  );
  assert.equal(
    countPut(worldF, "workflow", "weekly-report-workflow-selfhost"),
    1,
  );
  assert.equal(
    worldF.store.get("weekly-report-workflow-selfhost").status,
    "creating",
  );
  await deployCurrent(worldF);
  assert.equal(countPut(worldF, "worker", AUDIT_SCRIPT), 1);
  assert.equal(countPut(worldF, "worker", APP_SCRIPT), 1);
  assert.equal(
    countPut(worldF, "workflow", "search-notifications-workflow-selfhost"),
    1,
  );
  assert.equal(
    countPut(worldF, "workflow", "weekly-report-workflow-selfhost"),
    1,
    "weekly Workflow was re-PUT",
  );
  record("4f lost weekly Workflow response resumes without duplicate creation");
}

// 5) D1 multi-statement partial execution is rejected, not blindly retried.
{
  const world = createWorld();
  world.failOn = {
    kind: "d1",
    migration: "0075_member_projects.sql",
    mode: "partial",
    chunks: 1,
  };
  await assert.rejects(
    runDeployPass(world, envConfig()),
    /simulated partial D1 multi-statement failure/,
  );
  assert.equal(d1AppliedNames(world).length, 75);
  assert.equal(countPut(world, "worker", AUDIT_SCRIPT), 0);
  const tables = world.db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='invitation_projects'",
    )
    .all();
  assert.equal(tables.length, 1);
  await assert.rejects(
    deployCurrent(world),
    /partially applied without a migration row/,
  );
  assert.equal(d1AppliedNames(world).length, 75);
  assert.equal(countPut(world, "worker", APP_SCRIPT), 0);
  record("5 D1 partial multi-statement execution rejected");

  // Data-only 0084 is idempotent: an unrecorded partial update is safe to resume.
  const world84 = createWorld();
  world84.failOn = {
    kind: "d1",
    migration: "0084_project_context_author.sql",
    mode: "partial",
    chunks: 2,
  };
  await assert.rejects(
    runDeployPass(world84, envConfig()),
    /simulated partial D1 multi-statement failure/,
  );
  assert.equal(d1AppliedNames(world84).length, 84);
  await deployCurrent(world84);
  assert.deepEqual(d1AppliedNames(world84), migrationFiles);
  assert.equal(countPut(world84, "worker", APP_SCRIPT), 1);
  record("5b idempotent 0084 partial resumes");
}

// 6) Staged (uploaded but not active) Worker version is uncertain and rejected.
{
  const world = createWorld();
  world.failOn = { kind: "worker", scriptName: APP_SCRIPT, mode: "staged" };
  await assert.rejects(
    runDeployPass(world, envConfig()),
    /single 100%-active latest version/,
  );
  assert.equal(world.store.get("open-seo").status, "updating");
  assert.equal(
    countPut(world, "workflow", "search-notifications-workflow-selfhost"),
    0,
  );
  // Optimistically repinning to the non-active latest still cannot pass the deployment check.
  await assert.rejects(
    runDeployPass(
      world,
      envConfig({
        appVer: world.workers[APP_SCRIPT].latestVersion,
        auditVer: world.workers[AUDIT_SCRIPT].activeVersion,
      }),
    ),
    /pins do not match the remote deployment|sole 100%-active deployment|single 100%-active latest version|Protected release baseline changed/,
  );
  record("6 staged Worker version rejected");
}

// 7) Wrong targets and remote drift are refused.
{
  const wrong = createWorld();
  // Wrong pinned DB target must be refused before any reconciliation.
  await assert.rejects(
    runDeployPass(
      wrong,
      envConfig({
        overrides: {
          SELFHOST_EXPECTED_D1_ID: "99999999-9999-4999-8999-999999999999",
        },
      }),
    ),
    /D1 is missing its pinned direct release guard|D1 state does not match the pinned database and account|D1 state is missing its pinned database identity/,
  );
  assert.equal(
    wrong.callLog.filter((entry) => entry.startsWith("PUT ")).length,
    0,
  );
  record("7 wrong target refused");

  const drift = createWorld();
  drift.failOn = {
    kind: "d1",
    migration: "0075_member_projects.sql",
    mode: "before",
  };
  await assert.rejects(
    runDeployPass(drift, envConfig()),
    /simulated D1 failure before/,
  );
  // An unknown migration row means the remote history is not the pinned prefix.
  drift.db
    .prepare(
      "INSERT INTO d1_migrations (id, name, applied_at) VALUES ('00099', '9999_foreign.sql', datetime('now'))",
    )
    .run();
  await assert.rejects(
    deployCurrent(drift),
    /migration history diverges|not an exact prefix/,
  );
  assert.equal(countPut(drift, "worker", APP_SCRIPT), 0);
  record("7b migration history drift refused");

  const foreign = createWorld();
  foreign.workflows["search-notifications-workflow-selfhost"] = {
    id: "wf-foreign",
    name: "search-notifications-workflow-selfhost",
    className: "ForeignWorkflow",
    scriptName: APP_SCRIPT,
  };
  await assert.rejects(
    runDeployPass(foreign, envConfig()),
    /exists with a different class or script/,
  );
  assert.equal(
    countPut(foreign, "workflow", "search-notifications-workflow-selfhost"),
    0,
  );
  assert.equal(
    countPut(foreign, "workflow", "weekly-report-workflow-selfhost"),
    0,
  );
  record("7c foreign workflow drift refused");
}

// 8) Upgrade immutability: real source/build edits update Workers only; legacy saved props compatible.
{
  requireMutableWorkspace();
  const world = createWorld();
  await deployCurrent(world);
  applyLegacyFingerprints(world);
  const d1Before = world.d1Writes;
  const appBefore = countPut(world, "worker", APP_SCRIPT);
  const auditBefore = countPut(world, "worker", AUDIT_SCRIPT);
  const wf1Before = countPut(
    world,
    "workflow",
    "search-notifications-workflow-selfhost",
  );
  const wf2Before = countPut(
    world,
    "workflow",
    "weekly-report-workflow-selfhost",
  );
  editViteConfig("selfhost-sim-vite-edit-1");
  try {
    const edited = await deployCurrent(world);
    assert.equal(edited.plan.resources.DB.action, "noop");
    assert.equal(
      edited.plan.resources["search-notifications-workflow-selfhost"].action,
      "noop",
    );
    assert.equal(
      edited.plan.resources["weekly-report-workflow-selfhost"].action,
      "noop",
    );
    assert.equal(world.d1Writes, d1Before);
    assert.equal(countPut(world, "worker", APP_SCRIPT), appBefore + 1);
    assert.equal(countPut(world, "worker", AUDIT_SCRIPT), auditBefore + 1);
    assert.equal(
      countPut(world, "workflow", "search-notifications-workflow-selfhost"),
      wf1Before,
    );
    assert.equal(
      countPut(world, "workflow", "weekly-report-workflow-selfhost"),
      wf2Before,
    );
    const putsAfterEdit = countAllPuts(world);
    const repeat = await deployCurrent(world);
    assert.equal(repeat.plan.resources.DB.action, "noop");
    assert.equal(
      repeat.plan.resources["search-notifications-workflow-selfhost"].action,
      "noop",
    );
    assert.equal(
      repeat.plan.resources["weekly-report-workflow-selfhost"].action,
      "noop",
    );
    assert.equal(countAllPuts(world), putsAfterEdit);
    assert.equal(world.d1Writes, d1Before);
    record(
      "8a real vite.config edit after 75->92 updates Workers only; D1/Workflows untouched; repeat zero-write",
    );
  } finally {
    restoreWorkspaceEdits();
  }

  const d1AfterVite = world.d1Writes;
  const appAfterVite = countPut(world, "worker", APP_SCRIPT);
  const auditAfterVite = countPut(world, "worker", AUDIT_SCRIPT);
  const wf1AfterVite = countPut(
    world,
    "workflow",
    "search-notifications-workflow-selfhost",
  );
  const wf2AfterVite = countPut(
    world,
    "workflow",
    "weekly-report-workflow-selfhost",
  );
  addSourceEdit(
    "__selfhost_sim_src_edit__.ts",
    "export const selfhostSimEdit = 1;\n",
  );
  try {
    const edited = await deployCurrent(world);
    assert.equal(edited.plan.resources.DB.action, "noop");
    assert.equal(
      edited.plan.resources["search-notifications-workflow-selfhost"].action,
      "noop",
    );
    assert.equal(
      edited.plan.resources["weekly-report-workflow-selfhost"].action,
      "noop",
    );
    assert.equal(world.d1Writes, d1AfterVite);
    assert.equal(countPut(world, "worker", APP_SCRIPT), appAfterVite + 1);
    assert.equal(countPut(world, "worker", AUDIT_SCRIPT), auditAfterVite + 1);
    assert.equal(
      countPut(world, "workflow", "search-notifications-workflow-selfhost"),
      wf1AfterVite,
    );
    assert.equal(
      countPut(world, "workflow", "weekly-report-workflow-selfhost"),
      wf2AfterVite,
    );
    const putsAfterSrc = countAllPuts(world);
    const repeat = await deployCurrent(world);
    assert.equal(repeat.plan.resources.DB.action, "noop");
    assert.equal(countAllPuts(world), putsAfterSrc);
    assert.equal(world.d1Writes, d1AfterVite);
    record(
      "8b real src edit after 75->92 updates Workers only; repeat zero-write",
    );
  } finally {
    restoreWorkspaceEdits();
  }
}

// 8c) D1 completed before a downstream failure; a forward source fix must
// upload a consistent new Worker build without rewriting D1 or duplicating Workflows.
{
  requireMutableWorkspace();
  const world = createWorld();
  world.failOn = {
    kind: "workflow",
    workflowName: "weekly-report-workflow-selfhost",
    mode: "before",
  };
  await assert.rejects(
    runDeployPass(world, envConfig()),
    /simulated workflow failure before/,
  );
  assert.equal(d1AppliedNames(world).length, 92);
  assert.equal(world.store.get("DB").status, "updated");
  const oldAuditTag = workerReleaseTag(world, AUDIT_SCRIPT);
  const oldAppTag = workerReleaseTag(world, APP_SCRIPT);
  const d1AfterInitial = world.d1Writes;
  assert.equal(countPut(world, "worker", AUDIT_SCRIPT), 1);
  assert.equal(countPut(world, "worker", APP_SCRIPT), 1);
  assert.equal(
    countPut(world, "workflow", "search-notifications-workflow-selfhost"),
    1,
  );
  assert.equal(
    countPut(world, "workflow", "weekly-report-workflow-selfhost"),
    1,
  );
  editViteConfig("selfhost-sim-downstream-forward-fix");
  try {
    const forward = await deployCurrent(world);
    assert.equal(forward.plan.resources.DB.action, "noop");
    assert.equal(
      forward.plan.resources["search-notifications-workflow-selfhost"].action,
      "noop",
    );
    assert.equal(world.d1Writes, d1AfterInitial);
    assert.deepEqual(d1AppliedNames(world), migrationFiles);
    assert.equal(countPut(world, "worker", AUDIT_SCRIPT), 2);
    assert.equal(countPut(world, "worker", APP_SCRIPT), 2);
    assert.equal(
      countPut(world, "workflow", "search-notifications-workflow-selfhost"),
      1,
    );
    assert.equal(
      countPut(world, "workflow", "weekly-report-workflow-selfhost"),
      2,
    );
    assert.ok(world.workflows["weekly-report-workflow-selfhost"]);
    const newAuditTag = workerReleaseTag(world, AUDIT_SCRIPT);
    const newAppTag = workerReleaseTag(world, APP_SCRIPT);
    assert.ok(oldAuditTag && newAuditTag && oldAuditTag !== newAuditTag);
    assert.ok(oldAppTag && newAppTag && oldAppTag !== newAppTag);
    const putsAfterForward = countAllPuts(world);
    const repeat = await deployCurrent(world);
    assert.equal(repeat.plan.resources.DB.action, "noop");
    assert.equal(
      repeat.plan.resources["search-notifications-workflow-selfhost"].action,
      "noop",
    );
    assert.equal(
      repeat.plan.resources["weekly-report-workflow-selfhost"].action,
      "noop",
    );
    assert.equal(countAllPuts(world), putsAfterForward);
    assert.equal(world.d1Writes, d1AfterInitial);
    record(
      "8c D1 completed + downstream failure + source edit forward-retries with new Worker build only",
    );
  } finally {
    restoreWorkspaceEdits();
  }
}

// 8d) An interrupted Worker update must not mix in a new source/config build.
{
  requireMutableWorkspace();
  const world = createWorld();
  world.failOn = {
    kind: "worker",
    scriptName: APP_SCRIPT,
    mode: "before",
  };
  await assert.rejects(
    runDeployPass(world, envConfig()),
    /simulated Worker PUT failure before/,
  );
  assert.equal(d1AppliedNames(world).length, 92);
  assert.equal(world.store.get("open-seo").status, "updating");
  const auditPuts = countPut(world, "worker", AUDIT_SCRIPT);
  const appPuts = countPut(world, "worker", APP_SCRIPT);
  const d1Writes = world.d1Writes;
  editViteConfig("selfhost-sim-interrupted-build-change");
  try {
    await assert.rejects(
      deployCurrent(world),
      /started from a different or incomplete build/,
    );
    assert.equal(countPut(world, "worker", AUDIT_SCRIPT), auditPuts);
    assert.equal(countPut(world, "worker", APP_SCRIPT), appPuts);
    assert.equal(world.d1Writes, d1Writes);
  } finally {
    restoreWorkspaceEdits();
  }
  await deployCurrent(world);
  assert.equal(countPut(world, "worker", AUDIT_SCRIPT), auditPuts);
  assert.equal(countPut(world, "worker", APP_SCRIPT), appPuts + 1);
  assert.equal(world.d1Writes, d1Writes);
  assert.equal(d1AppliedNames(world).length, 92);
  record(
    "8d interrupted Worker update refuses build change before further writes; original build resumes cleanly",
  );
}

// 9) M1: even a D1 noop plan must read-only verify the remote target, migration
// history, schema and actual state before any downstream write.
{
  const fresh = async () => {
    const world = createWorld();
    await deployCurrent(world);
    return world;
  };

  let world = await fresh();
  let d1Writes = world.d1Writes;
  let puts = countAllPuts(world);
  let oldDb = world.db;
  world.db = createDbAtCount(75);
  oldDb.close();
  await assert.rejects(
    deployCurrent(world),
    /remote migration history has 75 records while local state records 92/,
  );
  assert.equal(world.d1Writes, d1Writes);
  assert.equal(countAllPuts(world), puts);
  assert.equal(d1AppliedNames(world).length, 75);

  world = await fresh();
  d1Writes = world.d1Writes;
  puts = countAllPuts(world);
  oldDb = world.db;
  world.db = createDbAtCount(85);
  oldDb.close();
  await assert.rejects(
    deployCurrent(world),
    /remote migration history has 85 records while local state records 92/,
  );
  assert.equal(world.d1Writes, d1Writes);
  assert.equal(countAllPuts(world), puts);
  assert.equal(d1AppliedNames(world).length, 85);

  world = await fresh();
  d1Writes = world.d1Writes;
  puts = countAllPuts(world);
  world.db.exec("DROP TABLE notifications;");
  await assert.rejects(
    deployCurrent(world),
    /0085_abnormal_thor_girl.*recorded but schema verification is incomplete/i,
  );
  assert.equal(world.d1Writes, d1Writes);
  assert.equal(countAllPuts(world), puts);
  assert.equal(
    world.db
      .prepare(
        "SELECT count(*) AS count FROM sqlite_master WHERE type='table' AND name='notifications'",
      )
      .get().count,
    0,
  );

  world = await fresh();
  d1Writes = world.d1Writes;
  puts = countAllPuts(world);
  world.db.exec(
    "DELETE FROM d1_migrations WHERE name = '0085_abnormal_thor_girl.sql'",
  );
  await assert.rejects(
    deployCurrent(world),
    /migration history diverges|partially applied without a migration row/i,
  );
  assert.equal(world.d1Writes, d1Writes);
  assert.equal(countAllPuts(world), puts);
  assert.equal(d1AppliedNames(world).length, 91);

  world = await fresh();
  d1Writes = world.d1Writes;
  puts = countAllPuts(world);
  world.db
    .prepare(
      "INSERT INTO d1_migrations (id, name, applied_at) VALUES ('00092', '0092_unexpected.sql', datetime('now'))",
    )
    .run();
  await assert.rejects(
    deployCurrent(world),
    /migration history has 93 rows; expected 75\.\.92/,
  );
  assert.equal(world.d1Writes, d1Writes);
  assert.equal(countAllPuts(world), puts);
  assert.equal(d1AppliedNames(world).length, 93);

  world = await fresh();
  d1Writes = world.d1Writes;
  puts = countAllPuts(world);
  world.failOn = { kind: "d1-read", match: "d1_migrations" };
  await assert.rejects(deployCurrent(world), /simulated D1 read failure/);
  assert.equal(world.d1Writes, d1Writes);
  assert.equal(countAllPuts(world), puts);
  await deployCurrent(world);
  assert.equal(world.d1Writes, d1Writes);
  assert.equal(countAllPuts(world), puts);
  record(
    "9a D1 noop remote 75/85, missing table, history drift, extra row and read failure all refused without writes",
  );
}

// 9b/9c) M2: 0084 four-column data postcondition and idempotent resume.
{
  const world = createWorld();
  seed0084Rows(world);
  applyMigrationsToWorld(world, 75, 83);
  world.db.exec(
    "UPDATE project_context_sections SET updated_by = 'agent' WHERE updated_by = 'sam';",
  );
  await deployCurrent(world);
  assert.equal(d1AppliedNames(world).length, 92);
  assert.equal(world.d1Writes, 8);
  assert.equal(world.d1MigrationInserts, 8);
  const section = (key) =>
    world.db
      .prepare(
        "SELECT updated_by FROM project_context_sections WHERE project_id='sim-proj' AND key=?",
      )
      .get(key).updated_by;
  assert.equal(section("sam-section"), "agent");
  assert.equal(section("user-section"), "user");
  assert.equal(section("case-section"), "Sam");
  assert.equal(
    world.db
      .prepare(
        "SELECT updated_by FROM project_competitors WHERE id='sim-comp-sam'",
      )
      .get().updated_by,
    "agent",
  );
  assert.equal(
    world.db
      .prepare(
        "SELECT updated_by FROM project_competitors WHERE id='sim-comp-legal'",
      )
      .get().updated_by,
    "legacy",
  );
  assert.equal(
    world.db
      .prepare(
        "SELECT updated_by FROM project_key_pages WHERE id='sim-page-sam'",
      )
      .get().updated_by,
    "agent",
  );
  assert.equal(
    world.db
      .prepare(
        "SELECT updated_by FROM project_key_pages WHERE id='sim-page-user'",
      )
      .get().updated_by,
    "user",
  );
  assert.equal(
    world.db
      .prepare(
        "SELECT created_by FROM project_research_log WHERE id='sim-log-sam'",
      )
      .get().created_by,
    "agent",
  );
  assert.equal(
    world.db
      .prepare(
        "SELECT created_by FROM project_research_log WHERE id='sim-log-case'",
      )
      .get().created_by,
    "Sam",
  );
  const writesAfterResume = world.d1Writes;
  const putsAfterResume = countAllPuts(world);
  await deployCurrent(world);
  assert.equal(world.d1Writes, writesAfterResume);
  assert.equal(countAllPuts(world), putsAfterResume);
  record(
    "9b unrecorded partial 0084 resumes idempotently, preserves legal values, then zero-write",
  );

  const recorded = createWorld();
  seed0084Rows(recorded);
  await deployCurrent(recorded);
  const recordedWrites = recorded.d1Writes;
  const recordedPuts = countAllPuts(recorded);
  const authorColumns = [
    ["project_context_sections", "updated_by", "key = 'sam-section'"],
    ["project_competitors", "updated_by", "id = 'sim-comp-sam'"],
    ["project_key_pages", "updated_by", "id = 'sim-page-sam'"],
    ["project_research_log", "created_by", "id = 'sim-log-sam'"],
  ];
  for (const [table, column, where] of authorColumns) {
    recorded.db.exec(`UPDATE ${table} SET ${column} = 'sam' WHERE ${where}`);
    await assert.rejects(deployCurrent(recorded), (error) => {
      assert.match(String(error.message), /0084_project_context_author/);
      assert.match(String(error.message), new RegExp(`${table}\\.${column}`));
      assert.match(String(error.message), /backup|Time Travel/i);
      assert.match(String(error.message), /do not edit d1_migrations/i);
      return true;
    });
    assert.equal(recorded.d1Writes, recordedWrites);
    assert.equal(countAllPuts(recorded), recordedPuts);
    recorded.db.exec(`UPDATE ${table} SET ${column} = 'agent' WHERE ${where}`);
  }
  await deployCurrent(recorded);
  assert.equal(recorded.d1Writes, recordedWrites);
  assert.equal(countAllPuts(recorded), recordedPuts);
  record(
    "9c recorded 0084 stale sam in all four author columns refused with recovery guidance",
  );
}

// 10) L1 boundaries: duplicate Workflow registration and missing prior guard.
{
  const world = createWorld();
  await deployCurrent(world);
  world.workflows["dup-search-notifications-workflow"] = {
    id: "wf-dup",
    name: "search-notifications-workflow-selfhost",
    className: "SearchNotificationsWorkflow",
    scriptName: APP_SCRIPT,
  };
  const d1Writes = world.d1Writes;
  const puts = countAllPuts(world);
  await assert.rejects(deployCurrent(world), /duplicate remote registrations/);
  assert.equal(world.d1Writes, d1Writes);
  assert.equal(countAllPuts(world), puts);
  delete world.workflows["dup-search-notifications-workflow"];
  record("10a duplicate remote Workflow registrations refused");

  const guardWorld = createWorld();
  guardWorld.failOn = {
    kind: "worker",
    scriptName: APP_SCRIPT,
    mode: "before",
  };
  await assert.rejects(
    runDeployPass(guardWorld, envConfig()),
    /simulated Worker PUT failure/,
  );
  const appState = guardWorld.store.get("open-seo");
  assert.equal(appState.status, "updating");
  delete appState.old.props.selfhostReleaseGuard;
  const putsBefore = countAllPuts(guardWorld);
  await assert.rejects(
    deployCurrent(guardWorld),
    /Worker updating state lacks its prior guarded state/,
  );
  assert.equal(countAllPuts(guardWorld), putsBefore);
  record("10b missing prior protected Worker guard refused safely");
}

// 11) Strict D1 response validation: malformed/inner-failed 0084 count
// responses must fail closed across all four tables without any writes.
{
  const world = createWorld();
  seed0084Rows(world);
  await deployCurrent(world);
  const d1Writes = world.d1Writes;
  const puts = countAllPuts(world);
  const authorColumns = [
    ["project_context_sections", "updated_by", "key = 'sam-section'"],
    ["project_competitors", "updated_by", "id = 'sim-comp-sam'"],
    ["project_key_pages", "updated_by", "id = 'sim-page-sam'"],
    ["project_research_log", "created_by", "id = 'sim-log-sam'"],
  ];
  const malformedResponses = [
    ["empty result array", { success: true, result: [] }],
    [
      "empty results rows",
      { success: true, result: [{ results: [], success: true }] },
    ],
    [
      "null results",
      { success: true, result: [{ results: null, success: true }] },
    ],
    ["omitted results", { success: true, result: [{ success: true }] }],
    [
      "missing count field",
      { success: true, result: [{ results: [{}], success: true }] },
    ],
    [
      "uppercase alias COUNT",
      { success: true, result: [{ results: [{ COUNT: 5 }], success: true }] },
    ],
    [
      "count null",
      {
        success: true,
        result: [{ results: [{ count: null }], success: true }],
      },
    ],
    [
      "count empty string",
      { success: true, result: [{ results: [{ count: "" }], success: true }] },
    ],
    [
      "count whitespace string",
      {
        success: true,
        result: [{ results: [{ count: "   " }], success: true }],
      },
    ],
    [
      "count numeric string zero",
      { success: true, result: [{ results: [{ count: "0" }], success: true }] },
    ],
    [
      "count numeric string positive",
      { success: true, result: [{ results: [{ count: "5" }], success: true }] },
    ],
    [
      "count boolean true",
      {
        success: true,
        result: [{ results: [{ count: true }], success: true }],
      },
    ],
    [
      "count boolean false",
      {
        success: true,
        result: [{ results: [{ count: false }], success: true }],
      },
    ],
    [
      "count empty array",
      { success: true, result: [{ results: [{ count: [] }], success: true }] },
    ],
    [
      "count array with zero",
      { success: true, result: [{ results: [{ count: [0] }], success: true }] },
    ],
    [
      "count object",
      { success: true, result: [{ results: [{ count: {} }], success: true }] },
    ],
    [
      "count extra field",
      {
        success: true,
        result: [{ results: [{ count: 0, extra: 0 }], success: true }],
      },
    ],
    [
      "count non-integer fraction",
      { success: true, result: [{ results: [{ count: 0.5 }], success: true }] },
    ],
    [
      "count negative integer",
      { success: true, result: [{ results: [{ count: -1 }], success: true }] },
    ],
    [
      "count beyond safe integer",
      {
        success: true,
        result: [{ results: [{ count: 9007199254740992 }], success: true }],
      },
    ],
    [
      "multiple result rows",
      {
        success: true,
        result: [{ results: [{ count: 0 }, { count: 0 }], success: true }],
      },
    ],
    [
      "multiple statement result sets",
      {
        success: true,
        result: [
          { results: [{ count: 0 }], success: true },
          { results: [{ count: 0 }], success: true },
        ],
      },
    ],
    [
      "inner statement success false",
      { success: true, result: [{ results: [], success: false }] },
    ],
    [
      "inner statement success omitted",
      { success: true, result: [{ results: [{ count: 0 }] }] },
    ],
    [
      "inner statement success null",
      { success: true, result: [{ results: [{ count: 0 }], success: null }] },
    ],
    [
      "row null",
      { success: true, result: [{ results: [null], success: true }] },
    ],
    [
      "row primitive",
      { success: true, result: [{ results: [0], success: true }] },
    ],
    ["top-level result missing", { success: true }],
  ];
  for (let index = 0; index < malformedResponses.length; index++) {
    const [name, payload] = malformedResponses[index];
    const [table, column, where] = authorColumns[index % authorColumns.length];
    world.db.exec(`UPDATE ${table} SET ${column} = 'sam' WHERE ${where}`);
    world.queryResponseOverride = (sql) =>
      sql.startsWith("SELECT count(*) AS count FROM") &&
      sql.includes(`FROM ${table} WHERE ${column} = 'sam'`)
        ? payload
        : undefined;
    try {
      await assert.rejects(deployCurrent(world), (error) => {
        assert.match(
          String(error.message),
          /D1|0084|postcondition|response|result|success|count/i,
          `malformed case ${name} should reject`,
        );
        return true;
      });
    } finally {
      world.queryResponseOverride = null;
      world.db.exec(`UPDATE ${table} SET ${column} = 'agent' WHERE ${where}`);
    }
    assert.equal(
      world.d1Writes,
      d1Writes,
      `malformed case ${name} must not write D1`,
    );
    assert.equal(
      countAllPuts(world),
      puts,
      `malformed case ${name} must not write Workers/Workflows`,
    );
  }
  // A valid explicit zero count still passes and causes zero writes.
  world.queryResponseOverride = (sql) =>
    sql.startsWith("SELECT count(*) AS count FROM")
      ? { success: true, result: [{ results: [{ count: 0 }], success: true }] }
      : undefined;
  try {
    await deployCurrent(world);
    assert.equal(world.d1Writes, d1Writes);
    assert.equal(countAllPuts(world), puts);
  } finally {
    world.queryResponseOverride = null;
  }
  record(
    "11 strict 0084 count parser rejects malformed/multi/failed D1 responses across all four tables with no writes",
  );
}

// 12a) Initial 75->92 upgrade: malformed 0084 response during post-migration
// verification blocks all Worker/Workflow writes; valid retry does not rerun migrations.
{
  const world = createWorld();
  seed0084Rows(world);
  const malformed = {
    success: true,
    result: [{ results: null, success: true }],
  };
  world.queryResponseOverride = (sql) =>
    sql.startsWith("SELECT count(*) AS count FROM") ? malformed : undefined;
  await assert.rejects(deployCurrent(world), (error) => {
    assert.match(
      String(error.message),
      /D1|0084|postcondition|response|result|success|count/i,
    );
    return true;
  });
  assert.equal(d1AppliedNames(world).length, 92);
  assert.equal(world.d1MigrationInserts, 17);
  assert.equal(world.store.get("DB").status, "updating");
  assert.equal(countAllPuts(world), 0);
  world.queryResponseOverride = null;
  await deployCurrent(world);
  assert.equal(world.d1MigrationInserts, 17);
  assert.equal(d1AppliedNames(world).length, 92);
  assert.equal(countPut(world, "worker", APP_SCRIPT), 1);
  assert.equal(countPut(world, "worker", AUDIT_SCRIPT), 1);
  assert.equal(
    countPut(world, "workflow", "search-notifications-workflow-selfhost"),
    1,
  );
  assert.equal(
    countPut(world, "workflow", "weekly-report-workflow-selfhost"),
    1,
  );
  record(
    "12a initial upgrade malformed 0084 response blocks downstream writes; valid retry resumes without rerunning migrations",
  );
}

// 12b) 92->92 with a real code/config edit: malformed 0084 response in diff
// blocks every write; clearing it deploys only Workers and repeats zero-write.
{
  requireMutableWorkspace();
  const world = createWorld();
  await deployCurrent(world);
  const d1Writes = world.d1Writes;
  const appPuts = countPut(world, "worker", APP_SCRIPT);
  const auditPuts = countPut(world, "worker", AUDIT_SCRIPT);
  const wfPuts = countPut(
    world,
    "workflow",
    "search-notifications-workflow-selfhost",
  );
  const weeklyPuts = countPut(
    world,
    "workflow",
    "weekly-report-workflow-selfhost",
  );
  editViteConfig("selfhost-sim-malformed-code-change");
  try {
    world.queryResponseOverride = (sql) =>
      sql.startsWith("SELECT count(*) AS count FROM")
        ? { success: true, result: [{ results: [], success: true }] }
        : undefined;
    await assert.rejects(deployCurrent(world), (error) => {
      assert.match(
        String(error.message),
        /D1|0084|postcondition|response|result|success|count/i,
      );
      return true;
    });
    assert.equal(world.d1Writes, d1Writes);
    assert.equal(countPut(world, "worker", APP_SCRIPT), appPuts);
    assert.equal(countPut(world, "worker", AUDIT_SCRIPT), auditPuts);
    assert.equal(
      countPut(world, "workflow", "search-notifications-workflow-selfhost"),
      wfPuts,
    );
    assert.equal(
      countPut(world, "workflow", "weekly-report-workflow-selfhost"),
      weeklyPuts,
    );
    world.queryResponseOverride = null;
    const retry = await deployCurrent(world);
    assert.equal(retry.plan.resources.DB.action, "noop");
    assert.equal(world.d1Writes, d1Writes);
    assert.equal(countPut(world, "worker", APP_SCRIPT), appPuts + 1);
    assert.equal(countPut(world, "worker", AUDIT_SCRIPT), auditPuts + 1);
    assert.equal(
      countPut(world, "workflow", "search-notifications-workflow-selfhost"),
      wfPuts,
    );
    assert.equal(
      countPut(world, "workflow", "weekly-report-workflow-selfhost"),
      weeklyPuts,
    );
    const putsAfterRetry = countAllPuts(world);
    await deployCurrent(world);
    assert.equal(countAllPuts(world), putsAfterRetry);
    assert.equal(world.d1Writes, d1Writes);
    record(
      "12b 92->92 code-change diff rejects malformed 0084 response before writes; valid retry updates Workers only",
    );
  } finally {
    world.queryResponseOverride = null;
    restoreWorkspaceEdits();
  }
}

// 12c) Other guarded D1 reads reject malformed/failed envelopes while normal
// zero-row probe results remain valid (covered by clean 75->92 upgrade paths).
{
  const world = createWorld();
  await deployCurrent(world);
  const d1Writes = world.d1Writes;
  const puts = countAllPuts(world);
  const cases = [
    [
      "d1_migrations read null results",
      "FROM d1_migrations ORDER BY id",
      { success: true, result: [{ results: null, success: true }] },
    ],
    [
      "sqlite_master probe omitted results",
      "FROM sqlite_master",
      { success: true, result: [{ success: true }] },
    ],
    [
      "sqlite_master probe inner failure",
      "FROM sqlite_master",
      { success: true, result: [{ results: [], success: false }] },
    ],
  ];
  for (const [name, match, payload] of cases) {
    world.queryResponseOverride = (sql) =>
      sql.includes(match) ? payload : undefined;
    try {
      await assert.rejects(deployCurrent(world), (error) => {
        assert.match(
          String(error.message),
          /D1|response|result|success|statement|query/i,
          name,
        );
        return true;
      });
    } finally {
      world.queryResponseOverride = null;
    }
    assert.equal(world.d1Writes, d1Writes, `${name} must not write D1`);
    assert.equal(countAllPuts(world), puts, `${name} must not write resources`);
  }
  await deployCurrent(world);
  assert.equal(world.d1Writes, d1Writes);
  assert.equal(countAllPuts(world), puts);
  record(
    "12c other guarded D1 reads reject malformed envelopes with no writes and valid zero-row probes still work",
  );
}

// 12d) ApplyMigrations internal read queries also fail closed on malformed
// envelopes before applying any migration, then resume cleanly.
{
  const cases = [
    [
      "getAppliedMigrations malformed",
      (sql) => sql.trim() === "SELECT name FROM d1_migrations;",
      { success: true, result: [{ results: null, success: true }] },
    ],
    [
      "getNextSeq malformed row",
      (sql) => sql.trim() === "SELECT id FROM d1_migrations ORDER BY id;",
      {
        success: true,
        result: [{ results: [{ id: {} }], success: true }],
      },
    ],
  ];
  for (const [name, matches, payload] of cases) {
    const world = createWorld();
    world.queryResponseOverride = (sql) => (matches(sql) ? payload : undefined);
    await assert.rejects(deployCurrent(world), (error) => {
      assert.match(
        String(error.message),
        /D1|migration|response|result|success|row|read/i,
        name,
      );
      return true;
    });
    assert.equal(
      world.d1MigrationInserts,
      0,
      `${name} must fail before writes`,
    );
    assert.equal(d1AppliedNames(world).length, 75);
    assert.equal(countAllPuts(world), 0);
    world.queryResponseOverride = null;
    await deployCurrent(world);
    assert.equal(d1AppliedNames(world).length, 92);
    assert.equal(world.d1MigrationInserts, 17);
    assert.equal(countPut(world, "worker", APP_SCRIPT), 1);
    assert.equal(countPut(world, "worker", AUDIT_SCRIPT), 1);
    assert.equal(
      countPut(world, "workflow", "search-notifications-workflow-selfhost"),
      1,
    );
    assert.equal(
      countPut(world, "workflow", "weekly-report-workflow-selfhost"),
      1,
    );
  }
  record(
    "12d ApplyMigrations read anomalies fail before any migration write and retry without blind reapply",
  );
}

// 13) Combined synthetic old-Alchemy state (no direct guard, no migration tag,
// live-only business secret): refuse in Plan.make before any writes or state persistence.
{
  const world = createWorld();
  for (const fqn of ["open-seo", "open-seo-audit"]) {
    const row = world.store.get(fqn);
    const prior = { ...row.props.selfhostReleaseGuard };
    delete prior.direct;
    row.props = { ...row.props, selfhostReleaseGuard: prior };
  }
  world.workers[APP_SCRIPT].tags = world.workers[APP_SCRIPT].tags.filter(
    (tag) => !tag.startsWith("alchemy:migration-tag:"),
  );
  addWorkerSecretBinding(
    world,
    APP_SCRIPT,
    "SYNTHETIC_LIVE_ONLY_BUSINESS_SECRET",
  );
  const snapshot = storeSnapshot(world);
  await assert.rejects(
    deployCurrent(world),
    /preflight refused before any D1 migration|prior protected guard/,
  );
  assertPreflightZeroWrites(world, snapshot);
  assert.ok(
    world.workers[APP_SCRIPT].settingsBindings.some(
      (binding) => binding.name === "SYNTHETIC_LIVE_ONLY_BUSINESS_SECRET",
    ),
    "live-only synthetic secret must remain untouched",
  );
  record(
    "13 combined synthetic old-Alchemy state refused before any D1/Worker/Workflow/state write",
  );
}

// 14) Independent missing migration evidence: all other conditions are normal,
// but main Worker lacks its existing Alchemy custom migration tag.
{
  const world = createWorld();
  world.workers[APP_SCRIPT].tags = world.workers[APP_SCRIPT].tags.filter(
    (tag) => !tag.startsWith("alchemy:migration-tag:"),
  );
  const snapshot = storeSnapshot(world);
  await assert.rejects(
    deployCurrent(world),
    /main Worker AgentTurn migration evidence is missing.*alchemy:migration-tag/,
  );
  assertPreflightZeroWrites(world, snapshot);
  record(
    "14 missing main Worker migration evidence refused before any D1/Worker/Workflow/state write",
  );
}
// 14b) Migration tag must not be fabricated or guessed: malformed or duplicate tags are refused.
{
  for (const [label, tags, pattern] of [
    [
      "malformed",
      (build) =>
        build.map((tag) =>
          tag.startsWith("alchemy:migration-tag:")
            ? "alchemy:migration-tag:not-a-version"
            : tag,
        ),
      /invalid existing alchemy:migration-tag/,
    ],
    [
      "duplicate",
      (build) => [...build, "alchemy:migration-tag:alchemy:v9"],
      /expected exactly one existing alchemy:migration-tag/,
    ],
  ]) {
    const world = createWorld();
    world.workers[APP_SCRIPT].tags = tags(world.workers[APP_SCRIPT].tags);
    const snapshot = storeSnapshot(world);
    await assert.rejects(deployCurrent(world), pattern);
    assertPreflightZeroWrites(world, snapshot);
    assert.notEqual(
      world.workers[APP_SCRIPT].tags.filter((tag) =>
        tag.startsWith("alchemy:migration-tag:"),
      ).length,
      0,
      `${label} migration tags must not be deleted or rewritten by preflight`,
    );
  }
  record(
    "14b malformed/duplicate migration tags refused without fabrication or writes",
  );
}

// 15) Independent old guard missing direct on existing updated state with otherwise valid tags/bindings.
{
  const world = createWorld();
  for (const fqn of ["open-seo", "open-seo-audit"]) {
    const row = world.store.get(fqn);
    const prior = { ...row.props.selfhostReleaseGuard };
    delete prior.direct;
    row.props = { ...row.props, selfhostReleaseGuard: prior };
  }
  const snapshot = storeSnapshot(world);
  await assert.rejects(
    deployCurrent(world),
    /existing state lacks its prior protected guard with direct: true/,
  );
  assertPreflightZeroWrites(world, snapshot);
  record(
    "15 old guard missing direct refused before any D1/Worker/Workflow/state write",
  );
}

// 16) Independent required binding loss on main and audit Workers.
{
  const cases = [
    [
      "app auth secret missing",
      APP_SCRIPT,
      "BETTER_AUTH_SECRET",
      /missing required secret_text binding BETTER_AUTH_SECRET/,
    ],
    ["app KV binding missing", APP_SCRIPT, "KV", /required binding KV/],
    ["audit R2 binding missing", AUDIT_SCRIPT, "R2", /required binding R2/],
    [
      "audit DO binding missing",
      AUDIT_SCRIPT,
      "AUDIT_SCRATCHPAD",
      /required binding AUDIT_SCRATCHPAD/,
    ],
  ];
  for (const [label, scriptName, bindingName, pattern] of cases) {
    const world = createWorld();
    removeWorkerBinding(world, scriptName, bindingName);
    const snapshot = storeSnapshot(world);
    await assert.rejects(deployCurrent(world), pattern);
    assertPreflightZeroWrites(world, snapshot);
    assert.equal(
      world.workers[scriptName].settingsBindings.some(
        (binding) => binding.name === bindingName,
      ),
      false,
      `${label}: test mutation should remain in synthetic remote state`,
    );
  }
  record(
    "16 required bindings missing independently on main and audit Workers refused before any writes",
  );
}

// 17) Independent live-only secret preservation: app and audit must not drop existing bindings.
{
  for (const [label, scriptName, secretName, active, pattern] of [
    [
      "app live-only secret",
      APP_SCRIPT,
      "SYNTHETIC_LIVE_ONLY_BUSINESS_SECRET",
      true,
      /plan would drop existing live secret binding.*SYNTHETIC_LIVE_ONLY_BUSINESS_SECRET/,
    ],
    [
      "audit live-only secret in settings",
      AUDIT_SCRIPT,
      "SYNTHETIC_AUDIT_LIVE_ONLY_SECRET",
      false,
      /plan would drop existing live secret binding.*SYNTHETIC_AUDIT_LIVE_ONLY_SECRET/,
    ],
    [
      "existing auth secret present on audit",
      AUDIT_SCRIPT,
      "BETTER_AUTH_SECRET",
      true,
      /plan would drop existing live secret binding.*BETTER_AUTH_SECRET/,
    ],
  ]) {
    const world = createWorld();
    addWorkerSecretBinding(world, scriptName, secretName, { active });
    const snapshot = storeSnapshot(world);
    await assert.rejects(deployCurrent(world), pattern);
    assertPreflightZeroWrites(world, snapshot);
    assert.equal(
      world.workers[scriptName].settingsBindings.some(
        (binding) => binding.name === secretName,
      ),
      true,
      `${label}: existing synthetic secret must remain in live settings`,
    );
  }
  record(
    "17 live-only/business secret bindings blocked from silent deletion or audit exposure before any writes",
  );
}

// 18) Independent protected target validation on both Workers.
{
  const targetCases = [
    [
      "app KV target",
      APP_SCRIPT,
      "KV",
      "namespace_id",
      "kv-wrong-live",
      /target mismatch|does not match/,
    ],
    [
      "app OAUTH_KV target",
      APP_SCRIPT,
      "OAUTH_KV",
      "namespace_id",
      "oauth-wrong-live",
      /target mismatch|does not match/,
    ],
    [
      "app R2 target",
      APP_SCRIPT,
      "R2",
      "bucket_name",
      "r2-wrong-live",
      /target mismatch|does not match/,
    ],
    [
      "audit KV target",
      AUDIT_SCRIPT,
      "KV",
      "namespace_id",
      "kv-audit-wrong",
      /target mismatch|does not match/,
    ],
    [
      "audit R2 target",
      AUDIT_SCRIPT,
      "R2",
      "bucket_name",
      "r2-audit-wrong",
      /target mismatch|does not match/,
    ],
  ];
  for (const [
    label,
    scriptName,
    bindingName,
    field,
    value,
    pattern,
  ] of targetCases) {
    const world = createWorld();
    setWorkerBindingField(world, scriptName, bindingName, field, value);
    const snapshot = storeSnapshot(world);
    await assert.rejects(deployCurrent(world), pattern);
    assertPreflightZeroWrites(world, snapshot);
    assert.equal(
      world.putPayloads[scriptName],
      undefined,
      `${label}: no PUT payload`,
    );
  }
  {
    const world = createWorld();
    addWorkerBinding(
      world,
      APP_SCRIPT,
      wireBinding({ type: "kv_namespace", name: "KV", namespace_id: KV_ID }),
    );
    const snapshot = storeSnapshot(world);
    await assert.rejects(deployCurrent(world), /duplicate target binding KV/);
    assertPreflightZeroWrites(world, snapshot);
    assert.equal(world.putPayloads[APP_SCRIPT], undefined);
  }
  {
    const world = createWorld();
    setWorkerBindingField(world, APP_SCRIPT, "KV", "namespace_id", OAUTH_KV_ID);
    setWorkerBindingField(world, APP_SCRIPT, "OAUTH_KV", "namespace_id", KV_ID);
    const snapshot = storeSnapshot(world);
    await assert.rejects(
      deployCurrent(world),
      /target mismatch|does not match/,
    );
    assertPreflightZeroWrites(world, snapshot);
  }
  {
    const world = createWorld();
    const updateSettings = (bindings) =>
      bindings.map((binding) =>
        binding.name === "KV"
          ? { ...binding, namespace_id: "kv-settings-only-drift" }
          : binding,
      );
    world.workers[APP_SCRIPT].settingsBindings = updateSettings(
      world.workers[APP_SCRIPT].settingsBindings,
    );
    const snapshot = storeSnapshot(world);
    await assert.rejects(
      deployCurrent(world),
      /disagree on required binding KV|target mismatch/,
    );
    assertPreflightZeroWrites(world, snapshot);
  }
  {
    const world = createWorld();
    world.store.get("KV").attr.namespaceId = "kv-plan-wrong-rebind";
    const snapshot = storeSnapshot(world);
    await assert.rejects(
      deployCurrent(world),
      /target mismatch|does not match/,
    );
    assertPreflightZeroWrites(world, snapshot);
  }
  {
    const world = createWorld();
    delete world.store.get("KV").attr.namespaceId;
    const snapshot = storeSnapshot(world);
    await assert.rejects(
      deployCurrent(world),
      /protected resource target for KV is missing or unresolved|missing or unresolved/,
    );
    assertPreflightZeroWrites(world, snapshot);
  }
  record(
    "18 wrong/missing/duplicate/swapped/unresolved protected targets refused before writes",
  );
}

const optionalAppSecrets = [
  "AUTUMN_SECRET_KEY",
  "AUTUMN_WEBHOOK_SECRET",
  "CLORO_API_KEY",
  "CONTEXT_API_KEY",
  "CRAWLER_ACCESS_SECRET",
  "DATAFORSEO_API_KEY",
  "DUB_API_KEY",
  "GOOGLE_MAPS_API_KEY",
  "LOOPS_API_KEY",
  "LOOPS_WEBHOOK_SECRET",
  "META_CONVERSIONS_API_TOKEN",
  "OPENAI_SIWC_CLIENT_SECRET",
  "OPENROUTER_API_KEY",
  "POSTHOG_ACCOUNT_DELETION_API_KEY",
  "STRIPE_PROJECTS_API_KEY",
  "STRIPE_PROJECTS_SIGNING_SECRET",
  "TREG_API_TOKEN",
  "TRUSTPILOT_API_KEY",
  "TRUSTPILOT_API_SECRET",
  "TURNSTILE_SECRET_KEY",
  "WEB_BOT_AUTH_JWK",
];
const optionalAuditSecrets = [
  "AUTUMN_SECRET_KEY",
  "CONTEXT_API_KEY",
  "CRAWLER_ACCESS_SECRET",
  "DATAFORSEO_API_KEY",
  "TREG_API_TOKEN",
  "WEB_BOT_AUTH_JWK",
];

// 19) 18/21 app live secrets with only one provided, and audit-side reappearance,
// must reject before any D1/PUT/state write rather than blanking live secrets.
{
  {
    const world = createWorld();
    for (const name of optionalAppSecrets.slice(0, 18)) {
      addWorkerSecretBinding(world, APP_SCRIPT, name);
    }
    const snapshot = storeSnapshot(world);
    await assert.rejects(
      deployCurrent(world),
      /plan would drop existing live secret binding.*(?:CLORO_API_KEY|AUTUMN_SECRET_KEY|OPENROUTER_API_KEY)/,
    );
    assertPreflightZeroWrites(world, snapshot);
    assert.equal(world.putPayloads[APP_SCRIPT], undefined);
    assert.equal(
      world.workers[APP_SCRIPT].settingsBindings.filter(
        (binding) => binding.type === "secret_text",
      ).length >= 18,
      true,
    );
  }
  {
    const world = createWorld();
    for (const name of optionalAuditSecrets) {
      addWorkerSecretBinding(world, AUDIT_SCRIPT, name);
    }
    const snapshot = storeSnapshot(world);
    await assert.rejects(
      deployCurrent(world),
      /plan would drop existing live secret binding.*(?:AUTUMN_SECRET_KEY|TREG_API_TOKEN|WEB_BOT_AUTH_JWK)/,
    );
    assertPreflightZeroWrites(world, snapshot);
    assert.equal(world.putPayloads[AUDIT_SCRIPT], undefined);
    assert.equal(
      world.workers[AUDIT_SCRIPT].settingsBindings.some(
        (binding) => binding.name === "TREG_API_TOKEN",
      ),
      true,
    );
  }
  record(
    "19 18/21 app single-provided and audit-side reappearing secrets refused before writes",
  );
}

// 20) Normal optional secrets: only configured/live nonempty secrets are sent,
// no empty secret_text payloads, no audit inheritance, and valid nonempty values survive.
{
  const world = createWorld();
  addWorkerSecretBinding(world, APP_SCRIPT, "CLORO_API_KEY");
  const result = await deployCurrent(world, {
    CLORO_API_KEY: "synthetic-cloro-nonempty",
    TREG_API_TOKEN: "synthetic-treg-nonempty",
  });
  assert.equal(result.plan.resources.DB.action, "update");
  assert.equal(countPut(world, "worker", APP_SCRIPT), 1);
  assert.equal(countPut(world, "worker", AUDIT_SCRIPT), 1);
  const appSecretTexts = world.putPayloads[APP_SCRIPT].metadata.bindings.filter(
    (binding) => binding.type === "secret_text",
  );
  const auditSecretTexts = world.putPayloads[
    AUDIT_SCRIPT
  ].metadata.bindings.filter((binding) => binding.type === "secret_text");
  assert.deepEqual(appSecretTexts.map((binding) => binding.name).sort(), [
    "CLORO_API_KEY",
    "DATAFORSEO_API_KEY",
    "TREG_API_TOKEN",
  ]);
  assert.deepEqual(auditSecretTexts.map((binding) => binding.name).sort(), [
    "DATAFORSEO_API_KEY",
    "TREG_API_TOKEN",
  ]);
  for (const [label, secretBindings] of [
    ["app", appSecretTexts],
    ["audit", auditSecretTexts],
  ]) {
    for (const binding of secretBindings) {
      assert.equal(
        typeof binding.text === "string" && binding.text.trim().length > 0,
        true,
        `${label} secret ${binding.name} must be nonempty in PUT metadata`,
      );
    }
  }
  assert.equal(
    appSecretTexts.find((binding) => binding.name === "CLORO_API_KEY")?.text,
    "synthetic-cloro-nonempty",
  );
  assert.equal(
    auditSecretTexts.find((binding) => binding.name === "TREG_API_TOKEN")?.text,
    "synthetic-treg-nonempty",
  );
  const allAppBindingNames = new Set(
    world.putPayloads[APP_SCRIPT].metadata.bindings.map(
      (binding) => binding.name,
    ),
  );
  for (const absent of [
    "OPENROUTER_API_KEY",
    "TURNSTILE_SECRET_KEY",
    "AUTUMN_SECRET_KEY",
  ]) {
    assert.equal(
      allAppBindingNames.has(absent),
      false,
      `absent optional ${absent} must be omitted`,
    );
  }
  assert.equal(
    world.putPayloads[AUDIT_SCRIPT].metadata.bindings.some(
      (binding) => binding.type === "inherit",
    ),
    false,
  );
  const appInherits = world.putPayloads[APP_SCRIPT].metadata.bindings.filter(
    (binding) => binding.type === "inherit",
  );
  assert.deepEqual(appInherits.map((binding) => binding.name).sort(), [
    "BETTER_AUTH_SECRET",
    "GOOGLE_CLIENT_SECRET",
  ]);
  assert.ok(
    appInherits.every(
      (binding) => (binding.version_id ?? binding.versionId) === "latest",
    ),
  );
  record(
    "20 normal optional secrets omit absent keys, send only nonempty values, keep auth inheritance strict",
  );
}

// 21) Empty/whitespace configured secrets and missing live values stop before any write.
{
  for (const [label, secretName, value] of [
    ["empty", "CLORO_API_KEY", ""],
    ["whitespace", "TREG_API_TOKEN", "   "],
  ]) {
    const world = createWorld();
    addWorkerSecretBinding(world, APP_SCRIPT, secretName);
    const snapshot = storeSnapshot(world);
    await assert.rejects(
      deployCurrent(world, { [secretName]: value }),
      new RegExp(
        `Secret ${secretName} is configured but empty or whitespace-only`,
      ),
    );
    assertPreflightZeroWrites(world, snapshot);
    assert.equal(world.putPayloads[APP_SCRIPT], undefined);
    assert.equal(
      world.workers[APP_SCRIPT].settingsBindings.some(
        (binding) => binding.name === secretName,
      ),
      true,
      `${label} configured secret must remain live untouched`,
    );
  }
  {
    const world = createWorld();
    addWorkerSecretBinding(world, APP_SCRIPT, "CLORO_API_KEY");
    const snapshot = storeSnapshot(world);
    await assert.rejects(
      deployCurrent(world),
      /plan would drop existing live secret binding.*CLORO_API_KEY/,
    );
    assertPreflightZeroWrites(world, snapshot);
    assert.equal(world.putPayloads[APP_SCRIPT], undefined);
    assert.equal(
      world.workers[APP_SCRIPT].settingsBindings.some(
        (binding) => binding.name === "CLORO_API_KEY",
      ),
      true,
    );
  }
  record(
    "21 empty/whitespace configured and missing-live optional secrets refused before writes",
  );
}

// 22) Legal retry with nonempty optional secrets, then second publish zero CF writes.
{
  const overrides = {
    CLORO_API_KEY: "synthetic-cloro-retry",
    TREG_API_TOKEN: "synthetic-treg-retry",
  };
  const world = createWorld();
  world.failOn = { kind: "worker", scriptName: APP_SCRIPT, mode: "lost" };
  await assert.rejects(
    runDeployPass(world, envConfig({ overrides })),
    /simulated lost Worker response/,
  );
  assert.equal(countPut(world, "worker", AUDIT_SCRIPT), 1);
  assert.equal(countPut(world, "worker", APP_SCRIPT), 1);
  assert.equal(
    countPut(world, "workflow", "search-notifications-workflow-selfhost"),
    0,
  );
  const firstAppSecrets = world.putPayloads[
    APP_SCRIPT
  ].metadata.bindings.filter((binding) => binding.type === "secret_text");
  assert.ok(
    firstAppSecrets.some(
      (b) => b.name === "CLORO_API_KEY" && b.text === "synthetic-cloro-retry",
    ),
  );
  assert.ok(
    firstAppSecrets.every(
      (b) => typeof b.text === "string" && b.text.trim().length > 0,
    ),
  );
  await deployCurrent(world, overrides);
  assert.equal(countPut(world, "worker", AUDIT_SCRIPT), 1);
  assert.equal(countPut(world, "worker", APP_SCRIPT), 1);
  assert.equal(
    countPut(world, "workflow", "search-notifications-workflow-selfhost"),
    1,
  );
  assert.equal(
    countPut(world, "workflow", "weekly-report-workflow-selfhost"),
    1,
  );
  assert.deepEqual(d1AppliedNames(world), migrationFiles);
  const afterRecovery = {
    d1Writes: world.d1Writes,
    d1MigrationInserts: world.d1MigrationInserts,
    puts: countAllPuts(world),
    stateWrites: world.stateWrites,
  };
  const second = await deployCurrent(world, overrides);
  assert.equal(second.plan.resources.DB.action, "noop");
  assert.equal(world.d1Writes, afterRecovery.d1Writes);
  assert.equal(world.d1MigrationInserts, afterRecovery.d1MigrationInserts);
  assert.equal(countAllPuts(world), afterRecovery.puts);
  assert.equal(world.stateWrites - afterRecovery.stateWrites, 3);
  assert.deepEqual(d1AppliedNames(world), migrationFiles);
  const afterSecondState = world.stateWrites;
  const third = await deployCurrent(world, overrides);
  assert.equal(third.plan.resources.DB.action, "noop");
  assert.equal(world.d1Writes, afterRecovery.d1Writes);
  assert.equal(world.d1MigrationInserts, afterRecovery.d1MigrationInserts);
  assert.equal(countAllPuts(world), afterRecovery.puts);
  assert.equal(world.stateWrites - afterSecondState, 3);
  assert.deepEqual(d1AppliedNames(world), migrationFiles);
  record(
    "22 lost-response recovery and second/third publish with optional secrets keep valid payloads and zero CF/D1 rewrite",
  );
}

// 23) Remote drift after plan-time checks must be re-read at upload time and issue no wrong PUT.
{
  for (const [label, scriptName, bindingName, field, value] of [
    ["audit", AUDIT_SCRIPT, "KV", "namespace_id", "kv-drift-after-plan"],
    ["app", APP_SCRIPT, "OAUTH_KV", "namespace_id", "oauth-drift-after-plan"],
  ]) {
    const world = createWorld();
    world.afterPlan = () => {
      setWorkerBindingField(world, scriptName, bindingName, field, value);
    };
    await assert.rejects(
      deployCurrent(world),
      /target drifted between plan and upload|target mismatch|does not match/,
    );
    assert.equal(
      world.putPayloads[scriptName],
      undefined,
      `${label} drifted Worker must not receive PUT`,
    );
    if (scriptName === AUDIT_SCRIPT) {
      assert.equal(countAllPuts(world), 0);
      assert.equal(world.putPayloads[APP_SCRIPT], undefined);
      assert.equal(countPut(world, "worker", APP_SCRIPT), 0);
    } else {
      assert.equal(countPut(world, "worker", AUDIT_SCRIPT), 1);
      assert.equal(countPut(world, "worker", APP_SCRIPT), 0);
    }
    assert.equal(
      countPut(world, "workflow", "search-notifications-workflow-selfhost"),
      0,
    );
    assert.equal(
      countPut(world, "workflow", "weekly-report-workflow-selfhost"),
      0,
    );
    assert.equal(
      Object.hasOwn(world.workflows, "search-notifications-workflow-selfhost"),
      false,
    );
    assert.equal(
      Object.hasOwn(world.workflows, "weekly-report-workflow-selfhost"),
      false,
    );
    assert.equal(world.d1MigrationInserts, 17);
  }
  record(
    "23 post-plan remote target drift caught again at upload without wrong Worker/Workflow PUT",
  );
}

console.log(
  `Selfhost executor simulation passed (${generated.length} scenarios): ${generated.join(", ")}`,
);
