/**
 * Search Console / Search Performance page strings. Filter option values
 * (last_28_days, DESKTOP…) and query/page data stay untouched; only labels
 * translate.
 */
export const searchPerformanceMessages: Record<string, string> = {
  "Search Performance": "搜索表现",
  "See your site's clicks, impressions, CTR, and position from Google Search Console.":
    "查看来自 Google Search Console 的点击次数、展示次数、点击率和排名。",
  "Change property": "更改资源",
  "Failed to load Search Console data": "加载 Search Console 数据失败",
  "Export failed": "导出失败",
  "Toggle table filters": "切换表格筛选",
  Filters: "筛选",
  "Loading matching results…": "正在加载匹配的结果…",
  "Striking distance": "临界排名",
  Queries: "查询词",
  "Striking distance ({count})": "临界排名（{count}）",

  // Totals table
  Metric: "指标",
  Value: "数值",
  Change: "变化",
  Clicks: "点击次数",
  Impressions: "展示次数",
  "Click-through rate": "点击率",
  "Average position": "平均排名",
  "Compared with {start} to {end}": "与 {start} 至 {end} 对比",

  // Dimension tables
  Page: "页面",
  Position: "排名",
  CTR: "点击率",
  "No rows on this page": "此页没有数据行",
  "This page is past the end of the results.": "此页已超出结果范围。",
  "Go to first page": "回到第一页",
  "No Search Console data yet": "还没有 Search Console 数据",
  "Search Console data can take a few days to appear.":
    "Search Console 数据可能需要几天才会出现。",

  // Striking distance
  "Queries ranking at positions 5 to 20, sorted by impressions. Improve the listed page to move them into the top results.":
    "排名在第 5 到第 20 位的查询词，按展示次数排序。改进对应页面即可让它们进入靠前结果。",
  "No striking-distance queries": "没有临界排名的查询词",
  "Queries ranking at positions 5 to 20 will appear here.":
    "排名在第 5 到第 20 位的查询词会显示在这里。",
  "Copied {count} keyword": "已复制 {count} 个关键词",
  "Copied {count} keywords": "已复制 {count} 个关键词",
  "Couldn't copy to clipboard": "无法复制到剪贴板",
  "Saved {count} keyword": "已保存 {count} 个关键词",
  "Saved {count} keywords": "已保存 {count} 个关键词",
  query: "个查询词",
  queries: "个查询词",
  "Copy keywords": "复制关键词",
  "Save as keywords": "保存为关键词",

  // Selects
  "Last 7 days": "最近 7 天",
  "Last 28 days": "最近 28 天",
  "Last 3 months": "最近 3 个月",
  "All devices": "全部设备",
  "All countries": "所有国家/地区",
  Tablet: "平板设备",
  Desktop: "桌面端",
  Mobile: "移动端",
  "Device filter": "设备筛选",
  "Country filter": "国家/地区筛选",
  "Date range": "日期范围",

  // Text filters
  "Refine table results": "细化表格结果",
  "{count} active": "{count} 个生效",
  "{count} unapplied": "{count} 项未应用",
  "Clear all": "全部清除",
  "Page URL": "页面 URL",
  Query: "查询词",
  Contains: "包含",
  "Exactly matches": "完全匹配",
  "Page match": "页面匹配方式",
  "Query match": "查询词匹配方式",
  "Page URL filter": "页面 URL 筛选",
  "Query filter": "查询词筛选",
  "URL or subfolder": "URL 或子目录",
  "Search term": "搜索词",
  "All filters must match. Contains ignores case and matches text anywhere, including a subfolder. Exactly matches compares the full URL or query, including case.":
    "所有筛选条件必须同时满足。“包含”不区分大小写，可匹配任意位置的文本（包括子目录）。“完全匹配”会比较完整的 URL 或查询词，区分大小写。",
  Cancel: "取消",
  "Apply filters": "应用筛选",

  // Synced after upstream v0.1.37
  "A word or a whole query": "一个词或完整查询",
  "Add to rank tracker": "添加到排名追踪器",
  "Branded queries": "品牌查询",
  "by clicks": "按点击",
  clicks: "点击",
  "clicks.": "点击。",
  "Contains ignores case and matches anywhere, including a subfolder.":
    "“包含”不区分大小写，并匹配任意位置，包括子文件夹。",
  "Couldn't load this": "无法加载此",
  "Couldn't update the report.": "无法更新报告。",
  "Edit position range": "编辑排名范围",
  Exactly: "精确",
  "Filter the report": "筛选报告",
  "Go to the first page": "转到第一页",
  Investigate: "调查",
  "Maximum position": "最大排名",
  "Metrics shown in the chart": "图表中显示的指标",
  "Minimum position": "最小排名",
  "New sites and pages can take a few days to appear.":
    "新站点和页面可能需要几天才会出现。",
  "No opportunities in these dates": "这些日期内没有机会",
  "No opportunities match these filters": "没有符合这些筛选条件的机会",
  "No search data for these dates": "这些日期没有搜索数据",
  "Not among the previous period's top rows, so its change is unknown":
    "不在上一时间段的热门行中，因此无法确定变化",
  "Open the page": "打开页面",
  Opportunities: "机会",
  "Page URL match": "页面网址匹配",
  "Previous period": "上一时间段",
  "Queries where your best page ranks": "你最佳页面排名的查询",
  Reset: "重置",
  "Reset position range to 5–20": "将排名范围重置为 5–20",
  "Reset position to 5–20": "将排名位置重置为 5–20",
  "Reset to 5–20": "重置为 5–20",
  "Save as keyword": "保存为关键词",
  "Search scope": "搜索范围",
  "Search type": "搜索类型",
  "Select fewer queries to investigate": "选择更少的查询进行调查",
  "Show all search": "显示全部搜索",
  "Show latest seven days": "显示最近七天",
  "Show queries or pages": "显示查询或页面",
  "Show the last 3 months": "显示最近 3 个月",
  "The numbers below are from before.": "以下数字来自之前。",
  "This page is past the end": "此页超出末尾",
  Through: "截至",
  "Track rankings": "追踪排名",
  "Updating the report": "正在更新报告",
  vs: "对比",
  "What moved": "变动内容",
  "What you'll see here": "你将在这里看到",

  // Synced after upstream v0.1.37
  "Average position before and after. Lower is better.":
    "变动前后的平均排名。数值越低越好。",
  "Average position. Lower is better.": "平均排名，数值越低越好。",
  "Clicks, impressions, click-through rate and average position by day.":
    "按天查看点击、展示、点击率和平均排名。",
  "CTR (%)": "CTR (%)",
  "Google reported no pages for this query.": "Google 没有报告此查询的页面。",
  "Google reported no queries for this page.": "Google 没有报告此页面的查询。",
  "Min can't exceed max.": "最小值不能大于最大值。",
  "Page contains": "页面包含",
  "Page is": "页面为",
  "Pages ranking for this query": "此查询排名靠前的页面",
  "Positions start at 1.": "排名从 1 开始。",
  "Queries this page ranks for": "此页面排名的查询",
  "Queries where you rank 5 to 20, with the page to improve.":
    "你排名 5 到 20 的查询，以及可改进的页面。",
  "Query contains": "查询包含",
  "Query is": "查询为",
  "Results from Google AI Overviews & AI Mode, without a query or position":
    "来自 Google AI Overviews 和 AI Mode 的结果，不含查询词或排名位置",
  "Search Console didn't respond.": "Search Console 未响应。",
  "The queries and pages that gained or lost the most clicks.":
    "获得或失去最多点击的查询和页面。",

  // Synced after upstream v0.1.37 (UI help and labels)
  ", with the previous period dashed": "，前一期用虚线表示",
  "· sorted within this page": "· 本页内排序",
  "A new site can take a few days to show up.":
    "新网站可能需要几天时间才能显示。",
  "abw:aw afg:af ago:ao aia:ai ala:ax alb:al and:ad are:ae arg:ar arm:am asm:as ata:aq atf:tf atg:ag aus:au aut:at aze:az":
    "abw:aw afg:af 前:ao aia:ai ala:ax alb:al 和:ad 是:ae arg:ar arm:am asm:as ata:aq atf:tf atg:ag aus:au aut:at aze:az",
  "AI search": "人工智能搜索",
  "All search": "全部搜索",
  "Average position in Google's results. Lower is better: 1 is the top result.":
    "在 Google 结果中的平均排名。越低越好：1 是最高结果。",
  "bdi:bi bel:be ben:bj bes:bq bfa:bf bgd:bd bgr:bg bhr:bh bhs:bs bih:ba blm:bl blr:by blz:bz bmu:bm bol:bo bra:br brb:bb":
    "bdi:bi bel:be ben:bj bes:bq bfa:bf bgd:bd bgr:bg bhr:bh bhs:bs bih:ba blm:bl blr:by blz:bz bmu:bm bol:bo bra:br brb:bb",
  "brn:bn btn:bt bvt:bv bwa:bw caf:cf can:ca cck:cc che:ch chl:cl chn:cn civ:ci cmr:cm cod:cd cog:cg cok:ck col:co com:km":
    "brn:bn btn:bt bvt:bv bwa:bw caf:cf can:ca cck:cc che:ch chl:cl chn:cn civ:ci cmr:cm cod:cd cog:cg cok:ck col:co com:km",
  "Click-through rate: clicks divided by impressions":
    "点击率：点击次数除以展示次数",
  "Clicks against the previous period of the same length":
    "与前一时段相同长度的点击次数",
  "Couldn't load Search Console data.": "无法加载 Search Console 数据。",
  "Couldn't load what moved.": "无法加载移动的内容。",
  "cpv:cv cri:cr cub:cu cuw:cw cxr:cx cym:ky cyp:cy cze:cz deu:de dji:dj dma:dm dnk:dk dom:do dza:dz ecu:ec egy:eg eri:er":
    "cpv:cv cri:cr 幼崽:cu cuw:cw cxr:cx cym:ky cyp:cy cze:cz deu:de dji:dj dma:dm dnk:dk dom:do dza:dz ecu:ec egy:eg eri:er",
  Discover: "发现",
  "esh:eh esp:es est:ee eth:et fin:fi fji:fj flk:fk fra:fr fro:fo fsm:fm gab:ga gbr:gb geo:ge ggy:gg gha:gh gib:gi gin:gn":
    "esh:eh esp:es est:ee eth:et fin:fi fji:fj flk:fk fra:fr fro:fo fsm:fm gab:ga gbr:gb geo:ge ggy:gg gha:gh gib:gi gin:gn",
  "Exactly compares the full URL or query, including case.":
    "精确比较完整的 URL 或查询，包括大小写。",
  "Exactly compares the full URL, including case.":
    "精确比较完整的 URL，包括大小写。",
  "Gained clicks": "获得点击次数",
  "glp:gp gmb:gm gnb:gw gnq:gq grc:gr grd:gd grl:gl gtm:gt guf:gf gum:gu guy:gy hkg:hk hmd:hm hnd:hn hrv:hr hti:ht hun:hu":
    "glp:gp gmb:gm gnb:gw gnq:gq grc:gr grd:gd grl:gl gtm:gt guf:gf 口香糖:gu 家伙:gy hkg:hk hmd:hm hnd:hn hrv:hr hti:ht hun:hu",
  "Google hasn't reported clicks or impressions from Google AI search features for this property in these dates. Data starts May 18, 2026.":
    "Google 尚未报告这些日期内该资源的 Google AI 搜索功能的点击次数或展示次数。数据始于 2026 年 5 月 18 日。",
  "Google News": "Google新闻",
  "idn:id imn:im ind:in iot:io irl:ie irn:ir irq:iq isl:is isr:il ita:it jam:jm jey:je jor:jo jpn:jp kaz:kz ken:ke kgz:kg":
    "idn:id imn:im ind:in iot:io irl:ie irn:ir irq:iq isl:is isr:il ita:it jam:jm jey:je jor:jo jpn:jp kaz:kz ken:ke kgz:kg",
  "khm:kh kir:ki kna:kn kor:kr kwt:kw lao:la lbn:lb lbr:lr lby:ly lca:lc lie:li lka:lk lso:ls ltu:lt lux:lu lva:lv mac:mo":
    "khm:kh kir:ki kna:kn kor:kr kwt:kw lao:la lbn:lb lbr:lr lby:ly lca:lc lie:li lka:lk lso:ls ltu:lt lux:lu lva:lv mac:mo",
  "Loading rank trackers…": "正在加载排名追踪器...",
  "Lost clicks": "点击次数丢失",
  "maf:mf mar:ma mco:mc mda:md mdg:mg mdv:mv mex:mx mhl:mh mkd:mk mli:ml mlt:mt mmr:mm mne:me mng:mn mnp:mp moz:mz mrt:mr":
    "maf:mf mar:ma mco:mc mda:md mdg:mg mdv:mv mex:mx mhl:mh mkd:mk mli:ml mlt:mt mmr:mm mne:me mng:mn mnp:mp moz:mz mrt:mr",
  "msr:ms mtq:mq mus:mu mwi:mw mys:my myt:yt nam:na ncl:nc ner:ne nfk:nf nga:ng nic:ni niu:nu nld:nl nor:no npl:np nru:nr":
    "msr:ms mtq:mq mus:mu mwi:mw mys:my myt:yt nam:na ncl:nc ner:ne nfk:nf nga:ng nic:ni niu:nu nld:nl Nor:no npl:np nru:nr",
  Multimodal: "多式联运",
  "Nothing matches the filters you chose in AI search results for these dates.":
    "没有任何内容与你在这些日期的 AI 搜索结果中选择的过滤器相匹配。",
  "Nothing matches the filters you chose in these dates.":
    "没有任何内容与你在这些日期中选择的过滤器匹配。",
  "nzl:nz omn:om pak:pk pan:pa pcn:pn per:pe phl:ph plw:pw png:pg pol:pl pri:pr prk:kp prt:pt pry:py pse:ps pyf:pf qat:qa":
    "nzl:nz omn:om pak:pk pan:pa pcn:pn per:pe phl:ph plw:pw png:pg pol:pl pri:pr prk:kp prt:pt pry:py pse:ps pyf:pf qat:qa",
  "Page to improve": "待改进页面",
  "queries selected": "选定的查询",
  "query selected": "查询已选择",
  "reu:re rou:ro rus:ru rwa:rw sau:sa sdn:sd sen:sn sgp:sg sgs:gs shn:sh sjm:sj slb:sb sle:sl slv:sv smr:sm som:so spm:pm":
    "reu:re rou:ro rus:ru rwa:rw sau:sa sdn:sd sen:sn sgp:sg sgs:gs shn:sh sjm:sj slb:sb sle:sl slv:sv smr:sm som:so spm:pm",
  Same: "一样",
  "Set up rank tracking first": "首先设置排名追踪",
  "srb:rs ssd:ss stp:st sur:sr svk:sk svn:si swe:se swz:sz sxm:sx syc:sc syr:sy tca:tc tcd:td tgo:tg tha:th tjk:tj tkl:tk":
    "srb:rs ssd:ss stp:st sur:sr svk:sk svn:si swe:se swz:sz sxm:sx syc:sc syr:sy tca:tc tcd:td tgo:tg tha:th tjk:tj tkl:tk",
  "tkm:tm tls:tl ton:to tto:tt tun:tn tur:tr tuv:tv twn:tw tza:tz uga:ug ukr:ua umi:um ury:uy usa:us uzb:uz vat:va vct:vc":
    "tkm:tm tls:tl ton:to tto:tt tun:tn tur:tr tuv:tv twn:tw tza:tz uga:ug ukr:ua umi:um ury:uy 美国:us uzb:uz vat:va vct:vc",
  "Unknown region": "未知地区",
  "ven:ve vgb:vg vir:vi vnm:vn vut:vu wlf:wf wsm:ws xkk:xk yem:ye zaf:za zmb:zm zwe:zw":
    "ven:ve vgb:vg vir:vi vnm:vn vut:vu wlf:wf wsm:ws xkk:xk yem:ye zaf:za zmb:zm zwe:zw",
  Web: "网络",
  "Your best-ranking page for the query": "你的查询排名最高的页面",
};
