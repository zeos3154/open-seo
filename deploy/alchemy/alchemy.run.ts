/* eslint-disable max-lines -- the one production stack: every Worker, binding, var and secret is declared here */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { sortBy } from "remeda";
import * as Alchemy from "alchemy";
import * as Cloudflare from "alchemy/Cloudflare";
import * as CfWorkers from "@distilled.cloud/cloudflare/workers";
import * as ZeroTrust from "@distilled.cloud/cloudflare/zero-trust";
import * as Config from "effect/Config";
import * as Console from "effect/Console";
import * as Effect from "effect/Effect";
import * as Stream from "effect/Stream";
import { Option, Redacted } from "effect";
import { unstable_readConfig } from "wrangler";
import { z } from "zod";
import {
  emailAccessGate,
  HOSTED_PROD_STAGE,
  readWorkersSubdomain,
  requireAllowedEmails,
  workerName,
} from "./alchemy.access.ts";
import { readCustomDomain } from "./alchemy.domains.ts";

// Preview hostnames are `open-seo-<stage>.<WORKERS_SUBDOMAIN>` — the naming
// lives in alchemy.access.ts, shared with the Access wildcard the security
// boundary depends on.

// Alchemy v2 stack for SaaS deployments — previews, prod, and Cloudflare
// self-hosting. Stage semantics, security model, and credentials are
// documented once in docs/maintainers/preview-deployments.md.
//
// - Any stage except "hosted-prod": fresh stage-suffixed resources. Previews
//   deploy via `pnpm deploy:preview --stage <name>`; self-hosters via
//   `pnpm deploy:selfhost` (stage "selfhost", no flag to pass).
// - Stage "hosted-prod": names the EXISTING openseo.so production resources
//   so `--adopt` imports them. Deployed only by the manual GitHub workflow
//   (.github/workflows/deploy-production.yml), which supplies secrets from
//   the GitHub `production` environment.
//
// Local dev and Docker self-host do NOT use this stack (wrangler.jsonc +
// @cloudflare/vite-plugin). This stack deploys the PREBUILT `vite build`
// output — Alchemy never runs Vite.

// The worker's runtime contract — compatibility date/flags, crons,
// observability, placement, DO/workflow classes — has one source of truth:
// wrangler.jsonc (what local dev and Docker self-host already run). Only
// stage-dependent values (names, domains, env, and prod's placement override)
// live in this file.
// unstable_readConfig ships types too loose to lint; validate what we consume.
const wrangler = z
  .object({
    compatibility_date: z.string(),
    compatibility_flags: z.array(z.string()),
    triggers: z.object({ crons: z.array(z.string()) }),
    observability: z
      .object({
        enabled: z.boolean().optional(),
        traces: z.object({ enabled: z.boolean().optional() }).optional(),
      })
      .optional(),
    placement: z.object({ mode: z.enum(["off", "smart"]) }).optional(),
    durable_objects: z.object({
      bindings: z.array(z.object({ name: z.string(), class_name: z.string() })),
    }),
    workflows: z.array(
      z.object({
        binding: z.string(),
        name: z.string(),
        class_name: z.string(),
        // Set when the workflow class lives in the open-seo-audit aux
        // worker; alchemy substitutes the stage-suffixed worker name below.
        script_name: z.string().optional(),
      }),
    ),
  })
  .parse(unstable_readConfig({ config: "wrangler.jsonc" }));

// Physical names of the wrangler-era production resources (see git history of
// wrangler.jsonc). Adoption matches on these exact names/titles.
const DIRECT_SELFHOST_DOMAIN = "openseo.willship.dev";
const SELFHOST_DIRECT_RELEASE = "v0.1.37";
const SELFHOST_DIRECT_WORKFLOWS = new Set([
  "search-notifications-workflow",
  "weekly-report-workflow",
]);
// A deterministic fingerprint of the runtime source and lock/config files
// that produce the two Workers. Guarded direct releases embed it in Worker
// tags so a retry after a lost upload response can verify the remote target
// without re-uploading, while any code/config change forces a new upload.
const selfhostSourceFingerprint = () => {
  const buildConfigs = sortBy(
    readdirSync(".").filter((name) =>
      /^(?:vite.*\.(?:ts|js|mjs)|tsconfig.*\.json|(?:cloudflare|everyapp)\.config\.ts)$/.test(
        name,
      ),
    ),
    (name) => name,
  );
  const roots = [
    "src",
    "package.json",
    "pnpm-lock.yaml",
    "wrangler.jsonc",
    "wrangler.audit.jsonc",
    "deploy/alchemy/alchemy.run.ts",
    "deploy/alchemy/alchemy.access.ts",
    "deploy/alchemy/alchemy.domains.ts",
    ...buildConfigs,
  ];
  const files: string[] = [];
  const visit = (path: string) => {
    const stat = statSync(path);
    if (stat.isDirectory()) {
      for (const name of sortBy(readdirSync(path), (entry) => entry)) {
        visit(join(path, name));
      }
      return;
    }
    if (!/\.(test|spec)\.[cm]?[jt]sx?$/.test(path)) files.push(path);
  };
  for (const root of roots) visit(root);
  const hash = createHash("sha256");
  for (const file of sortBy(files, (entry) => entry)) {
    hash.update(relative(process.cwd(), file));
    hash.update("\0");
    hash.update(readFileSync(file));
    hash.update("\0");
  }
  return hash.digest("hex");
};

const PROD_NAMES = {
  d1: "open-seo",
  r2: "open-seo",
  kv: "every-super-seo",
  oauthKv: "OAUTH_KV",
} as const;

const makeResources = (
  stage: string,
  usesD1: boolean,
  dbGuard?: {
    accountId: string;
    databaseId: string;
    accessAppId: string;
    direct: true;
    releaseTag: string;
    appScriptName: string;
    auditScriptName: string;
  },
) => {
  const prod = stage === HOSTED_PROD_STAGE;
  // Prod adopts the LIVE resources; retain makes `alchemy destroy --stage
  // hosted-prod` (or an orphaning refactor) forget state instead of deleting
  // them.
  const keep = Alchemy.RemovalPolicy.retain(prod);
  return {
    // Postgres deploys never touch D1: no database, binding, or SQLite
    // migrations. Dropping it forgets (never deletes) the retained prod D1.
    ...(usesD1
      ? {
          DB: Cloudflare.D1.Database("DB", {
            name: prod ? PROD_NAMES.d1 : `open-seo-db-${stage}`,
            // drizzle-generated SQL migrations; tracked in the same
            // wrangler-compatible table prod already uses.
            migrationsDir: "drizzle/sqlite",
            migrationsTable: "d1_migrations",
            ...(dbGuard ? { selfhostReleaseGuard: dbGuard } : {}),
          }).pipe(keep),
        }
      : {}),
    R2: Cloudflare.R2.Bucket("R2", {
      name: prod ? PROD_NAMES.r2 : `open-seo-r2-${stage}`,
      // Expire cached DataForSEO responses. Prod's lifecycle rules are
      // dashboard-managed; its props stay omitted so alchemy leaves them be.
      ...(prod
        ? {}
        : {
            lifecycleRules: [
              {
                id: "dataforseo-cache-expiry",
                prefix: "dataforseo-cache/",
                deleteObjectsTransition: {
                  condition: { type: "Age", maxAge: 7 * 24 * 60 * 60 },
                },
              },
            ],
          }),
    }).pipe(keep),
    KV: Cloudflare.KV.Namespace("KV", {
      title: prod ? PROD_NAMES.kv : `open-seo-kv-${stage}`,
    }).pipe(keep),
    OAUTH_KV: Cloudflare.KV.Namespace("OAUTH_KV", {
      title: prod ? PROD_NAMES.oauthKv : `open-seo-oauth-kv-${stage}`,
    }).pipe(keep),
    // Feature flags (src/server/lib/featureFlags.ts), app worker and prod
    // only: every other stage, and every self-host, reads them all as off.
    // Alchemy owns just the app. The flags themselves are created and flipped
    // in the Cloudflare dashboard: a managed Flag resource would push its
    // declared state back over a flip made during an outage whenever a deploy
    // updated it.
    ...(prod ? { FLAGS: Cloudflare.Flagship.App("FLAGS", {}).pipe(keep) } : {}),
  };
};

// Prod-only: the existing Hyperdrive config bound by ID. A managed
// Hyperdrive.Connection would need the origin password on every deploy, so
// the config (caching OFF, origin connection limit 30) is managed in the
// Cloudflare dashboard instead.
const hyperdriveBinding = (hyperdriveId: string) => ({
  bindings: [
    { type: "hyperdrive" as const, name: "HYPERDRIVE", id: hyperdriveId },
  ],
});

const optionalVar = (name: string) =>
  Config.string(name).pipe(
    Config.withDefault(""),
    Config.map((value) => value.trim()),
  );

const optionalSecret = (name: string) =>
  Config.redacted(name).pipe(
    Config.option,
    Config.mapOrFail((value) => {
      if (Option.isNone(value)) return Effect.succeed(undefined);
      const trimmed = Redacted.value(value.value).trim();
      if (!trimmed) {
        return Effect.die(
          new Error(
            `Secret ${name} is configured but empty or whitespace-only; refusing to bind an empty secret.`,
          ),
        );
      }
      return Effect.succeed(Redacted.make(trimmed));
    }),
  );

const accessScopeHint =
  " (if this is a permissions error, re-run `pnpm alchemy login deploy/alchemy/alchemy.run.ts --configure`, answer yes to “Customize OAuth scopes?”, and select access:write alongside the defaults)";

/**
 * The account's workers.dev subdomain (`<name>.workers.dev`): the configured
 * WORKERS_SUBDOMAIN when set, else one API read. Every worker hostname this
 * stack deploys derives from it.
 */
const resolveWorkersSubdomain = (configured: string, scopeHint: string) =>
  Effect.gen(function* () {
    if (configured) return configured;
    const { accountId } = yield* yield* Cloudflare.CloudflareEnvironment;
    const observed = yield* CfWorkers.getSubdomain({ accountId }).pipe(
      Effect.catch((error) =>
        Effect.die(
          new Error(
            `Could not read the workers.dev subdomain: ${String(error)}${scopeHint}`,
          ),
        ),
      ),
    );
    return `${observed.subdomain}.workers.dev`;
  });

/**
 * Self-host auth (AUTH_MODE=cloudflare_access): derive the Access values
 * instead of making the user copy them out of the dashboard. TEAM_DOMAIN is
 * the account's Zero Trust team domain (one API read; the team is created —
 * named after the workers.dev subdomain — if the account has none);
 * POLICY_AUD is the audience tag of an alchemy-provisioned Access
 * application whose allow-policy comes from ACCESS_ALLOWED_EMAILS. Explicit
 * env values always win, so a hand-managed Access application keeps
 * working — set both TEAM_DOMAIN and POLICY_AUD and nothing here provisions.
 */
const resolveSelfHostAccess = (
  stage: string,
  provision: boolean,
  workersSubdomain: string,
  customDomain: string,
  existingOnly: boolean,
) =>
  Effect.gen(function* () {
    let teamDomain = yield* optionalVar("TEAM_DOMAIN");
    let policyAud: Alchemy.Input<string> = yield* optionalVar("POLICY_AUD");
    if (!provision || (teamDomain && policyAud)) {
      return { teamDomain, policyAud };
    }
    const { accountId } = yield* yield* Cloudflare.CloudflareEnvironment;

    // The workers.dev subdomain names both the Access application's hostname
    // (which must exist before the Worker resource does) and an auto-created
    // Zero Trust team.
    const subdomain = yield* resolveWorkersSubdomain(
      workersSubdomain,
      accessScopeHint,
    );

    if (!teamDomain) {
      const organization = yield* ZeroTrust.listOrganizationsForAccount({
        accountId,
      }).pipe(
        Effect.catchTag("OrganizationNotFound", () => Effect.succeed(null)),
        Effect.catch((error) =>
          Effect.die(
            new Error(
              // A 403 access.api.error.not_enabled means Zero Trust was never
              // turned on for the account, not a missing login scope.
              String(error).includes("not_enabled")
                ? "Zero Trust isn't enabled on this Cloudflare account yet. Open https://one.dash.cloudflare.com once and pick the Free plan (Cloudflare creates the team for you), then redeploy."
                : `Could not read the Zero Trust organization: ${String(error)}${accessScopeHint}`,
            ),
          ),
        ),
      );
      if (organization?.authDomain) {
        teamDomain = `https://${organization.authDomain}`;
      } else {
        if (existingOnly) {
          return yield* Effect.die(
            new Error(
              "The existing Cloudflare Zero Trust team is not available; refusing to provision one during cutover.",
            ),
          );
        }
        // Fresh account with no Zero Trust team: create one, named after the
        // workers.dev subdomain — both are globally unique account handles.
        const teamName = subdomain.replace(/\.workers\.dev$/, "");
        yield* ZeroTrust.createOrganizationForAccount({
          accountId,
          name: teamName,
          authDomain: `${teamName}.cloudflareaccess.com`,
        }).pipe(
          Effect.catch((error) =>
            Effect.die(
              new Error(
                `Could not create the Zero Trust team "${teamName}": ${String(error)}${accessScopeHint}. You can also create one by hand — open https://one.dash.cloudflare.com once to pick a team name (free plan is fine), then redeploy.`,
              ),
            ),
          ),
        );
        yield* Console.log(
          `Created the Zero Trust team "${teamName}" (${teamName}.cloudflareaccess.com) — its login page is where Cloudflare Access sends users to sign in.`,
        );
        teamDomain = `https://${teamName}.cloudflareaccess.com`;
      }
    }

    if (!policyAud) {
      const allowedEmails = yield* requireAllowedEmails(
        "Set ACCESS_ALLOWED_EMAILS to the comma-separated emails allowed through Cloudflare Access — or set TEAM_DOMAIN and POLICY_AUD to manage the Access application yourself.",
      );
      const application = yield* emailAccessGate({
        policyId: "SelfHostAllowUsers",
        applicationId: "SelfHostAccess",
        policyName: `open-seo ${stage} self-host users`,
        applicationName: `open-seo ${stage}`,
        domain: `${workerName(stage)}.${subdomain}`,
        // The existing protected-stage app already has its original
        // destinations and Managed OAuth. Retain them without a PUT.
        extraDomain: existingOnly ? undefined : customDomain || undefined,
        emails: allowedEmails,
        managedOAuth: !existingOnly,
      });
      policyAud = application.aud;
    }

    return { teamDomain, policyAud };
  });

// Paid-plan Worker limits. A workflow run shares one subrequest budget across
// its steps: a 10,000-page audit spent the 10,000 default before its
// Lighthouse and billing calls, and a self-hosted AI visibility check spent it
// partway through its answers.
const PAID_WORKER_LIMITS = { cpuMs: 300_000, subrequests: 1_000_000 };

// Self-hosts use Cloudflare's defaults unless the operator confirms Workers
// Paid. Stack evaluation also runs for `plan`, so it cannot probe via uploads.
const resolveWorkerLimits = (useDefaults: boolean) =>
  Effect.gen(function* () {
    if (!useDefaults) return { limits: PAID_WORKER_LIMITS };
    const tier = yield* optionalVar("OPENSEO_WORKERS_PLAN");
    if (tier && tier !== "default" && tier !== "paid") {
      return yield* Effect.die(
        new Error("OPENSEO_WORKERS_PLAN must be default or paid."),
      );
    }
    return tier === "paid" ? { limits: PAID_WORKER_LIMITS } : {};
  });

// Secrets/vars resolve from Config (`Config.redacted` → Cloudflare
// `secret_text`, `Config.string` → plaintext var). Previews and self-host pass
// an `--env-file`, which the alchemy CLI loads into Config, NOT process.env;
// the production workflow exports them as job/step env instead.
const googleClientSecret = optionalSecret("GOOGLE_CLIENT_SECRET");
const authSecret = optionalSecret("BETTER_AUTH_SECRET");
const dataEnv = {
  // AUTH_MODE, DATABASE_PROVIDER, BETTER_AUTH_URL, TEAM_DOMAIN, POLICY_AUD,
  // and OPENSEO_OPERATOR_SECRET are stage-dependent and set in the stack body
  // below, which also replaces an unset BETTER_AUTH_SECRET in password mode.
  DATAFORSEO_API_KEY: optionalSecret("DATAFORSEO_API_KEY"),
  TREG_API_TOKEN: optionalSecret("TREG_API_TOKEN"),
  CLORO_API_KEY: optionalSecret("CLORO_API_KEY"),
  SERP_PROVIDER: optionalVar("SERP_PROVIDER"),
  AI_VISIBILITY_PROVIDER: optionalVar("AI_VISIBILITY_PROVIDER"),
  BYPASS_EMAIL_VERIFICATION: optionalVar("BYPASS_EMAIL_VERIFICATION"),
  CRAWLER_ACCESS_SECRET: optionalSecret("CRAWLER_ACCESS_SECRET"),
  WEB_BOT_AUTH_JWK: optionalSecret("WEB_BOT_AUTH_JWK"),
  GOOGLE_CLIENT_ID: optionalVar("GOOGLE_CLIENT_ID"),
  GOOGLE_MAPS_API_KEY: optionalSecret("GOOGLE_MAPS_API_KEY"),
  // Sign in with ChatGPT (hosted only). Unset = no button.
  OPENAI_SIWC_CLIENT_ID: optionalVar("OPENAI_SIWC_CLIENT_ID"),
  OPENAI_SIWC_CLIENT_SECRET: optionalSecret("OPENAI_SIWC_CLIENT_SECRET"),
  OPENROUTER_API_KEY: optionalSecret("OPENROUTER_API_KEY"),
  OPENROUTER_BASE_URL: optionalVar("OPENROUTER_BASE_URL"),
  OPENROUTER_MODEL: optionalVar("OPENROUTER_MODEL"),
  AGENT_MODEL: optionalVar("AGENT_MODEL"),
  CONTEXT_API_KEY: optionalSecret("CONTEXT_API_KEY"),
  AUTUMN_SECRET_KEY: optionalSecret("AUTUMN_SECRET_KEY"),
  AUTUMN_WEBHOOK_SECRET: optionalSecret("AUTUMN_WEBHOOK_SECRET"),
  DUB_API_KEY: optionalSecret("DUB_API_KEY"),
  STRIPE_PROJECTS_SIGNING_SECRET: optionalSecret(
    "STRIPE_PROJECTS_SIGNING_SECRET",
  ),
  STRIPE_PROJECTS_API_KEY: optionalSecret("STRIPE_PROJECTS_API_KEY"),
  META_PIXEL_ID: optionalVar("META_PIXEL_ID"),
  META_CONVERSIONS_API_TOKEN: optionalSecret("META_CONVERSIONS_API_TOKEN"),
  LOOPS_API_KEY: optionalSecret("LOOPS_API_KEY"),
  LOOPS_TRANSACTIONAL_VERIFY_EMAIL_ID: optionalVar(
    "LOOPS_TRANSACTIONAL_VERIFY_EMAIL_ID",
  ),
  LOOPS_TRANSACTIONAL_RESET_PASSWORD_ID: optionalVar(
    "LOOPS_TRANSACTIONAL_RESET_PASSWORD_ID",
  ),
  LOOPS_TRANSACTIONAL_INVITATION_ID: optionalVar(
    "LOOPS_TRANSACTIONAL_INVITATION_ID",
  ),
  LOOPS_PRODUCT_UPDATES_LIST_ID: optionalVar("LOOPS_PRODUCT_UPDATES_LIST_ID"),
  LOOPS_TRANSACTIONAL_ACCOUNT_DELETION_ID: optionalVar(
    "LOOPS_TRANSACTIONAL_ACCOUNT_DELETION_ID",
  ),
  LOOPS_WEEKLY_REPORT_EVENT_NAME: optionalVar("LOOPS_WEEKLY_REPORT_EVENT_NAME"),
  LOOPS_WEBHOOK_SECRET: optionalSecret("LOOPS_WEBHOOK_SECRET"),
  POSTHOG_PUBLIC_KEY: optionalVar("POSTHOG_PUBLIC_KEY"),
  POSTHOG_HOST: optionalVar("POSTHOG_HOST"),
  POSTHOG_PROJECT_ID: optionalVar("POSTHOG_PROJECT_ID"),
  POSTHOG_API_HOST: optionalVar("POSTHOG_API_HOST"),
  POSTHOG_ACCOUNT_DELETION_API_KEY: optionalSecret(
    "POSTHOG_ACCOUNT_DELETION_API_KEY",
  ),
  TURNSTILE_SECRET_KEY: optionalSecret("TURNSTILE_SECRET_KEY"),
  TURNSTILE_SITE_KEY: optionalVar("TURNSTILE_SITE_KEY"),
  // Trustpilot review invitations (src/server/trustpilot). Unset = inert.
  TRUSTPILOT_API_KEY: optionalSecret("TRUSTPILOT_API_KEY"),
  TRUSTPILOT_API_SECRET: optionalSecret("TRUSTPILOT_API_SECRET"),
  TRUSTPILOT_BUSINESS_UNIT_ID: optionalVar("TRUSTPILOT_BUSINESS_UNIT_ID"),
  TRUSTPILOT_BUSINESS_USER_ID: optionalVar("TRUSTPILOT_BUSINESS_USER_ID"),
  TRUSTPILOT_TEMPLATE_ID: optionalVar("TRUSTPILOT_TEMPLATE_ID"),
  // Alchemy reconciles worker vars and secrets on every deploy, so every value
  // must come from the env file / GitHub environment — a dashboard-set one
  // would be wiped.
  OPENSEO_TELEMETRY_DISABLED: optionalVar("OPENSEO_TELEMETRY_DISABLED"),
};

const requireDataForSeoCredentials = (prod: boolean) =>
  Effect.gen(function* () {
    const dataforseoApiKey = yield* dataEnv.DATAFORSEO_API_KEY;
    const tregApiToken = yield* dataEnv.TREG_API_TOKEN;
    if (prod && !dataforseoApiKey) {
      return yield* Effect.die(
        new Error("hosted-prod requires DATAFORSEO_API_KEY."),
      );
    }
    if (!dataforseoApiKey && !tregApiToken) {
      return yield* Effect.die(
        new Error(
          "Set DATAFORSEO_API_KEY or TREG_API_TOKEN — see docs/DATAFORSEO_API_KEY.md.",
        ),
      );
    }
  });

const existingAuthSecrets = ["BETTER_AUTH_SECRET", "GOOGLE_CLIENT_SECRET"];

// Reject a stale retry before Alchemy can update either Worker. The provider
// repeats these checks immediately before the actual legacy PUT.
type ReleaseGuard = {
  accountId: string;
  databaseId: string;
  activeVersion: string;
  latestVersion: string;
  inheritAuthSecrets: boolean;
  direct?: boolean;
  releaseTag?: string;
  sourceFingerprint?: string;
  appScriptName?: string;
  auditScriptName?: string;
};

const verifyCutoverBaseline = (scriptName: string, guard: ReleaseGuard) =>
  Effect.gen(function* () {
    const target = { accountId: guard.accountId, scriptName };
    const {
      deployments: [active],
    } = yield* CfWorkers.listScriptDeployments(target);
    const { result } = yield* CfWorkers.listScriptVersions({
      ...target,
      page: 1,
      perPage: 1,
    });
    if (
      active?.versions.length !== 1 ||
      active.versions[0]?.percentage !== 100 ||
      active.versions[0].versionId !== guard.activeVersion ||
      result.items?.[0]?.id !== guard.latestVersion
    ) {
      return yield* Effect.die(
        new Error(
          `Protected release baseline changed for ${scriptName}. Stop and check active and latest versions.`,
        ),
      );
    }
  }).pipe(
    Effect.catch(() =>
      Effect.die(
        new Error(
          `Cannot verify protected release baseline for ${scriptName}.`,
        ),
      ),
    ),
  );

// Keep the existing rollback application in Alchemy without moving its target.
// Verify live selectors too: a noop plan alone does not detect Access drift.
const verifyParkedAccess = (
  accountId: string,
  appId: string,
  hostname: string,
  workersSubdomain: string,
) =>
  Effect.gen(function* () {
    const service = workerName("selfhost");
    const subdomain = yield* resolveWorkersSubdomain(
      workersSubdomain,
      accessScopeHint,
    );
    const retiredHost = `${service}.${subdomain}`;
    const app = yield* ZeroTrust.getAccessApplicationForAccount({
      accountId,
      appId,
    });
    const destinations = "destinations" in app ? app.destinations : undefined;
    const target = destinations?.[0];
    if (
      app.type !== "self_hosted" ||
      app.id !== appId ||
      !app.aud ||
      !("domain" in app) ||
      app.domain !== retiredHost ||
      destinations?.length !== 1 ||
      target?.type !== "public" ||
      target.uri !== retiredHost
    ) {
      return yield* Effect.die(
        new Error(
          "The saved Access app is not parked on the disabled Worker URL.",
        ),
      );
    }
    const { result: domains } = yield* CfWorkers.listDomains({
      accountId,
      service,
    });
    const domain = domains[0];
    if (
      domains.length !== 1 ||
      domain?.hostname !== hostname ||
      domain.service !== service ||
      !domain.zoneId
    ) {
      return yield* Effect.die(
        new Error("The official hostname is not bound to the expected Worker."),
      );
    }
    const scripts = yield* CfWorkers.listScripts
      .items({ accountId })
      .pipe(Stream.runCollect);
    const tag = scripts.find((script) => script.id === service)?.tag;
    if (!tag)
      return yield* Effect.die(
        new Error("Cannot verify the production Worker tag."),
      );
    const accountApps = yield* ZeroTrust.listAccessApplicationsForAccount
      .items({ accountId })
      .pipe(Stream.runCollect);
    if (!accountApps.some((entry) => entry.id === appId)) {
      return yield* Effect.die(
        new Error(
          "The account Access inventory did not include the rollback app.",
        ),
      );
    }
    const zoneApps = yield* ZeroTrust.listAccessApplicationsForZone
      .items({ zoneId: domain.zoneId })
      .pipe(Stream.runCollect);
    const covers = (pattern: string) => {
      const host = pattern
        .toLowerCase()
        .replace(/^https?:\/\//, "")
        .split("/")[0];
      if (!host) return false;
      const escaped = host
        .split("*")
        .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join(".*");
      return new RegExp(`^${escaped}$`).test(hostname);
    };
    for (const entry of [...accountApps, ...zoneApps]) {
      if (
        ("domain" in entry && entry.domain && covers(entry.domain)) ||
        ("destinations" in entry &&
          entry.destinations?.some(
            (dest) =>
              ("uri" in dest && dest.uri && covers(dest.uri)) ||
              dest.type === "all_workers" ||
              (dest.type === "worker" &&
                [service, tag].includes(dest.workerId)),
          ))
      ) {
        return yield* Effect.die(
          new Error(
            "An Access app still covers the official hostname or production Worker.",
          ),
        );
      }
    }
  }).pipe(
    Effect.catch(() =>
      Effect.die(
        new Error("Cannot verify live Access application and Worker targets."),
      ),
    ),
  );

const assertNotMigratedWorker = (stage: string) =>
  Effect.gen(function* () {
    if (stage !== "selfhost") return;
    const { accountId } = yield* yield* Cloudflare.CloudflareEnvironment;
    const service = workerName(stage);
    const { result } = yield* CfWorkers.listDomains({
      accountId,
      hostname: DIRECT_SELFHOST_DOMAIN,
      service,
    }).pipe(
      Effect.catch(() =>
        Effect.die(
          new Error(
            "Cannot determine whether the migrated production domain is already attached.",
          ),
        ),
      ),
    );
    if (
      result.some(
        (domain) =>
          domain.hostname === DIRECT_SELFHOST_DOMAIN &&
          domain.service === service,
      )
    ) {
      return yield* Effect.die(
        new Error(
          "The existing production Worker requires the official domain and guarded direct mode; do not reuse an old environment.",
        ),
      );
    }
  });

const readDirectRelease = ({
  stage,
  authMode,
  databaseProvider,
  customDomain,
  workersSubdomain,
  operatorSecret,
}: {
  stage: string;
  authMode: string;
  databaseProvider: string;
  customDomain: string;
  workersSubdomain: string;
  operatorSecret: Redacted.Redacted | undefined;
}) =>
  Effect.gen(function* () {
    const mode = yield* optionalVar("SELFHOST_PASSWORD_CUTOVER");
    const inheritFrom = yield* optionalVar("SELFHOST_INHERIT_SECRET_VERSION");
    const retry = yield* optionalVar("SELFHOST_PHASE1_RETRY");
    const appId = yield* optionalVar("SELFHOST_EXPECTED_ACCESS_APP_ID");
    const production =
      stage === "selfhost" && customDomain === DIRECT_SELFHOST_DOMAIN;
    if (!mode && !production && !inheritFrom && !retry && !appId) {
      yield* assertNotMigratedWorker(stage);
      return undefined;
    }
    if (
      !production ||
      mode !== "direct" ||
      authMode !== "password" ||
      databaseProvider !== "d1" ||
      retry
    ) {
      return yield* Effect.die(
        new Error(
          "The migrated production site requires guarded password direct mode. Do not reuse a previous cutover environment.",
        ),
      );
    }
    const { accountId } = yield* yield* Cloudflare.CloudflareEnvironment;
    const expectedAccount = yield* optionalVar("SELFHOST_EXPECTED_ACCOUNT_ID");
    const databaseId = yield* optionalVar("SELFHOST_EXPECTED_D1_ID");
    const auditActive = yield* optionalVar(
      "SELFHOST_EXPECTED_AUDIT_ACTIVE_VERSION",
    );
    const auditLatest = yield* optionalVar(
      "SELFHOST_EXPECTED_AUDIT_LATEST_VERSION",
    );
    const writesFrozen = yield* optionalVar("SELFHOST_RELEASE_WRITES_FROZEN");
    if (
      !expectedAccount ||
      accountId !== expectedAccount ||
      writesFrozen !== "1" ||
      auditActive !== auditLatest ||
      ![databaseId, inheritFrom, auditActive, appId].every(
        (id) => z.uuid().safeParse(id).success,
      )
    ) {
      return yield* Effect.die(
        new Error(
          "Direct mode requires the expected account, a publication freeze, and exact IDs for both Worker versions, D1 and the rollback Access app.",
        ),
      );
    }
    const teamDomain = yield* optionalVar("TEAM_DOMAIN");
    const policyAud = yield* optionalVar("POLICY_AUD");
    const authValue = yield* authSecret;
    const googleValue = yield* googleClientSecret;
    if (
      [
        teamDomain,
        policyAud,
        operatorSecret ? Redacted.value(operatorSecret) : "",
        authValue ? Redacted.value(authValue) : "",
        googleValue ? Redacted.value(googleValue) : "",
      ].some(Boolean)
    ) {
      return yield* Effect.die(
        new Error(
          "Direct mode requires inherited auth secrets and no temporary operator or manual Access override.",
        ),
      );
    }
    const targets = [
      {
        scriptName: workerName(stage),
        version: inheritFrom,
        inheritAuthSecrets: true,
      },
      {
        scriptName: `${workerName(stage)}-audit`,
        version: auditActive,
        inheritAuthSecrets: false,
      },
    ];
    const releaseTag = SELFHOST_DIRECT_RELEASE;
    const sourceFingerprint = selfhostSourceFingerprint();
    const appScriptName = workerName(stage);
    const auditScriptName = `${appScriptName}-audit`;
    const guards: ReleaseGuard[] = [];
    for (const { scriptName, version, inheritAuthSecrets } of targets) {
      const urls = yield* CfWorkers.getScriptSubdomain({
        accountId,
        scriptName,
      }).pipe(
        Effect.catch(() =>
          Effect.die(
            new Error("Cannot verify the existing Worker URL settings."),
          ),
        ),
      );
      if (urls.enabled || urls.previewsEnabled) {
        return yield* Effect.die(
          new Error("Both alternate Worker URL flags must remain off."),
        );
      }
      const guard = {
        accountId,
        databaseId,
        activeVersion: version,
        latestVersion: version,
        inheritAuthSecrets,
        direct: true,
        releaseTag,
        sourceFingerprint,
        appScriptName,
        auditScriptName,
      };
      yield* verifyCutoverBaseline(scriptName, guard);
      guards.push(guard);
    }
    yield* verifyParkedAccess(accountId, appId, customDomain, workersSubdomain);
    return {
      appGuard: guards[0],
      auditGuard: guards[1],
      release: {
        accountId,
        databaseId,
        accessAppId: appId,
        direct: true as const,
        releaseTag,
        appScriptName,
        auditScriptName,
      },
      inheritedSecrets: existingAuthSecrets.map((name) => ({
        type: "inherit" as const,
        name,
        versionId: "latest",
      })),
    };
  });

const resolveStageSettings = (stage: string) =>
  Effect.gen(function* () {
    const prod = stage === HOSTED_PROD_STAGE;
    // Fail closed: an unset AUTH_MODE gets the Access-gated mode (matching the
    // app's own default in src/lib/auth-mode.ts), never public hosted signup.
    // New self-host deployments get AUTH_MODE=password from deploy/.env.selfhost.example;
    // hosted/local_noauth must be set explicitly.
    const authMode = yield* Config.string("AUTH_MODE").pipe(
      Config.withDefault("cloudflare_access"),
    );
    const databaseProvider = yield* optionalVar("DATABASE_PROVIDER");
    const hyperdriveId = prod ? yield* Config.string("HYPERDRIVE_ID") : "";
    if (prod && (authMode !== "hosted" || databaseProvider !== "postgres")) {
      return yield* Effect.die(
        new Error(
          "hosted-prod requires AUTH_MODE=hosted and DATABASE_PROVIDER=postgres.",
        ),
      );
    }
    yield* requireDataForSeoCredentials(prod);
    const customDomain = yield* readCustomDomain(stage, prod);
    const workersSubdomain = yield* readWorkersSubdomain({ required: false });

    // Auth needs an absolute BETTER_AUTH_URL. Prod sets it explicitly;
    // previews derive it from the worker name and WORKERS_SUBDOMAIN.
    let authUrl: string;
    if (prod) {
      authUrl = yield* optionalVar("BETTER_AUTH_URL");
      if (!authUrl) {
        return yield* Effect.die(
          new Error(
            "Set BETTER_AUTH_URL (https://app.openseo.so) in the production workflow.",
          ),
        );
      }
    } else if (customDomain) {
      authUrl = `https://${customDomain}`;
    } else if (workersSubdomain) {
      authUrl = `https://${workerName(stage)}.${workersSubdomain}`;
    } else if (authMode === "password") {
      // Password accounts need the real public URL (session cookies, the
      // OAuth callbacks MCP clients use). The self-host env file sets no
      // WORKERS_SUBDOMAIN, so read it from the account.
      const subdomain = yield* resolveWorkersSubdomain(workersSubdomain, "");
      authUrl = `https://${workerName(stage)}.${subdomain}`;
    } else if (authMode === "hosted") {
      return yield* Effect.die(
        new Error(
          "Hosted previews derive BETTER_AUTH_URL from WORKERS_SUBDOMAIN — set it to the account's full workers.dev subdomain (shown under Workers & Pages).",
        ),
      );
    } else {
      // local_noauth / cloudflare_access never read BETTER_AUTH_URL —
      // src/lib/auth.ts uses a placeholder baseURL off the hosted path.
      authUrl = "";
    }

    // Operator account commands (`pnpm selfhost:admin`: password resets,
    // accounts outside the invitation flow) stay off until the self-hoster
    // sets a secret for them.
    const operatorSecret = yield* optionalSecret("OPENSEO_OPERATOR_SECRET");

    const direct = yield* readDirectRelease({
      stage,
      authMode,
      databaseProvider,
      customDomain,
      workersSubdomain,
      operatorSecret,
    });
    const access = yield* resolveSelfHostAccess(
      stage,
      (authMode === "cloudflare_access" && !prod) || Boolean(direct),
      workersSubdomain,
      customDomain,
      Boolean(direct),
    );

    // Password accounts need a session secret. The self-host env file sets
    // none: the deploy mints one and keeps it in alchemy state, so redeploys
    // keep every session valid. An explicit BETTER_AUTH_SECRET always wins.
    const configuredAuthSecret = yield* authSecret;
    const betterAuthSecret =
      configuredAuthSecret === undefined && !direct && authMode === "password"
        ? yield* Alchemy.makeRandom("BetterAuthSecret")
        : configuredAuthSecret;

    const workerLimits = yield* resolveWorkerLimits(
      authMode === "cloudflare_access" || authMode === "password",
    );

    return {
      prod,
      authMode,
      databaseProvider,
      hyperdriveId,
      customDomain,
      authUrl,
      access,
      betterAuthSecret,
      operatorSecret,
      workerLimits,
      direct,
    };
  });

export default Alchemy.Stack(
  "open-seo",
  {
    providers: Cloudflare.providers(),
    // Durable state in the Cloudflare state store (an `alchemy-state-store`
    // Worker on this account; one-time `pnpm alchemy cloudflare bootstrap`).
    // CI fetches its auth token from the account Secrets Store each run.
    state: Cloudflare.state(),
  },
  Effect.gen(function* () {
    const stage = yield* Alchemy.Stage;
    const {
      prod,
      authMode,
      databaseProvider,
      hyperdriveId,
      customDomain,
      authUrl,
      access,
      betterAuthSecret,
      operatorSecret,
      workerLimits,
      direct,
    } = yield* resolveStageSettings(stage);

    const {
      inheritedSecrets = [],
      appGuard,
      auditGuard,
      release,
    } = direct ?? {};

    // Created once and bound into BOTH workers — they share the same
    // D1/KV/R2 (and prod Hyperdrive). OAUTH_KV and FLAGS stay
    // app-worker-only.
    const resources = makeResources(
      stage,
      databaseProvider !== "postgres",
      release,
    );

    // Aux worker: the site-audit engine (src/audit-worker.ts) — the
    // SiteAuditWorkflow orchestrator and the per-audit AuditScratchpad DO.
    // Its memory spikes (multi-MB Lighthouse payloads, in-flight HTML
    // batches) OOMed the app worker's near-limit baseline heap. Deployed
    // BEFORE the app worker so the app's cross-script workflow/DO bindings
    // always have a target. Takes no direct traffic (url off).
    const auditWorker = yield* Cloudflare.Worker("open-seo-audit", {
      name: `${workerName(stage)}-audit`,
      selfhostReleaseGuard: auditGuard,
      main: "./dist/open_seo_audit/index.js",
      bundle: false,
      url: false,
      compatibility: {
        date: wrangler.compatibility_date,
        flags: wrangler.compatibility_flags,
      },
      // Audit workflow steps parse and persist batches of HTML — the same
      // CPU allowance the app worker used to carry for them.
      ...workerLimits,
      observability: {
        enabled: wrangler.observability?.enabled ?? true,
        traces: { enabled: wrangler.observability?.traces?.enabled ?? false },
      },
      env: {
        ...(resources.DB ? { DB: resources.DB } : {}),
        KV: resources.KV,
        R2: resources.R2,
        // Deliberately NOT ...dataEnv: this worker crawls and parses
        // attacker-influenced HTML, so it gets only the secrets its code
        // path reads — DataForSEO / treg (Lighthouse), Autumn (metering),
        // PostHog (capture), CRAWLER_ACCESS_SECRET (Shopify signatures),
        // WEB_BOT_AUTH_JWK (request signing). No auth/OAuth/Loops/Turnstile
        // secrets.
        BROWSER: Cloudflare.Browser(),
        CRAWLER_ACCESS_SECRET: dataEnv.CRAWLER_ACCESS_SECRET,
        WEB_BOT_AUTH_JWK: dataEnv.WEB_BOT_AUTH_JWK,
        CONTEXT_API_KEY: dataEnv.CONTEXT_API_KEY,
        DATAFORSEO_API_KEY: dataEnv.DATAFORSEO_API_KEY,
        TREG_API_TOKEN: dataEnv.TREG_API_TOKEN,
        AUTUMN_SECRET_KEY: dataEnv.AUTUMN_SECRET_KEY,
        POSTHOG_PUBLIC_KEY: dataEnv.POSTHOG_PUBLIC_KEY,
        POSTHOG_HOST: dataEnv.POSTHOG_HOST,
        AUTH_MODE: authMode,
        DATABASE_PROVIDER: databaseProvider || "d1",
        // This worker is the code home of the scratchpad DO and the
        // site-audit workflow; the app worker binds to both cross-script.
        AUDIT_SCRATCHPAD: Cloudflare.DurableObject("AUDIT_SCRATCHPAD", {
          className: "AuditScratchpad",
        }),
        // The name must stay in exact sync with wrangler.jsonc's
        // "site-audit-workflow" entry (and the app env mapping below): the
        // alchemy resource id IS this name, so a drift orphans the live
        // registration and deletes it instead of repointing it.
        SITE_AUDIT_WORKFLOW: Cloudflare.Workflow(
          prod ? "site-audit-workflow" : `site-audit-workflow-${stage}`,
          { className: "SiteAuditWorkflow" },
        ),
      },
    }).pipe(Alchemy.RemovalPolicy.retain(prod));

    if (prod) {
      yield* auditWorker.bind("hyperdrive", hyperdriveBinding(hyperdriveId));
    }

    const app = yield* Cloudflare.Worker("open-seo", {
      name: workerName(stage),
      selfhostReleaseGuard: appGuard,
      // Prod serves the real domains; the zone is inferred from the hostname.
      ...(direct ? { url: false } : {}),
      domain: prod
        ? ["app.openseo.so", "www.app.openseo.so"]
        : customDomain || undefined,
      // Prebuilt worker from `vite build` (@cloudflare/vite-plugin). The entry
      // exports the DO + WorkflowEntrypoint classes (re-exported by
      // src/server.ts), which `bundle: false` requires. Sibling chunks under
      // assets/ are uploaded as-is by the default module rules.
      main: "./dist/server/index.js",
      bundle: false,
      assets: {
        directory: "./dist/client",
      },
      compatibility: {
        date: wrangler.compatibility_date,
        flags: wrangler.compatibility_flags,
      },
      // RankCheckWorkflow parses SERP batches here, and AI visibility runs
      // make an outgoing request per answer.
      ...workerLimits,
      observability: {
        enabled: wrangler.observability?.enabled ?? true,
        traces: { enabled: wrangler.observability?.traces?.enabled ?? false },
      },
      // Hosted prod pins the fetch handler next to its Postgres primary
      // (PlanetScale, AWS us-east-1); each request makes several sequential
      // Hyperdrive round trips. Other stages run on D1 and keep
      // wrangler.jsonc's Smart Placement.
      placement: prod
        ? { mode: "targeted", region: "aws:us-east-1" }
        : wrangler.placement?.mode === "smart"
          ? { mode: "smart" }
          : undefined,
      // Scheduled rank checks — src/server.ts `scheduled` handler.
      crons: wrangler.triggers.crons,
      env: {
        ...resources,
        ...dataEnv,
        ...(direct ? { OPENSEO_OPERATOR_ONLY_BOOTSTRAP: "1" } : {}),
        AUTH_MODE: authMode,
        DATABASE_PROVIDER: databaseProvider || "d1",
        BETTER_AUTH_URL: authUrl,
        ...(inheritedSecrets.length
          ? {}
          : { BETTER_AUTH_SECRET: betterAuthSecret }),
        ...(!inheritedSecrets.length
          ? { GOOGLE_CLIENT_SECRET: googleClientSecret }
          : {}),
        ...(authMode === "password" &&
        operatorSecret &&
        Redacted.value(operatorSecret)
          ? { OPENSEO_OPERATOR_SECRET: operatorSecret }
          : {}),
        // The audit worker above always binds BROWSER; the app worker checks
        // this before it offers "Render JavaScript".
        AUDIT_BROWSER_RENDERING: "true",
        TEAM_DOMAIN: access.teamDomain,
        POLICY_AUD: access.policyAud,

        // Service binding to the audit worker's AuditEngine entrypoint (cancel
        // and account deletion's scratchpad wipe; env key = binding name).
        AUDIT_ENGINE: auditWorker,

        // Per-user throttle for /mcp API-key auth (see
        // src/server/mcp/api-key-auth.ts). Only this stack declares the
        // binding — the wrangler.jsonc surfaces (local dev, Docker
        // self-host) skip limiting when it's absent.
        MCP_RATE_LIMIT: Cloudflare.RateLimit("MCP_RATE_LIMIT", {
          namespaceId: 1001,
          simple: { limit: 5000, period: 60 },
        }),

        // Throttle for password sign-in and the reset and verification
        // emails, per IP and per email address (see
        // src/server/auth/auth-rate-limit.ts). Generous enough that no real
        // person or shared office IP hits it.
        AUTH_RATE_LIMIT: Cloudflare.RateLimit("AUTH_RATE_LIMIT", {
          namespaceId: 1002,
          simple: { limit: 20, period: 60 },
        }),

        // Per-organization throttle on saving keywords (see
        // src/server/features/keywords/services/research/saved-keywords.ts).
        // One call per 50 keywords: 60 a minute is 3,000 keywords a minute.
        SAVE_KEYWORDS_RATE_LIMIT: Cloudflare.RateLimit(
          "SAVE_KEYWORDS_RATE_LIMIT",
          { namespaceId: 1003, simple: { limit: 60, period: 60 } },
        ),

        // Per-IP throttle on the reports browsers post about the report-only
        // Content-Security-Policy (see src/server/lib/csp.ts). A page that
        // trips the policy sends a handful at once.
        CSP_REPORT_RATE_LIMIT: Cloudflare.RateLimit("CSP_REPORT_RATE_LIMIT", {
          namespaceId: 1004,
          simple: { limit: 30, period: 60 },
        }),

        // Per-link throttle on embed links' widget calls (see
        // src/server/features/embeds/embedRoutes.ts). A page load makes a few;
        // this bounds the Search Console calls one public link can make.
        EMBED_RATE_LIMIT: Cloudflare.RateLimit("EMBED_RATE_LIMIT", {
          namespaceId: 1005,
          simple: { limit: 60, period: 60 },
        }),

        // Preserve the legacy transcript binding for erasure. The audit
        // scratchpad lives privately in the open-seo-audit worker.
        ...Object.fromEntries(
          wrangler.durable_objects.bindings.map((binding) => [
            binding.name,
            Cloudflare.DurableObject(binding.name, {
              className: binding.class_name,
            }),
          ]),
        ),

        // Cloudflare Workflows (upstream props-only form for prebuilt
        // workers). Workflow names are ACCOUNT-scoped: prod owns the
        // unsuffixed names; previews carry the stage suffix so concurrent
        // stages can't repoint each other's workflows (registration is a
        // PUT-as-upsert on the name). Entries carrying a script_name bind
        // cross-script to the audit worker's workflow instead of
        // registering a class of this worker.
        ...Object.fromEntries(
          wrangler.workflows.map((workflow) => [
            workflow.binding,
            Cloudflare.Workflow(
              prod ? workflow.name : `${workflow.name}-${stage}`,
              {
                className: workflow.class_name,
                scriptName: workflow.script_name
                  ? auditWorker.workerName
                  : undefined,
                ...(release && SELFHOST_DIRECT_WORKFLOWS.has(workflow.name)
                  ? {
                      selfhostReleaseGuard: {
                        accountId: release.accountId,
                        databaseId: release.databaseId,
                        accessAppId: release.accessAppId,
                        direct: true as const,
                        releaseTag: release.releaseTag,
                        appScriptName: release.appScriptName,
                        auditScriptName: release.auditScriptName,
                      },
                    }
                  : {}),
              },
            ),
          ]),
        ),
      },
    }).pipe(
      // Prod adopts the live worker serving app.openseo.so; never delete it
      // on destroy. (Workflow registrations aren't individually retainable —
      // they're created inside the worker provider — but re-registering them
      // is a lossless upsert, unlike deleting the data-bearing resources.)
      Alchemy.RemovalPolicy.retain(prod),
    );

    if (prod) {
      yield* app.bind("hyperdrive", hyperdriveBinding(hyperdriveId));
    }
    if (inheritedSecrets.length) {
      yield* app.bind("preserve-selfhost-auth-secrets", {
        bindings: inheritedSecrets,
      });
    }

    return { url: app.url.as<string>() };
  }),
);
