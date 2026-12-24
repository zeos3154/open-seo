import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import { make } from "alchemy/Plan";
import { Provider } from "alchemy/Provider";
import { State } from "alchemy/State/State";
import { describe, expect, it } from "vitest";

const RESOURCE_TYPE = "Test.Resource";
const allowedWorkflows = new Set([
  "search-notifications-workflow-selfhost",
  "weekly-report-workflow-selfhost",
]);

type StoredResource = {
  status: "updated";
  fqn: string;
  logicalId: string;
  instanceId: string;
  namespace: undefined;
  resourceType: string;
  props: { a: number };
  attr: { a: number };
  providerVersion: number;
  bindings: never[];
  downstream: never[];
  removalPolicy: "destroy";
};

function makeState(existing: readonly string[]) {
  const stored = new Map<string, StoredResource>(
    existing.map((fqn) => [
      fqn,
      {
        status: "updated",
        fqn,
        logicalId: fqn,
        instanceId: `instance-${fqn}`,
        namespace: undefined,
        resourceType: RESOURCE_TYPE,
        props: { a: 1 },
        attr: { a: 1 },
        providerVersion: 0,
        bindings: [],
        downstream: [],
        removalPolicy: "destroy",
      },
    ]),
  );
  return {
    id: "test",
    getVersion: () => Effect.succeed(1),
    listStacks: () => Effect.succeed([]),
    listStages: () => Effect.succeed([]),
    get: ({ fqn }: { fqn: string }) => Effect.succeed(stored.get(fqn)),
    getReplacedResources: () => Effect.succeed([]),
    set: <T>(request: { value: T }) => Effect.succeed(request.value),
    delete: () => Effect.void,
    deleteStack: () => Effect.void,
    list: () => Effect.succeed([...stored.keys()]),
    getOutput: () => Effect.succeed(undefined),
    setOutput: () => Effect.succeed(undefined),
  };
}

function makeStack(fqns: readonly string[]) {
  return {
    name: "open-seo",
    stage: "selfhost",
    resources: Object.fromEntries(
      fqns.map((fqn) => [
        fqn,
        { FQN: fqn, Type: RESOURCE_TYPE, LogicalId: fqn, Props: { a: 1 } },
      ]),
    ),
    bindings: {},
    actions: {},
    output: {},
  };
}

function plan(
  stack: ReturnType<typeof makeStack>,
  existing: readonly string[],
  options: Parameters<typeof make>[1],
) {
  return Effect.runPromise(
    make(stack as unknown as Parameters<typeof make>[0], options).pipe(
      Effect.provideService(State, Effect.succeed(makeState(existing))),
      Effect.provideService(
        Provider(RESOURCE_TYPE) as unknown as Context.Key<
          { stables: never[] },
          { stables: never[] }
        >,
        { stables: [] },
      ),
    ),
  );
}

describe("guarded plan construction with missing workflow state", () => {
  it("creates only the two pinned workflows without prior state", async () => {
    const stack = makeStack(["existing", ...allowedWorkflows]);
    const result = await plan(stack, ["existing"], {
      requireExistingState: true,
      allowMissingStateFqns: allowedWorkflows,
    });
    expect(
      Object.fromEntries(
        Object.entries(result.resources).map(([fqn, node]) => [
          fqn,
          node.action,
        ]),
      ),
    ).toEqual({
      existing: "noop",
      "search-notifications-workflow-selfhost": "create",
      "weekly-report-workflow-selfhost": "create",
    });
  });

  it("still refuses arbitrary missing resources and missing state by default", async () => {
    const stack = makeStack(["existing", "arbitrary-workflow-selfhost"]);
    await expect(
      plan(stack, ["existing"], {
        requireExistingState: true,
        allowMissingStateFqns: allowedWorkflows,
      }),
    ).rejects.toThrow(
      /Missing existing state for resource 'arbitrary-workflow-selfhost'/,
    );
    await expect(
      plan(
        makeStack(["existing", "search-notifications-workflow-selfhost"]),
        ["existing"],
        { requireExistingState: true },
      ),
    ).rejects.toThrow(
      /Missing existing state for resource 'search-notifications-workflow-selfhost'/,
    );
  });
});
