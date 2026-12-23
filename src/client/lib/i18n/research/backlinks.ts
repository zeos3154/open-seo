// Backlinks page (src/client/features/backlinks/**).
// Keys are the exact English source text rendered by the app.

export const backlinksMessages: Record<string, string> = {
  // Page header
  "Understand who links to a site, what changed recently, and which pages attract links.":
    "了解谁链接到一个网站、近期有何变化，以及哪些页面吸引了链接。",

  // Error states
  "Could not load backlinks": "无法加载外链",
  "Could not load backlinks data.": "无法加载外链数据。",
  "Could not load this tab.": "无法加载此标签页。",
  "Please try again in a moment.": "请稍后重试。",

  // Overview panels
  "Showing backlinks for this exact page. Switch the scope to Domain or Subdomains for site-wide results — trend charts need one of those.":
    "当前显示指向此精确页面的外链。如需全站结果，请将范围切换为域名或子域名——趋势图需要其中一种范围。",
  "Showing backlinks pointing into this subfolder. Counts come from filtered backlink totals; rank, trends, and the referring-domains breakdown need Domain or Subdomains scope.":
    "当前显示指向此子目录的外链。计数来自筛选后的外链总数；排名、趋势和引荐域名细分需要域名或子域名范围。",
  "Updated {time}": "更新于 {time}",
  recently: "最近",
  "Backlink growth": "外链增长",
  "Last year · Includes subdomains": "过去一年 · 包含子域名",
  "Backlinks and referring domains over the last year":
    "过去一年的外链和引荐域名",
  "New vs lost": "新增与丢失",
  "Backlink acquisition and attrition": "外链的获取与流失",

  // Summary stats
  "Referring Domains": "引荐域名",
  "Referring Pages": "引荐页面",
  "Backlink Spam Score": "外链垃圾分",
  "Broken Backlinks": "失效外链",
  "Broken Pages": "失效页面",
  "Target Spam Score": "目标垃圾分",
  "Total links pointing to this site or page.": "指向此网站或页面的链接总数。",
  "Unique domains linking to this site or page.":
    "链接到此网站或页面的独立域名数。",
  "Unique pages linking to this site or page.":
    "链接到此网站或页面的独立页面数。",
  "DataForSEO's 0-100 authority score.": "DataForSEO 的 0-100 权威度评分。",
  "Estimated spam risk of links pointing here.": "指向此处链接的垃圾风险估计。",
  "Links pointing to broken pages here.": "指向此处失效页面的链接。",
  "Broken pages here that still have backlinks.": "此处仍有外链的失效页面。",
  "Estimated spam risk of this site or page.": "此网站或页面的垃圾风险估计。",

  // Tab descriptions
  "See the individual links pointing to your target, including source page, anchor text, and link quality signals.":
    "查看指向目标的所有单个链接，包括来源页面、锚文本和链接质量信号。",
  "View the unique domains linking to your target, grouped at the site level instead of by individual link.":
    "查看链接到目标的独立域名，按站点级别分组而非按单个链接。",
  "See which pages on the target site attract the most backlinks and referring domains.":
    "查看目标网站上哪些页面吸引了最多的外链和引荐域名。",

  // View toggles and menus
  "One per domain": "每个域名一条",
  "All links": "所有链接",
  "Best links: On": "优质外链：开",
  "Best links: Off": "优质外链：关",
  "Best links only": "仅优质外链",
  "Scores below {threshold} or unknown": "评分低于 {threshold} 或未知",
  "All links (spammy included)": "所有链接（含垃圾链接）",
  "Includes scores {threshold} or higher": "包含评分不低于 {threshold} 的链接",
  "Backlinks table actions": "外链表格操作",
  "Look up Ahrefs Domain Rating for each domain in the table":
    "查询表中每个域名的 Ahrefs 域名评分",
  "Could not load Ahrefs DR.": "无法加载 Ahrefs DR。",

  // Backlinks table
  Source: "来源",
  "Page linking to you": "链接到你的页面",
  Target: "目标",
  "Destination on your site": "你网站上的目标页面",
  Anchor: "锚文本",
  "Text or format of the link": "链接的文本或形式",
  "No anchor text": "无锚文本",
  Flags: "标记",
  "Special backlink attributes, such as lost, broken, nofollow, or multiple links from the same source.":
    "特殊外链属性，例如丢失、失效、nofollow，或来自同一来源的多个链接。",
  Lost: "丢失",
  Broken: "失效",
  "{count} links": "{count} 条链接",
  Link: "链接",
  "Authority of the linking page": "链接页面的权威度",
  "Authority of the linking domain": "链接域名的权威度",
  Spam: "垃圾分",
  "Estimated spam risk for this backlink. Higher scores are more likely to be manipulative or low quality.":
    "此外链的垃圾风险估计。评分越高，越可能是操纵性或低质量链接。",
  "Spam score unknown": "垃圾分未知",
  "First Seen": "首次发现",
  "When this link was first discovered by the crawler":
    "爬虫首次发现此链接的时间",
  "Last {date}": "最后更新 {date}",
  "Ahrefs Domain Rating (0-100) for the linking domain.":
    "链接域名的 Ahrefs 域名评分（0-100）。",
  "Ahrefs Domain Rating (0-100) for this referring domain.":
    "此引荐域名的 Ahrefs 域名评分（0-100）。",
  "Loading links…": "正在加载链接…",
  "Couldn't load this domain's links.": "无法加载此域名的链接。",
  "No other links from this domain.": "此域名没有其他链接。",
  "Hide all links from {domain}": "隐藏 {domain} 的所有链接",
  "Show all links from {domain}": "显示 {domain} 的所有链接",
  "No backlinks found for this target.": "未找到此目标的外链。",

  // Referring domains table
  "The referring site linking to your target.": "链接到你的目标的引荐网站。",
  "Total backlinks found from this domain.": "此域名的外链总数。",
  "Unique pages on this domain that link to your target.":
    "此域名上链接到你的目标的独立页面。",
  "Authority score for the referring domain.": "此引荐域名的权威度评分。",
  "Spam risk score for this referring domain.": "此引荐域名的垃圾风险评分。",
  "When this domain was first discovered linking to your target.":
    "首次发现此域名链接到你的目标的时间。",
  Issues: "问题",
  "Broken link and broken page counts tied to this domain.":
    "与此域名相关的失效链接和失效页面计数。",
  "Broken links: {count}": "失效链接：{count}",
  "Broken pages: {count}": "失效页面：{count}",
  "No referring domains found for this target.": "未找到此目标的引荐域名。",

  // Top pages table
  "Page on the target site receiving backlinks.": "目标网站上接收外链的页面。",
  "Total backlinks pointing to this page.": "指向此页面的外链总数。",
  "Unique domains linking to this page.": "链接到此页面的独立域名数。",
  "Authority score for this target page.": "此目标页面的权威度评分。",
  "Backlinks pointing here that are currently broken.":
    "指向此处且当前已失效的外链。",
  "No top pages found for this target.": "未找到此目标的热门页面。",

  // Charts (legend labels come from the chart configs)
  "Referring domains": "引荐域名",
  "Lost backlinks": "丢失外链",
  "New backlinks": "新增外链",
  "Backlink trend chart": "外链趋势图",
  "New and lost backlinks chart": "外链新增与丢失图",
  "Not enough historical data yet.": "暂无足够的历史数据。",

  // Filter panel
  "Source URL Contains": "来源网址包含",
  "Source URL Excludes": "来源网址排除",
  "Domain Contains": "域名包含",
  "Domain Excludes": "域名排除",
  "Page URL Contains": "页面网址包含",
  "Page URL Excludes": "页面网址排除",
  "Domain Authority": "域名权威度",
  "Link Authority": "链接权威度",
  "Spam Score": "垃圾分",
  "Link Type": "链接类型",
  All: "全部",
  Visibility: "可见性",
  "Hide lost": "隐藏丢失",
  "Hide broken": "隐藏失效",

  // Synced after upstream v0.1.37
  "Applies to your next search": "应用到下一次搜索",
  "Backlinks lookup": "外链查询",
  "Broken links": "失效链接",
  "Broken pages": "失效页面",
  "Clear all filters": "清除所有筛选条件",
  "Contains any of": "包含以下任意一项",
  "Contains none of": "不包含以下任何一项",
  "Copy URL": "复制网址",
  "Couldn't load the other links from": "无法加载以下来源的其他链接：",
  Count: "数量",
  "Domain authority": "域名权重",
  "End of": "结束于",
  "Enter a domain or page URL, like example.com":
    "输入域名或页面网址，例如 example.com",
  "fit.": "符合。",
  Growth: "增长",
  "Growth of": "增长为",
  "Hide broken links": "隐藏失效链接",
  "Hide likely spam": "隐藏疑似垃圾链接",
  "Hide lost links": "隐藏丢失链接",
  "Link authority": "链接权重",
  "Link spam score": "链接垃圾评分",
  "Linking page": "链接来源页面",
  "Linking pages": "链接来源页面",
  Links: "链接",
  "Links per domain": "每个域名的链接数",
  "Links won and lost": "获得和丢失的链接",
  "Loading the other links from": "正在加载以下来源的其他链接：",
  "Look up": "查询",
  "Look up this site's backlinks in a new tab": "在新标签页中查询此站点的外链",
  "Looking up": "正在查询",
  "No history for this site yet.": "此站点还没有历史记录。",
  "of 100": "/ 100",
  "Open the linking page": "打开链接来源页面",
  "Open this page": "打开此页面",
  "Page authority": "页面权重",
  "Pages that earn links": "赢得链接的页面",
  "Recent lookups": "最近查询",
  Rows: "行数",
  Scope: "范围",
  "See who links to a site, the links it won and lost, and which of its pages earn them.":
    "查看谁链接到某个站点、它获得和失去的链接，以及哪些页面为它赢得链接。",
  "Separate words with commas": "用逗号分隔多个词",
  "Show likely spam": "显示疑似垃圾链接",
  "Show the pages with broken links first": "优先显示包含失效链接的页面",
  "Site spam score": "站点垃圾评分",
  "This link points to a broken page": "此链接指向失效页面",
  "Too many filters for one request": "一次请求的筛选条件过多",
  "too many. Each word and each range counts as one;":
    "过多。每个词和每个范围各算一项；",
  "Top pages": "热门页面",
  "Under 10": "低于 10",
  "Under 40": "低于 40",
  "Which links": "哪些链接",
  "Which links count": "哪些链接计入",
  "Who links to a site": "谁链接到该站点",
  won: "获得",
  "Won and lost": "获得与丢失",
  "Your site and competitors": "你的站点和竞争对手",

  // Synced after upstream v0.1.37
  "1 filter condition left": "剩余 1 个筛选条件",
  "A year of growth, month by month": "一年内的增长，逐月查看",
  Authority: "权重",
  "Every linking site and link, with authority and anchor text":
    "所有链接站点和链接，含权重和锚文本",
  Hide: "隐藏",
  "Likely spam hidden": "已隐藏疑似垃圾链接",
  "No filter conditions left": "没有剩余筛选条件",
  "referring domains": "来源域名",
  Sponsored: "赞助",
  "The site's most linked pages, to learn from or reclaim":
    "站点被链接最多的页面，可供借鉴或收回",
  UGC: "UGC",

  // Synced after upstream v0.1.37 (UI help and labels)
  ", or turn off Hide likely spam": "，或关闭隐藏可能的垃圾邮件",
  "backlinks-filters:": "反向链接过滤器：",
  "blog, .edu": "博客、.edu",
  "Broken links hidden": "已隐藏损坏的链接",
  "Copy domains": "复制域名",
  "Counts are for links into this subfolder.": "计数是针对此子文件夹的链接。",
  "Counts are for this one page.": "计数针对这一页。",
  "DataForSEO's score, 0–100, from the links pointing to it.":
    "DataForSEO 的分数，0-100，来自指向它的链接。",
  Dofollow: "多福洛",
  "Domain Rank": "域名排名",
  "First month shown": "显示第一个月",
  "First seen": "第一次见到",
  "Follow links only": "仅关注链接",
  "Follow links pass authority to the page. Nofollow, UGC and sponsored links ask search engines not to.":
    "跟随链接将权限传递给页面。 Nofollow、UGC 和赞助链接要求搜索引擎不要这样做。",
  "forum, directory": "论坛、目录",
  "Last seen": "最后一次见到",
  "Last Seen": "最后一次出现",
  "Likely spam": "可能是垃圾邮件",
  "linking domain": "链接域",
  "linking domains": "链接域",
  "Linking page URL": "链接页面网址",
  "Links Count": "链接数",
  "Links from this site that point to broken pages here":
    "来自该网站的链接指向此处的损坏页面",
  "Links pointing to this page while it's broken": "指向此页面的链接已损坏",
  "Links to": "链接至",
  "Lost links hidden": "丢失的链接已隐藏",
  "No history for this site yet. Growth and links won and lost show once the crawler has tracked it for a month.":
    "该网站还没有历史记录。一旦爬虫跟踪了一个月，就会显示增长和链接的赢得和失去。",
  "No page on this site has links from other sites yet.":
    "该网站上还没有页面有来自其他网站的链接。",
  "Nofollow links only": "仅不关注链接",
  "Not available for a subfolder. Look up the whole site for it.":
    "不适用于子文件夹。查找整个网站。",
  "referring domain": "引用域",
  "Rel Attributes": "相关属性",
  "Source Page Rank": "来源页面排名",
  "Source URL": "来源网址",
  "Target Rank": "目标排名",
  "Target URL": "目标网址",
  "The crawler hasn't found links to this site yet. New sites can take a few weeks to show up.":
    "搜寻器尚未找到此网站的链接。新网站可能需要几周时间才能显示。",
  "What a lookup shows": "查找显示什么",
  "When the crawler first found a link from this site":
    "当爬虫第一次发现来自该网站的链接时",
  "When the crawler first found this link": "当爬虫第一次发现这个链接时",

  "40 or higher is likely spam.": "40 或更高很可能是垃圾链接。",
};
