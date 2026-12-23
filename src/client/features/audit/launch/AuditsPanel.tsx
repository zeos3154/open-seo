import { translateCurrent, useT } from "@/client/lib/i18n";
import { AuditTrigger } from "@/shared/audit-schedule";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { UseQueryResult } from "@tanstack/react-query";
import {
  ArrowClockwiseIcon,
  CaretRightIcon,
  FileMagnifyingGlassIcon,
  GaugeIcon,
  LinkBreakIcon,
  ScanIcon,
  TextTIcon,
  TrashIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import {
  ConfirmAction,
  DataGrid,
  fmtInt,
  type GridColumn,
  PanelHead,
  SectionMessage,
  Spinner,
} from "@/client/components/optic";
import type { getAuditHistory } from "@/serverFunctions/audit";
import { AuditStatus } from "@/shared/audit-status";
import {
  extractHostname,
  extractPathname,
  formatStartedAt,
} from "@/client/features/audit/shared";
import { AuditStatusLabel, errorText } from "@/client/features/audit/display";

type AuditHistory = Awaited<ReturnType<typeof getAuditHistory>>;
type AuditRow = AuditHistory[number];

/** Past and running audits of this project, newest first. */
export function AuditsPanel({
  projectId,
  historyQuery,
  onDelete,
}: {
  projectId: string;
  historyQuery: UseQueryResult<AuditHistory>;
  onDelete: (auditId: string) => void;
}) {
  const t = useT();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState<AuditRow | null>(null);

  if (historyQuery.isError) {
    return (
      <section className="o-panel o-thick o-cast">
        <SectionMessage
          icon={WarningIcon}
          tone="bad"
          title={t("Couldn't load your audits")}
          actions={
            <button
              type="button"
              className="o-btn o-btn-secondary o-sm"
              disabled={historyQuery.isFetching}
              onClick={() => void historyQuery.refetch()}
            >
              {historyQuery.isFetching ? (
                <Spinner size="xs" />
              ) : (
                <ArrowClockwiseIcon aria-hidden />
              )}
              {t("Try again")}
            </button>
          }
        >
          {errorText(
            historyQuery.error,
            t("Something went wrong. Try again in a moment."),
          )}
        </SectionMessage>
      </section>
    );
  }

  // Loading is the table itself with ghost rows (DataGrid `loading`).
  const loading = historyQuery.isPending;
  const audits = historyQuery.data ?? [];
  if (!loading && audits.length === 0) return <FirstAudit />;

  const columns: GridColumn<AuditRow>[] = [
    {
      id: "site",
      header: t("Site"),
      // Small enough that Site, Status and the row actions fit at 390px.
      width: "minmax(140px, 1fr)",
      cell: (audit) => {
        const path = extractPathname(audit.startUrl);
        return (
          <span className="o-audit-origin">
            <span className="o-site" title={audit.startUrl}>
              <b>{extractHostname(audit.startUrl)}</b>
              {path && path !== "/" ? <span>{path}</span> : null}
            </span>
            {audit.trigger === AuditTrigger.Scheduled ? (
              <span className="o-badge">{t("Scheduled")}</span>
            ) : null}
          </span>
        );
      },
    },
    {
      id: "status",
      header: t("Status"),
      width: "120px",
      cell: (audit) => <AuditStatusLabel status={audit.status} />,
    },
    {
      id: "pages",
      header: t("Pages"),
      width: "112px",
      align: "end",
      hideBelow: 460,
      cell: (audit) =>
        audit.status === AuditStatus.Running ? (
          <span className="o-tnum">
            {fmtInt(audit.pagesCrawled)}
            <span className="o-of"> / {fmtInt(audit.pagesTotal)}</span>
          </span>
        ) : (
          fmtInt(audit.pagesTotal || audit.pagesCrawled)
        ),
    },
    {
      id: "lighthouse",
      header: t("Lighthouse"),
      help: t("Whether the audit ran Lighthouse checks"),
      width: "112px",
      hideBelow: 640,
      cell: (audit) => <YesNo value={audit.ranLighthouse} />,
    },
    {
      id: "javascript",
      header: t("Render JavaScript"),
      help: t(
        "Whether the audit loaded pages in a browser to run their JavaScript",
      ),
      width: "148px",
      hideBelow: 720,
      cell: (audit) => <YesNo value={audit.renderedJavaScript} />,
    },
    {
      id: "started",
      header: t("Started"),
      width: "156px",
      align: "end",
      hideBelow: 520,
      cell: (audit) => (
        <span className="o-muted-cell o-tnum">
          {formatStartedAt(audit.startedAt)}
        </span>
      ),
    },
  ];

  return (
    <section
      className="o-panel o-results o-thick o-cast"
      aria-labelledby="audits-title"
    >
      <PanelHead
        id="audits-title"
        title={t("Audits")}
        count={loading ? undefined : fmtInt(audits.length)}
      />
      <DataGrid
        label={t("Audits")}
        columns={columns}
        rows={audits}
        getRowId={(audit) => audit.id}
        loading={loading}
        onRowOpen={(audit) =>
          void navigate({
            to: "/p/$projectId/audit",
            params: { projectId },
            search: { auditId: audit.id, tab: "issues" },
          })
        }
        actionsWidth="76px"
        rowActions={(audit) => (
          <>
            <button
              type="button"
              className="o-btn o-btn-quiet o-sm o-icon-btn"
              aria-label={t("Delete the audit of {arg0}", {
                arg0: extractHostname(audit.startUrl),
              })}
              title={t("Delete audit")}
              onClick={() => setDeleting(audit)}
            >
              <TrashIcon aria-hidden />
            </button>
            {/* Rows open the audit, so they show it like the tracker lists. */}
            <CaretRightIcon className="o-row-chev" aria-hidden />
          </>
        )}
      />
      <DeleteDialog
        audit={deleting}
        onClose={() => setDeleting(null)}
        onConfirm={(audit) => {
          onDelete(audit.id);
          setDeleting(null);
        }}
      />
    </section>
  );
}

function DeleteDialog({
  audit,
  onClose,
  onConfirm,
}: {
  audit: AuditRow | null;
  onClose: () => void;
  onConfirm: (audit: AuditRow) => void;
}) {
  const t = useT();
  if (!audit) return null;
  return (
    <ConfirmAction
      title={t("Delete this audit?")}
      confirmLabel={t("Delete audit")}
      onClose={onClose}
      onConfirm={() => onConfirm(audit)}
    >
      {audit.status === AuditStatus.Running
        ? t(
            "The audit of {arg0} stops, and what it has found so far is deleted.",
            { arg0: extractHostname(audit.startUrl) },
          )
        : t("The report for {arg0} from {arg1} is deleted for good.", {
            arg0: extractHostname(audit.startUrl),
            arg1: formatStartedAt(audit.startedAt),
          })}
    </ConfirmAction>
  );
}

const CHECKS = [
  {
    icon: LinkBreakIcon,
    get title() {
      return translateCurrent("Broken pages and links");
    },
    get text() {
      return translateCurrent(
        "Error pages, broken internal links, and redirect chains and loops.",
      );
    },
  },
  {
    icon: TextTIcon,
    get title() {
      return translateCurrent("Titles and descriptions");
    },
    get text() {
      return translateCurrent(
        "Missing, duplicate, too long or too short, page by page.",
      );
    },
  },
  {
    icon: FileMagnifyingGlassIcon,
    get title() {
      return translateCurrent("Indexing");
    },
    get text() {
      return translateCurrent(
        "Noindex pages, canonical conflicts, orphan pages and pages buried deep.",
      );
    },
  },
  {
    icon: ScanIcon,
    get title() {
      return translateCurrent("Content");
    },
    get text() {
      return translateCurrent(
        "Thin and duplicate pages, heading order, images without alt text.",
      );
    },
  },
  {
    icon: GaugeIcon,
    get title() {
      return translateCurrent("Speed");
    },
    get text() {
      return translateCurrent(
        "Slow responses, and Lighthouse scores when you turn them on.",
      );
    },
  },
];

/** Before the first audit: what one finds. The bar above is the action. */
function FirstAudit() {
  const t = useT();
  return (
    <section
      className="o-panel o-thick o-cast o-first"
      aria-labelledby="first-title"
    >
      <div className="o-sub-head">
        <h2 className="o-sub-title" id="first-title">
          {t("What an audit checks")}
        </h2>
      </div>
      <ul className="o-checks">
        {CHECKS.map((check) => (
          <li key={check.title}>
            <check.icon aria-hidden />
            <b>{check.title}</b>
            <span>{check.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function YesNo({ value }: { value: boolean }) {
  const t = useT();
  return value ? "Yes" : <span className="o-muted-cell">{t("No")}</span>;
}
