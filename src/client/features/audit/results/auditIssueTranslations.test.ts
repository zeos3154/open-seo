import { afterEach, describe, expect, it, vi } from "vitest";
import { translateCurrent } from "@/client/lib/i18n";
import { AUDIT_ISSUE_TYPES } from "@/shared/audit-issues";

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

describe("audit issue system copy", () => {
  it("has a Simplified Chinese translation for all 33 issue titles, explanations and fixes", () => {
    stubLocale("zh-CN");
    const missing: string[] = [];
    for (const [issueType, descriptor] of Object.entries(AUDIT_ISSUE_TYPES)) {
      for (const field of ["title", "explanation", "howToFix"] as const) {
        const source = descriptor[field];
        if (translateCurrent(source) === source)
          missing.push(`${issueType}.${field}: ${source.slice(0, 60)}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("keeps English as the fallback source copy", () => {
    stubLocale("en");
    expect(translateCurrent(AUDIT_ISSUE_TYPES["missing-title"].title)).toBe(
      "Missing title tag",
    );
  });
});
