// Local SEO UI strings: English source -> Simplified Chinese.
export const localSeoMessages: Record<string, string> = {
  // Layout header (routes/_app/p/$projectId/local-seo.tsx)
  "Local SEO": "本地 SEO",
  "Track Google Maps rankings across your local area":
    "追踪你的业务在周边地区的 Google Maps 排名",
  "Tracked businesses": "已追踪商户",

  // Tracker list (LocalTrackerList.tsx)
  "Tracked Businesses": "已追踪商户",
  "Add Business": "添加商户",
  "Failed to load tracked businesses": "加载已追踪商户失败",
  "No tracked businesses yet": "暂无已追踪商户",
  "Add a Google Maps listing to check keyword rankings across the surrounding area.":
    "添加一个 Google Maps 商户，检查其在周边地区的关键词排名。",
  "{count} points across {km} km": "{count} 个采集点，覆盖 {km} 公里",

  // Lookup dialog (LocalTrackerDialog.tsx)
  "Enter the business name.": "请输入商户名称。",
  "Pick the city the business is in.": "请选择商户所在的城市。",
  "Add business": "添加商户",
  "Search again": "重新搜索",
  "Use this listing": "使用该商户",
  "Find listing": "查找商户",
  "Business name": "商户名称",
  "e.g. Joe's Pizza": "例如：Joe's Pizza",
  City: "城市",
  "Searching Google Maps. This usually takes a few seconds.":
    "正在搜索 Google Maps。这通常只需要几秒钟。",
  "Could not look up this business": "无法查询该商户",
  "Please try again in a moment.": "请稍后重试。",
  "No Google Maps listing found. Check the name matches the listing and the city is right.":
    "未找到对应的 Google Maps 商户。请检查名称与商户一致，且城市正确。",

  // Tracker settings (LocalTrackerDialog.tsx)
  "Neighborhood · 2 km wide · 9 points": "街区 · 宽 2 公里 · 9 个采集点",
  "Town · 4 km wide · 9 points": "城镇 · 宽 4 公里 · 9 个采集点",
  "City · 8 km wide · 25 points": "城市 · 宽 8 公里 · 25 个采集点",
  "Metro area · 20 km wide · 25 points": "都会区 · 宽 20 公里 · 25 个采集点",
  "Set up local tracking": "设置本地追踪",
  "Save business": "保存商户",
  "Area to check": "检查区域",
  "We search Google Maps from points spread across this area, centered on your listing.":
    "我们会以你的商户为中心，在该区域内多点搜索 Google Maps。",
  "Could not save this business.": "无法保存该商户。",

  // Tracker detail (LocalTrackerDetail.tsx)
  "Failed to load local tracking": "加载本地追踪失败",
  "Manage keywords": "管理关键词",
  "Checking rankings…": "正在检查排名…",
  "Checking {count} keywords across {points} points":
    "正在检查 {count} 个关键词在 {points} 个采集点的排名",
  searches: "次搜索",
  "Ranking check progress": "排名检查进度",
  "Usually takes {duration}": "通常需要 {duration}",
  "under a minute": "不到一分钟",
  "about 1 minute": "约 1 分钟",
  "about {count} minutes": "约 {count} 分钟",
  "The last check returned no rankings. Earlier results are shown below.":
    "上次检查未返回排名。下方显示更早的结果。",
  "Average rank where found": "有排名处的平均排名",
  "1 keyword × {points} grid points = {total} Google Maps searches on mobile, taking {duration}. Costs up to {cost}.":
    "1 个关键词 × {points} 个采集点 = {total} 次 Google Maps 移动端搜索，约需 {duration}。费用最多 {cost}。",
  "{count} keywords × {points} grid points = {total} Google Maps searches on mobile, taking {duration}. Costs up to {cost}.":
    "{count} 个关键词 × {points} 个采集点 = {total} 次 Google Maps 移动端搜索，约需 {duration}。费用最多 {cost}。",

  // Keyword fields (LocalKeywordFields.tsx)
  "Keywords to track": "要追踪的关键词",
  "Keyword {index}": "关键词 {index}",
  "e.g. pizza delivery": "例如：pizza delivery",
  "Remove keyword {index}": "移除关键词 {index}",
  "Add keyword": "添加关键词",

  // Keywords dialog (LocalKeywordsDialog.tsx)
  "Save keywords": "保存关键词",
  "Each check searches every keyword at every point. Results for removed keywords are kept.":
    "每次检查都会在每个采集点搜索每个关键词。已移除关键词的历史结果会保留。",
  "Could not save these keywords.": "无法保存这些关键词。",

  // Keyword map (LocalKeywordMap.tsx)
  "Saved check": "已保存的检查",
  "Latest check": "最新检查",
  "Not checked yet": "尚未检查",
  "Back to latest": "返回最新结果",
  "Failed to load ranking results.": "加载排名结果失败。",
  "Run a check to see where this business ranks across the area.":
    "运行一次检查，查看该商户在整个区域内的排名。",

  // Keywords table (LocalKeywordsTable.tsx)
  "View ranking map": "查看排名地图",
  "View map for {keyword}, {time}": "查看 {keyword} 的地图（{time}）",
  Failed: "失败",
  "Avg. rank": "平均排名",
  "Top-3 coverage": "前 3 覆盖率",
  "Points found": "有结果的采集点",
  "Last checked": "上次检查",
  "Add keywords to start tracking": "添加关键词以开始追踪",
  "Enter the searches customers use to find this business. Then check its rankings across the map.":
    "输入客户用来找到该商户的搜索词，然后检查其在地图各处的排名。",
  "Add keywords": "添加关键词",
  Checking: "检查中",
  Queued: "排队中",
  Partial: "部分完成",

  // Point results (LocalPointResults.tsx)
  Results: "结果",
  "Search pending": "搜索排队中",
  "Search failed": "搜索失败",
  "The saved scan will update when results arrive.":
    "结果到达后，已保存的扫描会自动更新。",
  "This point has no ranking result. Other points remain available.":
    "该采集点没有排名结果。其他采集点仍可查看。",
  "No listings returned": "没有返回商户",
  "Google Maps returned no businesses at this coordinate.":
    "Google Maps 在此坐标未返回任何商户。",
  Rank: "排名",
  Business: "商户",
  Reviews: "评价数",
  north: "北",
  south: "南",
  east: "东",
  west: "西",
  "Searched {parts} of your listing": "在你的商户{parts}方向搜索",
  "Searched from your listing": "从你的商户位置搜索",

  // Rank grid (LocalRankGrid.tsx)
  "Grid preview": "网格预览",
  "Maps rankings": "地图排名",

  // Listing choices (LocalListingChoices.tsx)
  "{count} listings match your search.": "有 {count} 个商户符合你的搜索。",
  "Google Maps listings": "Google Maps 商户",
  "No public address": "无公开地址",
  reviews: "条评价",

  // Maps tiles (GoogleMapsTiles.tsx)
  "Google Maps unavailable": "Google Maps 不可用",
  "Map tiles could not load. Check the map key's access and quota, or view rankings in Points.":
    "地图图块无法加载。请检查地图密钥的访问权限和配额，或在“采集点”中查看排名。",

  // Map aria labels
  "Matching listings on a Google Maps basemap": "Google Maps 底图上的匹配商户",
  "Local search ranking grid on a Google Maps basemap":
    "Google Maps 底图上的本地搜索排名网格",
  "{area} · {distance} wide · {count} points":
    "{area} · 宽 {distance} · {count} 个点",
  "Searched {parts} of the center": "从中心点的{parts}搜索",
  "Searched from the center": "从中心点搜索",
  "We search Google Maps from points spread across this area.":
    "我们会从该区域内的多个点位搜索 Google 地图。",
  "See where you rank on Google Maps": "查看你在 Google 地图上的排名",
  "Rankings change from block to block. Add your business to check a keyword across the surrounding area.":
    "不同街区的排名可能不同。添加你的商家，查看关键词在周边各处的排名。",
  "Delete business": "删除商家",
  "Business deleted": "已删除商家",
  "{count} points across {distance}": "{count} 个点，覆盖 {distance}",

  // Synced after upstream v0.1.37
  ", this project's country.": "，即此项目的国家/地区。",
  "Add a business": "添加商家",
  "Add keywords to check": "添加要检查的关键词",
  "Add keywords to start checking rankings.": "添加关键词以开始检查排名。",
  "All businesses": "全部商家",
  "Average rank": "平均排名",
  "Average rank per check": "每次检查的平均排名",
  "Average rank where found, per check": "每次检查中已找到位置的平均排名",
  "Change area": "更改区域",
  "Change time": "更改时间",
  "Checking now": "正在检查",
  "Choose keywords and an area": "选择关键词和区域",
  "Cities in": "城市，位于",
  "Couldn't load your businesses": "无法加载你的商家",
  "Couldn't look up this business.": "无法查询此商家。",
  "Day of the week": "星期几",
  "Drag the pin, or click the map, to move the grid.":
    "拖动图钉或点击地图以移动网格。",
  "Enter the searches customers use to find this business.":
    "输入客户用于查找此商家的搜索词。",
  "Est. monthly": "预计每月",
  "Find the listing": "查找商家信息",
  "Found at": "找到于",
  "Grid center": "网格中心",
  "Grid center: drag to move": "网格中心：拖动以移动",
  "in all.": "总计。",
  "Its keywords and ranking history are deleted too. This can't be undone.":
    "其关键词和排名历史也会被删除。此操作无法撤销。",
  "keywords ×": "个关键词 ×",
  "Keywords view": "关键词视图",
  "Loading businesses": "正在加载商家",
  "Map unavailable": "地图不可用",
  "New checks search this area. Earlier results keep the points they searched.":
    "新检查会搜索此区域。之前的结果会保留其搜索的点。",
  Next: "下一步",
  "No businesses listed here": "此处没有列出商家",
  "No ranking was saved for this point.": "此点未保存排名。",
  "No rankings yet": "还没有排名",
  "Not searched yet": "尚未搜索",
  Pending: "待处理",
  "Per check": "每次检查",
  "Pin colours": "图钉颜色",
  points: "个点",
  "points, for every keyword:": "个点，每个关键词：",
  "Rankings are only checked when you press Check rankings.":
    "仅当你点击“检查排名”时才会检查排名。",
  "Results didn't load": "结果未加载",
  "Results here": "此处结果",
  "Run check": "运行检查",
  "Save area": "保存区域",
  "Scheduled checks need a paid plan.": "定时检查需要付费套餐。",
  "Scheduled checks start once you add keywords.":
    "添加关键词后即开始定时检查。",
  Searches: "搜索词",
  "Set up tracking": "设置追踪",
  Takes: "耗时",
  "The last scheduled check was skipped.": "上次定时检查已跳过。",
  "The searches customers use to find this business.":
    "客户用于查找此商家的搜索词。",
  "There weren't enough credits for": "积分不足：",
  "There weren't enough credits for it.": "没有足够积分执行它。",
  "This search failed": "此搜索失败",
  "Tracked keywords": "已追踪关键词",
  "Tracker settings": "追踪器设置",
  "Try again above.": "请在上方重试。",
  "Try loading the map again": "请重试加载地图",
  "up to": "最多",
  "Which listing is yours?": "哪条商家信息是你的？",
  "while our maps data provider recovers from an outage. They catch up on their own once it's back.":
    "此时我们的地图数据提供商正在从故障中恢复。恢复后它们会自动补上。",

  // Synced after upstream v0.1.37
  "Add keywords now or later. Nothing is checked until you run a check.":
    "现在或稍后添加关键词。运行检查前不会检查任何内容。",
  "Add keywords to check rankings": "添加要检查排名的关键词",
  "At the center": "位于中心",
  "Average position where the business was found": "找到商家位置的平均排名",
  "Each check runs one search per keyword at every point.":
    "每次检查都会在每个点对每个关键词运行一次搜索。",
  "Earlier check": "上次检查",
  "From a neighborhood to a whole metro area.": "从街区到整个都市圈。",
  "In top 3": "进入前 3",
  "Latest results": "最新结果",
  "of points": "个点",
  "Points where the business was in the top 20": "商家进入前 20 的点",
  "Search the business name and its city.": "搜索商家名称及其所在城市。",
  "See where each business shows up on Google Maps, point by point across the area around it.":
    "逐点查看每个商家在其周边区域的 Google Maps 展示位置。",
  "Share of points where the business ranked 1 to 3":
    "商家排名 1 到 3 的点占比",
  "The last scheduled check was skipped: no keywords tracked":
    "上次定时检查已跳过：未追踪关键词",
  "The last scheduled check was skipped: not enough credits":
    "上次定时检查已跳过：积分不足",
  "The last scheduled check was skipped: scheduled checks need a paid plan":
    "上次定时检查已跳过：定时检查需要付费套餐",
  "This listing has no public address, so Google's location for it may differ.":
    "此商家信息没有公开地址，因此 Google 为其确定的位置可能不同。",
  "Wait for the check to finish": "等待检查完成",
  "Wait for the current check to finish, then delete this business.":
    "等待当前检查完成后，再删除此商家。",
  Waiting: "等待中",
  "where found": "找到位置",

  // Synced after upstream v0.1.37 (UI help and labels)
  "a few minutes": "几分钟",
  "Changes saved": "更改已保存",
  "Could not save these settings.": "无法保存这些设置。",
  "Could not save this area.": "无法保存该区域。",
  "Couldn't load this check's results.": "无法加载此检查的结果。",
  "Couldn't open this business": "无法开通该业务",
  "Each check": "每张支票",
  "Each scheduled check": "每次预定检查",
  "It may have been deleted, or the link is from another project.":
    "它可能已被删除，或者该链接来自另一个项目。",
  "Metro area": "都会区",
  Neighborhood: "邻里",
  "Rank at each point": "每个点的排名",
  "scheduled check": "定期检查",
  "Search area": "搜索范围",
  "search point": "搜索点",
  "The check couldn't start. Please try again.": "检查无法启动。请再试一次。",
  "This business isn't tracked in this project": "此项目中未跟踪此业务",
  Town: "镇",
  "Wait for the current check to finish before saving your area changes.":
    "等待当前检查完成，然后再保存区域更改。",
};
