// Domain Overview page (src/client/features/domain/**).
// Keys are the exact English source text rendered by the app.

export const domainOverviewMessages: Record<string, string> = {
  // Page header, tabs, and overview
  "Analyze any domain's SEO profile: traffic, keywords, and backlinks.":
    "分析任意域名的 SEO 概况：流量、关键词和外链。",
  "Top Keywords": "热门关键词",
  "Top Pages": "热门页面",
  "Lookup failed.": "查询失败。",
  "Not enough data for this scope yet. Try another domain or a broader scope.":
    "该范围暂无足够数据。请尝试其他域名或更大的范围。",
  "Whole domain incl. subdomains": "整个域名（含子域名）",
  "Estimated organic traffic": "预计自然流量",
  "Organic keywords": "自然关键词",

  // Search card
  "By Rank": "按排名",
  "By Traffic": "按流量",
  "By Volume": "按搜索量",
  "By Score": "按难度分",
  "By CPC": "按 CPC",
  "Sort keywords": "关键词排序",

  // Keyword tab
  "Failed to load keywords.": "加载关键词失败。",
  "Failed to load pages.": "加载页面失败。",
  "Select keywords to save": "选择要保存的关键词",
  "Save Keywords": "保存关键词",
  "No keywords match this search.": "没有符合此搜索的关键词。",
  "No pages match this search.": "没有符合此搜索的页面。",

  // Tables
  Rank: "排名",
  Traffic: "流量",
  "Organic Traffic": "自然流量",
  URL: "URL",

  // Filter panel
  "Include Page Terms": "包含页面词",
  "Exclude Page Terms": "排除页面词",
  "Score (KD)": "难度分（KD）",
  "Too many filter conditions ({count} of {max} max). Remove some terms or ranges before applying.":
    "筛选条件过多（最多 {max} 个，当前 {count} 个）。请先删除一些词或数值范围再应用。",
  "{count} / {max} conditions": "{count} / {max} 个条件",
  "{count} unapplied": "{count} 项未应用",
  "Apply filters": "应用筛选",
  "This scope leaves room for at most {max} filter conditions per request":
    "此范围每次请求最多支持 {max} 个筛选条件",
  "Saved filters exceed this scope's {max}-condition limit and were not applied. Open Filters to trim them.":
    "已保存的筛选超出此范围 {max} 个条件的上限，未被应用。请打开筛选进行精简。",
  "See what brings a site its search traffic.":
    "了解哪些内容为网站带来搜索流量。",

  // Synced after upstream v0.1.37
  ", including subdomains. The tables below cover":
    "，包括子域名。以下表格涵盖",
  ", so they aren't applied. Open Filters to trim them.":
    "，因此未应用。请打开筛选器精简。",
  ". Each word, and each minimum or maximum, counts as one. Remove some before applying.":
    "。每个词以及每个最小值或最大值各算一项。请在应用前移除一些。",
  "’s top pages": "的热门页面",
  active: "生效中",
  "audit, checker, template": "审计、检查工具、模板",
  "blog, tag, archive": "博客、标签、归档",
  conditions: "条件",
  "conditions and this scope allows": "个条件，且此范围允许",
  "conditions; this scope allows": "个条件；此范围允许",
  "Copy keyword": "复制关键词",
  "Couldn't load pages": "无法加载页面",
  "Domain lookup": "域名查询",
  "Each word, and each minimum or maximum, is one condition.":
    "每个词以及每个最小值或最大值算一个条件。",
  "Exclude page terms": "排除页面词",
  "Exclude terms": "排除词",
  "Include page terms": "包含页面词",
  "Include terms": "包含词",
  "jobs, salary, course": "招聘、薪资、课程",
  "Loading keywords": "正在加载关键词",
  "Loading the keywords": "正在加载关键词",
  "Look up this page's keywords": "查询此页面的关键词",
  "No ranking keywords found": "未找到排名关键词",
  "Not enough search data for": "搜索数据不足：",
  "pricing, tools, guides": "定价、工具、指南",
  "ranks for": "排名于",
  "Research this keyword": "研究此关键词",
  "That's": "这是",
  "These numbers cover all of": "这些数字涵盖全部",
  "This lookup didn't go through": "此次查询未能完成",
  "Try a broader scope or another country.":
    "请尝试更广泛的范围或其他国家/地区。",
  "Try a wider range, or fewer words to include.":
    "请尝试更大的范围或减少包含词。",
  unapplied: "未应用",
  "visits a month": "次访问/月",
  "yet.": "尚。",
  "Your saved filters need": "你保存的筛选条件需要",

  // Synced after upstream v0.1.37
  "Each keyword's rank, traffic, volume and ranking page":
    "每个关键词的排名、流量、搜索量和排名页面",
  "Estimated visits a month from Google, and how many keywords rank":
    "预计每月来自 Google 的访问量，以及有多少关键词获得排名",
  "the domain and its subdomains": "该域名及其子域名",
  "The pages that bring the most traffic, and their keywords":
    "带来最多流量的页面及其关键词",
  "this folder and the pages under it": "此文件夹及其下的页面",
  "this hostname, without subdomains": "此主机名，不含子域名",
  "this one page": "此单个页面",

  // Synced after upstream v0.1.37 (UI help and labels)
  "Average monthly searches": "平均每月搜索量",
  "domain-overview-filter-defaults:": "域概述过滤器默认值：",
  "Estimated organic visits a month to this page": "预计每月此页面的自然访问量",
  "Estimated visits a month from this keyword": "该关键词每月的预计访问量",
  "No pages match these filters": "没有页面与这些过滤器匹配",
  "No pages with organic traffic found": "未找到具有自然流量的页面",
  "Nothing to save for this lookup": "没有为此查找保存任何内容",
  "Organic ranking difficulty, 0–100. Higher means harder to reach Google's top 10.":
    "自然排名难度，0–100。越高意味着进入Google前十名的难度越大。",
  "Ranking page": "排名页",
  "The page's share of the site's estimated organic traffic":
    "该页面在网站估计自然流量中所占的份额",
  "this country": "这个国家",
};
