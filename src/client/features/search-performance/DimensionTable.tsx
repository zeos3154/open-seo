import { translateCurrent, useT } from "@/client/lib/i18n";
import { useMemo, useState } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { MagnifyingGlassMinusIcon } from "@phosphor-icons/react";
import { DataGrid, fmtInt, type GridSort } from "@/client/components/optic";
import type { getSearchPerformanceTable } from "@/serverFunctions/searchPerformance";
import {
  dimensionColumns,
  type SearchPerformanceTableRow,
} from "./SearchPerformanceColumns";
import type { DetailSelection } from "./searchPerformanceQueries";
import {
  ErrorStrip,
  Footer,
  LoadingTable,
  Message,
  nextSort,
  OpenPager,
  sortRows,
} from "./tableParts";

export type TableQuery = UseQueryResult<
  Awaited<ReturnType<typeof getSearchPerformanceTable>>
>;

const NOUN = {
  query: {
    get one() {
      return translateCurrent("Query");
    },
    get many() {
      return translateCurrent("Queries");
    },
  },
  page: {
    get one() {
      return translateCurrent("Page");
    },
    get many() {
      return translateCurrent("Pages");
    },
  },
};

function dimensionValue(row: SearchPerformanceTableRow, field: string) {
  if (field === "change")
    return row.prevClicks === null ? null : row.clicks - row.prevClicks;
  if (field === "impressions") return row.impressions;
  if (field === "ctr") return row.ctr;
  if (field === "position") return row.position;
  return row.clicks;
}

/** One page of the Queries or Pages table, paged by the server. */
export function DimensionTable({
  dimension,
  showPosition,
  query,
  page,
  pageSize,
  onPage,
  onPageSize,
  filtered,
  onClearFilters,
  current,
  onOpen,
}: {
  dimension: "query" | "page";
  showPosition: boolean;
  query: TableQuery;
  page: number;
  pageSize: number;
  onPage: (page: number) => void;
  onPageSize: (size: number) => void;
  filtered: boolean;
  onClearFilters: () => void;
  current: DetailSelection | null;
  onOpen?: (selection: DetailSelection) => void;
}) {
  const t = useT();
  const [sort, setSort] = useState<GridSort>({ field: "clicks", dir: "desc" });
  const columns = useMemo(
    () => dimensionColumns(dimension, showPosition),
    [dimension, showPosition],
  );
  const data = query.data?.connected ? query.data : null;
  const rows = useMemo(
    () => (data ? sortRows(data.rows, sort, dimensionValue) : []),
    [data, sort],
  );
  const noun = NOUN[dimension];

  const error = query.isError ? (
    <ErrorStrip
      error={query.error}
      retrying={query.isFetching}
      onRetry={() => void query.refetch()}
    />
  ) : null;

  if (query.isPending) {
    return (
      <LoadingTable
        tab={dimension === "query" ? "queries" : "pages"}
        showPosition={showPosition}
      />
    );
  }
  // The grant died after the report loaded: the page shows the connect
  // state on its next load.
  if (query.data && !query.data.connected) return null;
  if (!data) return <div className="sp-error-only">{error}</div>;

  const isPastEnd = page > 1 && rows.length === 0 && !query.isPlaceholderData;
  if (rows.length === 0) {
    return (
      <>
        {error}
        {isPastEnd ? (
          <Message
            icon={MagnifyingGlassMinusIcon}
            title={t("This page is past the end")}
            actions={
              <button
                type="button"
                className="o-btn o-btn-secondary o-sm"
                onClick={() => onPage(1)}
              >
                {t("Go to the first page")}
              </button>
            }
          />
        ) : filtered ? (
          <Message
            icon={MagnifyingGlassMinusIcon}
            title={t("No {arg0} match these filters", { arg0: t(noun.many) })}
            actions={
              <button
                type="button"
                className="o-btn o-btn-secondary o-sm"
                onClick={onClearFilters}
              >
                {t("Clear filters")}
              </button>
            }
          />
        ) : (
          <Message
            icon={MagnifyingGlassMinusIcon}
            title={t("No {arg0} for these dates", { arg0: t(noun.many) })}
          >
            {t(
              "Search Console data can take a few days to appear for a new site.",
            )}
          </Message>
        )}
      </>
    );
  }

  const start = (page - 1) * pageSize + 1;
  // Search Console pages rows by clicks; another sort only reorders this page.
  const resorted =
    (page > 1 || data.hasNextPage) &&
    !(sort.field === "clicks" && sort.dir === "desc");
  const end = start + rows.length - 1;
  return (
    <>
      {error}
      <DataGrid
        virtualize
        label={dimension === "query" ? t("Queries") : t("Pages")}
        columns={columns}
        rows={rows}
        getRowId={(row) => row.key}
        sort={sort}
        onSort={(field) =>
          setSort((currentSort) => nextSort(currentSort, field))
        }
        currentRowId={current?.dimension === dimension ? current.key : null}
        onRowOpen={
          onOpen ? (row) => onOpen({ dimension, key: row.key }) : undefined
        }
      />
      <Footer
        range={`${
          data.totalCount === null
            ? `${fmtInt(start)}–${fmtInt(end)} ${t(noun.many)}`
            : data.totalCount > rows.length
              ? t("{arg0}–{arg1} of {arg2} {arg3}", {
                  arg0: fmtInt(start),
                  arg1: fmtInt(end),
                  arg2: fmtInt(data.totalCount),
                  arg3: t(noun.many),
                })
              : `${fmtInt(data.totalCount)} ${t(
                  data.totalCount === 1 ? noun.one : noun.many,
                )}`
        }${resorted ? t("· sorted within this page") : ""}`}
        pageSize={pageSize}
        onPageSize={onPageSize}
        showSizes={page > 1 || data.hasNextPage}
        pager={
          <OpenPager page={page} hasNext={data.hasNextPage} onPage={onPage} />
        }
        busy={query.isFetching}
      />
    </>
  );
}
