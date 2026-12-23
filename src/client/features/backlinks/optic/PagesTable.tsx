import { useT } from "@/client/lib/i18n";
import { CopyIcon } from "@phosphor-icons/react";
import {
  copyLines,
  DataGrid,
  type GridColumn,
  type GridSort,
} from "@/client/components/optic";
import type { TopPageRow } from "../backlinksPageTypes";
import { Authority, Count, PageText } from "./cells";
import { AUTHORITY_HELP, OpenLink } from "./shared";

/** Top pages: the pages on the looked-up site that earn the most links. */
export function PagesTable({
  loading,
  rows,
  targetHost,
  sort,
  onSort,
}: {
  rows: TopPageRow[];
  targetHost: string;
  loading?: boolean;
  sort: GridSort;
  onSort: (field: string) => void;
}) {
  const t = useT();
  const columns: GridColumn<TopPageRow>[] = [
    {
      id: "page",
      header: t("Page"),
      width: "minmax(160px, 3fr)",
      cell: (row) =>
        row.page ? (
          <span className="bl-page" title={row.page}>
            <PageText url={row.page} targetHost={targetHost} />
          </span>
        ) : (
          <span className="o-nil">–</span>
        ),
    },
    {
      id: "backlinks",
      header: t("Backlinks"),
      width: "108px",
      align: "end",
      sortable: true,
      cell: (row) => <Count value={row.backlinks} />,
    },
    {
      id: "referringDomains",
      header: t("Referring domains"),
      width: "148px",
      align: "end",
      sortable: true,
      cell: (row) => <Count value={row.referringDomains} />,
    },
    {
      id: "rank",
      header: t("Page authority"),
      help: t("Authority of this page. {arg0}", { arg0: t(AUTHORITY_HELP) }),
      width: "136px",
      align: "end",
      sortable: true,
      cell: (row) => <Authority value={row.rank} label={t("Page authority")} />,
    },
    {
      id: "brokenBacklinks",
      header: t("Broken links"),
      help: t("Links pointing to this page while it's broken"),
      width: "116px",
      align: "end",
      sortable: true,
      cell: (row) => <Count value={row.brokenBacklinks} />,
    },
  ];

  return (
    <DataGrid
      loading={loading ? 10 : false}
      virtualize
      scrollX
      actionsWidth="72px"
      label={t("Top pages")}
      columns={columns}
      rows={rows}
      getRowId={(row) => row.page ?? ""}
      sort={sort}
      onSort={onSort}
      rowActions={(row) =>
        row.page ? (
          <>
            <button
              type="button"
              className="o-btn o-btn-quiet o-sm o-icon-btn"
              aria-label={t("Copy URL")}
              title={t("Copy URL")}
              tabIndex={-1}
              onClick={() =>
                void copyLines([row.page ?? ""], {
                  one: "URL",
                  many: t("URLs"),
                })
              }
            >
              <CopyIcon aria-hidden />
            </button>
            <OpenLink url={row.page} label={t("Open this page")} />
          </>
        ) : null
      }
    />
  );
}
