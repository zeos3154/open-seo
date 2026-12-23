import { translateCurrent, useT } from "@/client/lib/i18n";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { WarningIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";
import { cn } from "cn";
import { Seg, fmtInt } from "@/client/components/optic";
import { GoogleConnectionCard } from "@/client/features/integrations/GoogleConnectionCard";
import { GoogleSearchConsoleLogo } from "@/client/features/integrations/GoogleProductLogos";
import {
  formatCount,
  formatCtr,
  formatPosition,
} from "@/client/features/search-performance/SearchPerformanceColumns";
import { percentChange } from "@/client/components/MetricsTable";
import { getSearchPerformanceReport } from "@/serverFunctions/searchPerformance";
import { getDashboardEmergingQueries } from "@/serverFunctions/dashboard";
import type { SearchPerformanceDateRange } from "@/types/schemas/search-performance";
import {
  DashPanel,
  Delta,
  Freshness,
  Ghost,
  InfoTip,
  PanelError,
  PanelLink,
  Stat,
} from "./parts";
import { Legend, TrendLines } from "./TrendLines";

const RANGES: { value: SearchPerformanceDateRange; label: string }[] = [
  {
    value: "last_7_days",
    get label() {
      return translateCurrent("7 days");
    },
  },
  {
    value: "last_28_days",
    get label() {
      return translateCurrent("28 days");
    },
  },
  {
    value: "last_3_months",
    get label() {
      return translateCurrent("3 months");
    },
  },
];

const SERIES = [
  {
    key: "clicks",
    get label() {
      return translateCurrent("Clicks");
    },
    color: "var(--o-dash-c1)",
    format: formatCount,
  },
  {
    key: "impressions",
    get label() {
      return translateCurrent("Impressions");
    },
    color: "var(--o-dash-c2)",
    format: formatCount,
  },
];

/**
 * Google Search: the headline numbers against the previous period, the daily
 * trend, and the searches that started finding the site this week. Until
 * Search Console is connected, the connection card takes its place.
 */
export function SearchPanel({
  projectId,
  connected,
  siteUrl,
}: {
  projectId: string;
  connected: boolean;
  siteUrl: string | null;
}) {
  const t = useT();
  const [dateRange, setDateRange] =
    useState<SearchPerformanceDateRange>("last_28_days");
  const reportQuery = useQuery({
    queryKey: ["dashboardGscReport", projectId, siteUrl, dateRange],
    queryFn: () =>
      getSearchPerformanceReport({ data: { projectId, dateRange } }),
    enabled: connected,
    staleTime: 10 * 60_000,
    placeholderData: keepPreviousData,
  });
  const report = reportQuery.data;

  // Not connected (or a dead grant discovered by the report call): the
  // connection card sells and runs the whole flow itself.
  if (!connected || (report && !report.connected)) {
    return (
      <div id="connect-gsc" className="o-dash-connect">
        <GoogleConnectionCard provider="gsc" projectId={projectId} prominent />
      </div>
    );
  }

  const vs = t("vs the previous {arg0}", {
    arg0:
      RANGES.find((range) => range.value === dateRange)?.label ?? t("period"),
  });

  return (
    <DashPanel
      id="search"
      wide
      title={t("Google Search")}
      icon={<GoogleSearchConsoleLogo className="size-4" />}
      action={
        <>
          <Seg
            size="sm"
            label={t("Date range")}
            value={dateRange}
            onChange={setDateRange}
            options={RANGES}
          />
          <PanelLink
            to="/p/$projectId/search-performance"
            params={{ projectId }}
            search={{ range: dateRange }}
          >
            {t("GSC insights")}
          </PanelLink>
        </>
      }
    >
      <div className="o-dash-split">
        <div className="o-dash-main">
          {reportQuery.isError && !report ? (
            <PanelError
              title={t("Couldn't load Search Console data")}
              error={reportQuery.error}
              icon={WarningIcon}
              retrying={reportQuery.isFetching}
              onRetry={() => void reportQuery.refetch()}
            />
          ) : !report ? (
            <SearchGhost />
          ) : (
            <div
              className={cn(
                "o-dash-body",
                reportQuery.isPlaceholderData && "o-dash-refetch",
              )}
              aria-busy={reportQuery.isPlaceholderData || undefined}
            >
              <dl className="o-dash-stats">
                <Stat
                  label={t("Clicks")}
                  value={formatCount(report.totals.clicks)}
                >
                  <Delta
                    change={percentChange(
                      report.totals.clicks,
                      report.prevTotals.clicks,
                    )}
                    label={vs}
                  />
                </Stat>
                <Stat
                  label={t("Impressions")}
                  value={formatCount(report.totals.impressions)}
                >
                  <Delta
                    change={percentChange(
                      report.totals.impressions,
                      report.prevTotals.impressions,
                    )}
                    label={vs}
                  />
                </Stat>
                <Stat
                  label={t("Click-through rate")}
                  value={formatCtr(report.totals.ctr)}
                >
                  <Delta
                    change={
                      report.prevTotals.impressions > 0
                        ? round1(
                            (report.totals.ctr - report.prevTotals.ctr) * 100,
                          )
                        : null
                    }
                    unit={t("pts")}
                    label={vs}
                  />
                </Stat>
                <Stat
                  label={t("Average position")}
                  value={
                    report.totals.impressions > 0
                      ? formatPosition(report.totals.position)
                      : "–"
                  }
                  nil={report.totals.impressions === 0}
                >
                  <Delta
                    change={
                      report.totals.impressions > 0 &&
                      report.prevTotals.impressions > 0
                        ? round1(
                            report.totals.position - report.prevTotals.position,
                          )
                        : null
                    }
                    unit=""
                    lowerIsBetter
                    label={vs}
                  />
                </Stat>
              </dl>
              <div className="o-dash-chart-head">
                <h3 className="o-sub-title">{t("Daily")}</h3>
                <Legend series={SERIES} />
              </div>
              {report.totals.impressions > 0 ? (
                <TrendLines
                  series={SERIES}
                  data={report.trend}
                  label={t("Daily clicks and impressions from Google Search")}
                />
              ) : (
                <div className="o-dash-chart-empty">
                  {t("No search data for this period yet.")}
                </div>
              )}
            </div>
          )}
        </div>
        <NewQueries projectId={projectId} siteUrl={siteUrl} />
      </div>
    </DashPanel>
  );
}

function round1(value: number) {
  return Math.round(value * 10) / 10;
}

/** Searches seen this week that weren't in the four weeks before. */
function NewQueries({
  projectId,
  siteUrl,
}: {
  projectId: string;
  siteUrl: string | null;
}) {
  const t = useT();
  const query = useQuery({
    queryKey: ["dashboardEmergingQueries", projectId, siteUrl],
    queryFn: () => getDashboardEmergingQueries({ data: { projectId } }),
    staleTime: 10 * 60_000,
    retry: false,
  });
  const data = query.data;
  const rows = data?.value.rows ?? [];

  return (
    <aside className="o-dash-side" aria-labelledby="new-queries-title">
      <div className="o-sub-head">
        <h3 className="o-sub-title o-dash-side-title" id="new-queries-title">
          {t("New this week")}
          {rows.length ? (
            <span className="o-count o-tnum">{fmtInt(rows.length)}</span>
          ) : null}
        </h3>
        <InfoTip label={t("About new keywords")}>
          <p>{t("Searches where your website recently appeared on Google.")}</p>
          <p>
            {t(
              "We saw these in the latest week of Search Console data, but not in the previous four weeks.",
            )}
          </p>
        </InfoTip>
      </div>
      {query.isPending ? (
        <ul className="o-dash-list" aria-hidden>
          {[70, 52, 64, 44, 58].map((width, index) => (
            <li key={index}>
              <Ghost width={`${width}%`} />
              <Ghost width={36} className="o-dash-n" />
              <Ghost width={24} className="o-dash-n" />
            </li>
          ))}
        </ul>
      ) : query.isError ? (
        <PanelError
          title={t("Couldn't load new keywords")}
          error={query.error}
          retrying={query.isFetching}
          onRetry={() => void query.refetch()}
        />
      ) : rows.length === 0 ? (
        <div className="o-msg o-compact o-dash-fill">
          <span className="o-ic">
            <MagnifyingGlassIcon aria-hidden />
          </span>
          <h3>
            {data?.value.hasSearchData
              ? t("No new keywords this week")
              : t("No search data yet")}
          </h3>
          {data?.value.hasSearchData ? null : (
            <p>{t("Google hasn't reported searches for your website yet.")}</p>
          )}
        </div>
      ) : (
        <>
          <div className="o-dash-list-head" aria-hidden>
            <span>{t("Keyword")}</span>
            <span>{t("Impr.")}</span>
            <span>{t("Clicks")}</span>
          </div>
          <ul className="o-dash-list">
            {rows.slice(0, 6).map((row) => (
              <li key={row.query}>
                <span className="o-dash-kw" title={row.query}>
                  {row.query}
                </span>
                <span className="o-tnum o-dash-n">
                  {fmtInt(row.impressions)}
                </span>
                <span className="o-tnum o-dash-n">{fmtInt(row.clicks)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {data ? <Freshness {...data} /> : null}
      <div className="o-dash-side-foot">
        <PanelLink
          to="/p/$projectId"
          params={{ projectId }}
          search={{ tab: "keywords" }}
          aria-label={t("View all new keywords")}
        >
          {rows.length > 6
            ? t("All {arg0} new keywords", { arg0: fmtInt(rows.length) })
            : t("All keywords")}
        </PanelLink>
      </div>
    </aside>
  );
}

function SearchGhost() {
  return (
    <div className="o-dash-body" aria-hidden>
      <div className="o-dash-stats">
        {[64, 72, 52, 44].map((width, index) => (
          <div key={index} className="o-stat">
            <Ghost width={72} height={6} />
            <Ghost width={width} height={14} className="o-dash-ghost-v" />
          </div>
        ))}
      </div>
      <div className="o-dash-chart-head">
        <Ghost width={48} />
      </div>
      <div className="o-dash-ghost-chart" />
    </div>
  );
}
