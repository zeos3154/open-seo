import { translateCurrent, useT } from "@/client/lib/i18n";
import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  WarningIcon,
  CheckCircleIcon,
  GlobeIcon,
  ScanIcon,
} from "@phosphor-icons/react";
import { AuditStatus } from "@/shared/audit-status";
import { AUDIT_ISSUE_TYPES } from "@/shared/audit-issues";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import { cssVars, fmtInt, Spinner } from "@/client/components/optic";
import { startAudit } from "@/serverFunctions/audit";
import type { DashboardAuditSummary } from "@/server/features/dashboard/services/DashboardService";
import {
  DashPanel,
  formatDay,
  MetaParts,
  PanelError,
  PanelLink,
} from "./parts";

// Plain string-keyed view of the registry: issue types from the DB are not
// statically guaranteed to be registry keys.
const issueTitles: Record<string, string | undefined> = Object.fromEntries(
  Object.entries(AUDIT_ISSUE_TYPES).map(([key, value]) => [key, value.title]),
);

const SEVERITY = {
  critical: {
    get label() {
      return translateCurrent("Critical");
    },
    color: "var(--o-bad)",
  },
  warning: {
    get label() {
      return translateCurrent("Warning");
    },
    color: "var(--o-warn)",
  },
  info: {
    get label() {
      return translateCurrent("Info");
    },
    color: "var(--o-info)",
  },
} as const;

const icon = <GlobeIcon className="o-dash-src-ic" aria-hidden />;

/**
 * The latest site audit: its worst issues and how many pages each touches,
 * live progress while a scan runs, or the button that starts the first one.
 */
export function SiteHealthPanel({
  projectId,
  domain,
  audit,
  error,
  retrying,
  onRetry,
}: {
  projectId: string;
  domain: string | null;
  audit: DashboardAuditSummary | null;
  /** The overview failed to load; shown in place of the audit. */
  error: unknown;
  retrying: boolean;
  onRetry: () => void;
}) {
  const t = useT();
  const queryClient = useQueryClient();
  const scan = useMutation({
    mutationFn: () =>
      startAudit({
        data: {
          projectId,
          startUrl: `https://${domain}`,
          maxPages: 50,
          renderJavaScript: true,
        },
      }),
    onSuccess: () =>
      void queryClient.invalidateQueries({
        queryKey: ["dashboardOverview", projectId],
      }),
    meta: { errorToast: false },
  });

  if (error && !audit)
    return (
      <DashPanel id="health" title={t("Site health")} icon={icon}>
        <PanelError
          title={t("Couldn't load site health")}
          error={error}
          icon={WarningIcon}
          retrying={retrying}
          onRetry={onRetry}
        />
      </DashPanel>
    );

  if (!audit)
    return (
      <DashPanel id="health" title={t("Site health")} icon={icon}>
        <div className="o-msg o-dash-fill">
          <span className="o-ic">
            <ScanIcon aria-hidden />
          </span>
          <h3>{t("Find what's holding your website back")}</h3>
          <p>
            {t(
              "Scan up to 50 pages for broken links, missing titles and pages Google can't index.",
            )}
          </p>
          {scan.isError ? (
            <p className="o-dash-error" role="alert">
              {getStandardErrorMessage(
                scan.error,
                t("Could not start your scan."),
              )}
            </p>
          ) : null}
          <div className="o-actions">
            {domain ? (
              <button
                type="button"
                className="o-btn o-btn-secondary o-sm"
                disabled={scan.isPending}
                onClick={() => scan.mutate()}
              >
                {scan.isPending ? <Spinner size="xs" /> : null}
                {scan.isPending ? t("Starting scan") : t("Scan my website")}
              </button>
            ) : (
              <Link
                to="/p/$projectId/settings"
                params={{ projectId }}
                className="o-btn o-btn-secondary o-sm"
              >
                {t("Add your website")}
              </Link>
            )}
          </div>
        </div>
      </DashPanel>
    );

  if (audit.status === AuditStatus.Running) {
    const isLighthouse = audit.currentPhase === "lighthouse";
    const isFinalizing = audit.currentPhase === "finalizing";
    const checked = isLighthouse
      ? audit.lighthouseCompleted + audit.lighthouseFailed
      : audit.pagesCrawled;
    const total = isLighthouse ? audit.lighthouseTotal : audit.pagesTotal;
    // A running crawl has at most a partial issue list, and an empty one is
    // not the same as a healthy site, so show progress instead.
    return (
      <DashPanel
        id="health"
        title={t("Site health")}
        icon={icon}
        meta={t("Started {arg0}", { arg0: formatDay(audit.startedAt) })}
        action={
          <PanelLink
            to="/p/$projectId/audit"
            params={{ projectId }}
            search={{ auditId: audit.id }}
          >
            {t("View progress")}
          </PanelLink>
        }
      >
        <div className="o-dash-body o-dash-progress" role="status">
          <div className="o-dash-progress-head">
            <Spinner />
            <b>
              {isLighthouse
                ? t("Running Lighthouse checks")
                : isFinalizing
                  ? t("Preparing your results")
                  : audit.currentPhase === "discovery"
                    ? t("Finding pages to scan")
                    : t("Scanning your website")}
            </b>
          </div>
          {!isFinalizing ? (
            <div
              className="o-dash-bar"
              role="progressbar"
              aria-label={
                isLighthouse ? t("Lighthouse checks") : t("Pages crawled")
              }
              aria-valuemin={0}
              aria-valuemax={total || 1}
              aria-valuenow={checked}
            >
              <i
                style={{
                  width: `${Math.min(100, (checked / (total || 1)) * 100)}%`,
                }}
              />
            </div>
          ) : null}
          <p className="o-dash-quiet o-tnum">
            {isLighthouse
              ? audit.lighthouseFailed > 0
                ? t("{arg0} of {arg1} checks ({arg2} failed)", {
                    arg0: fmtInt(checked),
                    arg1: fmtInt(total),
                    arg2: fmtInt(audit.lighthouseFailed),
                  })
                : t("{arg0} of {arg1} checks", {
                    arg0: fmtInt(checked),
                    arg1: fmtInt(total),
                  })
              : isFinalizing
                ? t("{arg0} pages crawled. Finishing your report.", {
                    arg0: fmtInt(audit.pagesCrawled),
                  })
                : t("{arg0} of up to {arg1} pages crawled", {
                    arg0: fmtInt(checked),
                    arg1: fmtInt(total),
                  })}
          </p>
        </div>
      </DashPanel>
    );
  }

  const failed = audit.status === AuditStatus.Failed;
  const refused = audit.status === AuditStatus.Refused;
  const completed = audit.status === AuditStatus.Completed;
  return (
    <DashPanel
      id="health"
      title={t("Site health")}
      icon={icon}
      meta={
        <MetaParts
          parts={[
            t("{count} pages", { count: fmtInt(audit.pagesCrawled) }),
            `scanned ${formatDay(audit.startedAt)}`,
          ]}
        />
      }
      action={
        <PanelLink
          to="/p/$projectId/audit"
          params={{ projectId }}
          search={{ auditId: audit.id, tab: "issues" }}
        >
          {t("Review issues")}
        </PanelLink>
      }
    >
      <div className="o-dash-body">
        {failed || refused ? (
          <p className="o-error-strip o-dash-inline-strip" role="status">
            <WarningIcon aria-hidden />
            <span>
              {refused
                ? t(
                    "Your site refused our crawler, so the latest scan couldn't reach any pages.",
                  )
                : t(
                    "The latest scan didn't finish. Review the results or try again.",
                  )}
            </span>
          </p>
        ) : null}
        {audit.topIssues.length === 0 ? (
          completed ? (
            <p className="o-dash-healthy">
              <CheckCircleIcon aria-hidden />
              {t("No issues found. Your site looks healthy.")}
            </p>
          ) : (
            <p className="o-dash-quiet">
              {t("Run the audit again to see issues.")}
            </p>
          )
        ) : (
          <>
            <div className="o-dash-chart-head">
              <h3 className="o-sub-title">{t("Top issues")}</h3>
              <span className="o-hint">{t("Pages affected")}</span>
            </div>
            <ul className="o-dash-list o-dash-issues">
              {audit.topIssues.map((issue) => (
                <li key={issue.issueType}>
                  <span
                    className="o-dash-sev"
                    title={SEVERITY[issue.severity].label}
                  >
                    <i
                      className="o-dot"
                      style={cssVars({ "--c": SEVERITY[issue.severity].color })}
                    />
                    <span className="o-sr">
                      {SEVERITY[issue.severity].label}:{" "}
                    </span>
                  </span>
                  <span className="o-dash-kw">
                    {issueTitles[issue.issueType] ?? issue.issueType}
                  </span>
                  <span className="o-tnum o-dash-n">{fmtInt(issue.count)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </DashPanel>
  );
}
