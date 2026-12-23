/* eslint-disable max-lines -- Simplified Chinese dictionary; entries share one flat lookup table. */
/**
 * Site Audit UI strings: launch, history, detail/progress, results tables,
 * filters and crawl warnings. Keys are the exact English source text.
 */
export const auditMessages: Record<string, string> = {
  // Launch page
  "Site Audit": "网站审计",
  "Start New Audit": "开始新审计",
  "Site URL": "网站 URL",
  "Starting...": "启动中…",
  "Start Audit": "开始审计",
  "Max pages": "最大页数",
  "Enter any value from {min} to {max}.":
    "请输入 {min} 到 {max} 之间的任意值。",
  Upgrade: "升级",
  "to crawl up to {max} pages.": "以抓取最多 {max} 个页面。",
  "Include Lighthouse": "包含 Lighthouse",
  "Lighthouse measures the performance of your pages and identifies issues.":
    "Lighthouse 会测量页面性能并发现问题。",
  "We choose a sample of 20 pages to audit, removing pages from duplicate templates.":
    "我们会选取 20 个页面作为样本进行审计，并去除重复模板中的页面。",
  "Render JavaScript": "渲染 JavaScript",
  "Loads each page in a browser before auditing it. Slower.":
    "审计前先在浏览器中加载每个页面。速度较慢。",
  "Please enter a URL.": "请输入 URL。",
  "Failed to start audit": "启动审计失败",
  "Audit started!": "审计已启动！",
  "Audit deleted": "审计已删除",
  "Start a large audit?": "开始一次大规模审计？",
  "Render up to {count} pages?": "渲染最多 {count} 个页面？",
  "Start audit": "开始审计",
  Continue: "继续",
  " Rendered audits can take longer than regular audits.":
    " 渲染审计可能比普通审计耗时更长。",
  "You are about to crawl {count} pages. This is okay, but it may take a while. Continue?":
    "你即将抓取 {count} 个页面。这样做没问题，但可能需要一些时间。要继续吗？",

  // History
  "Failed to load audit history": "加载审计历史失败",
  "No audits yet": "还没有审计",
  "Previous Audits": "历史审计",
  Date: "日期",
  Status: "状态",
  Pages: "页面",
  Lighthouse: "Lighthouse",
  Yes: "是",
  Delete: "删除",
  "This removes the audit's results and history. This cannot be undone.":
    "这会移除该审计的结果和历史记录，且无法撤销。",

  // Detail page
  "All audits": "所有审计",
  "We could not load this audit. It may have been deleted.":
    "无法加载这次审计，它可能已被删除。",
  "Site audit · Started {time}": "网站审计 · 开始时间 {time}",
  Running: "运行中",
  Done: "完成",
  Failed: "失败",
  "This audit stopped before it crawled any pages.":
    "这次审计在抓取任何页面之前就停止了。",
  "Run a new audit to try again, or email {email} if this keeps happening.":
    "请运行一次新审计重试；如果问题持续出现，请发邮件到 {email}。",
  "Code: {code}": "代码：{code}",
  "This site's bot protection blocked our crawler.":
    "该网站的机器人防护拦截了我们的爬虫。",
  "This audit stopped early after {count} pages.":
    "这次审计在抓取 {count} 个页面后提前停止。",
  "The results below cover everything crawled before it stopped. Run a new audit to try again, or email {email} if this keeps happening.":
    "以下结果覆盖了停止前抓到的所有页面。请运行一次新审计重试；如果问题持续出现，请发邮件到 {email}。",
  "Failed to load the audit results": "加载审计结果失败",

  // Progress card
  Discovery: "发现页面",
  Crawling: "抓取中",
  Finalizing: "收尾中",
  "Running Lighthouse checks": "正在运行 Lighthouse 检查",
  "Crawling pages": "正在抓取页面",
  "{done} / {total} checks": "{done} / {total} 项检查",
  " ({failed} failed)": "（{failed} 项失败）",
  "{done} / {total} pages": "{done} / {total} 个页面",
  "Crawled Pages ({count})": "已抓取页面（{count}）",
  "Updated {time}": "更新于 {time}",

  // Results: tabs, stats, alerts
  Issues: "问题",
  "Issues ({count})": "问题（{count}）",
  "Pages ({count})": "页面（{count}）",
  "Performance ({count})": "性能（{count}）",
  "Pages crawled": "已抓取页面",
  "Issues found": "发现问题",
  Critical: "严重",
  Warning: "警告",
  Info: "提示",
  "Average response time": "平均响应时间",
  "Lighthouse tests": "Lighthouse 测试",
  "Lighthouse performance": "Lighthouse 性能",
  "Lighthouse SEO": "Lighthouse SEO",
  "Lighthouse accessibility": "Lighthouse 可访问性",
  "Lighthouse failures": "Lighthouse 失败",
  "Bot protection blocked our crawler on {count} pages.":
    "机器人防护在 {count} 个页面上拦截了我们的爬虫。",
  "Bot protection blocked our crawler on 1 page.":
    "机器人防护在 1 个页面上拦截了我们的爬虫。",
  "The crawl stopped early because of the site’s rate limit.":
    "由于网站的速率限制，抓取提前停止了。",
  "The site rate limited us on {count} pages.":
    "网站在 {count} 个页面上对我们进行了限流。",
  "The site rate limited us on 1 page.": "网站在 1 个页面上对我们进行了限流。",
  "The site kept refusing pages, so some URLs were left unvisited. This report is incomplete. ":
    "网站持续拒绝抓取页面，因此部分 URL 未被访问。这份报告不完整。",
  "Pages that returned 429 Too Many Requests could not be audited. ":
    "返回 429 Too Many Requests 的页面无法被审计。",
  "OpenSEO-Audit crawler": "OpenSEO-Audit 爬虫",

  // Rendering warnings
  "Some pages may need JavaScript to show their content.":
    "部分页面可能需要 JavaScript 才能显示内容。",
  "They were still loading after rendering, so we couldn't check them.":
    "渲染后它们仍在加载中，因此我们无法检查它们。",
  "Turn on Render JavaScript and run the audit again to check them.":
    "请开启渲染 JavaScript 并重新运行审计来检查它们。",
  "We couldn't read {count} pages.": "我们无法读取 {count} 个页面。",
  "We couldn't read 1 page.": "我们无法读取 1 个页面。",
  "To see them, open Pages and filter Crawl result by Failed.":
    "要查看它们，请打开“页面”标签并将“抓取结果”筛选为“失败”。",
  "JavaScript rendering was enabled for this audit.":
    "本次审计启用了 JavaScript 渲染。",

  // Bot protection advice
  "Turn on Render JavaScript and run the audit again.":
    "请开启渲染 JavaScript 并重新运行审计。",
  "To avoid the extra cost, use a free desktop crawler like":
    "。为避免额外费用，可以使用",
  "Rendering couldn't get past it. ": "渲染也无法绕过它。",
  "Try a free desktop crawler like": "可以试试",
  or: "或",

  // Issues view
  "No issues found.": "未发现问题。",
  "Every crawled page passed the issue checks.":
    "所有抓取的页面都通过了问题检查。",
  "How to fix: ": "修复方法：",
  "{count} pages": "{count} 个页面",
  "1 page": "1 个页面",
  "…and {count} more — export the issues CSV for the full list.":
    "…还有 {count} 条——导出问题 CSV 可查看完整列表。",

  // Pages table
  URL: "URL",
  Title: "标题",
  Words: "字数",
  Images: "图片",
  Speed: "速度",
  "Fetching or rendering failed, so this page was not checked for content issues.":
    "抓取或渲染失败，因此未对该页面进行内容问题检查。",
  missing: "缺失",
  redirect: "重定向",
  "No pages crawled": "未抓取到任何页面",

  // Pages/performance filter bar
  Search: "搜索",
  "URL, title, meta": "URL、标题、meta",
  All: "全部",
  Missing: "缺失",
  "Crawl result": "抓取结果",
  Read: "正常读取",
  Blocked: "被拦截",
  "Rate limited": "被限流",
  "Alt text": "Alt 文本",
  "Missing alt": "缺少 alt",
  "No missing alt": "不缺少 alt",
  "Speed ms": "速度（毫秒）",
  "Max LCP s": "最大 LCP（秒）",
  Device: "设备",
  Desktop: "桌面端",
  Mobile: "移动端",
  OK: "正常",
  Perf: "性能",
  "No Lighthouse results": "没有 Lighthouse 结果",

  // Performance table
  "Lighthouse returned no category scores": "Lighthouse 未返回任何类目得分",
  failed: "失败",
  ok: "正常",
  "View issues": "查看问题",

  // Shopify warnings
  "We ran into an error with your Shopify domain.":
    "你的 Shopify 域名遇到了错误。",
  "Shopify is globally rate limiting, so this report is incomplete. To complete the audit, start a new one with Render JavaScript turned on.":
    "Shopify 正在进行全局限流，因此这份报告不完整。要完成审计，请在开启渲染 JavaScript 的情况下重新开始一次。",
  "Start a new audit": "开始新审计",
  "A signature can't be saved here until crawler access is set up.":
    "在设置好爬虫访问权限之前，无法在这里保存签名。",
  "An admin sets {code} with {command}.":
    "管理员可以使用 {command} 设置 {code}。",
  "Starting…": "启动中…",
  "Re-run audit": "重新运行审计",
  "Shopify limited this crawl despite your signature. To check that it was created for {host}, paste it again in":
    "尽管有你的签名，Shopify 仍然限制了这次抓取。要确认签名是否是为 {host} 创建的，请到",
  ". If it was, Shopify is still throttling this store: re-run the audit later or with fewer pages.":
    "重新粘贴一次。如果是，说明 Shopify 仍在限制该店铺：稍后重新运行审计，或减少页面数。",
  "Project settings": "项目设置",
  "Crawler access is saved for {host}.": "{host} 的爬虫访问权限已保存。",
  "Re-run the audit to crawl with it.": "重新运行审计即可使用它抓取。",
  "Your Shopify signature for this store has expired.":
    "你在这个店铺的 Shopify 签名已过期。",
  "It ran out on {date}, so requests after that went out unsigned and Shopify limited them.":
    "签名于 {date} 过期，此后的请求未携带签名发出，被 Shopify 限制了。",
  " Signatures can't be renewed: create a fresh one in Shopify admin and paste it below to replace the stored values.":
    " 签名无法续期：请在 Shopify 后台创建一个新签名，并粘贴到下方以替换已保存的值。",
  "Shopify limited this crawl.": "Shopify 限制了这次抓取。",
  "Shopify rate-limits crawlers it hasn't authorized, so parts of this report are missing.":
    "Shopify 会对未经授权的爬虫进行限流，因此这份报告缺少部分内容。",
  " If you own this store, authorizing OpenSEO takes about a minute.":
    " 如果你拥有这家店铺，授权 OpenSEO 大约只需一分钟。",
  "In Shopify admin, go to Online Store → Preferences → Crawler access and click Create signature.":
    "在 Shopify 后台，进入 Online Store → Preferences → Crawler access，点击 Create signature。",
  "Pick the domain {host} and an expiry (up to 3 months).":
    "选择域名 {host} 和有效期（最长 3 个月）。",
  "Paste the two values below.": "把两个值粘贴到下方。",
  "Shopify's crawler access guide": "Shopify 爬虫访问指南",

  // Added during component wiring
  "This audit stopped early after 1 page.":
    "这次审计在抓取 1 个页面后提前停止。",
  "Run a new audit to try again, or email":
    "请运行一次新审计重试；如果问题持续出现，请发邮件至",
  "if this keeps happening.": "。",
  "The results below cover everything crawled before it stopped. Run a new audit to try again, or email":
    "以下结果覆盖了停止前抓到的所有页面。请运行一次新审计重试；如果问题持续出现，请发邮件至",
  "Re-run the audit after the rate limit resets, or ask the site owner to allow the":
    "等速率限制重置后重新运行审计，或请网站所有者允许",
  ".": "。",
  "Costs up to {cost}.": "最高费用为 {cost}。",
  "Sites that block our browser need an advanced renderer. If the cost is higher than expected, it will stop.":
    "拦截我们浏览器的网站需要高级渲染器。如果费用高于预期，它会自动停止。",
  "JavaScript rendering isn't set up on your Every App gateway yet. An owner or admin sets it with {command}.":
    "你的 Every App 网关尚未配置 JavaScript 渲染。所有者或管理员可以使用 {command} 完成设置。",
  "This deployment has no browser, so rendering needs a Context.dev API key. Set CONTEXT_API_KEY, restart OpenSEO, then reload this page.":
    "此部署没有浏览器，渲染需要 Context.dev API 密钥。设置 CONTEXT_API_KEY，重启 OpenSEO，然后重新加载此页面。",
  View: "查看",
  "Audit actions": "审计操作",
  "Delete audit": "删除审计",
  "Delete this audit?": "删除这次审计？",
  "Find what's holding your site back": "找出影响网站表现的问题",
  "An audit crawls your pages for broken links, missing titles and pages Google can't index.":
    "审计会抓取网页，检查失效链接、缺失标题以及 Google 无法索引的页面。",
  "Could not load the affected URLs": "无法加载受影响的网址",
  "Could not load the pages": "无法加载页面",
  "Re-run with Render JavaScript": "启用 JavaScript 渲染并重新运行",
  "Shopify refused our crawler on 1 page.": "Shopify 拒绝爬虫访问 1 个页面。",
  "Shopify refused our crawler on {count} pages.":
    "Shopify 拒绝爬虫访问 {count} 个页面。",
  "Shopify refused our crawler, so this audit couldn't reach any pages.":
    "Shopify 拒绝了爬虫访问，因此本次审计未能访问任何页面。",

  // Synced after upstream v0.1.37
  ", paste it again in": "，请在以下位置再次粘贴",
  ", so requests after that went out unsigned and Shopify limited them.":
    "，因此之后的请求未经签名发出，Shopify 对它们进行了限流。",
  ". If it was, Shopify is still throttling this store: run the audit again later or with fewer pages.":
    "。如果确实如此，Shopify 仍在限流此商店：请稍后再次运行审计，或减少页数。",
  "2xx": "2xx",
  "3xx": "3xx",
  "4xx and 5xx": "4xx 和 5xx",
  "50–89 needs work": "50–89 需要改进",
  "90+ good": "90+ 良好",
  "Affected pages": "受影响页面",
  "All have alt text": "全部包含替代文本",
  "and an expiry (up to 3 months).": "以及有效期（最长 3 个月）。",
  Any: "任意",
  "Applies when you close": "关闭时适用",
  "At most": "最多",
  "Audit options": "审计选项",
  "Audit results": "审计结果",
  "audit units available": "个可用审计单位",
  Audits: "审计",
  "Audits run only when you start one.": "审计仅在你启动时运行。",
  available: "可用",
  "Average response": "平均响应时间",
  Both: "两者",
  "Broken pages and links": "失效页面和链接",
  Check: "检查",
  checks: "项检查",
  "Clear search and filters": "清除搜索和筛选条件",
  "Code:": "代码：",
  "Common sizes": "常用规模",
  "Configure schedule": "配置计划",
  Content: "内容",
  "Copy a prompt for your AI coding agent to fix this audit's issues":
    "复制提示词，供你的 AI 编程智能体修复此审计的问题",
  "Copy a prompt for your AI coding agent to fix this issue on every affected page":
    "复制提示词，供你的 AI 编程智能体修复每个受影响页面上的此问题",
  "Copy URLs": "复制网址",
  "Couldn't group the issues": "无法对问题分组",
  "Couldn't load the affected pages.": "无法加载受影响页面。",
  "Couldn't load the pages": "无法加载页面",
  "Couldn't load the results": "无法加载结果",
  "Couldn't load your audits": "无法加载你的审计",
  "Couldn't open this audit": "无法打开此审计",
  "Couldn't update the pages. Showing the last results.":
    "无法更新页面。正在显示上次结果。",
  Crawl: "抓取",
  "Crawl a site for broken pages, weak titles and pages search engines can't index, then fix the worst first.":
    "抓取网站中的失效页面、薄弱标题和搜索引擎无法索引的页面，然后优先修复最严重的问题。",
  crawled: "已抓取",
  "Crawler access is saved for": "爬虫访问权限保存给",
  elapsed: "已用时间",
  "Every issue on this page": "此页面的所有问题",
  "failed)": "失败）",
  Filter: "筛选",
  "Find pages": "查找页面",
  Finished: "已完成",
  "Group by": "分组依据",
  "H1 headings": "H1 标题",
  "How to fix": "如何修复",
  "In sitemap": "位于站点地图",
  Indexable: "可索引",
  Indexing: "索引",
  "Internal links": "内部链接",
  "Issue types": "问题类型",
  "Issues on this page": "此页面的问题",
  "issues. Export them to group by page in a spreadsheet, or open a page's issues from the Pages tab.":
    "个问题。将其导出到表格中按页面分组，或从“页面”标签页打开某个页面的问题。",
  "It ran out on": "耗尽于",
  "Large audits can slow down your site.": "大型审计可能会拖慢你的网站。",
  "Largest Contentful Paint": "最大内容绘制 (LCP)",
  "Largest Contentful Paint, at most, in seconds": "最大内容绘制（秒），最多",
  "Latest pages": "最新页面",
  "Latest pages crawled": "最新抓取的页面",
  left: "剩余",
  LibreCrawl: "LibreCrawl",
  "Lighthouse scores average": "Lighthouse 分数平均值",
  "Loading affected pages": "正在加载受影响页面",
  "Loading pages": "正在加载页面",
  "Loading the results": "正在加载结果",
  "Loads each page in a browser before checking it, for sites that build their pages with JavaScript. Slower.":
    "在检查每个页面前先用浏览器加载它，适用于使用 JavaScript 构建页面的网站。速度更慢。",
  "matches anything. Skipped pages don't count toward the page limit.":
    "匹配任何内容。跳过的页面不计入页面上限。",
  "Missing alt text": "缺少替代文本",
  "more of": "更多",
  "Next audit": "下次审计",
  "No checks match": "没有匹配的检查",
  "No issues found": "未发现问题",
  "No issues on this page": "此页面没有问题",
  "No status": "无状态",
  "Not set up on your Every App gateway yet. An owner or admin sets it with":
    "尚未在你的 Every App 网关上设置。所有者或管理员可通过以下命令设置：",
  "Notes on this report": "此报告备注",
  Notice: "通知",
  "of up to": "最多",
  on: "于",
  "One per line.": "每行一个。",
  Only: "仅",
  "Open page": "打开页面",
  "Opening the audit": "正在打开审计",
  "pages crawled. Checking links between them and grouping the issues.":
    "页已抓取。正在检查页面间的链接并对问题分组。",
  "pages per audit.": "页/次审计。",
  "Pages show up here as they are crawled.": "页面抓取后会显示在这里。",
  "Pages to crawl": "要抓取的页面",
  "Pages with issues": "有问题的页面",
  "per audit": "每次审计",
  "Performance score": "性能分数",
  "Pick the domain": "选择域名",
  "pnpm everyapp secret set CONTEXT_API_KEY":
    "pnpm everyapp secret set CONTEXT_API_KEY",
  "Reload schedule": "重新加载计划",
  Report: "报告",
  Response: "响应",
  "Response time": "响应时间",
  "Review audits": "查看审计",
  "Run again": "再次运行",
  "Run it again after the limit resets, or ask the site owner to allow the":
    "请在限额重置后再次运行，或请站点所有者允许",
  "Run it again, or email": "请再次运行，或发送邮件至",
  "Run the audit again to crawl with it.": "再次运行审计以使用它抓取。",
  "Scores:": "分数：",
  "Screaming Frog": "Screaming Frog",
  "Search Lighthouse checks by page": "按页面搜索 Lighthouse 检查",
  "Search pages": "搜索页面",
  "Search pages by URL or title": "按网址或标题搜索页面",
  "Search URLs and titles": "搜索网址和标题",
  seconds: "秒",
  "See every page with this issue": "查看存在此问题的所有页面",
  "SEO score": "SEO 分数",
  "Shopify limited this crawl despite your signature":
    "尽管已签名，Shopify 仍限流了此次抓取",
  Show: "显示",
  "Show more ·": "显示更多 ·",
  "Skip these paths": "跳过这些路径",
  "skips everything under /blog/, and": "会跳过 /blog/ 下的所有内容，而",
  "Some pages may need JavaScript to show their content":
    "部分页面可能需要 JavaScript 才能显示内容",
  "Start a new audit with the same settings": "使用相同设置开始新审计",
  "Start an audit": "开始审计",
  Steps: "步骤",
  Summary: "摘要",
  "The results cover everything it crawled before it stopped. Run it again, or email":
    "结果涵盖停止前抓取的全部内容。请再次运行，或发送邮件至",
  "This audit found": "此审计发现",
  "This audit stopped before it crawled any pages":
    "此审计在抓取任何页面前已停止",
  "This deployment has no browser, so rendering needs a Context.dev API key. Set":
    "此部署没有浏览器，因此渲染需要 Context.dev API 密钥。请设置",
  "Titles and descriptions": "标题和描述",
  "To check that it was created for": "要检查它是为以下对象创建的",
  "to crawl up to": "可抓取最多",
  "Too many issues to group here": "问题过多，无法在此分组",
  "Turn on Render JavaScript and run the audit again. To avoid the extra cost, use a free desktop crawler like":
    "开启“渲染 JavaScript”并再次运行审计。为避免额外费用，可使用免费的桌面爬虫，例如",
  "under 50 poor": "低于 50 较差",
  "units per audit": "单位/次审计",
  "Up to": "最多",
  Updating: "正在更新",
  "Upgrade plan": "升级套餐",
  "View audit": "查看审计",
  "Website to audit, like example.com": "要审计的网站，例如 example.com",
  "What an audit checks": "审计检查内容",
  "with issues": "个有问题",
  "You can leave this page. The audit keeps running, and you can come back to it from Site Audit.":
    "你可以离开此页面。审计会继续运行，之后可从“网站审计”返回查看。",

  // Synced after upstream v0.1.37
  "A large audit can take a while. It keeps running if you leave this page.":
    "大型审计可能需要一些时间。离开此页面后它仍会继续运行。",
  "a page": "页面",
  "Automatic audits start on a paid plan.": "自动审计需要付费套餐。",
  "Could not export the audit results": "无法导出审计结果",
  "Couldn't save the schedule.": "无法保存计划。",
  "Error pages, broken internal links, and redirect chains and loops.":
    "错误页面、损坏的内部链接，以及重定向链和循环。",
  Good: "良好",
  "How To Fix": "如何修复",
  "INP (ms)": "INP（毫秒）",
  "It may have been deleted.": "它可能已被删除。",
  "LCP (ms)": "LCP（毫秒）",
  "Missing Alt": "缺少替代文本",
  "Missing, duplicate, too long or too short, page by page.":
    "缺失、重复、过长或过短的页面，逐页检查。",
  "more page": "更多页面",
  "Needs work": "需要改进",
  "Noindex pages, canonical conflicts, orphan pages and pages buried deep.":
    "Noindex 页面、规范链接冲突、孤立页面和深层页面。",
  Poor: "较差",
  "Preparing export…": "正在准备导出…",
  "Response Time (ms)": "响应时间（毫秒）",
  "Slow responses, and Lighthouse scores when you turn them on.":
    "响应缓慢，以及开启后的 Lighthouse 分数。",
  "Something went wrong.": "出了点问题。",
  "Something went wrong. Try again in a moment.": "出了点问题。请稍后重试。",
  "Switching to manual stops future audits. Audits in progress will finish.":
    "切换为手动会停止未来的审计。正在进行的审计会完成。",
  "The last audit couldn't start because JavaScript rendering is unavailable.":
    "上次审计无法启动，因为 JavaScript 渲染不可用。",
  "The last audit couldn't start because Lighthouse needs a DataForSEO connection.":
    "上次审计无法启动，因为 Lighthouse 需要 DataForSEO 连接。",
  "The schedule changed while you were editing. Reload it to review the latest settings.":
    "你在编辑期间计划已更改。请重新加载以查看最新设置。",
  "Thin and duplicate pages, heading order, images without alt text.":
    "内容单薄和重复页面、标题层级、缺少替代文本的图片。",
  "TTFB (ms)": "TTFB（毫秒）",
  "We couldn't start the last scheduled audit. Use Start audit to run one now.":
    "我们无法启动上次定时审计。请使用“开始审计”立即运行一次。",
  "We skipped the last audit. Check the URL and crawl settings.":
    "我们跳过了上次审计。请检查网址和抓取设置。",
  "Your providers bill you directly for optional checks.":
    "可选检查由你的服务提供商直接向你计费。",

  // Synced after upstream v0.1.37 (UI help and labels)
  "- Critical issues are almost always worth fixing.":
    "- 关键问题几乎总是值得解决。",
  "- Notices are lower severity and not always worth fixing. Whether each one matters depends on the site, so check each against this website before spending effort on it.":
    "- 通知的严重性较低，并不总是值得修复。每一项是否重要都取决于网站，因此在花费精力之前请先对照本网站检查每一项。",
  "- Warnings usually are.": "- 警告通常是。",
  ", done": ", 完成",
  ", in progress": ", 进行中",
  ", no score": ", 没有分数",
  "1. Find where the affected pages' content or templates live: in this codebase, or in the CMS if the site uses one.":
    "1. 查找受影响页面的内容或模板所在的位置：在此代码库中，或者在 CMS 中（如果站点使用该代码库）。",
  "1. Find where these pages' content or templates live: in this codebase, or in the CMS if the site uses one.":
    "1. 查找这些页面的内容或模板所在的位置：在此代码库中，或者在 CMS 中（如果站点使用该代码库）。",
  "2. Fix the cause at the source. A change to a shared template or layout beats editing pages one by one.":
    "2.从源头上解决原因。对共享模板或布局的更改胜过逐一编辑页面。",
  "2. Fix the cause at the source. If the pages share a template, layout or pattern, change it once instead of editing each page.":
    "2.从源头上解决原因。如果页面共享模板、布局或模式，请更改一次，而不是编辑每个页面。",
  "3. Afterwards, check each page's rendered HTML (run the site locally if you can) and confirm the issue is gone.":
    "3. 然后，检查每个页面呈现的 HTML（如果可以的话，在本地运行该站点）并确认问题已消失。",
  "3. Afterwards, check the affected pages' rendered HTML (run the site locally if you can) and confirm the issue is gone.":
    "3. 然后，检查受影响页面的渲染 HTML（如果可以的话，在本地运行该站点）并确认问题已消失。",
  "4. Tell me what you changed, and anything you couldn't fix from here.":
    "4. 告诉我你更改了什么，以及你无法从此处修复的内容。",
  "A scheduled audit is running.": "预定审核正在进行中。",
  "Affected pages:": "受影响的页面：",
  "Another audit is running. We'll try again when it finishes.":
    "另一项审核正在进行中。完成后我们会再试一次。",
  "Before you change anything, ask me which severity levels to work on:":
    "在进行任何更改之前，请询问我要处理哪些严重级别：",
  "button.o-irow": "按钮.o-irow",
  "Connect DataForSEO to run Lighthouse checks.":
    "连接 DataForSEO 以运行 Lighthouse 检查。",
  "Couldn't load the schedule.": "无法加载时间表。",
  "Cumulative Layout Shift: how much the page jumps while loading":
    "Cumulative Layout Shift：加载时页面跳转的程度",
  "Finding pages": "查找页面",
  "H1 headings on the page": "页面上的 H1 标题",
  "How long the server took to answer": "服务器花了多长时间才回复",
  "How to fix:": "如何修复：",
  "If you own this store, authorizing OpenSEO takes about a minute.":
    "如果你拥有这家商店，授权 OpenSEO 大约需要一分钟。",
  "Images on the page; in amber, how many have no alt text":
    "页面上的图片；在琥珀色中，有多少没有替代文本",
  "Interaction to Next Paint: how fast the page answers a click":
    "与下一个绘制的交互：页面响应点击的速度有多快",
  "issue type": "问题类型",
  "issue types": "问题类型",
  "Issues on this page, by severity": "此页面上的问题（按严重程度）",
  "JavaScript rendered": "JavaScript 渲染",
  "Largest Contentful Paint: when the main content shows":
    "最大的内容绘画：当主要内容显示时",
  "No pages match": "没有页面匹配",
  Notices: "通知",
  "Orphan pages weren't checked": "未检查孤立页面",
  "page:": "页面：",
  "Pages that answered 429 Too Many Requests couldn't be audited.":
    "无法审核回答 429 Too Many Requests 的页面。",
  "Pages:": "页数：",
  "Preparing your report": "准备你的报告",
  "Reading the start page and sitemap for links to follow.":
    "阅读起始页和站点地图以获取后续链接。",
  "Recommend a starting set based on the counts below, then wait for my answer.":
    "根据下面的计数推荐一个起始组，然后等待我的答案。",
  "Rendering couldn't get past it.": "渲染无法通过它。",
  "Retry schedule": "重试时间表",
  "Review settings": "查看设置",
  "Run again with Render JavaScript": "使用渲染 JavaScript 再次运行",
  "Scheduled audits are paused. We'll catch up when scheduling resumes.":
    "预定的审核已暂停。当日程安排恢复时我们会赶上。",
  "Shopify lets a browser through where it limits a crawler, so rendering the pages usually gets them.":
    "Shopify 允许浏览器通过限制爬虫的位置，因此渲染页面通常会获取它们。",
  "Shopify limited this crawl": "Shopify 限制了此抓取",
  "Shopify refused our crawler, so this audit couldn't reach any pages":
    "Shopify 拒绝了我们的抓取工具，因此本次审核无法到达任何页面",
  "Signatures can't be renewed: create a fresh one in Shopify admin and paste it below to replace the stored values.":
    "签名无法续订：在 Shopify 后台创建一个新签名并将其粘贴到下面以替换存储的值。",
  "Speed, accessibility and SEO scores for up to 10 pages on mobile and desktop.":
    "移动和桌面上最多 10 个页面的速度、可访问性和 SEO 分数。",
  Started: "开始",
  Starting: "开始",
  "The audit stopped before it finished, so this covers the pages it reached.":
    "审核在完成之前就停止了，因此这涵盖了它到达的页面。",
  "The crawl stopped early because of the site's rate limit":
    "由于网站的速率限制，抓取提前停止",
  "The site kept refusing pages, so some URLs were left unvisited and this report is incomplete.":
    "该网站不断拒绝页面，因此某些 URL 未被访问，并且此报告不完整。",
  "Then, for each issue type I pick:": "然后，对于我选择的每个问题类型：",
  "There's no room for the next audit. Lower the page limit or ask an admin to delete old audits.":
    "已经没有下次审核的空间了。降低页面限制或要求管理员删除旧审核。",
  "This audit is waiting to start. We'll try again automatically.":
    "此次审核正在等待开始。我们会自动重试。",
  "This site's bot protection blocked our crawler":
    "该网站的机器人防护阻止了我们的抓取工具",
  "Time to First Byte: how long the server took to start answering":
    "Time to First Byte：服务器开始应答所需的时间",
  URLs: "网址",
  Warnings: "警告",
  "We skipped the last scheduled audit because the workspace was on the free plan.":
    "我们跳过了上次计划的审核，因为工作区属于免费计划。",
  "We skipped the last scheduled audit because there weren't enough credits.":
    "我们跳过了上次预定的审核，因为没有足够的学分。",
  "We skipped the last scheduled audit because your workspace was full.":
    "我们跳过了上次计划的审核，因为你的工作区已满。",
  "What it means:": "这意味着什么：",
  "What to do:": "该怎么做：",
  "When you're done, tell me what you changed, and anything you skipped or couldn't fix.":
    "完成后，请告诉我你更改了哪些内容，以及你跳过或无法修复的内容。",
  "Whether the audit loaded pages in a browser to run their JavaScript":
    "审核加载的页面是否在浏览器中运行其 JavaScript",
  "Whether the audit ran Lighthouse checks": "审计是否运行 Lighthouse 检查",
  "Your schedule is saved. Automatic audits start on a paid plan.":
    "你的日程安排已保存。自动审核从付费计划开始。",
  "Your Shopify signature for this store has expired":
    "你对此商店的 Shopify 签名已过期",
};
