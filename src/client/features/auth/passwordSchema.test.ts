import { afterEach, describe, expect, it, vi } from "vitest";
import { passwordSchema } from "./passwordSchema";

function stubLocale(locale: "en" | "zh-CN") {
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => (key === "locale-preference" ? locale : null),
    },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("passwordSchema messages", () => {
  it("follows the current UI locale at validation time", () => {
    stubLocale("zh-CN");
    expect(passwordSchema.safeParse("short").error?.issues[0]?.message).toBe(
      "密码至少需要 8 个字符。",
    );
    stubLocale("en");
    expect(passwordSchema.safeParse("short").error?.issues[0]?.message).toBe(
      "Password must be at least 8 characters.",
    );
  });
});
