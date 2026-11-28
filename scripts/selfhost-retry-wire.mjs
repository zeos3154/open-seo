// Offline replay of the installed Alchemy provider and Cloudflare SDK; no cloud credentials or network.
import assert from "node:assert/strict";
import { fromApiToken } from "@distilled.cloud/cloudflare/Credentials";
import { LiveWorkerProvider } from "../node_modules/alchemy/lib/Cloudflare/Workers/WorkerProvider.js";
import { Worker } from "../node_modules/alchemy/lib/Cloudflare/Workers/Worker.js";
import { CloudflareEnvironment } from "../node_modules/alchemy/lib/Cloudflare/CloudflareEnvironment.js";
import { CloudflareLogs } from "../node_modules/alchemy/lib/Cloudflare/Logs.js";
import { Stack } from "../node_modules/alchemy/lib/Stack.js";
import * as Effect from "effect/Effect";
import * as Path from "effect/Path";
import * as FileSystem from "effect/FileSystem";
import * as FetchHttpClient from "effect/unstable/http/FetchHttpClient";

const expected = "01234567-89ab-4def-a123-456789abcdef";
const newer = "abcdef01-2345-4def-a123-0123456789ab";
const db = "00000000-1111-4222-8333-444444444444";
const name = "open-seo-selfhost";
const base = "/client/v4/accounts/fake/workers/scripts";
const names = ["BETTER_AUTH_SECRET", "GOOGLE_CLIENT_SECRET"];
const ok = (result) => Response.json({ success: true, result });

async function replay({
  active = [{ version_id: expected, percentage: 100 }],
  latest = expected,
  missing,
  flags = { enabled: false, previews_enabled: false },
  bindings,
  changedSchedule = false,
  direct = false,
  activeOperator = false,
  failure = "mock legacy validation: accepted latest, stopping here",
  status = 400,
  expectedError = /mock legacy validation: accepted latest/,
  calls = 0,
} = {}) {
  const seen = [];
  let puts = 0;
  const mockFetch = async (url, init) => {
    assert.equal(url.hostname, "invalid.invalid");
    if (url.pathname === "/client/v4/accounts/fake/workers/domains") {
      assert.equal(init.method, "GET");
      assert.equal(url.searchParams.get("service"), name);
      return ok([]);
    }
    const path = url.pathname.slice(`${base}/${name}`.length);
    assert.equal(url.pathname, `${base}/${name}${path}`);
    seen.push(`${init.method} ${path}`);
    if (init.method === "GET") {
      switch (path) {
        case "/settings":
          return ok({ bindings: [], tags: [] });
        case "/schedules":
          return ok({
            schedules: changedSchedule ? [{ cron: "0 0 * * *" }] : [],
          });
        case "/subdomain":
          return ok(flags);
        case "/deployments":
          return ok({
            deployments: [
              {
                id: "mock",
                created_on: "2026-11-26T00:00:00Z",
                source: "api",
                strategy: "percentage",
                versions: active,
              },
            ],
          });
        case `/versions/${expected}`:
          assert.equal(direct, true);
          return ok({
            id: expected,
            resources: {
              bindings: [
                ...names.map((name) => ({ type: "secret_text", name })),
                ...(activeOperator
                  ? [{ type: "secret_text", name: "OPENSEO_OPERATOR_SECRET" }]
                  : []),
              ],
            },
          });
        case "/versions":
          return ok({ items: [{ id: latest, number: 10 }] });
        default: {
          assert.ok(path.startsWith("/secrets/"));
          const name = path.split("/").at(-1);
          return ok({
            name: name === missing ? "OTHER_SECRET" : name,
            type: "secret_text",
          });
        }
      }
    }
    assert.equal(init.method, "PUT");
    puts++;
    assert.equal(url.pathname, `${base}/${name}`);
    assert.equal(url.searchParams.get("bindings_inherit"), "strict");
    const part = init.body.get("metadata");
    const metadata = JSON.parse(
      typeof part === "string" ? part : await part.text(),
    );
    assert.deepEqual(
      metadata.bindings.filter((b) => b.type === "inherit"),
      names.map((name) => ({ type: "inherit", name, version_id: "latest" })),
    );
    assert.equal(metadata.migrations, undefined);
    assert.equal(JSON.stringify(metadata).includes(expected), false);
    return Response.json(
      {
        success: false,
        errors: [{ code: 99900, message: failure }],
      },
      { status },
    );
  };
  const req = Effect.gen(function* () {
    const provider = yield* Worker.Provider;
    yield* provider.reconcile({
      id: "open-seo",
      news: {
        name,
        script: "export default {fetch(){return new Response(null)}}",
        url: false,
        selfhostReleaseGuard: {
          accountId: "fake",
          databaseId: db,
          activeVersion: expected,
          latestVersion: expected,
          inheritAuthSecrets: true,
          direct,
        },
      },
      olds: {},
      output: { workerName: name },
      bindings: [
        {
          sid: "env",
          data: {
            bindings: bindings ?? [
              { type: "d1", name: "DB", databaseId: db },
              ...names.map((name) => ({
                type: "inherit",
                name,
                versionId: "latest",
              })),
            ],
          },
        },
      ],
      session: { note: () => Effect.void },
    });
  });
  await assert.rejects(
    Effect.runPromise(
      req.pipe(
        Effect.provide(LiveWorkerProvider()),
        Effect.provide(Path.layer),
        Effect.provideService(FileSystem.FileSystem, {}),
        Effect.provideService(Stack, { name: "open-seo", stage: "selfhost" }),
        Effect.provideService(CloudflareLogs, {}),
        Effect.provideService(
          CloudflareEnvironment,
          Effect.succeed({ accountId: "fake" }),
        ),
        Effect.provide(
          fromApiToken({
            apiToken: "fake",
            apiBaseUrl: "https://invalid.invalid/client/v4",
          }),
        ),
        Effect.provide(FetchHttpClient.layer),
        Effect.provideService(FetchHttpClient.Fetch, mockFetch),
      ),
    ),
    expectedError,
    `Unexpected success; ${seen.join(", ")}`,
  );
  assert.equal(puts, calls, `${seen.join(", ")}`);
  return seen;
}

await replay({
  latest: newer,
  expectedError: /Latest uploaded Worker version/,
});
for (const active of [
  [
    { version_id: expected, percentage: 99 },
    { version_id: newer, percentage: 1 },
  ],
  [{ version_id: newer, percentage: 100 }],
]) {
  await replay({
    active,
    expectedError: /not the sole 100%-active deployment/,
  });
}
await replay({
  missing: "GOOGLE_CLIENT_SECRET",
  expectedError: /existing secret_text binding/,
});
await replay({
  flags: { enabled: false, previews_enabled: true },
  expectedError: /both alternate URL flags/,
});
await replay({
  changedSchedule: true,
  expectedError: /changes to existing custom domains or schedules/,
});
await replay({
  bindings: [
    { type: "d1", name: "DB", databaseId: db },
    ...names.map((name) => ({ type: "inherit", name, versionId: expected })),
  ],
  expectedError: /Protected secrets must inherit from literal latest/,
});
const seen = await replay({ calls: 1 });
assert.deepEqual(seen.slice(-3), ["GET /deployments", "GET /versions", "PUT "]);
const directSeen = await replay({ direct: true, calls: 1 });
assert.deepEqual(directSeen.slice(-3), [
  `GET /versions/${expected}`,
  "GET /versions",
  "PUT ",
]);
await replay({
  direct: true,
  activeOperator: true,
  expectedError: /without the temporary operator binding/,
});
await replay({
  direct: true,
  bindings: [
    { type: "d1", name: "DB", databaseId: db },
    ...names.map((name) => ({ type: "inherit", name, versionId: "latest" })),
    {
      type: "secret_text",
      name: "OPENSEO_OPERATOR_SECRET",
      text: "fixture-only",
    },
  ],
  expectedError: /must not contain the temporary operator binding/,
});
await replay({
  calls: 1,
  failure: "migrations old_tag incorrect when expected tag is 'v10'",
  expectedError: /old_tag incorrect/,
});
await replay({
  calls: 1,
  status: 500,
  failure: "synthetic ambiguous upload response",
  expectedError: /synthetic ambiguous upload response/,
});
console.log(
  "Guarded Alchemy wire replay passed: mismatches stop before PUT; verified source sends one strict latest PUT with no automatic retry.",
);
