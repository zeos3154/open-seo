/* eslint-disable max-lines -- Simplified Chinese dictionary; entries share one flat lookup table. */
// AI visibility (Prompt Tracking) UI strings: English source -> Simplified Chinese.
import { aiVisibilityDetailMessages } from "./ai-visibility-details";

export const aiVisibilityMessages: Record<string, string> = {
  ...aiVisibilityDetailMessages,
  // Page header and tabs (PromptTrackingPage / PromptTrackingTabs)
  "Prompt Tracking": "提示词追踪",
  "Track the prompts your customers use with AI. Inspect where your business is mentioned or cited.":
    "追踪客户在 AI 中使用的提示词，查看你的业务在哪里被提及或被引用。",
  "Start with the prompts that matter to your business":
    "从对你业务最重要的提示词开始",
  "Add a topic and its prompts using your saved project settings.":
    "使用已保存的项目设置添加主题及其提示词。",
  "Add prompts": "添加提示词",
  Prompts: "提示词",
  Competitors: "竞争对手",
  Citations: "引用",

  "Run now": "立即运行",
  "Run started": "运行已开始",
  "Prompt tracking saved": "提示词追踪已保存",
  "Tracking paused": "追踪已暂停",
  "Tracking schedule saved": "追踪计划已保存",
  "Tracking scheduled": "追踪计划已设置",
  "Tracking settings": "追踪设置",
  Paused: "已暂停",
  "Most recent scheduling notice: {reason}": "最近的调度提示：{reason}",
  "{schedule} tracking": "{schedule}追踪",

  // Run status (shared.tsx / RunStatusLine)
  "Could not load AI visibility. Please try again.":
    "无法加载 AI 可见度。请重试。",
  "Loading AI visibility…": "正在加载 AI 可见度…",
  Mentioned: "已提及",
  "Not mentioned": "未提及",
  Cited: "已引用",
  "Not cited": "未引用",
  Unavailable: "不可用",
  "One-off run": "单次运行",
  "First scheduled run": "首次定时运行",
  "Scheduled run": "定时运行",
  Queued: "排队中",
  Running: "运行中",
  Completed: "已完成",
  Failed: "失败",
  "{count} of {total} answers collected": "已收集 {count} / {total} 份回答",
  "{count} pending": "{count} 个排队中",
  "{count} failed": "{count} 个失败",
  "Collecting {count} of {total} answers…":
    "正在收集 {count} / {total} 份回答…",
  "Updated {time}": "更新于 {time}",
  "Next run {time}": "下次运行 {time}",
  "Use Prompt Tracking without upgrading": "不升级，直接使用提示词追踪",

  // Schedule (TrackingScheduleSummary)
  Schedule: "计划",
  Pause: "暂停",
  "Change schedule": "更改计划",
  "Schedule tracking": "设置追踪计划",

  // Prompt list (PromptList)
  "Search tracked prompts": "搜索已追踪的提示词",
  "Search prompts": "搜索提示词",
  "The export link was invalid.": "导出链接无效。",
  "Run prompts before interacting with results.":
    "请先运行提示词，再操作结果。",

  // Prompt inventory table (PromptInventory)
  "No matching prompts. Add prompts or adjust your search.":
    "没有匹配的提示词。请添加提示词或调整搜索。",
  "Prompts by topic": "按主题分组的提示词",
  Engines: "引擎",
  "Brand mentions": "品牌提及",
  "Owned citations": "自有引用",
  "Manage tracking": "管理追踪",
  "{count} prompts": "{count} 个提示词",
  " · Paused": " · 已暂停",
  "Actions for topic {name}": "主题 {name} 的操作",
  "Actions for {name}": "{name} 的操作",
  "Collecting answers": "正在收集回答",
  Active: "使用中",
  Branded: "含品牌",
  "Non-branded": "不含品牌",
  "Archive {kind}?": "归档{kind}？",
  'This stops tracking every prompt in "{name}".':
    "这将停止追踪“{name}”中的所有提示词。",
  'This stops tracking "{name}".': "这将停止追踪“{name}”。",
  "You can't view archived prompts yet. Their answer history is kept and returns if you add the same prompt again.":
    "暂时无法查看已归档的提示词。其回答历史会保留，重新添加相同提示词后即可恢复。",
  topic: "主题",
  prompt: "提示词",
  "{count} of {total} eligible answers": "{count} / {total} 份有效回答",
  "No results available": "暂无可用结果",
  "{count} of {total}": "{count} / {total}",
  "No result available": "暂无结果",
  "Answer unavailable": "回答不可用",
  Resume: "恢复",

  // Engine label wrappers
  "Google AI Overviews": "Google AI Overviews",

  // Brand summary (PromptSummary)
  "Brand comparison": "品牌对比",
  Brand: "品牌",
  You: "你",
  "{count} of {total} answers": "共 {total} 份回答中的 {count} 份",
  "No brand evidence is available for this period yet.":
    "该时间段内暂无品牌出现记录。",
  "Show {count} more": "显示另外 {count} 个",

  // Trend (VisibilityTrend / VisibilityTrendChart)
  "Visibility over time": "可见度随时间的变化",
  "7d": "7 天",
  "28d": "28 天",
  "All engines": "所有引擎",
  "Fewer than 90% of planned answers were collected in one period, so no change is shown. Failed collections never count as lost visibility.":
    "某个周期内成功收集的回答不到计划的 90%，因此不显示变化。收集失败永远不会算作可见度下降。",
  "No prompt and engine has answers for the same market and brand in both periods. The tracked scope changed, so the periods cannot be compared.":
    "两个周期内没有针对同一市场和品牌的回答记录。追踪范围发生了变化，因此无法比较。",
  "Collecting answers. Visibility appears here when the run finishes.":
    "正在收集回答。运行结束后此处会显示可见度。",
  "There are no finished runs in the last {days} days.":
    "最近 {days} 天内没有已完成的运行。",
  "Owned citation": "自有引用",
  "Brand mentioned": "品牌被提及",
  "Daily brand mention and owned citation rate": "每日品牌提及率和自有引用率",

  // Engine filter
  "{count} engines": "{count} 个引擎",
  "No engines": "没有引擎",
  "Filter sources by engine": "按引擎筛选来源",
  "Filter engine": "筛选引擎",

  // Date range (PromptDateRange)
  "Last 7 days": "最近 7 天",
  "Last 28 days": "最近 28 天",
  "Last 90 days": "最近 90 天",
  "All available history": "全部可用历史",
  "Custom range": "自定义范围",
  "Analysis date range": "分析时间范围",
  "Period start date": "周期开始日期",
  "Period end date": "周期结束日期",
  to: "至",
  "Choose a start date on or before the end date.":
    "开始日期不能晚于结束日期。",
  "Show all available history": "显示全部可用历史",

  // Executions (PromptExecutions)
  Executions: "运行记录",
  "{count} in this period": "该周期内 {count} 条",
  Date: "日期",
  Engine: "引擎",

  Analysis: "分析",

  // Answers (PromptAnswers / AnswerContent)
  "Selected execution answer": "所选运行的回答",
  Answer: "回答",
  "An answer is not available for this collection yet.":
    "本次采集还没有可用的回答。",
  "This collection is excluded from visibility rates.":
    "本次采集不计入可见度统计。",
  "Google showed no AI Overview for this search.":
    "Google 在这次搜索中没有展示 AI Overview。",
  "No substantive answer was returned.": "没有返回实质性回答。",
  "This response was truncated. The retained evidence may be incomplete.":
    "该响应被截断。保留的证据可能不完整。",
  "Answer view": "回答视图",
  "AI answer": "AI 回答",
  "Answer evidence": "回答证据",
  "No answer was captured. Status: {status}. This is not a negative brand result.":
    "未捕获到回答。状态：{status}。这并不是负面的品牌结果。",
  "In progress": "进行中",
  "No AI Overview shown": "未展示 AI Overview",
  "No substantive answer": "无实质性回答",

  // Citations tab (CitationsTab)
  Pages: "页面",
  Domains: "域名",
  "All ownership": "全部归属",
  "Your domains": "你的域名",
  "Competitor domains": "竞争对手的域名",
  "Third-party domains": "第三方域名",
  "Filter source ownership": "筛选来源归属",
  "prompt tracking": "提示词追踪",
  "to see which pages AI answers cite.": "，以查看 AI 回答引用了哪些页面。",
  "Collecting answers. Cited pages appear here as answers arrive.":
    "正在收集回答。回答到达后，被引用的页面会显示在这里。",
  "No citations match these filters.": "没有符合筛选条件的引用。",
  "First page": "第一页",
  "Next page": "下一页",
  Domain: "域名",
  "Cited page": "被引用页面",
  Ownership: "归属",
  Answers: "回答数",
  "Your domain": "你的域名",
  Competitor: "竞争对手",
  "Third party": "第三方",
  "Show prompts that cited {name}": "显示引用了 {name} 的提示词",

  // Competitors tab (CompetitorsTab)
  "Manage competitors": "管理竞争对手",
  "Collecting answers. Brands appear here as answers arrive.":
    "正在收集回答。回答到达后，品牌会显示在这里。",
  "No answers match these filters.": "没有符合筛选条件的回答。",
  "Mentioned in": "被提及于",
  "Cited in": "被引用于",
  "Avg. position": "平均位置",
  "No competitors saved yet. Use Manage competitors to add them.":
    "尚未保存竞争对手。请使用“管理竞争对手”添加。",
  "to see how often AI answers mention and cite your competitors.":
    "，以查看 AI 回答提及和引用你竞争对手的频率。",
  "No answers": "暂无回答",

  // Suggested competitors (SuggestedCompetitors)
  "Suggested competitors": "建议的竞争对手",
  "Other sites AI answers cite most for your prompts.":
    "AI 回答针对你的提示词最常引用的其他网站。",
  "cited in {count} answers": "在 {count} 份回答中被引用",

  // OpenRouter gate (OpenRouterKeyGate)
  "Add an OpenRouter API key": "添加 OpenRouter API 密钥",
  "Could not check the OpenRouter API key.": "无法检查 OpenRouter API 密钥。",
  "AI visibility uses OpenRouter to research your brand and suggest the prompts worth tracking, so you don't have to write them yourself. The tracking results, what ChatGPT and other AI engines actually answer, come from your DataForSEO account.":
    "AI 可见度使用 OpenRouter 研究你的品牌并推荐值得追踪的提示词，无需手动编写。追踪结果（ChatGPT 等其他 AI 引擎的实际回答）来自你的 DataForSEO 账户。",
  "Create a key on OpenRouter, set it as OPENROUTER_API_KEY (in code formatting), restart OpenSEO, then confirm here.":
    "在 OpenRouter 上创建密钥，设置为 OPENROUTER_API_KEY（代码格式），重启 OpenSEO，然后在此确认。",
  "OpenRouter API key setup guide": "OpenRouter API 密钥配置指南",
  "has the steps for each deployment.": "包含各种部署方式的操作步骤。",
  "Confirm API Key": "确认 API 密钥",
  "Open OpenRouter Keys": "打开 OpenRouter 密钥",

  // Setup gate (AiResearchSetupGate)
  "You can leave this page; setup keeps running.":
    "你可以离开此页面，设置会继续运行。",
  "Set up AI visibility": "设置 AI 可见度",
  "We’ll research your brand and find the most relevant topics to monitor.":
    "我们会研究你的品牌，并找到最值得监测的相关主题。",
  "We couldn’t set up AI visibility": "无法完成 AI 可见度设置",
  "We couldn’t read this website. Its bot protection may be blocking us. Describe your business below and try again, or check the URL in project settings.":
    "我们无法读取该网站。其反爬虫保护可能阻止了我们。请在下方描述你的业务后重试，或在项目设置中检查 URL。",
  "We couldn’t finish setting up AI visibility. Try again.":
    "无法完成 AI 可见度设置。请重试。",
  "What you sell, who buys it, and where": "你销售什么、谁在购买、在哪里经营",
  "We couldn’t save your description. Try again.": "无法保存你的描述。请重试。",
  "Start research": "开始调研",
  "Research and a first run of your prompts use the DataForSEO and OpenRouter keys on your Every App gateway.":
    "调研和首次提示词运行使用 Every App 网关上的 DataForSEO 与 OpenRouter 密钥。",
  "Research and a first run of your prompts use a small amount of usage credits.":
    "调研和首次提示词运行会消耗少量用量积分。",
  "We couldn’t finish setting up AI visibility. It needs DataForSEO and OpenRouter on your Every App gateway: if they aren’t set up yet, an owner or admin runs pnpm everyapp secret set DATAFORSEO_API_KEY OPENROUTER_API_KEY. Then try again.":
    "无法完成 AI 可见度设置。需要在 Every App 网关上配置 DataForSEO 和 OpenRouter：如果尚未配置，请由所有者或管理员运行 pnpm everyapp secret set DATAFORSEO_API_KEY OPENROUTER_API_KEY，然后重试。",
  "Research and setup unavailable": "调研与设置不可用",

  // Tracker editor (TrackerEditor)
  "Close setup": "关闭设置",
  "Brand details and competitors come from": "品牌详情和竞争对手来自",
  "project context": "项目背景信息",
  "An administrator needs to configure the DataForSEO API key before we can collect data.":
    "管理员需要先配置 DataForSEO API 密钥，我们才能收集数据。",
  "Manage the active AI engines and country in":
    "在使用中的 AI 引擎和国家/地区于",
  "Review prompts": "审阅提示词",
  "Review changes": "审阅更改",
  "About: engines": "关于：引擎",
  "About: api responses": "关于：API 回答",
  "About: scraped responses": "关于：抓取的回答",

  // Tracking fields (TrackerTrackingFields)
  "Scraped responses": "抓取的回答",
  "Answers as users see them in each AI app.":
    "用户在各 AI 应用中看到的原始回答。",
  "API responses": "API 回答",
  "Answers from each model's API, with web search.":
    "来自各模型 API 的回答，带网页搜索。",
  "{engine} can't collect answers in {country}.":
    "{engine} 无法在 {country} 收集回答。",

  // Prompt fields (TrackerPromptFields)
  "Added {count} prompts": "已添加 {count} 个提示词",
  "Every prompt in this topic is paused. Prompts you add here will still run.":
    "该主题中的所有提示词都已暂停。在此添加的提示词仍会运行。",
  "Prompts to track": "要追踪的提示词",
  "Generating…": "正在生成…",
  Generate: "生成",
  "Prompt {index}": "提示词 {index}",
  "Add prompt": "添加提示词",

  // Setup review (TrackerSetupReview)
  "Review your changes before saving.": "保存前请先审阅更改。",
  "These settings apply to your enabled schedule.":
    "这些设置会应用到已启用的计划。",
  "Tracking runs weekly. The first check is a week from now; use Run now for results sooner.":
    "追踪将每周运行。首次检查在一年之内的下一周进行；想更快看到结果可使用“立即运行”。",
  "Track weekly to collect fresh answers once a week. A tracker that has never run on a schedule also runs its first check now.":
    "每周追踪一次以收集新回答。从未按计划运行过的追踪器也会立即进行首次检查。",
  "New prompts": "新提示词",
  Market: "市场",
  "Prompts to add": "要添加的提示词",
  "Each run collects {count} {unit} for {cost}":
    "每次运行收集 {count} 条{unit}，费用 {cost}",
  answer: "份回答",
  answers: "份回答",
  "estimated per month if it runs {interval}":
    "按 {interval} 运行时每月预计费用",

  "Back to editing": "返回编辑",
  "Save reviewed changes": "保存已审阅的更改",
  "Save and track weekly": "保存并每周追踪",
  "Save as paused": "保存为暂停",

  // Cost review (TrackingCostReview)
  "Change tracking schedule": "更改追踪计划",
  "Save schedule": "保存计划",
  "Start tracking": "开始追踪",
  "Cost per run": "每次运行费用",
  Cost: "费用",
  "about {cost} a month ({count} runs)": "每月约 {cost}（{count} 次运行）",
  "live answers, ready in a few minutes": "实时回答，几分钟内就绪",

  // Patch review / Prompt editor (TrackerPatchReview)
  "Review tracking change": "审阅追踪更改",
  "Close review": "关闭审阅",
  "Save change": "保存更改",
  "Edit prompt": "编辑提示词",
  "Close prompt editor": "关闭提示词编辑器",
  "Exact prompt": "提示词原文",

  // Prompt research (PromptResearchPage / PromptResearchKeyword / Table)
  "Prompt Research": "提示词研究",
  "Find the questions people ask AI about your market, and the sites the answers cite.":
    "查找人们向 AI 提出的关于你所在市场的问题，以及回答引用的网站。",
  "Relevant keywords": "相关关键词",
  "Prompt research starts with a tracker": "提示词研究需要一个追踪器",
  "Set up prompt tracking to research prompts for your topics.":
    "设置提示词追踪，以研究你主题的相关提示词。",
  "Set up prompt tracking": "设置提示词追踪",
  "Select a keyword to see the prompts people ask AI about it.":
    "选择一个关键词，查看人们向 AI 提出的相关提示词。",
  "Add topics to your tracker, or search a keyword above.":
    "在追踪器中添加主题，或在上方搜索关键词。",
  Open: "打开",
  "Enter a keyword": "输入关键词",
  "Enter a keyword.": "请输入关键词。",
  "About $0.25 in credits per keyword.": "每个关键词约消耗 0.25 美元积分。",
  "Track prompts": "追踪提示词",
  "No prompts found for \u201c{keyword}\u201d":
    "未找到与“{keyword}”相关的提示词",
  "Try a shorter, broader term.": "请尝试更短、更宽泛的词条。",
  "Prompts about \u201c{keyword}\u201d": "关于“{keyword}”的提示词",
  Tracked: "已追踪",
  Sources: "来源",
  "No sources": "无来源",
  Details: "详情",
  "Show sources for {prompt}": "显示 {prompt} 的来源",
  "Select {prompt}": "选择 {prompt}",
  "Your brand is mentioned": "你的品牌被提及",
  "Your brand is not mentioned": "你的品牌未被提及",
  "The AI answered from memory and cited no sources.":
    "AI 凭记忆作答，未引用任何来源。",

  // Prompt history page (PromptHistoryPage)
  "All tracked prompts": "全部已追踪提示词",
  "Prompt analysis": "提示词分析",

  // Add-at-least-one validation (TrackerEditor)
  "Add at least one prompt.": "请至少添加一个提示词。",
  "Add topic": "添加主题",

  // Occasional one-word keys
  Rename: "重命名",
  "Rename topic": "重命名主题",
  "Topic name": "主题名称",
  Topic: "主题",
  "New topic": "新主题",
  "e.g. SEO tools": "例如：SEO 工具",

  Save: "保存",
  "Add the questions your customers ask AI": "添加客户会问 AI 的问题",
  "We run them on a schedule and show which answers mention or cite you.":
    "我们会定期查询，并标出提及你的品牌或引用你的网站的回答。",
  "No matching prompts. Add prompts or adjust your search and filter.":
    "没有匹配的提示词。请添加提示词，或调整搜索和筛选条件。",
  "Competitors named": "提及的竞品",
  "about {cost} a month (1 run)": "每月约 {cost}（运行 1 次）",
  "live answers, ready in {duration}": "实时回答，预计 {duration} 后就绪",

  // Synced after upstream v0.1.37
  ". This collection is left out of visibility rates.":
    "。此集合不计入可见度比率。",
  "· latest run": "· 最近一次运行",
  "· Next run": "· 下次运行",
  "28 days": "28 天",
  "7 days": "7 天",
  "90 days": "90 天",
  "A one-time live check runs now for": "现在运行一次实时检查，费用为",
  "About $0.10 in credits per keyword.": "每个关键词约消耗 $0.10 积分。",
  "Add topics to your tracker or keywords here, or search a keyword above.":
    "在此向追踪器添加主题或关键词，或在上方搜索关键词。",
  "AI model": "AI 模型",
  "All AI models": "全部 AI 模型",
  "All owners": "全部所有者",
  "Already tracked": "已追踪",
  "and see which answers name or cite you. Tracking settings can run them on a schedule.":
    "并查看哪些回答提及或引用了你。追踪设置可以定时运行它们。",
  "Answers by AI model and run": "按 AI 模型和运行批次查看回答",
  "answers collected": "已收集回答",
  "Answers collected": "已收集回答",
  "Answers in this period": "此时间段内的回答",
  "Asked as:": "提问方式：",
  assumes: "假设",
  "Branded prompts": "品牌提示词",
  "Brands in AI answers": "AI 回答中的品牌",
  "Brands in these answers": "这些回答中的品牌",
  "Brands in this answer": "此回答中的品牌",
  "By AI model": "按 AI 模型",
  "can't collect answers in": "无法在以下地区收集回答",
  cited: "被引用",
  "Cited in answers to": "在以下问题的回答中被引用",
  "Clear search": "清除搜索",
  "Close this keyword and show all keywords": "关闭此关键词并显示全部关键词",
  "Collecting more prompts": "正在收集更多提示词",
  "Confirm API key": "确认 API 密钥",
  "Couldn’t load the visibility trend": "无法加载可见度趋势",
  "Couldn’t refresh the remaining answers": "无法刷新剩余回答",
  "Create a key on OpenRouter, set it as":
    "在 OpenRouter 上创建密钥，并将其设置为",
  Custom: "自定义",
  "Each scheduled check collects": "每次定时检查收集",
  "Edit keywords": "编辑关键词",
  "Enter a keyword, like payroll software": "输入关键词，例如 payroll software",
  Expand: "展开",
  "Export AI visibility": "导出 AI 可见度",
  "Export the latest run's answers": "导出最近一次运行的回答",
  "Filter AI models": "筛选 AI 模型",
  "for up to": "最多",
  "Group citations by": "引用分组依据",
  "History covers the latest 50 project runs. Older answers aren't in these numbers.":
    "历史记录涵盖最近 50 次项目运行，更早的回答不计入这些数字。",
  "It's left out of visibility rates.": "它不计入可见度比率。",
  mentioned: "被提及",
  more: "更多",
  named: "被点名",
  "Names your brand": "提及你的品牌",
  "No answer text was captured. That doesn't count against your brand.":
    "未捕获到回答文本。这不会对你的品牌产生不利影响。",
  "No answers in this period": "此时间段内没有回答",
  "No brand results were captured.": "未捕获到品牌结果。",
  "No citations yet": "还没有引用",
  "no earlier period": "没有更早的时间段",
  "No longer tracked": "不再追踪",
  "No prompts found for “": "未找到以下提示词：“",
  "No prompts match": "没有匹配的提示词",
  "Non-branded prompts in the latest run": "最近一次运行中的非品牌提示词",
  None: "无",
  "Not run yet": "尚未运行",
  "Not scheduled. Prompts run only when you use Run now.":
    "未设置定时。提示词仅在你使用“立即运行”时运行。",
  "of brand mentions": "的品牌提及",
  "One run in this period. The line starts with the next run.":
    "此时间段内只有一次运行。折线从下一次运行开始。",
  "Open OpenRouter keys": "打开 OpenRouter 密钥",
  "Other sites AI answers cite most for your prompts":
    "AI 回答针对你的提示词最常引用的其他站点",
  Owner: "所有者",
  Period: "时间段",
  "Position in this answer": "在此回答中的位置",
  "Prompt research": "提示词研究",
  "Prompt Research didn't load": "提示词研究未能加载",
  "Prompt Tracking didn't load": "提示词追踪未能加载",
  pts: "分",
  "Questions about “": "关于以下内容的问题：“",
  "Rates by AI model": "按 AI 模型的比率",
  "ready in": "就绪时间",
  "Retry loading reports": "重试加载报告",
  Run: "运行",
  "Run your prompts to see which pages AI answers cite.":
    "运行你的提示词，查看 AI 回答引用了哪些页面。",
  "See when AI recommends you": "查看 AI 何时推荐你",
  "Share of voice": "声量份额",
  "Show all history": "显示全部历史",
  similar: "相似",
  Site: "站点",
  Sites: "站点",
  "Some prompts returned no cited answer. Showing the results available.":
    "部分提示词未返回引用回答。正在显示可用结果。",
  "Starting weekly tracking also runs a live check now for":
    "开始每周追踪还会立即运行一次实时检查，费用为",
  Table: "表格",
  "The answer cited no pages. It answered from what the model already knew.":
    "该回答未引用任何页面，而是根据模型已有知识作答。",
  "The monthly estimate of": "每月预估",
  "The trend isn't available right now.": "趋势目前不可用。",
  "This answer was cut short. What it shows may be incomplete.":
    "此回答被截断，显示内容可能不完整。",
  "This prompt's answers didn't load": "此提示词的回答未加载",
  "This research didn't go through": "此研究未能完成",
  "Topics from your tracker are always listed and aren't edited here.":
    "来自追踪器的主题始终会列出，不能在此编辑。",
  tracked: "已追踪",
  "Tracked prompts": "已追踪提示词",
  "Tracked topic": "已追踪主题",
  "Try describing the topic another way.": "请换一种方式描述该主题。",
  "Use Run now to ask": "使用“立即运行”来提问",
  "We run them on a schedule.": "我们会按计划运行它们。",
  "when mentioned": "被提及时",
  "Where answers mention you, on average (1 = mentioned first)":
    "回答中提及你的平均位置（1 = 最先提及）",
  "You're out of credits": "你的积分已用完",
  your: "你的",
  "Your keywords": "你的关键词",
  "Your scheduled tracking doesn't change.": "你的定时追踪不会改变。",
  "Your share of every tracked brand's mentions in the latest run, non-branded prompts only.":
    "最近一次运行中你占所有已追踪品牌提及的份额，仅限非品牌提示词。",
  Yours: "你的",

  // Synced after upstream v0.1.37
  "[Image]": "[图片]",
  "Brand named": "提及品牌",
  "Cited, not mentioned": "已引用，未提及",
  "Collecting AI answers": "正在收集 AI 回答",
  "Fewer than 90% of planned answers were collected in one period, so no change is shown.":
    "某个时间段计划收集的回答少于 90%，因此不显示变化。",
  "Mentioned and cited": "提及并引用",
  "No answer": "无回答",
  "no answers": "无回答",
  "No prompt and AI model has answers for the same market and brand in both periods. The tracked scope changed, so the periods can't be compared.":
    "两个时间段内没有提示词和 AI 模型在同一市场和品牌下都有回答。追踪范围已变化，因此无法比较这两个时间段。",
  "Researching prompts for your topic": "正在研究你的主题相关提示词",
  "Reviewing citations": "正在检查引用来源",
  "Site cited": "站点被引用",
  "We’ll research your brand, suggest the questions your customers ask AI, and track which answers mention or cite you.":
    "我们将研究你的品牌、推荐你的客户会向 AI 提出的问题，并追踪哪些回答提及或引用了你。",
  "Your brand": "你的品牌",

  // Synced after upstream v0.1.37 (UI help and labels)
  "· collecting the latest answers": "· 收集最新答案",
  "· First run": "· 首次运行",
  "· it names your brand": "· 它为你的品牌命名",
  "· Run now": "· 立即运行",
  "A check couldn't start.": "检查无法启动。",
  "Add the brands you compete with in project context, then run your prompts to compare.":
    "添加你在项目环境中竞争的品牌，然后运行提示进行比较。",
  "AI models": "人工智能模型",
  "All prompts, up to 100 URLs": "所有提示，最多 100 个 URL",
  "Answers expected": "预期答案",
  "Brand mentions (%)": "品牌提及率 (%)",
  "Brands appear here as answers arrive.": "当答案到来时，品牌就会出现在这里。",
  "Choose a longer period to see this prompt's answers.":
    "选择更长的时间来查看此提示的答案。",
  "Choose more AI models to compare brands.": "选择更多的AI模型来比较品牌。",
  "Cited pages": "被引页数",
  "Cited pages appear here as answers arrive.":
    "当答案到达时，引用的页面会出现在此处。",
  "Cited sites": "被引网站",
  "Cited URL": "引用的网址",
  "Cites you without mentioning you": "引用你而不提及你",
  Collecting: "收藏",
  "Collection failed": "采集失败",
  "Competitors the latest answers name": "最新回答中提及的竞争对手",
  "Cost per scheduled check": "每次定期检查的费用",
  "Daily mention and citation rates": "每日提及率和引用率",
  "Doesn't mention you": "没有提到你",
  "Keep tracking paused or collect fresh answers every week.":
    "继续暂停追踪或每周收集新的答案。",
  "Last check": "最后检查",
  "Loading…": "加载中...",
  "M19.785 0v7.272H22.5V17.62h-2.935V24l-7.037-6.194v6.145h-1.091v-6.152L4.392 24v-6.465H1.5V7.188h2.884V0l7.053 6.494V.19h1.09v6.49L19.786 0zm-7.257 9.044v7.319l5.946 5.234V14.44l-5.946-5.397zm-1.099-.08l-5.946 5.398v7.235l5.946-5.234V8.965zm8.136 7.58h1.844V8.349H13.46l6.105 5.54v2.655zm-8.982-8.28H2.59v8.195h1.8v-2.576l6.192-5.62zM5.475 2.476v4.71h5.115l-5.115-4.71zm13.219 0l-5.115 4.71h5.115v-4.71z":
    "M19.785 0v7.272H22.5V17.62h-2.935V24l-7.037-6.194v6.145h-1.091v-6.152L4.392 24v-6.465H1.5V7.188h2.884V0l7.053 6.494V.19h1.09v6.49L19.786 0zm-7.257 9.044v7.319l5.946 5.234V14.44l-5.946-5.397zm-1.099-.08l-5.946 5.398v7.235l5.946-5.234V8.965zm8.136 7.58h1.844V8.349H13.46l6.105 5.54v2.655zm-8.982-8.28H2.59v8.195h1.8v-2.576l6.192-5.62zM5.475 2.476v4.71h5.115l-5.115-4.71zm13.219 0l-5.115 4.71h5.115v-4.71z",
  "Mentioned, not cited": "提到过，没有引用过",
  "Mentions and cites you": "提及并引用你",
  "Mentions you": "提到你",
  Named: "命名",
  "No AI models": "没有人工智能模型",
  "No answers match this filter": "没有符合此过滤条件的答案",
  "No citations in this period": "此期间无引用",
  "No citations match": "没有匹配的引文",
  "No competitors saved yet": "尚未保存任何竞争对手",
  "No non-branded answers": "没有非品牌答案",
  "No tracked prompts match this filter.": "没有追踪的提示与此过滤器匹配。",
  "Non-branded prompts only": "仅非品牌提示",
  "Not collected": "未收集",
  "Not named": "未命名",
  "Not scheduled": "未安排",
  "Our data provider couldn't return this answer.":
    "我们的数据提供商无法返回此答案。",
  "Owned citations (%)": "拥有引用次数 (%)",
  "Research and a first run of your prompts use usage credits.":
    "研究和首次运行提示词会消耗用量积分。",
  "Review the estimate before starting.": "在开始之前检查估计。",
  "Run due": "到期运行",
  "See how often AI answers name and cite your business, and who they name instead.":
    "了解 AI 回答提及并引用你的企业的频率，以及具体提到了哪些名称。",
  "See what people are asking about your market, and which sites are cited in the responses.":
    "查看人们对你的市场提出了哪些问题，以及回复中引用了哪些网站。",
  "Select all prompts you don't track": "选择你不追踪的所有提示",
  "Setup needs more outgoing requests than Cloudflare Workers Free allows (50). Upgrade to Workers Paid or run the Docker edition, then try again.":
    "安装程序需要的传出请求多于 Cloudflare Workers Free 允许的数量 (50)。升级到 Workers Paid 或运行 Docker 版本，然后重试。",
  "Share of answers in the latest run that cite your site":
    "最新运行中引用你网站的答案占比",
  "Share of answers in the latest run that name your brand":
    "最新运行中提及你品牌的答案占比",
  "Share of voice (%)": "话语权份额（%）",
  "Show fewer": "显示较少",
  "The first points appear when this run finishes.":
    "运行结束后，第一个点就会出现。",
  "The scheduled check couldn't start.": "计划的检查无法启动。",
  "There weren't enough credits.": "没有足够的学分。",
  "This answer isn't available yet.": "此答案尚不可用。",
  "This prompt has no answers. Resume it to collect them on the next run.":
    "此提示没有答案。恢复它以在下次运行时收集它们。",
  "Top cited pages": "被引用最多的页面",
  "Tracked brand": "追踪品牌",
  "Try another owner or more AI models.": "尝试其他所有者或更多 AI 模型。",
  "Use Run now to collect what each AI model answers, who it names and what it cites.":
    "使用“立即运行”来收集每个 AI 模型的答案、其名称和引用内容。",
  "Uses the DataForSEO and OpenRouter keys on your Every App gateway.":
    "在你的 Every App 网关上使用 DataForSEO 和 OpenRouter 密钥。",
  "We couldn’t finish setting up AI visibility. It needs DataForSEO and OpenRouter on your Every App gateway: if they aren’t set up yet, an owner or admin runs pnpm everyapp secret set DATAFORSEO_API_KEY OPENROUTER_API_KEY (or TREG_API_TOKEN in place of DATAFORSEO_API_KEY). Then try again.":
    "我们无法完成人工智能可见性的设置。它需要你的 Every App 网关上的 DataForSEO 和 OpenRouter：如果尚未设置，则所有者或管理员运行 pnpm everyapp 密钥集 DATAFORSEO_API_KEY OPENROUTER_API_KEY（或 TREG_API_TOKEN 代替 DATAFORSEO_API_KEY）。然后再试一次。",
};
