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
    await expect(rows.first()).toContainText(/missing/i);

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

    expect(errors).toEqual([]);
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

    await deck.focus();
    await page.keyboard.press("ArrowRight");
    await expect(count).toHaveText(/^2 \/ \d+$/);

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
