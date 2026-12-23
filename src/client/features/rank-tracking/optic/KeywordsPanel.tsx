import { useT } from "@/client/lib/i18n";
import { useMemo, type ReactNode } from "react";
import { PlusIcon, MagnifyingGlassMinusIcon } from "@phosphor-icons/react";
import {
  copyLines,
  ExportMenu,
  fmtInt,
  Pager,
  Seg,
  SectionMessage,
  type GridSort,
} from "@/client/components/optic";
import { useMoney } from "@/client/lib/useMoney";
import type { RankPositionMatrixCell } from "@/serverFunctions/rank-tracking";
import type {
  RankTrackingConfig,
  RankTrackingRow,
} from "@/types/schemas/rank-tracking";
import { EMPTY_FILTERS, type Filters } from "../RankTrackingFilters";
import { bestFilterToRemove, clearedGroup, FilterControls } from "./Filters";
import { HistoryMatrix } from "./HistoryMatrix";
import { KeywordTable } from "./KeywordTable";
import type { Device } from "./positions";
import { MoreMenu, TableSkeleton } from "./KeywordsParts";

// A tracker holds thousands of keywords, and a browser can't draw them all at
// once. Sorting, filters, selection and exports still cover every row.
const PAGE_SIZES = [50, 100, 250] as const;
export type PageSize = (typeof PAGE_SIZES)[number];

export function KeywordsPanel({
  config,
  device,
  devices,
  since,
  status,
  allRows,
  rows,
  pageRows,
  page,
  pageSize,
  onPage,
  onPageSize,
  view,
  onView,
  historyAvailable,
  matrixCells,
  filters,
  onFilters,
  sort,
  onSort,
  selected,
  onSelect,
  currentId,
  onOpen,
  onSetPinned,
  onAddKeywords,
  onExport,
  onRefreshMetrics,
  metricsRefreshing,
  canRefreshMetrics,
  refetchError,
}: {
  config: RankTrackingConfig;
  device: Device;
  devices: Device[];
  since: string;
  status: "loading" | "error" | "ready";
  /** Every tracked keyword, before filters. */
  allRows: RankTrackingRow[];
  /** After filters and sort. */
  rows: RankTrackingRow[];
  pageRows: RankTrackingRow[];
  page: number;
  pageSize: PageSize;
  onPage: (page: number) => void;
  onPageSize: (size: PageSize) => void;
  view: "table" | "history";
  onView: (view: "table" | "history") => void;
  historyAvailable: boolean;
  matrixCells: RankPositionMatrixCell[];
  filters: Filters;
  onFilters: (filters: Filters) => void;
  sort: GridSort;
  onSort: (column: string) => void;
  selected: Set<string>;
  onSelect: (next: Set<string>) => void;
  currentId: string | null;
  onOpen: (row: RankTrackingRow) => void;
  onSetPinned: (vars: { trackingKeywordId: string; pinned: boolean }) => void;
  onAddKeywords: () => void;
  onExport: (format: "csv" | "sheets") => void;
  onRefreshMetrics: () => void;
  metricsRefreshing: boolean;
  canRefreshMetrics: boolean;
  /** Set when a refetch failed with rows still on screen. */
  refetchError: ReactNode;
}) {
  const t = useT();
  const money = useMoney();
  const filtered = rows.length !== allRows.length;
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(rows.length, page * pageSize);

  return (
    <section
      className="o-panel o-results o-thick o-cast rt-keywords"
      aria-labelledby="rt-kw-title"
    >
      <header className="o-res-head">
        <h2 className="o-panel-title" id="rt-kw-title">
          {t("Keywords")}
          {status === "ready" ? (
            <span className="o-count">
              {filtered
                ? t("{arg0} of {arg1}", {
                    arg0: fmtInt(rows.length),
                    arg1: fmtInt(allRows.length),
                  })
                : fmtInt(allRows.length)}
            </span>
          ) : null}
        </h2>
        {historyAvailable && status === "ready" && allRows.length > 0 ? (
          <Seg
            size="sm"
            label={t("View")}
            value={view}
            onChange={onView}
            options={[
              { value: "table", label: t("Latest") },
              { value: "history", label: t("By check") },
            ]}
          />
        ) : null}
        {status === "ready" && allRows.length > 0 ? (
          <FilterControls
            rows={allRows}
            values={filters}
            devices={devices}
            depth={config.serpDepth}
            onApply={onFilters}
          />
        ) : null}
        <span className="o-grow" />
        {status === "ready" && allRows.length > 0 ? (
          <>
            <ExportMenu
              disabled={rows.length === 0}
              label={
                filtered
                  ? t("Export {count} filtered keywords", {
                      count: fmtInt(rows.length),
                    })
                  : t("Export {count} keywords", {
                      count: fmtInt(rows.length),
                    })
              }
              formats={["csv", "sheets"]}
              onExport={(format) => {
                if (format !== "excel") onExport(format);
              }}
              onCopy={() => void copyLines(rows.map((row) => row.keyword))}
              copyLabel={t("Copy keywords")}
            />
            {canRefreshMetrics ? (
              <MoreMenu
                onRefreshMetrics={onRefreshMetrics}
                refreshing={metricsRefreshing}
                keywordCount={allRows.length}
              />
            ) : null}
          </>
        ) : null}
      </header>

      {refetchError}

      {status === "loading" ? (
        <TableSkeleton />
      ) : status === "error" ? null : allRows.length === 0 ? (
        <SectionMessage
          icon={PlusIcon}
          divider
          title={t("No keywords yet")}
          actions={
            <button
              type="button"
              className="o-btn o-btn-primary o-sm"
              onClick={onAddKeywords}
            >
              <PlusIcon aria-hidden />
              {t("Add keywords")}
            </button>
          }
        >
          {t("Add the keywords you want to track for")} {config.domain}.
        </SectionMessage>
      ) : rows.length === 0 ? (
        <NoMatches rows={allRows} filters={filters} onFilters={onFilters} />
      ) : (
        <>
          {view === "history" ? (
            <HistoryMatrix
              cells={matrixCells}
              rows={pageRows}
              depth={config.serpDepth}
              currentId={currentId}
              onOpen={onOpen}
            />
          ) : (
            <KeywordTable
              money={money}
              rows={pageRows}
              config={config}
              device={device}
              since={since}
              sort={sort}
              onSort={onSort}
              selected={selected}
              onSelect={onSelect}
              currentId={currentId}
              onOpen={onOpen}
              onSetPinned={onSetPinned}
            />
          )}
          <footer className="o-res-foot">
            <span className="o-tnum">
              {pageCount > 1
                ? t("{arg0}–{arg1} of {arg2} keywords", {
                    arg0: fmtInt(start),
                    arg1: fmtInt(end),
                    arg2: fmtInt(rows.length),
                  })
                : rows.length === 1
                  ? t("1 keyword")
                  : t("{arg0} keywords", { arg0: fmtInt(rows.length) })}
            </span>
            <div className="o-right">
              {rows.length > PAGE_SIZES[0] ? (
                <>
                  <span>{t("Rows")}</span>
                  <Seg
                    size="sm"
                    label={t("Rows per page")}
                    value={pageSize}
                    onChange={onPageSize}
                    options={PAGE_SIZES.map((size) => ({
                      value: size,
                      label: String(size),
                    }))}
                  />
                </>
              ) : null}
              <Pager page={page} pageCount={pageCount} onPage={onPage} />
            </div>
          </footer>
        </>
      )}
    </section>
  );
}

function NoMatches({
  rows,
  filters,
  onFilters,
}: {
  rows: RankTrackingRow[];
  filters: Filters;
  onFilters: (filters: Filters) => void;
}) {
  const t = useT();
  const money = useMoney();
  const best = useMemo(
    () => bestFilterToRemove(rows, filters, money),
    [rows, filters, money],
  );
  return (
    <SectionMessage
      icon={MagnifyingGlassMinusIcon}
      divider
      title={t("No keywords match these filters")}
      actions={
        <>
          {best ? (
            <button
              type="button"
              className="o-btn o-btn-secondary o-sm"
              onClick={() => onFilters(clearedGroup(filters, best.group))}
            >
              {t("Remove")} {best.label}
            </button>
          ) : null}
          <button
            type="button"
            className="o-btn o-btn-quiet o-sm"
            onClick={() => onFilters(EMPTY_FILTERS)}
          >
            {t("Clear all filters")}
          </button>
        </>
      }
    >
      {best
        ? t("Removing “{arg0}” brings back {arg1} {arg2}.", {
            arg0: best.label,
            arg1: fmtInt(best.gain),
            arg2: t(best.gain === 1 ? "keyword" : "keywords"),
          })
        : t("Try a wider range, or fewer words to include.")}
    </SectionMessage>
  );
}
