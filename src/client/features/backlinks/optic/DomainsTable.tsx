import { useT } from "@/client/lib/i18n";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import {
  DataGrid,
  fmtInt,
  type GridColumn,
  type GridSort,
  Favicon,
} from "@/client/components/optic";
import type { ReferringDomainRow } from "../backlinksPageTypes";
import { Authority, Count, SeenDate, SpamScore } from "./cells";
import { AUTHORITY_HELP, OpenLink, SPAM_HELP } from "./shared";

function siteUrl(domain: string) {
  return /^https?:\/\//.test(domain) ? domain : `https://${domain}`;
}

/** Referring domains: every site that links here, one row each. */
export function DomainsTable({
  loading,
  rows,
  sort,
  onSort,
  onLookUp,
}: {
  rows: ReferringDomainRow[];
  loading?: boolean;
  sort: GridSort;
  onSort: (field: string) => void;
  onLookUp: (domain: string) => void;
}) {
  const t = useT();
  const columns: GridColumn<ReferringDomainRow>[] = [
    {
      id: "domain",
      header: t("Domain"),
      width: "minmax(140px, 2fr)",
      sortable: true,
      cell: (row) =>
        row.domain ? (
          <span className="bl-src">
            <Favicon domain={row.domain} />
            <span className="bl-src-text" title={row.domain}>
              <b>{row.domain}</b>
            </span>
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
      id: "referringPages",
      header: t("Linking pages"),
      width: "124px",
      align: "end",
      sortable: true,
      cell: (row) => <Count value={row.referringPages} />,
    },
    {
      id: "rank",
      header: t("Domain authority"),
      help: t("Authority of this site. {arg0}", { arg0: t(AUTHORITY_HELP) }),
      width: "136px",
      align: "end",
      sortable: true,
      cell: (row) => (
        <Authority value={row.rank} label={t("Domain authority")} />
      ),
    },
    {
      id: "spamScore",
      header: t("Spam"),
      help: t("Spam score of this site's links, 0–100. {arg0}", {
        arg0: t(SPAM_HELP),
      }),
      width: "72px",
      align: "end",
      sortable: true,
      cell: (row) => <SpamScore value={row.spamScore} />,
    },
    {
      id: "firstSeen",
      header: t("First seen"),
      help: t("When the crawler first found a link from this site"),
      width: "104px",
      align: "end",
      sortable: true,
      cell: (row) => <SeenDate value={row.firstSeen} />,
    },
    {
      id: "brokenBacklinks",
      header: t("Broken links"),
      help: t("Links from this site that point to broken pages here"),
      width: "116px",
      align: "end",
      sortable: true,
      cell: (row) => (
        <Count
          value={row.brokenBacklinks}
          title={
            row.brokenPages
              ? t("{arg0} broken links to {arg1} broken {arg2}", {
                  arg0: fmtInt(row.brokenBacklinks),
                  arg1: fmtInt(row.brokenPages),
                  arg2: t(row.brokenPages === 1 ? "page" : "pages"),
                })
              : undefined
          }
        />
      ),
    },
  ];

  return (
    <DataGrid
      loading={loading ? 10 : false}
      virtualize
      scrollX
      actionsWidth="72px"
      label={t("Referring domains")}
      columns={columns}
      rows={rows}
      getRowId={(row) => row.domain ?? ""}
      sort={sort}
      onSort={onSort}
      rowActions={(row) =>
        row.domain ? (
          <>
            <button
              type="button"
              className="o-btn o-btn-quiet o-sm o-icon-btn"
              aria-label={t("Look up links to {arg0}", { arg0: row.domain })}
              title={t("Look up this site's backlinks in a new tab")}
              tabIndex={-1}
              onClick={() => onLookUp(row.domain ?? "")}
            >
              <MagnifyingGlassIcon aria-hidden />
            </button>
            <OpenLink
              url={siteUrl(row.domain)}
              label={t("Open {arg0}", { arg0: row.domain })}
            />
          </>
        ) : null
      }
    />
  );
}
