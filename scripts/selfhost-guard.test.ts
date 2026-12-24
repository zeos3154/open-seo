import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  SELFHOST_MIGRATION_BASELINE,
  validateGuardedSelfhostPlan,
} from "alchemy/Cli/commands/deploy";

const ACCOUNT_ID = "fake";
const DATABASE_ID = "00000000-1111-4222-8333-444444444444";
const KV_NAMESPACE_ID = "22222222-2222-4222-8222-222222222222";
const OAUTH_KV_NAMESPACE_ID = "33333333-3333-4333-8333-333333333333";
const R2_BUCKET_NAME = "open-seo-r2-selfhost";
const ACCESS_APP_ID = "11111111-2222-4333-8444-555555555555";
const ACTIVE_VERSION = "01234567-89ab-4def-a123-456789abcdef";
const OTHER_VERSION = "abcdef01-2345-4def-a123-0123456789ab";

const DIRECT = {
  accountId: ACCOUNT_ID,
  databaseId: DATABASE_ID,
  accessAppId: ACCESS_APP_ID,
  releaseTag: "v0.1.37",
};

type Reason = Record<string, any>;
type Plan = Parameters<typeof validateGuardedSelfhostPlan>[0];

const workflowSpecs = {
  "ai-visibility-workflow-selfhost": {
    workflowName: "ai-visibility-workflow-selfhost",
    className: "AiVisibilityWorkflow",
    scriptName: "open-seo-selfhost",
  },
  "local-rank-workflow-selfhost": {
    workflowName: "local-rank-workflow-selfhost",
    className: "LocalRankWorkflow",
    scriptName: "open-seo-selfhost",
  },
  "rank-check-workflow-selfhost": {
    workflowName: "rank-check-workflow-selfhost",
    className: "RankCheckWorkflow",
    scriptName: "open-seo-selfhost",
  },
  "site-audit-workflow-selfhost": {
    workflowName: "site-audit-workflow-selfhost",
    className: "SiteAuditWorkflow",
    scriptName: "open-seo-selfhost-audit",
  },
  "search-notifications-workflow-selfhost": {
    workflowName: "search-notifications-workflow-selfhost",
    className: "SearchNotificationsWorkflow",
    scriptName: "open-seo-selfhost",
  },
  "weekly-report-workflow-selfhost": {
    workflowName: "weekly-report-workflow-selfhost",
    className: "WeeklyReportWorkflow",
    scriptName: "open-seo-selfhost",
  },
} as const;
const legacyWorkflows = new Set([
  "ai-visibility-workflow-selfhost",
  "local-rank-workflow-selfhost",
  "rank-check-workflow-selfhost",
  "site-audit-workflow-selfhost",
]);

function digest(hashes: Record<string, string>) {
  return createHash("sha256")
    .update(
      Object.keys(hashes)
        .sort()
        .map((name) => `${name}:${hashes[name]}`)
        .join("\n"),
    )
    .digest("hex");
}

function readMigrationHashes() {
  const directory = resolve("drizzle/sqlite");
  const files = readdirSync(directory)
    .filter((name) => name.endsWith(".sql"))
    .sort();
  return Object.fromEntries(
    files.map((name) => {
      const sql = readFileSync(resolve(directory, name), "utf8");
      return [name, createHash("sha256").update(sql).digest("hex")];
    }),
  );
}

const allHashes = readMigrationHashes();
const legacyHashes = Object.fromEntries(
  Object.entries(allHashes).filter(([name]) => Number(name.slice(0, 4)) < 75),
);

const workerGuard = (inheritAuthSecrets: boolean) => ({
  accountId: ACCOUNT_ID,
  databaseId: DATABASE_ID,
  activeVersion: ACTIVE_VERSION,
  latestVersion: ACTIVE_VERSION,
  inheritAuthSecrets,
  direct: true,
  releaseTag: "v0.1.37",
  sourceFingerprint: "a".repeat(64),
  appScriptName: "open-seo-selfhost",
  auditScriptName: "open-seo-selfhost-audit",
});
const RELEASE_TAG = "v0.1.37";
const directGuard = {
  accountId: ACCOUNT_ID,
  databaseId: DATABASE_ID,
  accessAppId: ACCESS_APP_ID,
  direct: true,
  releaseTag: RELEASE_TAG,
  appScriptName: "open-seo-selfhost",
  auditScriptName: "open-seo-selfhost-audit",
};
const workflowProps = (fqn: keyof typeof workflowSpecs) => ({
  ...workflowSpecs[fqn],
  ...(legacyWorkflows.has(fqn)
    ? {}
    : {
        selfhostReleaseGuard: {
          accountId: ACCOUNT_ID,
          databaseId: DATABASE_ID,
          accessAppId: ACCESS_APP_ID,
          direct: true,
          releaseTag: RELEASE_TAG,
          appScriptName: "open-seo-selfhost",
          auditScriptName: "open-seo-selfhost-audit",
        },
      }),
});

function makePlan({
  legacyState = true,
  mutate,
}: { legacyState?: boolean; mutate?: (plan: Reason) => void } = {}): Plan {
  const workerNode = (inheritAuthSecrets: boolean) => {
    const guard = workerGuard(inheritAuthSecrets);
    return {
      action: "update",
      props: { selfhostReleaseGuard: guard },
      resource: {
        Type: "Cloudflare.Worker",
        Props: { selfhostReleaseGuard: guard },
      },
      state: {
        resourceType: "Cloudflare.Worker",
        status: "updated",
        props: { selfhostReleaseGuard: { ...guard } },
      },
      bindings: [
        {
          action: "noop",
          data: {
            bindings: [
              { type: "d1", name: "DB", databaseId: DATABASE_ID },
              {
                type: "kv_namespace",
                name: "KV",
                namespaceId: KV_NAMESPACE_ID,
              },
              ...(inheritAuthSecrets
                ? [
                    {
                      type: "kv_namespace",
                      name: "OAUTH_KV",
                      namespaceId: OAUTH_KV_NAMESPACE_ID,
                    },
                  ]
                : []),
              { type: "r2_bucket", name: "R2", bucketName: R2_BUCKET_NAME },
            ],
          },
        },
      ],
    };
  };
  const resources: Reason = {
    "open-seo": workerNode(true),
    "open-seo-audit": workerNode(false),
    DB: {
      action: legacyState ? "update" : "noop",
      props: {
        migrationsDir: "drizzle/sqlite",
        migrationsTable: "d1_migrations",
        selfhostReleaseGuard: directGuard,
      },
      resource: {
        Type: "Cloudflare.D1Database",
        Props: {
          migrationsDir: "drizzle/sqlite",
          migrationsTable: "d1_migrations",
          selfhostReleaseGuard: directGuard,
        },
      },
      state: {
        resourceType: "Cloudflare.D1Database",
        status: "updated",
        props: {
          migrationsDir: "drizzle/sqlite",
          migrationsTable: "d1_migrations",
        },
        attr: {
          accountId: ACCOUNT_ID,
          databaseId: DATABASE_ID,
          migrationsDir: "drizzle/sqlite",
          migrationsTable: "d1_migrations",
          migrationsHashes: { ...(legacyState ? legacyHashes : allHashes) },
        },
      },
      bindings: [],
    },
    SelfHostAccess: {
      action: "noop",
      props: {},
      resource: { Type: "Cloudflare.Access.Application", Props: {} },
      state: {
        resourceType: "Cloudflare.Access.Application",
        status: "created",
        attr: { applicationId: ACCESS_APP_ID },
      },
      bindings: [],
    },
  };
  const targetAttrs = {
    KV: { namespaceId: KV_NAMESPACE_ID },
    OAUTH_KV: { namespaceId: OAUTH_KV_NAMESPACE_ID },
    R2: { bucketName: R2_BUCKET_NAME },
  } as const;
  for (const [fqn, type] of [
    ["KV", "Cloudflare.KV.Namespace"],
    ["OAUTH_KV", "Cloudflare.KV.Namespace"],
    ["R2", "Cloudflare.R2.Bucket"],
    ["SelfHostAllowUsers", "Cloudflare.Access.Policy"],
  ] as const) {
    resources[fqn] = {
      action: "noop",
      props: {},
      resource: { Type: type, Props: {} },
      state: {
        resourceType: type,
        status: "created",
        ...(fqn in targetAttrs
          ? { attr: targetAttrs[fqn as keyof typeof targetAttrs] }
          : {}),
      },
      bindings: [],
    };
  }
  for (const [fqn, spec] of Object.entries(workflowSpecs)) {
    const exists = legacyWorkflows.has(fqn);
    const props = workflowProps(fqn as keyof typeof workflowSpecs);
    if (!exists && legacyState) {
      resources[fqn] = {
        action: "create",
        props,
        resource: { Type: "Cloudflare.Workflow", Props: props },
        state: undefined,
        bindings: [],
      };
    } else {
      resources[fqn] = {
        action: "noop",
        props,
        resource: { Type: "Cloudflare.Workflow", Props: props },
        state: {
          resourceType: "Cloudflare.Workflow",
          status: "created",
          attr: { ...spec },
        },
        bindings: [],
      };
    }
  }
  resources["open-seo-audit"].prerequisites = ["DB"];
  resources["open-seo"].prerequisites = ["open-seo-audit"];
  resources["search-notifications-workflow-selfhost"].prerequisites = [
    "open-seo",
  ];
  resources["weekly-report-workflow-selfhost"].prerequisites = [
    "search-notifications-workflow-selfhost",
  ];
  const plan: Reason = {
    resources,
    actions: {},
    actionDeletions: {},
    deletions: {},
    cycleMembers: new Set<string>(),
    output: {},
  };
  mutate?.(plan);
  return plan as unknown as Plan;
}

describe("selfhost plan guard baselines", () => {
  it("pins the exact 75-file legacy and 92-file v0.1.37 migration sets", () => {
    expect(SELFHOST_MIGRATION_BASELINE).toMatchObject({
      legacyCount: 75,
      currentCount: 92,
    });
    expect(Object.keys(allHashes)).toHaveLength(92);
    expect(Object.keys(legacyHashes)).toHaveLength(75);
    expect(digest(allHashes)).toBe(SELFHOST_MIGRATION_BASELINE.currentDigest);
    expect(digest(legacyHashes)).toBe(SELFHOST_MIGRATION_BASELINE.legacyDigest);
  });
});

describe("validateGuardedSelfhostPlan", () => {
  it("accepts the exact 75→92 upgrade and the 92-file steady state", () => {
    expect(() =>
      validateGuardedSelfhostPlan(makePlan(), [], DIRECT),
    ).not.toThrow();
    expect(() =>
      validateGuardedSelfhostPlan(makePlan({ legacyState: false }), [], DIRECT),
    ).not.toThrow();
  });

  it("accepts partial progress after the D1 migration and after one new workflow", () => {
    const afterD1 = makePlan({
      legacyState: false,
      mutate: (plan) => {
        for (const fqn of [
          "search-notifications-workflow-selfhost",
          "weekly-report-workflow-selfhost",
        ] as const) {
          plan.resources[fqn] = {
            action: "create",
            props: workflowProps(fqn),
            resource: {
              Type: "Cloudflare.Workflow",
              Props: workflowProps(fqn),
            },
            prerequisites:
              fqn === "weekly-report-workflow-selfhost"
                ? ["search-notifications-workflow-selfhost"]
                : ["open-seo"],
            state: undefined,
            bindings: [],
          };
        }
      },
    });
    expect(() =>
      validateGuardedSelfhostPlan(afterD1, [], DIRECT),
    ).not.toThrow();

    const oneWorkflow = makePlan({
      legacyState: false,
      mutate: (plan) => {
        const fqn = "search-notifications-workflow-selfhost";
        plan.resources[fqn] = {
          action: "create",
          props: workflowProps(fqn),
          resource: {
            Type: "Cloudflare.Workflow",
            Props: workflowProps(fqn),
          },
          prerequisites: ["open-seo"],
          state: undefined,
          bindings: [],
        };
      },
    });
    expect(() =>
      validateGuardedSelfhostPlan(oneWorkflow, [], DIRECT),
    ).not.toThrow();
  });

  it.each([
    [
      "wrong D1 pin",
      "direct",
      { databaseId: OTHER_VERSION },
      /D1 state does not match/,
    ],
    [
      "wrong account pin",
      "direct",
      { accountId: "other" },
      /D1 state does not match/,
    ],
    [
      "wrong Access pin",
      "direct",
      { accessAppId: OTHER_VERSION },
      /D1 is missing its pinned direct release guard|Access state does not match/,
    ],
    [
      "existing worker prior guard missing direct",
      "mutation",
      (plan: Reason) => {
        const prior = {
          ...plan.resources["open-seo"].state.props.selfhostReleaseGuard,
        };
        delete prior.direct;
        plan.resources["open-seo"].state.props.selfhostReleaseGuard = prior;
      },
      /existing state lacks its prior protected guard with direct: true/,
    ],
    [
      "app KV target mismatch",
      "mutation",
      (plan: Reason) => {
        const binding = plan.resources[
          "open-seo"
        ].bindings[0].data.bindings.find(
          (candidate: Reason) => candidate.name === "KV",
        );
        binding.namespaceId = "44444444-4444-4444-8444-444444444444";
      },
      /protected target binding KV does not match its protected resource target/,
    ],
    [
      "app OAUTH_KV and KV swapped",
      "mutation",
      (plan: Reason) => {
        const bindings = plan.resources["open-seo"].bindings[0].data.bindings;
        const kv = bindings.find(
          (candidate: Reason) => candidate.name === "KV",
        );
        const oauth = bindings.find(
          (candidate: Reason) => candidate.name === "OAUTH_KV",
        );
        kv.namespaceId = OAUTH_KV_NAMESPACE_ID;
        oauth.namespaceId = KV_NAMESPACE_ID;
      },
      /protected target binding KV does not match its protected resource target/,
    ],
    [
      "app duplicate KV target",
      "mutation",
      (plan: Reason) => {
        const bindings = plan.resources["open-seo"].bindings[0].data.bindings;
        bindings.push({
          type: "kv_namespace",
          name: "KV",
          namespaceId: KV_NAMESPACE_ID,
        });
      },
      /duplicate protected target binding KV/,
    ],
    [
      "app missing R2 target",
      "mutation",
      (plan: Reason) => {
        const bindings = plan.resources["open-seo"].bindings[0].data.bindings;
        plan.resources["open-seo"].bindings[0].data.bindings = bindings.filter(
          (candidate: Reason) => candidate.name !== "R2",
        );
      },
      /missing required protected target binding R2/,
    ],
    [
      "app unresolved KV target",
      "mutation",
      (plan: Reason) => {
        const binding = plan.resources[
          "open-seo"
        ].bindings[0].data.bindings.find(
          (candidate: Reason) => candidate.name === "KV",
        );
        binding.namespaceId = undefined;
      },
      /protected target binding KV is missing or unresolved/,
    ],
    [
      "audit unexpected OAUTH_KV target",
      "mutation",
      (plan: Reason) => {
        plan.resources["open-seo-audit"].bindings[0].data.bindings.push({
          type: "kv_namespace",
          name: "OAUTH_KV",
          namespaceId: OAUTH_KV_NAMESPACE_ID,
        });
      },
      /unexpected protected target binding OAUTH_KV/,
    ],
    [
      "wrong migration hash",
      "mutation",
      (plan: Reason) => {
        const [name] = Object.keys(legacyHashes);
        plan.resources.DB.state.attr.migrationsHashes[name] = "0".repeat(64);
      },
      /D1 state is not the pinned/,
    ],
    [
      "crude migration count",
      "mutation",
      (plan: Reason) => {
        delete plan.resources.DB.state.attr.migrationsHashes[
          "0074_user_distance_unit.sql"
        ];
      },
      /D1 state is not the pinned/,
    ],
    [
      "legacy D1 left unmigrated",
      "mutation",
      (plan: Reason) => {
        plan.resources.DB.action = "noop";
      },
      /unexpected D1 plan action/,
    ],
    [
      "current D1 re-migrated",
      "mutation",
      (plan: Reason) => {
        plan.resources.DB.action = "update";
      },
      /unexpected D1 plan action/,
      false,
    ],
    [
      "missing new workflow",
      "mutation",
      (plan: Reason) => {
        delete plan.resources["weekly-report-workflow-selfhost"];
      },
      /unexpected resource set/,
    ],
    [
      "extra resource",
      "mutation",
      (plan: Reason) => {
        plan.resources["extra-resource"] = {
          action: "noop",
          resource: { Type: "Cloudflare.Worker", Props: {} },
          state: { resourceType: "Cloudflare.Worker", status: "updated" },
          bindings: [],
        };
      },
      /unexpected resource set/,
    ],
    [
      "new workflow retargeted to another script",
      "mutation",
      (plan: Reason) => {
        plan.resources[
          "search-notifications-workflow-selfhost"
        ].props.scriptName = "other-worker";
      },
      /does not target the expected class and Worker/,
    ],
    [
      "new workflow wrong class",
      "mutation",
      (plan: Reason) => {
        plan.resources["weekly-report-workflow-selfhost"].props.className =
          "OtherWorkflow";
      },
      /does not target the expected class and Worker/,
    ],
    [
      "existing workflow wrong class",
      "mutation",
      (plan: Reason) => {
        const node = plan.resources["site-audit-workflow-selfhost"];
        node.resource.Props.className = "OtherWorkflow";
        node.state.attr.className = "OtherWorkflow";
      },
      /does not target the expected class and Worker/,
    ],
    [
      "worker replacement",
      "mutation",
      (plan: Reason) => {
        plan.resources["open-seo"].action = "replace";
      },
      /unexpected Worker state or plan action/,
    ],
    [
      "worker missing D1 binding",
      "mutation",
      (plan: Reason) => {
        plan.resources["open-seo"].bindings = [];
      },
      /does not bind exactly the existing D1 database/,
    ],
    [
      "worker wrong D1 binding",
      "mutation",
      (plan: Reason) => {
        plan.resources["open-seo"].bindings[0].data.bindings[0].databaseId =
          OTHER_VERSION;
      },
      /does not bind exactly the existing D1 database/,
    ],
    [
      "missing worker release guard",
      "mutation",
      (plan: Reason) => {
        delete plan.resources["open-seo"].props.selfhostReleaseGuard;
        delete plan.resources["open-seo"].resource.Props.selfhostReleaseGuard;
      },
      /missing its expected protected upload guard/,
    ],
    [
      "worker guard direct flag off",
      "mutation",
      (plan: Reason) => {
        plan.resources["open-seo"].props.selfhostReleaseGuard.direct = false;
      },
      /missing its expected protected upload guard/,
    ],
    [
      "worker guard active/latest mismatch",
      "mutation",
      (plan: Reason) => {
        plan.resources["open-seo"].props.selfhostReleaseGuard.latestVersion =
          OTHER_VERSION;
      },
      /missing its expected protected upload guard/,
    ],
    [
      "audit worker inherit-secrets mode changed",
      "mutation",
      (plan: Reason) => {
        plan.resources[
          "open-seo-audit"
        ].props.selfhostReleaseGuard.inheritAuthSecrets = true;
      },
      /missing its expected protected upload guard/,
    ],
    [
      "worker source fingerprints differ",
      "mutation",
      (plan: Reason) => {
        plan.resources[
          "open-seo-audit"
        ].props.selfhostReleaseGuard.sourceFingerprint = "b".repeat(64);
      },
      /inconsistent source fingerprints/,
    ],
    [
      "new workflow already present before D1 migration",
      "mutation",
      (plan: Reason) => {
        const fqn = "search-notifications-workflow-selfhost";
        const spec = workflowSpecs[fqn];
        const props = workflowProps(fqn as keyof typeof workflowSpecs);
        plan.resources[fqn] = {
          action: "noop",
          props,
          resource: { Type: "Cloudflare.Workflow", Props: props },
          state: {
            resourceType: "Cloudflare.Workflow",
            status: "created",
            attr: { ...spec },
          },
          prerequisites: ["open-seo"],
          bindings: [],
        };
      },
      /expected initial Workflow creation/,
    ],
    [
      "deletion present",
      "mutation",
      (plan: Reason) => {
        plan.deletions.DB = {};
      },
      /tasks, deletions, cycles/,
    ],
  ])("rejects %s", (_name, mode, value, pattern, legacyState = true) => {
    if (mode === "direct") {
      expect(() =>
        validateGuardedSelfhostPlan(makePlan(), [], {
          ...DIRECT,
          ...(value as Record<string, string>),
        }),
      ).toThrow(pattern as RegExp);
      return;
    }
    expect(() =>
      validateGuardedSelfhostPlan(
        makePlan({
          legacyState: legacyState as boolean,
          mutate: value as (plan: Reason) => void,
        }),
        [],
        DIRECT,
      ),
    ).toThrow(pattern as RegExp);
  });

  it("rejects actions, cycles and old replacement generations", () => {
    expect(() =>
      validateGuardedSelfhostPlan(
        makePlan({
          mutate: (plan) => {
            plan.actions.run = {};
          },
        }),
        [],
        DIRECT,
      ),
    ).toThrow(/tasks, deletions, cycles/);
    expect(() =>
      validateGuardedSelfhostPlan(
        makePlan({
          mutate: (plan) => {
            plan.cycleMembers.add("open-seo");
          },
        }),
        [],
        DIRECT,
      ),
    ).toThrow(/tasks, deletions, cycles/);
    expect(() => validateGuardedSelfhostPlan(makePlan(), [{}], DIRECT)).toThrow(
      /tasks, deletions, cycles/,
    );
  });
});
