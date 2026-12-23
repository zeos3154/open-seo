import { afterEach, describe, expect, it, vi } from "vitest";
import { translateCurrent } from "@/client/lib/i18n";

function stubChinese() {
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => (key === "locale-preference" ? "zh-CN" : null),
    },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("composed localized copy", () => {
  it("composes count and plural sentences in natural Chinese", () => {
    stubChinese();
    expect(
      translateCurrent("Export {arg0} {arg1} on this page", {
        arg0: "6",
        arg1: translateCurrent("keywords"),
      }),
    ).toBe("在此页面导出 6 个关键词");
    expect(
      translateCurrent("{arg0} {arg1}", {
        arg0: "307",
        arg1: translateCurrent("keywords"),
      }),
    ).toBe("307 个关键词");
    expect(
      translateCurrent("{arg0}–{arg1} of {arg2} {arg3}", {
        arg0: "1",
        arg1: "50",
        arg2: "307",
        arg3: translateCurrent("keywords"),
      }),
    ).toBe("第 1–50 项，共 307 个关键词");
    expect(translateCurrent("1 keyword")).toBe("1 个关键词");
    expect(translateCurrent("{arg0} pages with issues", { arg0: "4" })).toBe(
      "4 个页面有问题",
    );
  });

  it("localizes length, deletion delays and Wrapped sentences", () => {
    stubChinese();
    expect(
      translateCurrent(
        "Keywords can be {arg0} characters at most. One is longer.",
        { arg0: 80 },
      ),
    ).toBe("关键词最多 80 个字符。有 1 个超出长度。");
    expect(
      translateCurrent(
        "Keywords can be {arg0} characters at most. {arg1} are longer.",
        { arg0: 80, arg1: 2 },
      ),
    ).toBe("关键词最多 80 个字符。有 2 个超出长度。");
    expect(translateCurrent("1 day")).toBe("1 天");
    expect(translateCurrent("{arg0} days", { arg0: 14 })).toBe("14 天");
    expect(
      translateCurrent("Your {arg0} SEO Wrapped for {arg1}.", {
        arg0: "2026",
        arg1: "Bad SEO",
      }),
    ).toBe("这是 Bad SEO 的 2026 SEO Wrapped。");
    expect(
      translateCurrent("{arg0} {arg1} on {arg2}", {
        arg0: translateCurrent("Up"),
        arg1: "95%",
        arg2: translateCurrent("the {arg0} days before", { arg0: 90 }),
      }),
    ).toBe("上升 95%（此前 90 天）");
    expect(
      translateCurrent("Up from none in {arg0}", { arg0: "此前 90 天" }),
    ).toBe("在此前 90 天内从无到有");
    expect(translateCurrent("on {arg0} pages crawled", { arg0: "3" })).toBe(
      "覆盖 3 个已抓取页面",
    );
  });

  it("translates residual SEO terms and instructions", () => {
    stubChinese();
    expect(
      translateCurrent("Position {arg0} on {arg1}", {
        arg0: 5,
        arg1: "11月30日",
      }),
    ).toBe("11月30日 的第 5 名");
    expect(translateCurrent("Competitors the latest answers name")).toBe(
      "最新回答中提及的竞争对手",
    );
    expect(translateCurrent("In the top {arg0}", { arg0: 10 })).toBe(
      "前 10 名",
    );
    expect(
      translateCurrent("isn't in the top {arg0} here.", { arg0: 20 }),
    ).toBe("不在此处的前 20 名中。");
    expect(
      translateCurrent(
        "Add the sites you compete with, or ask your agent to find them from your rankings.",
      ),
    ).toBe("添加你竞争的网站，或让你的智能体根据你的排名找到它们。");
    expect(
      translateCurrent(
        "These filters need more than the {arg0} conditions one request allows. Each word and each range counts as one. Remove some in Filters{arg1}.",
        { arg0: 4, arg1: "" },
      ),
    ).toBe(
      "这些筛选条件超过了单次请求允许的 4 个条件。每个词和每个范围各算一个。请在“筛选”中移除一些条件。",
    );
  });
});
