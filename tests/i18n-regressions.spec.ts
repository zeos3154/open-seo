/* eslint-disable max-lines-per-function -- shared fixture setup for the i18n browser regressions keeps the suite in one file. */
import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { dismissSetupDialog } from "./setup-dialog";

async function projectIdFromHome(page: Page) {
  await page.goto("/");
  await page.waitForURL(/\/p\/([^/]+)\/?$/, { timeout: 30_000 });
  const projectId = new URL(page.url()).pathname.split("/")[2];
  if (!projectId) throw new Error("The local project was not resolved");
  return projectId;
}

async function useChinese(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem("locale-preference", "zh-CN");
  });
}

test.describe("Simplified Chinese parity", () => {
  test("page titles and core pages follow the selected locale without a reload", async ({
    page,
  }) => {
    await projectIdFromHome(page);
    await dismissSetupDialog(page);

    await page.goto("/settings");
    await dismissSetupDialog(page);
    await expect(page).toHaveTitle("Settings - OpenSEO");

    await page.evaluate(() => {
      (window as Window & { e2eNoReload?: boolean }).e2eNoReload = true;
    });
    await page.getByRole("radio", { name: "简体中文" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(page).toHaveTitle("设置 - OpenSEO");
    expect(
      await page.evaluate(
        () => (window as Window & { e2eNoReload?: boolean }).e2eNoReload,
      ),
    ).toBe(true);

    await page.goto("/projects");
    await dismissSetupDialog(page);
    await expect(page).toHaveTitle("项目 - OpenSEO");
    await expect(
      page.getByRole("heading", { name: "项目", exact: true }),
    ).toBeVisible();

    await page.goto("/support");
    await dismissSetupDialog(page);
    await expect(page).toHaveTitle("帮助与社区 - OpenSEO");
    await expect(
      page.getByRole("heading", { name: "帮助与社区", exact: true }),
    ).toBeVisible();

    const projectId = await projectIdFromHome(page);
    await page.goto(`/p/${projectId}/domain?domain=primary.example.com`);
    await dismissSetupDialog(page);
    await expect(page).toHaveTitle("域名概览 - OpenSEO");
    await expect(page.getByText("自然流量").first()).toBeVisible({
      timeout: 30_000,
    });

    const pages: Array<[string, string]> = [
      [`/p/${projectId}/keywords`, "关键词研究"],
      [`/p/${projectId}/saved`, "已保存关键词"],
      [`/p/${projectId}/rank-tracking`, "排名追踪"],
      [`/p/${projectId}/audit`, "网站审计"],
      [`/p/${projectId}/reports`, "报告"],
      [`/p/${projectId}/settings/context`, "背景信息"],
      [`/p/${projectId}/search-performance`, "Search Console"],
    ];
    for (const [path, title] of pages) {
      await page.goto(path);
      await dismissSetupDialog(page);
      await expect(page).toHaveTitle(`${title} - OpenSEO`);
    }
  });

  test("Site Audit keyboard row navigation survives zh-CN selectors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await useChinese(page);
    const projectId = await projectIdFromHome(page);
    await page.goto(`/p/${projectId}/audit?auditId=e2e-audit-1&tab=issues`);
    await dismissSetupDialog(page);
    const rows = page.locator(".o-ilist button.o-irow");
    await expect(rows).toHaveCount(2, { timeout: 30_000 });
    await expect(rows.first()).toContainText("缺少 title 标签");
    await expect(page.locator("#issue-title")).toHaveText("缺少 title 标签");
    await expect(page.locator(".o-explain")).toContainText("页面没有 <title>");
    await expect(page.locator(".o-fix")).toContainText(
      "添加一个约 50–60 个字符",
    );
    await expect(page.getByText("覆盖 3 个已抓取页面")).toBeVisible();

    // Switching language in another tab updates the open report immediately.
    const settings = await page.context().newPage();
    await settings.goto("/settings");
    await dismissSetupDialog(settings);
    await settings.getByRole("radio", { name: "English" }).click();
    await expect(rows.first()).toContainText("Missing title tag");
    await expect(page.locator(".o-explain")).toContainText(
      "The page has no <title>",
    );
    await settings.getByRole("radio", { name: "简体中文" }).click();
    await expect(rows.first()).toContainText("缺少 title 标签");
    await settings.close();

    await rows.first().focus();
    await page.keyboard.press("ArrowDown");
    await expect(rows.nth(1)).toBeFocused();
    await expect
      .poll(() => new URL(page.url()).searchParams.get("issue"))
      .toBe("broken-internal-link");

    await page.keyboard.press("k");
    await expect(rows.first()).toBeFocused();
    await expect
      .poll(() => new URL(page.url()).searchParams.get("issue"))
      .toBe("missing-title");

    await rows.first().focus();
    await page.keyboard.press("j");
    await expect(rows.nth(1)).toBeFocused();

    const pageView = new URL(page.url());
    pageView.searchParams.set("issue", "page:https://badseo.test/");
    await page.goto(pageView.toString());
    await dismissSetupDialog(page);
    await expect(
      page.getByText("4 个页面有问题", { exact: true }),
    ).toBeVisible();
    await expect(page.locator(".o-pissues")).toContainText("缺少 title 标签");
    await page.locator("details.o-howto summary").first().click();
    await expect(page.locator("details.o-howto").first()).toContainText(
      "添加一个约 50–60 个字符",
    );

    expect(errors).toEqual([]);
  });

  test("Site Audit issue exports use localized issue copy", async ({
    page,
  }) => {
    await useChinese(page);
    const projectId = await projectIdFromHome(page);
    await page.goto(`/p/${projectId}/audit?auditId=e2e-audit-1&tab=issues`);
    await dismissSetupDialog(page);
    await expect(page.locator(".o-ilist button.o-irow").first()).toContainText(
      "缺少 title 标签",
    );

    const downloadPromise = page.waitForEvent("download");
    await page
      .getByRole("button", { name: "导出", exact: true })
      .first()
      .click();
    await page.getByRole("menuitem", { name: "下载 CSV", exact: true }).click();
    const download = await downloadPromise;
    const path = await download.path();
    if (!path) throw new Error("Export did not produce a file");
    const csv = await readFile(path, "utf8");
    expect(csv).toContain('"严重程度","问题","URL","详情","如何修复"');
    expect(csv).toContain("缺少 title 标签");
    expect(csv).toContain("添加一个约 50–60 个字符");
    expect(csv).not.toContain("Missing title tag");
  });

  test("hover preloading another route does not change the active page title", async ({
    page,
  }, testInfo) => {
    const evidence: {
      step: string;
      url: string;
      title: string;
      lang: string | null;
    }[] = [];
    const record = async (step: string) => {
      evidence.push({
        step,
        url: page.url(),
        title: await page.title(),
        lang: await page.locator("html").getAttribute("lang"),
      });
    };
    await projectIdFromHome(page);
    await page.goto("/settings");
    await dismissSetupDialog(page);
    await page.getByRole("radio", { name: "简体中文" }).click();
    await expect(page).toHaveTitle("设置 - OpenSEO");
    await record("settings zh-CN");

    const ranking = page
      .getByRole("navigation", { name: "主导航" })
      .getByRole("link", { name: "排名追踪", exact: true })
      .first();
    await ranking.hover();
    await page.waitForTimeout(800);
    await expect(page).toHaveURL(/\/settings$/);
    await expect(page).toHaveTitle("设置 - OpenSEO");
    await record("after hovering Rank Tracking preload");

    await page.getByRole("radio", { name: "English" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveURL(/\/settings$/);
    await expect(page).toHaveTitle("Settings - OpenSEO");
    await record("settings en after hover + switch");

    await page.reload();
    await dismissSetupDialog(page);
    await expect(page).toHaveURL(/\/settings$/);
    await expect(page).toHaveTitle("Settings - OpenSEO");
    await record("settings en after reload");
    await testInfo.attach("title-evidence.json", {
      body: JSON.stringify(evidence, null, 2),
      contentType: "application/json",
    });
  });

  test("page titles stay correct through history navigation and cross-tab language changes", async ({
    page,
    context,
  }, testInfo) => {
    const evidence: {
      step: string;
      url: string;
      title: string;
      lang: string | null;
    }[] = [];
    const record = async (target: Page, step: string) => {
      evidence.push({
        step,
        url: target.url(),
        title: await target.title(),
        lang: await target.locator("html").getAttribute("lang"),
      });
    };
    await useChinese(page);
    await projectIdFromHome(page);
    await page.goto("/projects");
    await dismissSetupDialog(page);
    await expect(page).toHaveTitle("项目 - OpenSEO");
    await record(page, "projects zh-CN");
    await page.goto("/settings");
    await dismissSetupDialog(page);
    await expect(page).toHaveTitle("设置 - OpenSEO");
    await record(page, "settings zh-CN");

    await page.goBack();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page).toHaveTitle("项目 - OpenSEO");
    await record(page, "back to projects zh-CN");
    await page.goForward();
    await expect(page).toHaveURL(/\/settings$/);
    await expect(page).toHaveTitle("设置 - OpenSEO");
    await record(page, "forward to settings zh-CN");

    const other = await context.newPage();
    await useChinese(other);
    await other.goto("/settings");
    await dismissSetupDialog(other);
    await other.getByRole("radio", { name: "English" }).click();
    await expect(other).toHaveTitle("Settings - OpenSEO");
    await expect(page).toHaveTitle("Settings - OpenSEO");
    await expect(page).toHaveURL(/\/settings$/);
    await record(page, "cross-tab switch to English");

    await other.getByRole("radio", { name: "简体中文" }).click();
    await expect(page).toHaveTitle("设置 - OpenSEO");
    await record(page, "cross-tab switch back to zh-CN");
    await other.close();
    await testInfo.attach("title-evidence.json", {
      body: JSON.stringify(evidence, null, 2),
      contentType: "application/json",
    });
  });

  test("Domain Overview exports/table counts, Context empty copy and trend months are localized", async ({
    page,
  }) => {
    await useChinese(page);
    const projectId = await projectIdFromHome(page);
    await page.goto(`/p/${projectId}/domain?domain=primary.example.com`);
    await dismissSetupDialog(page);
    await expect(
      page.getByRole("button", {
        name: "在此页面导出 6 个关键词",
        exact: true,
      }),
    ).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/第 1–50 项，共 307 个关键词/)).toBeVisible();
    await page
      .getByRole("button", { name: "在此页面导出 6 个关键词", exact: true })
      .click();
    await expect(
      page.getByRole("menuitem", { name: "复制为 JSON", exact: true }),
    ).toBeVisible();
    await page.keyboard.press("Escape");

    await page.goto(`/p/${projectId}/settings/context`);
    await dismissSetupDialog(page);
    await expect(
      page.getByText("添加你竞争的网站，或让你的智能体根据你的排名找到它们。", {
        exact: true,
      }),
    ).toBeVisible({ timeout: 30_000 });

    await page.goto(
      `/p/${projectId}/keywords?q=keyword%20research&loc=2840&kLimit=150&mode=auto`,
    );
    await dismissSetupDialog(page);
    await expect(
      page.getByRole("row", { name: /keyword research/i }).first(),
    ).toBeVisible({ timeout: 30_000 });
    const trendRange = page.locator(".o-trend-wrap .o-hint");
    await expect(trendRange).toContainText("2025年4月");
    await expect(trendRange).toContainText("2026年3月");
    await expect(trendRange).not.toContainText("Apr 2025");

    await page.goto(
      `/p/${projectId}/domain?domain=primary.example.com&tab=pages&size=100`,
    );
    await dismissSetupDialog(page);
    await expect(page.getByText("66 个页面", { exact: true })).toBeVisible({
      timeout: 30_000,
    });
  });

  test("Wrapped keyboard navigation, period dates and wording work in zh-CN", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await useChinese(page);
    const projectId = await projectIdFromHome(page);
    await page.goto(`/p/${projectId}/wrapped`);
    await dismissSetupDialog(page);
    const deck = page.locator(".wr-deck");
    await expect(deck).toBeVisible({ timeout: 30_000 });
    const count = page.locator(".wr-count");
    await expect(count).toHaveText(/^1 \/ \d+$/);
    await expect(page.getByText(/点击次数增加/)).toBeVisible();
    await expect(page.getByText(/2026年3月31日/).first()).toBeVisible();
    await expect(page.getByText(/Mar 31, 2026/)).toHaveCount(0);
    await expect(
      page.getByText("这是 Bad SEO 的 2026 SEO Wrapped。"),
    ).toBeVisible();
    await expect(page.getByText(/SEO Wrapped对于/)).toHaveCount(0);

    await deck.focus();
    await page.keyboard.press("ArrowRight");
    await expect(count).toHaveText(/^2 \/ \d+$/);
    await expect(page.getByText(/此前 90 天/)).toBeVisible();
    await expect(page.getByText(/较90 天前/)).toHaveCount(0);

    await page.evaluate(() => {
      const input = document.createElement("input");
      input.id = "wrapped-key-guard";
      document.body.appendChild(input);
      input.focus();
    });
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowLeft");
    await expect(count).toHaveText(/^2 \/ \d+$/);
    await page.evaluate(() => {
      document.getElementById("wrapped-key-guard")?.remove();
    });

    await page.keyboard.press("ArrowRight");
    await expect(count).toHaveText(/^3 \/ \d+$/);
    expect(errors).toEqual([]);
  });

  test("local auth, invitation and billing routes render conditional states in zh-CN", async ({
    page,
  }) => {
    await useChinese(page);

    await page.goto("/sign-in");
    await expect(page).toHaveTitle("登录 - OpenSEO");
    await expect(
      page.getByRole("button", { name: "继续使用电子邮件" }),
    ).toBeDisabled();

    await page.goto("/sign-up");
    await expect(
      page.getByRole("button", { name: "继续使用电子邮件" }),
    ).toBeDisabled();

    await page.goto("/forgot-password");
    await expect(
      page.getByText("目前无法重置密码。", { exact: true }),
    ).toBeVisible();

    await page.goto("/reset-password");
    await expect(
      page.getByRole("heading", { name: "重置密码", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("目前无法重置密码。", { exact: true }),
    ).toBeVisible();

    await page.goto("/verify-email");
    await expect(
      page.getByText("目前无法进行邮箱确认。", { exact: true }),
    ).toBeVisible();

    for (const path of [
      "/billing",
      "/accept-invitation/missing-id",
      "/stripe-projects/login",
    ]) {
      await page.goto(path);
      await expect(
        page.getByText("你访问的页面不存在。", { exact: true }),
      ).toBeVisible();
    }

    for (const path of ["/subscribe", "/oauth-consent"]) {
      await page.goto(path);
      await expect(
        page.getByRole("heading", { name: "暂不可用", exact: true }),
      ).toBeVisible();
      await expect(
        page.getByText("此页面目前不可用。", { exact: true }),
      ).toBeVisible();
    }
  });
});
