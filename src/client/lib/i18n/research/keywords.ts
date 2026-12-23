// Keyword Research page (src/client/features/keywords/**).
// Keys are the exact English source text rendered by the app.

export const keywordResearchMessages: Record<string, string> = {
  // Page header and search bar
  "Discover keyword ideas, search demand, and ranking opportunities.":
    "发现关键词创意、搜索需求和排名机会。",
  "Enter a keyword": "输入关键词",
  Keywords: "关键词",
  Search: "搜索",
  "Keyword data for this country comes from Google Ads — search volume, CPC, and trends are available, but difficulty and intent are not.":
    "该国家/地区的关键词数据来自 Google Ads——提供搜索量、CPC 和趋势，但不提供难度和搜索意图。",
  "Local volume adds ~{cost} per search.":
    "本地搜索量每次查询约额外消耗 {cost}。",
  "City (optional)": "城市（可选）",
  "Get search volume for one city, county, or region. Leave empty for the whole country.":
    "查询单个城市、县或地区的搜索量。留空则查询整个国家。",

  // Search options dialog
  Options: "选项",
  "Search options": "搜索选项",
  Done: "完成",
  Results: "结果",
  "{count} results": "{count} 条结果",
  "Keyword source": "关键词来源",
  Auto: "自动",
  "Phrase match": "短语匹配",
  "Category ideas": "类目创意",
  "People also search for": "他人还搜索",
  "Not available for countries served from Google Ads data.":
    "由 Google Ads 数据提供服务的国家/地区不可用。",
  "Clickstream-refined volumes": "点击流修正的搜索量",
  "Not available for local results. Clickstream data covers whole countries only.":
    "本地结果不可用。点击流数据仅覆盖整个国家/地区。",
  "Google reports one combined volume for similar keywords. This estimates each keyword's own volume. Costs 2x the credits.":
    "Google 会为相似关键词报告一个合并搜索量。此项会估算每个关键词各自的搜索量。消耗 2 倍积分。",
  "Group keywords": "关键词分组",

  // Validation copy (stored English in the form, translated at render)
  "Please enter at least one keyword.": "请至少输入一个关键词。",
  "Please enter no more than 5 keywords (one per line).":
    "请最多输入 5 个关键词（每行一个）。",

  // Filters
  "Include Terms": "包含词",
  "Exclude Terms": "排除词",
  "Search Volume": "搜索量",
  "CPC (USD)": "CPC（美元）",
  Difficulty: "难度",
  Intent: "搜索意图",

  // Results table
  Keyword: "关键词",
  Volume: "搜索量",
  "Cost per click in USD.": "每次点击费用（美元）。",
  "Comp.": "竞争度",
  "Paid-search competition from Google Ads (0-1): higher means more advertisers bidding.":
    "来自 Google Ads 的付费搜索竞争度（0-1）：数值越高，参与竞价的广告主越多。",
  Score: "得分",
  "Organic ranking difficulty (0-100): higher means harder to reach Google's top 10.":
    "自然排名难度（0-100）：数值越高，进入 Google 前 10 位越难。",
  "{keyword}: matching reported volume with {parent}. Shared volumes may overlap.":
    "{keyword}：与 {parent} 的报告搜索量一致，搜索量可能存在重叠。",
  "No keywords": "暂无关键词",

  // Overview stats chips
  Vol: "搜索量",
  Comp: "竞争度",

  // Results toolbar and mobile tabs
  "Keywords ({count})": "关键词（{count}）",
  "SERP Analysis": "SERP 分析",
  'No exact match for "{keyword}". Showing closest related keywords instead.':
    "没有与“{keyword}”完全匹配的结果，改为显示最接近的相关关键词。",
  "{count} selected": "已选择 {count} 个",
  "Showing {count} of {total} keywords": "显示 {total} 个关键词中的 {count} 个",
  "Showing {count} keywords": "显示 {count} 个关键词",
  Save: "保存",
  "Search Trends": "搜索趋势",
  "{label} trend chart": "{label}趋势图",

  // Save dialog and save toast
  "Save {count} Keywords": "保存 {count} 个关键词",
  "These keywords will be saved to your current project.":
    "这些关键词将保存到当前项目。",
  "Saved keywords show national metrics. The local volume for {location} is not saved.":
    "已保存关键词显示全国范围指标，{location} 的本地搜索量不会被保存。",
  "Saved {count} keywords": "已保存 {count} 个关键词",

  // SERP analysis card
  Page: "页面",
  "{count} organic results": "{count} 条自然结果",
  Retry: "重试",
  "Show top 20": "显示前 20 条",
  "Load top 100": "加载前 100 条",
  "No SERP details available for this keyword yet.": "该关键词暂无 SERP 详情。",
  "Try clicking another keyword to load data.":
    "请尝试点击其他关键词以加载数据。",
  "Failed to load SERP data.": "加载 SERP 数据失败。",
  "Research failed.": "查询失败。",

  // Search intent labels, short labels, and tooltip explanations
  Informational: "信息型",
  Commercial: "商业型",
  Transactional: "交易型",
  Navigational: "导航型",
  Unknown: "未知",
  "{label} search intent": "{label}搜索意图",
  "The searcher wants information or answers. Use this for educational content, guides, and comparison-light explainers.":
    "搜索者想了解信息或寻找答案。适合教育类内容、指南和轻对比型解读文章。",
  "The searcher is researching options before a purchase. Treat this as buying intent for comparisons, alternatives, and product-led pages.":
    "搜索者在购买前调研各种选择。应视为购买意图，适合对比、替代方案和以产品为主的页面。",
  "The searcher is ready to complete an action, often a purchase. Prioritize clear offers, pricing, trials, or conversion paths.":
    "搜索者准备完成某个动作，通常是购买。应优先提供清晰的优惠、价格、试用或转化路径。",
  "The searcher is looking for a specific site, brand, or page. These queries usually reward matching the expected destination.":
    "搜索者在寻找特定的网站、品牌或页面。这类查询通常需要与预期目标页面匹配。",
  "Intent was not available for this keyword, so avoid making content strategy decisions from this badge alone.":
    "该关键词的搜索意图未知，请勿仅凭此标签制定内容策略。",

  // Empty state
  "Not enough keyword data for this query yet": "该查询暂无足够的关键词数据",
  "Enter a keyword, or a pattern like best * for dogs":
    "输入关键词，或输入 best * for dogs 这样的模式",
  "Loading SERP results": "正在加载搜索结果",

  // Synced after upstream v0.1.37
  ". Try a broader phrase, another country, or the Auto keyword source in Options.":
    "。请尝试更宽泛的词、其他国家/地区，或在选项中切换为自动关键词来源。",
  "” in": "”在",
  "”. These are the closest related keywords.": "”。这些是最相关的关键词。",
  "Apply to your next search": "应用到下一次搜索",
  "Couldn't load suggestions": "无法加载建议",
  "Export top results": "导出前 10 名结果",
  "Filter keyword ideas": "筛选关键词创意",
  "Find keyword ideas, how often people search for them, and who ranks today.":
    "查找关键词创意、搜索频率以及当前排名者。",
  "Finding keyword ideas for “": "正在查找以下内容的关键词创意：“",
  "First keyword matches": "首批关键词匹配",
  "First matches": "首批匹配",
  "Generate suggestions": "生成建议",
  "Get suggestions from your website": "从你的网站获取建议",
  "Group similar keywords": "合并相似关键词",
  "isn't saved.": "未保存。",
  "Keyword ideas": "关键词创意",
  "Keyword ideas to fetch": "要获取的关键词创意",
  "Keyword research": "关键词研究",
  "Load top": "加载前",
  "Loading search results": "正在加载搜索结果",
  "Loading suggestions": "正在加载建议",
  "Monthly searches": "月搜索量",
  "Next results": "下一页结果",
  "No exact match for “": "没有精确匹配：“",
  "No monthly search data for this keyword.": "此关键词没有月搜索数据。",
  "No results to show yet": "暂无可显示的结果",
  "Not available for this keyword or country": "此关键词或国家/地区不可用",
  "Not enough keyword data for this search yet": "此搜索的关键词数据尚不充足",
  organic: "自然",
  "Previous results": "上一页结果",
  "Research this keyword in a new tab": "在新标签页中研究此关键词",
  "results for “": "以下内容的结果：“",
  "Results may be partial since a keyword source timed out.":
    "由于某个关键词来源超时，结果可能不完整。",
  "Runs a new search that uses more credits.": "运行一次消耗更多积分的新搜索。",
  "Saved keywords show national numbers. The local volume for":
    "已保存关键词显示全国数据。以下地区的本地搜索量",
  "Search intent": "搜索意图",
  "Search volume for one city, county or region. Leave empty for the whole country.":
    "某个城市、县或地区的搜索量。留空表示整个国家/地区。",
  shared: "共享",
  "Suggested for your site": "为你的网站推荐",
  "They go to Saved keywords in this project.":
    "它们会保存到此项目的“已保存关键词”中。",
  "Top results": "前 10 名结果",
  "We couldn't find keyword ideas for “": "我们无法找到以下内容的关键词创意：“",

  // Synced after upstream v0.1.37
  "best * for small business": "best * for small business",
  "Close to page 1": "接近第 1 页",
  "Close to top 3": "接近前 3 名",
  "Couldn't load search results": "无法加载搜索结果",
  CPC: "CPC",
  Excludes: "排除",
  "how to start a podcast": "how to start a podcast",
  Includes: "包含",
  "keyword research tool": "关键词研究工具",
  "Keywords from the same topic category": "同一主题类别中的关键词",
  "Keywords that contain your words": "包含你的词的关键词",
  "Phrase matches and category ideas, blended": "短语匹配和类别创意混合",
  "Searches Google shows as related": "Google 显示为相关搜索的搜索词",
  "Show top results": "显示前 10 名结果",
  "We couldn't generate suggestions. Check that your website loads, then try again.":
    "我们无法生成建议。请检查网站能否正常加载，然后重试。",
  "We read your site and suggest topics to research.":
    "我们读取你的网站并推荐可研究的主题。",
  "We read your site and suggest topics to research. Uses a small amount of credits.":
    "我们读取你的网站并推荐可研究的主题。会消耗少量积分。",
  "You're out of credits.": "你的积分已用完。",

  // Synced after upstream v0.1.37 (UI help and labels)
  "A keyword, or a pattern like best * tools":
    "关键词或模式（例如 best * tools）",
  "Checking local volume…": "检查本地搜索量...",
  "Clear selection on this page": "清除此页面上的选择",
  "Fetching live search results. This can take up to a minute.":
    "获取实时搜索结果。这可能最多需要一分钟。",
  "Finding more ideas…": "寻找更多想法...",
  "Google reports one combined volume for similar keywords. This estimates each keyword's own. Uses 2× the credits.":
    "Google报告了相似关键词的一份合并量。这会估计每个关键词自己的关键词。使用 2× 积分。",
  "Google returned no organic results for this keyword.":
    "Google 没有返回该关键词的自然结果。",
  "Keywords that share one reported volume sit under the first of them.":
    "共享一个报告量的关键词位于第一个关键词下方。",
  "Missing keyword results": "缺少关键词结果",
  "Monthly volume": "每月搜索量",
  "Not available for local results.": "不适用于本地结果。",
  "Paid-search competition from Google Ads, 0–1. Higher means more advertisers bidding.":
    "来自 Google Ads 的付费搜索竞争，0-1。越高意味着出价的广告商越多。",
  "Pick a keyword to see who ranks for it.": "选择一个关键词来查看谁为其排名。",
  "Select all keywords on this page": "选择本页所有关键词",
  "SHA-256": "SHA-256",
  "This search didn't go through": "这次搜索没有通过",
  "Try a search": "尝试搜索一下",
};
