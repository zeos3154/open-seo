/**
 * Dashboard strings: header, setup checklist, site health/GSC/GA4/backlink
 * cards, keywords and backlinks tabs. Project names and query data never
 * translate.
 */
export const dashboardMessages: Record<string, string> = {
  "Your website": "你的网站",
  Dashboard: "仪表盘",
  "Search visibility, links and site health in one place.":
    "搜索可见度、外链和网站健康度，尽在一处。",
  "Project settings": "项目设置",
  "Failed to load dashboard": "加载仪表盘失败",
  "Failed to refresh dashboard": "刷新仪表盘失败",
  "Failed to load site health": "加载网站健康度失败",
  "Your website dashboard": "你的网站仪表盘",
  Overview: "概览",
  Keywords: "关键词",
  Backlinks: "外链",
  "See who links to your website": "看看谁链接到你的网站",
  "Add your website to track new and lost backlinks and the sites sending them.":
    "添加你的网站，追踪新增和丢失的外链以及发送它们的站点。",
  "Add your website": "添加你的网站",

  // Setup checklist
  "Onboarding checklist": "上手清单",
  "Get started": "开始使用",
  "Research competitors and keywords, audit your site, and connect your tools.":
    "调研竞争对手和关键词，审计你的网站，并连接你的工具。",
  "Explore a competitor": "探索一个竞争对手",
  "Find topics and links worth learning from.": "发现值得借鉴的主题和链接。",
  "Get keyword ideas": "获取关键词灵感",
  "Start from one keyword and see what people search for.":
    "从一个关键词开始，看看人们在搜什么。",
  "Audit your site": "审计你的网站",
  "Crawl for broken links, missing tags, and indexability problems.":
    "抓取以发现损坏的链接、缺失的标签和可索引性问题。",
  "Connect your AI agent": "连接你的 AI 智能体",
  "Try OpenSEO skills": "试用 OpenSEO 技能",
  "Give your agent repeatable SEO workflows.":
    "让你的智能体按固定流程执行 SEO 任务。",
  "Use OpenSEO inside Claude or your favorite agent.":
    "在 Claude 或你喜欢的智能体中使用 OpenSEO。",
  "Invite a teammate": "邀请团队成员",
  "Share the work, or keep things solo for now.": "分享工作，或者先一个人干。",
  "Working on multiple websites?": "在运营多个网站？",
  "Create another project, or let your AI agent set up a list of sites.":
    "创建另一个项目，或让你的 AI 智能体批量设置一组网站。",
  "I only need one project": "我只需要一个项目",
  "Skip for now": "暂时跳过",
  "{count} saved for later": "{count} 项已稍后处理",
  "Restore {label}": "恢复{label}",
  Restore: "恢复",
  "{count} completed": "已完成 {count} 项",

  // Setup step forms
  "Explore a competitor’s domain to discover the topics they rank for and the websites linking to them.":
    "探索竞争对手的域名，了解他们的排名主题以及指向他们的网站。",
  "Competitor website": "竞争对手网站",
  "Explore competitor": "探索竞争对手",
  "Start from one keyword that describes what you offer. You’ll get related searches with volume and difficulty.":
    "从一个描述你业务的关键词开始。你会得到相关的搜索词，以及搜索量和难度。",
  "Seed keyword": "种子关键词",
  "e.g. running shoes": "例如：跑步鞋",
  "Enter a keyword to start from": "请输入一个起始关键词",
  "Crawl your site to find broken links, missing tags, and pages search engines can’t index. You can adjust the crawl size before it starts.":
    "抓取你的网站，发现损坏的链接、缺失的标签以及搜索引擎无法收录的页面。开始之前可以调整抓取规模。",
  "Set up audit": "设置审计",
  "Checking workspace permissions…": "正在检查工作区权限…",
  "Ask an organization owner or admin to {action}.":
    "请组织所有者或管理员来{action}。",
  "help with this step": "协助完成这一步",
  "Keep each website’s research, rankings, and connections in its own project. Use the project switcher in the sidebar → New project anytime.":
    "把每个网站的调研、排名和连接保存在各自的项目中。随时可以通过侧边栏的项目切换器 → 新建项目来创建。",
  "Create another project": "再创建一个项目",
  "Have a list of websites? Let your agent set them up.":
    "有一份网站清单？让你的智能体帮你设置。",
  "Connect your agent": "连接你的智能体",
  ", then paste this prompt with your list of websites.":
    "，然后连同你的网站清单一起粘贴这段提示词。",
  "Copy project prompt": "复制项目提示词",
  "Project prompt copied": "项目提示词已复制",
  "Bring a teammate into your workspace to share projects, research, and results.":
    "把团队成员邀请到你的工作区，共享项目、调研和结果。",

  // Agent card
  "Use OpenSEO in your chatbot": "在你的聊天机器人中使用 OpenSEO",
  "Use OpenSEO in ChatGPT or Claude": "在 ChatGPT 或 Claude 中使用 OpenSEO",
  "Research keywords and audit your site from the chatbot you already use.":
    "在你已经在用的聊天机器人里研究关键词、审计网站。",
  "Add to {name}": "添加到 {name}",
  "Dismiss chatbot card": "关闭聊天机器人卡片",
  "Ask {agent} about your site": "向 {agent} 咨询你的网站",
  "Try: {prompt}": "试试：{prompt}",
  "your agent": "你的智能体",
  "Open in {name}": "在 {name} 中打开",
  "Copy prompt": "复制提示词",
  "Prompt copied": "提示词已复制",

  // GSC card
  "Google Search Console Performance": "Google Search Console 表现",
  "View GSC insights →": "查看 GSC 洞察 →",
  "Last 28 days": "最近 28 天",
  "Couldn't load Search Console data. Try again shortly.":
    "无法加载 Search Console 数据。请稍后重试。",

  // Site health card
  "Your site refused our crawler, so the latest scan couldn’t reach any pages.":
    "你的网站拒绝了爬虫访问，最近一次扫描未能访问任何页面。",
  "Organic search · Last 28 days": "自然搜索 · 最近 28 天",
  "Site health": "网站健康度",
  "Find what's holding your website back": "找出拖累你网站的问题",
  "Scan up to 50 pages for broken links, missing titles and pages Google can't index.":
    "扫描最多 50 个页面，发现损坏的链接、缺失的标题以及 Google 无法收录的页面。",
  "Starting scan…": "正在开始扫描…",
  "Scan my website": "扫描我的网站",
  "Could not start your scan": "无法开始扫描",
  "View progress": "查看进度",
  "Preparing your results": "正在准备你的结果",
  "Finding pages to scan": "正在寻找要扫描的页面",
  "Scanning your website": "正在扫描你的网站",
  "Lighthouse checks": "Lighthouse 检查",
  "Pages crawled": "已抓取页面",
  "{checked} of {total} checks": "已检查 {checked} / {total} 项",
  " ({failed} failed)": "（{failed} 项失败）",
  "{count} pages crawled. Finishing your report.":
    "已抓取 {count} 个页面。正在完成你的报告。",
  "{checked} of up to {total} pages crawled":
    "已抓取 {checked} / 最多 {total} 个页面",
  "Review issues": "查看问题",
  "The latest scan didn’t finish. Review the results or try again.":
    "最近一次扫描没有完成。请查看结果或重试。",
  "{count} pages checked · {date}": "已检查 {count} 个页面 · {date}",
  "No issues found — your site looks healthy.":
    "未发现问题——你的网站看起来很健康。",
  "Run the audit again to see issues.": "重新运行审计即可查看问题。",
  "Pages affected": "受影响页面",

  // New keywords card
  "New keywords": "新关键词",
  "About new keywords": "关于新关键词",
  "Searches where your website recently appeared on Google.":
    "你的网站最近才出现在 Google 中的搜索。",
  "We saw these in the latest week of Search Console data, but not in the previous four weeks.":
    "这些搜索出现在最近一周的 Search Console 数据中，但之前四周没有。",
  "View all →": "查看全部 →",
  Keyword: "关键词",
  "No new keywords this week": "本周没有新关键词",
  "No search data yet": "还没有搜索数据",
  "Your existing queries can still be gaining clicks. See how they're performing.":
    "你现有的查询词可能仍在获得点击。看看它们的表现吧。",
  "Google hasn't reported searches for your website yet. Check your connected property in Search Console.":
    "Google 还没有报告你网站的搜索数据。请在 Search Console 中检查你连接的资源。",
  "View full GSC insights →": "查看完整 GSC 洞察 →",
  "Could not load new keywords": "无法加载新关键词",

  // Keywords tab
  "Searches where your website appeared in the latest week of Search Console data, but not in the previous four weeks.":
    "你的网站在最近一周 Search Console 数据中出现、但之前四周未出现的搜索。",
  "Searches bringing the most clicks to your website over the last 28 days.":
    "最近 28 天给你的网站带来最多点击的搜索。",
  "Keywords at positions 5–20 over the last 28 days. Improving the listed page could help them move higher.":
    "最近 28 天排名在第 5–20 位的关键词。改进对应页面有助于它们升到更高排名。",
  "Top keywords": "热门关键词",
  "Striking distance": "临界排名",
  "No keywords at positions 5–20 in this period":
    "此时间段内没有排第 5–20 位的关键词",
  "No keywords yet": "暂无关键词",
  "Could not load keywords": "无法加载关键词",
  "Showing saved results": "正在显示已保存的结果",
  "Could not update. Showing saved results.":
    "无法更新。正在显示已保存的结果。",
  "Add credits": "充值积分",

  // Backlinks tab & card
  "Links to your website found in the past week. A link may be older than the date it was found.":
    "过去一周发现的对你网站的链接。链接的发现日期可能晚于其真实建立时间。",
  "Links that were found before but are no longer there. Last checked is when we last checked the link, not when it disappeared.":
    "之前发现过、但现在已不存在的链接。“最后检查”是我们最近一次检查该链接的时间，而不是它消失的时间。",
  "Recently found links that still point to your website.":
    "最近发现的、仍指向你网站的链接。",
  "New this week": "本周新增",
  "Lost links": "丢失的链接",
  "Active links": "有效链接",
  "Referring page": "引荐页面",
  Anchor: "锚文本",
  "Target page": "目标页面",
  "Link type": "链接类型",
  "Domain rank": "域名评分",
  "Spam score": "垃圾分数",
  "Last checked": "上次检查",
  "First discovered": "首次发现",
  "No new backlinks this week": "本周没有新增外链",
  "No lost backlinks found": "未发现丢失的外链",
  "No active backlinks found yet": "还没有发现有效的外链",
  "Referring domain": "引荐域名",
  "New backlinks": "新增外链",
  "About new links": "关于新链接",
  "Links to your website found in the past week. We show new linking sites first.":
    "过去一周发现的对你网站的链接。我们会优先显示新的引荐站点。",
  "A link may be older than the date it was found.":
    "链接的发现日期可能晚于其真实建立时间。",
  "Could not load new links": "无法加载新外链",
  "No new links this week": "本周没有新链接",
  "Explore the sites already linking to you.": "探索已经链接到你的站点。",
  "View backlinks →": "查看外链 →",

  // GA4 card
  "Organic traffic": "自然流量",
  "Google Analytics · Last 28 days": "Google Analytics · 最近 28 天",
  "Couldn't load Google Analytics data. Try again shortly.":
    "无法加载 Google Analytics 数据。请稍后重试。",
  "No organic search traffic recorded in the last 28 days yet.":
    "最近 28 天还没有记录到自然搜索流量。",
  Sessions: "会话数",
  "Active users": "活跃用户",
  "Engagement rate": "互动率",
  "Key events": "关键事件",
  "Do you use Google Analytics 4?": "你在使用 Google Analytics 4 吗？",
  "Bring your organic traffic and conversions into your dashboard.":
    "把你的自然流量和转化数据接入仪表盘。",
  "Yes, connect GA4": "是，连接 GA4",
  No: "不用",
  "Use another analytics provider?": "在使用其他分析服务？",
  "Connect its MCP server to your AI agent to work with your analytics data.":
    "把它的 MCP 服务器连接到你的 AI 智能体，即可处理你的分析数据。",
  Manage: "管理",

  // Workspace merge banner
  "When self-hosting on Cloudflare, there was a bug where each user had their own workspace. It was intended for all users to be in one workspace. Clicking the button below will migrate everyone's previous work into this shared workspace.":
    "在 Cloudflare 上自托管时，曾有一个缺陷导致每个用户都拥有自己的工作区。设计上所有用户本应位于同一个工作区。点击下方按钮会把所有人之前的工作迁移到这个共享工作区。",
  "Migrating…": "迁移中…",
  "Migrate organizations": "迁移组织",
  "Migrated {count} organization into the shared organization.":
    "已将 {count} 个组织迁移到共享组织。",
  "Migrated {count} organizations into the shared organization.":
    "已将 {count} 个组织迁移到共享组织。",
  "Google Analytics": "Google Analytics",
  GSC: "GSC",
  "View all": "查看全部",
  "View backlinks": "查看外链",
  "View full GSC insights": "查看完整 GSC 洞察",
  "View GSC insights": "查看 GSC 洞察",

  // Synced after upstream v0.1.37
  "3 months": "3 个月",
  "All backlinks": "全部外链",
  "Anchor text": "锚文本",
  "Backlink list": "外链列表",
  "Backlink lists are refreshed once a day, using credits.":
    "外链列表每天刷新一次，会消耗积分。",
  "Biggest moves": "最大变动",
  "blog, news": "博客、新闻",
  "brand name": "品牌名称",
  "Browse skills": "浏览技能",
  by: "由",
  completed: "已完成",
  contains: "包含",
  "Couldn't load backlinks": "无法加载外链",
  "Couldn't load keywords": "无法加载关键词",
  "Couldn't load new keywords": "无法加载新关键词",
  "Couldn't load new links": "无法加载新链接",
  "Couldn't load rankings": "无法加载排名",
  "Couldn't load site health": "无法加载站点健康状态",
  "Couldn't load your dashboard": "无法加载你的仪表盘",
  done: "完成",
  "down of": "下降，共",
  "Found in the past week": "过去一周发现",
  "GSC insights": "GSC 洞察",
  "has been checked.": "已检查。",
  "Impr.": "展示",
  "In the top 10": "前 10 名",
  "In the top 3": "前 3 名",
  "Keyword list": "关键词列表",
  "keywords appear here once": "个关键词会在这里出现一次",
  "match these filters": "符合这些筛选条件",
  "Moves show after the next check, compared with this one.":
    "变动会在下次检查后显示，并与本次比较。",
  New: "新",
  "New backlinks are checked once a day, using a few credits.":
    "新外链每天检查一次，会消耗少量积分。",
  "No backlink data for": "没有外链数据：",
  "No change": "无变化",
  "No earlier data": "没有更早的数据",
  "No issues found. Your site looks healthy.":
    "未发现问题。你的站点看起来健康。",
  "No measured position changes this week.": "本周未检测到排名变化。",
  "No search data for this period yet.": "此时间段暂无搜索数据。",
  "Positions for": "排名位置：",
  "pricing, near me": "价格、附近",
  "Rank tracking": "排名追踪",
  Rankings: "排名",
  "Reconnect in settings": "在设置中重新连接",
  "saved for later": "留待稍后",
  "See your existing searches under Top keywords.":
    "在“热门关键词”下查看你现有的搜索。",
  "Shared workspace migration": "共享工作区迁移",
  sites: "站点",
  "Skills guide your agent through complete SEO workflows and save results as reports.":
    "技能可引导你的智能体完成完整的 SEO 工作流，并将结果保存为报告。",
  "The backlink index only covers public websites. Check the address in project settings.":
    "外链索引仅覆盖公开网站。请在项目设置中检查网址。",
  "Top 10": "前 10",
  "Top issues": "主要问题",
  "Try a wider range, or fewer filters.": "请尝试更大的范围或减少筛选条件。",
  "Under 30": "低于 30",
  "up ·": "上升 ·",
  "View all new backlinks": "查看所有新外链",
  "View all new keywords": "查看所有新关键词",
  "Waiting for the first check": "等待首次检查",
  "We show new linking sites first.": "我们会优先显示新的链接来源站点。",
  "What you see may be out of date.": "显示内容可能已过期。",
  "When self-hosting on Cloudflare, there was a bug where each user had their own workspace. It was intended for all users to be in one workspace. Clicking the button below will migrate everyone&apos;s previous work into this shared workspace.":
    "在 Cloudflare 上自托管时，曾出现每个用户拥有独立工作区的缺陷，而预期是所有用户共用一个工作区。点击下方按钮会将所有人的原工作迁移到此共享工作区。",
  "Which analytics do you use?": "你使用哪种分析服务？",

  // Synced after upstream v0.1.37
  "Open a chat to check your skills setup and pick one to try.":
    "打开对话以检查你的技能设置并选择一个试试。",
  "Paste this prompt into your agent to check your skills setup and pick one to try.":
    "将此提示词粘贴到你的智能体中，以检查技能设置并选择一个试试。",
  "Use OpenSEO to set up a separate project for each website below. List my existing projects first and reuse matches so you don’t create duplicates. Set the country and language for each site, and ask me about anything missing. Replace this list with my websites: - Project name — website — country — language":
    "使用 OpenSEO 为下方每个网站分别创建项目。先列出我已有的项目并复用匹配项，避免重复创建。为每个站点设置国家/地区和语言，如有缺失请询问我。用我的网站列表替换此列表：- 项目名称 — 网站 — 国家/地区 — 语言",
  "vs the previous 28 days": "相比前 28 天",

  // Synced after upstream v0.1.37 (UI help and labels)
  "Ask an organization owner or admin to help with this step.":
    "请组织所有者或管理员帮助完成此步骤。",
  "Could not start your scan.": "无法开始扫描。",
  "Could not update.": "无法更新。",
  "Couldn't refresh your dashboard.": "无法刷新你的仪表板。",
  "First found": "首次发现",
  "Google hasn't reported searches for your website yet.":
    "Google 尚未报告你网站的搜索量。",
  "How likely the link is to be spam, from 0 to 100.":
    "该链接是垃圾邮件的可能性有多大，从 0 到 100。",
  "How strong the linking site is, from 0 to 1,000.":
    "链接网站的强度，从 0 到 1,000。",
  Improved: "改进",
  "last 28 days": "过去 28 天",
  "Loading backlinks": "加载反向链接",
  "my website": "我的网站",
  "Starting scan": "开始扫描",
  "The latest scan didn't finish. Review the results or try again.":
    "最新扫描未完成。查看结果或重试。",
  "vs a week earlier": "与一周前相比",
  Worse: "更糟糕的是",
  "Your site refused our crawler, so the latest scan couldn't reach any pages.":
    "你的网站拒绝了我们的抓取工具，因此最新的扫描无法到达任何页面。",
};
