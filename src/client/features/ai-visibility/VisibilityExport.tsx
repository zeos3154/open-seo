import { useT } from "@/client/lib/i18n";
import { useState } from "react";
import { skipToken, useQuery } from "@tanstack/react-query";
import { ExportMenu } from "@/client/components/optic";
import {
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from "@/client/components/ui/dropdown-menu";
import { exportRows } from "@/client/lib/exportRows";
import { getAiVisibilityTrendBreakdown } from "@/serverFunctions/ai-visibility";
import {
  aiBrandLabel,
  type AiBrand,
  type AiTrend,
} from "@/shared/ai-visibility";
import { localDate } from "./dates";
import { aiVisibilityKey } from "./shared";
import { trendPoints } from "./VisibilityChart";

enum Report {
  Visibility = "visibility",
  Share = "share-of-voice",
  Pages = "cited-pages",
}

export function VisibilityExport({
  projectId,
  brand,
  trend,
}: {
  projectId: string;
  brand: AiBrand | undefined;
  trend: AiTrend | undefined;
}) {
  const t = useT();
  const [snapshot, setSnapshot] = useState<AiTrend>();
  const [report, setReport] = useState(Report.Visibility);
  const query = useQuery({
    queryKey: [
      ...aiVisibilityKey(projectId),
      "results",
      "breakdown",
      snapshot?.days,
      snapshot?.current.end,
    ],
    queryFn: snapshot
      ? () =>
          getAiVisibilityTrendBreakdown({
            data: { projectId, days: snapshot.days, end: snapshot.current.end },
          })
      : skipToken,
  });
  const { brands, pages } = query.data ?? {};
  const tables = {
    [Report.Visibility]: {
      name: "Visibility over time",
      detail: t("Daily mention and citation rates"),
      headers: [
        "Date",
        t("Brand mentions (%)"),
        t("Owned citations (%)"),
        t("Answers collected"),
        t("Answers expected"),
      ],
      rows:
        snapshot &&
        trendPoints(snapshot).map((point) => [
          localDate(new Date(point.time)),
          point.mention,
          point.citation,
          point.coverage.answered,
          point.coverage.expected,
        ]),
    },
    [Report.Share]: {
      name: "Share of voice",
      detail: brands?.length
        ? t("Non-branded prompts only")
        : t("No non-branded answers"),
      headers: [
        "Domain",
        "Owner",
        t("Share of voice (%)"),
        t("Mentions"),
        t("Citations"),
        "Answers",
      ],
      rows: brands?.map((row) => [
        row.domain,
        row.own ? t("Your brand") : t("Competitor"),
        row.share,
        row.mentions,
        row.citations,
        row.answers,
      ]),
    },
    [Report.Pages]: {
      name: "Top cited pages",
      detail: pages?.length
        ? t("All prompts, up to 100 URLs")
        : t("No citations in this period"),
      headers: [t("Cited URL"), "Answers", "Prompts"],
      rows: pages?.map((row) => [row.url, row.answers, row.prompts]),
    },
  };
  return (
    <ExportMenu
      label={t("Export AI visibility")}
      disabled={!trend?.current.coverage.runs}
      onOpenChange={(open) => {
        setSnapshot(open ? trend : undefined);
        if (open) setReport(Report.Visibility);
      }}
      onExport={(format) => {
        const { headers, rows } = tables[report];
        if (!snapshot || !rows) return;
        const from = localDate(new Date(snapshot.current.start));
        const to = localDate(new Date(snapshot.current.end));
        const brandName = brand ? aiBrandLabel(brand) : t("Your brand");
        void exportRows({
          feature: "ai_visibility",
          format,
          filename: `${brand?.domain ?? "ai-visibility"}-${report}-${from}-${to}`,
          headers: [t("Tracked brand"), "From", "To", ...headers],
          rows: rows.map((row) => [brandName, from, to, ...row]),
        });
      }}
    >
      <DropdownMenuRadioGroup
        aria-label={t("Table")}
        value={report}
        onValueChange={setReport}
      >
        {Object.values(Report).map((id) => {
          const { name, detail, rows } = tables[id];
          return (
            <DropdownMenuRadioItem
              key={id}
              value={id}
              closeOnClick={false}
              disabled={!rows?.length}
            >
              <span>
                {name}
                <span className="o-hint block">
                  {rows
                    ? detail
                    : query.isError
                      ? t("Unavailable")
                      : t("Loading…")}
                </span>
              </span>
            </DropdownMenuRadioItem>
          );
        })}
      </DropdownMenuRadioGroup>
      {query.isError && (
        <DropdownMenuItem
          closeOnClick={false}
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          {t("Retry loading reports")}
        </DropdownMenuItem>
      )}
      <DropdownMenuSeparator />
    </ExportMenu>
  );
}
