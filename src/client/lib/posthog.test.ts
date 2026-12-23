import { beforeEach, describe, expect, it, vi } from "vitest";

type PostHogInitOptions = {
  before_send: (event: {
    event: string;
    properties: Record<string, unknown>;
  }) => unknown;
};

const client = vi.hoisted(() => ({
  init: vi.fn<(apiKey: string, options: PostHogInitOptions) => void>(),
  capture: vi.fn(),
  opt_in_capturing: vi.fn(),
  opt_out_capturing: vi.fn(),
  startSessionRecording: vi.fn(),
  stopSessionRecording: vi.fn(),
}));

vi.mock("posthog-js", () => ({ default: client }));
vi.mock("@/lib/auth-mode", () => ({ isHostedClientAuthMode: () => true }));

// The module keeps the capture state for the page's lifetime, so each test
// loads a fresh copy.
async function loadPostHog() {
  vi.resetModules();
  return import("./posthog");
}

describe("events reported before the privacy choices are known", () => {
  beforeEach(() => {
    vi.stubGlobal("window", {});
    vi.stubEnv("POSTHOG_PUBLIC_KEY", "phc_test");
    vi.stubEnv("POSTHOG_HOST", "https://posthog.test");
  });

  it("are sent once analytics starts", async () => {
    const posthog = await loadPostHog();
    posthog.captureClientEvent("onboarding:step_viewed", { step: 0 });
    posthog.startAnalyticsCapture({ replay: false });

    await vi.waitFor(() =>
      expect(client.capture).toHaveBeenCalledWith("onboarding:step_viewed", {
        step: 0,
      }),
    );
  });

  it("are dropped when analytics stays off", async () => {
    const posthog = await loadPostHog();
    posthog.captureClientEvent("onboarding:step_viewed", { step: 0 });
    posthog.stopAnalyticsCapture();
    posthog.startAnalyticsCapture({ replay: false });

    await vi.waitFor(() => expect(client.opt_in_capturing).toHaveBeenCalled());
    expect(client.capture).not.toHaveBeenCalled();
  });

  it("keeps exception filtering and redaction literal under zh-CN", async () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) =>
          key === "locale-preference" ? "zh-CN" : null,
      },
    });
    const posthog = await loadPostHog();
    posthog.captureClientEvent("boot");
    posthog.startAnalyticsCapture({ replay: false });

    await vi.waitFor(() => expect(client.init).toHaveBeenCalled());
    const [, options] = client.init.mock.calls[0] ?? [];
    if (!options) throw new Error("PostHog was not initialised");
    expect(
      options.before_send({
        event: "$exception",
        properties: {
          $exception_list: [{ value: "ResizeObserver loop limit exceeded" }],
        },
      }),
    ).toBeNull();
    expect(
      options.before_send({
        event: "$exception",
        properties: {
          $exception_list: [{ value: "Real error with customer text" }],
        },
      }),
    ).toEqual({
      event: "$exception",
      properties: {
        $exception_list: [{ value: "message redacted" }],
      },
    });
  });
});
