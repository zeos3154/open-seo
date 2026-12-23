/**
 * Lighthouse issues screen strings (categories, summary, toolbar, export
 * scopes). Category tab values stay English; only the rendered label
 * translates.
 */
export const lighthouseMessages: Record<string, string> = {
  "Site Audit": "网站审计",
  "Scanned {time}": "扫描于 {time}",
  "Reading latest issues...": "正在读取最新问题…",
  "Lighthouse Issues": "Lighthouse 问题",
  "Loading URL...": "正在加载 URL…",
  "Failed to load Lighthouse issues.": "加载 Lighthouse 问题失败。",
  "This Lighthouse run was saved without issue details. Re-run the audit to see them.":
    "这次 Lighthouse 运行保存时未包含问题详情。重新运行审计即可查看。",
  "Download started": "下载已开始",
  "Failed to export payload": "导出数据失败",
  "Failed to copy payload": "复制数据失败",

  // Category labels (categoryLabel())
  "Best practices": "最佳实践",
  All: "全部",
  Performance: "性能",
  Accessibility: "可访问性",
  SEO: "SEO",

  // Export scopes
  "{category} issues": "{category}问题",
  "All actionable issues": "所有可操作的问题",
  "Saved Lighthouse payload": "已保存的 Lighthouse 数据",
  "Copied {category} issues": "已复制{category}问题",
  "Copied all actionable issues": "已复制所有可操作的问题",
  "Copied saved Lighthouse payload": "已复制已保存的 Lighthouse 数据",

  // Table
  Severity: "严重程度",
  Issue: "问题",
  Category: "类目",
  Impact: "影响",
  Score: "得分",
  "Affected items ({count})": "受影响项（{count}）",
  "No actionable issues for this category.": "该类目下没有可操作的问题。",
  Critical: "严重",
  Warning: "警告",
  Info: "提示",

  // Synced after upstream v0.1.37
  "Affected items": "受影响项目",
  Checked: "已检查",
  CLS: "CLS",
  "Estimated savings": "预计节省",
  FCP: "FCP",
  INP: "INP",
  LCP: "LCP",
  "Lighthouse audit score": "Lighthouse 审计分数",
  "Lighthouse check": "Lighthouse 检查",
  "Lighthouse issues": "Lighthouse 问题",
  "Loading issues": "正在加载问题",
  "Loading the Lighthouse check": "正在加载 Lighthouse 检查",
  "No issue details saved": "未保存问题详情",
  "Nothing to fix here": "这里没有需要修复的问题",
  "Run the audit again to see them.": "再次运行审计以查看。",
  SI: "SI",
  TBT: "TBT",
  TTFB: "TTFB",
  TTI: "TTI",

  // Synced after upstream v0.1.37
  "Affected Items": "受影响项目",
  "Cumulative Layout Shift": "累积布局偏移",
  "Display Value": "显示值",
  "First Contentful Paint": "首次内容绘制",
  "Impact (bytes)": "影响（字节）",
  "Impact (ms)": "影响（毫秒）",
  "Interaction to Next Paint": "至下一次绘制交互时间",
  "Speed Index": "速度指数",
  "Time to First Byte": "首字节时间",
  "Time to Interactive": "可交互时间",
  "Total Blocking Time": "总阻塞时间",

  // Synced after upstream v0.1.37 (UI help and labels)
  "Back to the audit": "回到审计",
  "Couldn't load this Lighthouse check": "无法加载此灯塔检查",
  "Its audit may have been deleted, or the check didn't finish.":
    "其审核可能已被删除，或者检查未完成。",
  "This Lighthouse check isn't available": "此灯塔检查不可用",
};
