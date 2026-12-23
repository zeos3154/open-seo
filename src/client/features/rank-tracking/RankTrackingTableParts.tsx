import { translateCurrent } from "@/client/lib/i18n";
import { exportRows } from "@/client/lib/exportRows";
import { fromUsd, type Money } from "@/client/lib/money";
import { captureClientEvent } from "@/client/lib/posthog";
import { formatLocationLabel } from "@/shared/keyword-locations";
import type {
  RankTrackingDeviceResult,
  RankTrackingRow,
} from "@/types/schemas/rank-tracking";
import { formatExportTimestamp } from "@/client/lib/db-timestamp";

export const FEATURE_SHORT_LABELS: Record<string, string> = {
  get featured_snippet() {
    return translateCurrent("FS");
  },
  get people_also_ask() {
    return translateCurrent("PAA");
  },
  ai_overview: "AI",
  get local_pack() {
    return translateCurrent("Local");
  },
  get knowledge_panel() {
    return translateCurrent("KP");
  },
  get video() {
    return translateCurrent("Video");
  },
  get images() {
    return translateCurrent("Img");
  },
  get shopping() {
    return translateCurrent("Shop");
  },
  get top_stories() {
    return translateCurrent("News");
  },
};

export const FEATURE_TOOLTIPS: Record<string, string> = {
  get featured_snippet() {
    return translateCurrent(
      "Featured Snippet — highlighted answer box at top of results",
    );
  },
  get people_also_ask() {
    return translateCurrent("People Also Ask — expandable related questions");
  },
  get ai_overview() {
    return translateCurrent(
      "AI Overview — AI-generated summary at top of search",
    );
  },
  get local_pack() {
    return translateCurrent("Local Pack — map with local business listings");
  },
  get knowledge_panel() {
    return translateCurrent("Knowledge Panel — info box about an entity");
  },
  get video() {
    return translateCurrent("Video — video results shown in the SERP");
  },
  get images() {
    return translateCurrent("Images — image results shown in the SERP");
  },
  get shopping() {
    return translateCurrent("Shopping — product listings with prices");
  },
  get top_stories() {
    return translateCurrent("Top Stories — news articles carousel");
  },
};

export function csvChange({
  position,
  previousPosition,
  checkedAt,
}: Pick<
  RankTrackingDeviceResult,
  "position" | "previousPosition" | "checkedAt"
>): number | string {
  if (!checkedAt) return "";
  if (position === null) return translateCurrent("Not found");
  return previousPosition === null ? "new" : previousPosition - position;
}

function buildRankTrackingExport({
  rows: sorted,
  money,
  showDesktop,
  showMobile,
  locationName,
}: RankExportOptions): { headers: string[]; rows: (string | number)[][] } {
  const headers = [
    translateCurrent("Keyword"),
    // Exports lack the table's tooltip, so name the city inline.
    locationName
      ? translateCurrent("Local volume ({arg0})", {
          arg0: formatLocationLabel(locationName, 2),
        })
      : translateCurrent("Volume"),
    "KD",
    "CPC",
    ...(showDesktop
      ? [
          translateCurrent("Desktop Position"),
          translateCurrent("Desktop Change"),
          translateCurrent("Desktop URL"),
          translateCurrent("Desktop SERP Features"),
          translateCurrent("Desktop Checked At (UTC)"),
        ]
      : []),
    ...(showMobile
      ? [
          translateCurrent("Mobile Position"),
          translateCurrent("Mobile Change"),
          translateCurrent("Mobile URL"),
          translateCurrent("Mobile SERP Features"),
          translateCurrent("Mobile Checked At (UTC)"),
        ]
      : []),
  ];
  // Emit empty cells (not "Not ranking" strings) so Sheets infers a numeric
  // column type and the user can sort by position.
  const rows = sorted.map((row) => [
    row.keyword,
    row.searchVolume ?? "",
    row.keywordDifficulty ?? "",
    row.cpc == null ? "" : fromUsd(row.cpc, money),
    ...(showDesktop
      ? [
          row.desktop.position ?? "",
          csvChange(row.desktop),
          row.desktop.rankingUrl ?? "",
          row.desktop.serpFeatures.join(", "),
          row.desktop.checkedAt
            ? formatExportTimestamp(row.desktop.checkedAt)
            : "",
        ]
      : []),
    ...(showMobile
      ? [
          row.mobile.position ?? "",
          csvChange(row.mobile),
          row.mobile.rankingUrl ?? "",
          row.mobile.serpFeatures.join(", "),
          row.mobile.checkedAt
            ? formatExportTimestamp(row.mobile.checkedAt)
            : "",
        ]
      : []),
  ]);
  return { headers, rows };
}

type RankExportOptions = {
  format: "csv" | "sheets";
  rows: RankTrackingRow[];
  money: Money;
  showDesktop: boolean;
  showMobile: boolean;
  domain: string;
  locationName?: string | null;
  scope?: "selection";
};

export function exportRankTracking(args: RankExportOptions) {
  const { format, scope } = args;
  const { headers, rows } = buildRankTrackingExport(args);
  // CSV file download keeps cents-formatted CPC for human readability;
  // clipboard/Sheets export uses raw numbers (see buildRankTrackingExport).
  const exportedRows =
    format === "csv"
      ? rows.map((row) =>
          row.map((cell, idx) =>
            idx === 3 && typeof cell === "number" ? cell.toFixed(2) : cell,
          ),
        )
      : rows;
  void exportRows({
    format,
    feature: "rank_tracking",
    headers,
    rows: exportedRows,
    filename: `rank-tracking-${args.domain}${scope ? "-selected" : ""}`,
    scope,
  });
  if (format === "csv" && rows.length > 0) {
    captureClientEvent("rank_tracking:export_csv", scope ? { scope } : {});
  }
}

export function toPath(url: string): string {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
}

export function toFullUrl(url: string, domain: string): string {
  if (url.startsWith("http")) return url;
  return `https://${domain}${url}`;
}
