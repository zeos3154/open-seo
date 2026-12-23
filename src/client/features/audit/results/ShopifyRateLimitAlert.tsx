import { useT } from "@/client/lib/i18n";
import { ArrowClockwiseIcon, ShieldWarningIcon } from "@phosphor-icons/react";
import { Spinner } from "@/client/components/optic";
import type { AuditResultsData } from "@/client/features/audit/results/types";
import { useRerunAudit } from "@/client/features/audit/results/useRerunAudit";
import { useAuditCapabilities } from "@/client/features/audit/shared";
import { Notice } from "@/client/features/audit/display";
import { isHostedClientAuthMode } from "@/lib/auth-mode";
import { renderingCostUsd } from "@/shared/audit-rendering";
import { AuditStatus } from "@/shared/audit-status";

/**
 * Shown when Shopify answered an audit's pages with 429. Waiting and a
 * crawler-access signature don't change the outcome, but loading the pages in
 * a browser does, so the button starts the audit again with Render JavaScript
 * on. An audit that already rendered can only be run again as it was.
 */
export function ShopifyRateLimitAlert({
  projectId,
  audit,
  rateLimitedCount,
}: {
  projectId: string;
  audit: AuditResultsData["audit"];
  rateLimitedCount: number;
}) {
  const t = useT();
  const capabilitiesQuery = useAuditCapabilities(projectId);
  const rendered = audit.config.renderJavaScript === true;
  const renderOnRerun =
    rendered || capabilitiesQuery.data?.canRenderJavaScript === true;
  const rerun = useRerunAudit({
    projectId,
    audit,
    renderJavaScript: renderOnRerun,
  });

  // Until this loads we can't tell whether the re-run will render.
  if (capabilitiesQuery.isPending) return null;

  return (
    <Notice
      icon={<ShieldWarningIcon />}
      title={
        audit.status === AuditStatus.Refused
          ? t(
              "Shopify refused our crawler, so this audit couldn't reach any pages",
            )
          : t("Shopify refused our crawler on {arg0} {arg1}", {
              arg0: rateLimitedCount,
              arg1: t(rateLimitedCount === 1 ? "page" : "pages"),
            })
      }
      actions={
        <>
          <button
            type="button"
            className="o-btn o-btn-secondary o-sm"
            disabled={rerun.isPending}
            onClick={() => rerun.mutate()}
          >
            {rerun.isPending ? (
              <Spinner size="xs" />
            ) : (
              <ArrowClockwiseIcon aria-hidden />
            )}
            {renderOnRerun && !rendered
              ? t("Run again with Render JavaScript")
              : t("Run again")}
          </button>
          {/* Only hosted plans pay for rendering, so only they see a price. */}
          {renderOnRerun && isHostedClientAuthMode() ? (
            <span className="o-note-meta">
              {t("Costs up to {cost}.", {
                cost: renderingCostUsd(audit.config.maxPages),
              })}
            </span>
          ) : null}
        </>
      }
    >
      {renderOnRerun && !rendered
        ? t(
            "Shopify lets a browser through where it limits a crawler, so rendering the pages usually gets them.",
          )
        : null}
    </Notice>
  );
}
