import { useT } from "@/client/lib/i18n";
import { ShieldAlert } from "lucide-react";
import { Alert, AlertTitle } from "@/client/components/ui/alert";
import { Button } from "@/client/components/ui/button";
import type { AuditResultsData } from "@/client/features/audit/results/types";
import { useRerunAudit } from "@/client/features/audit/results/useRerunAudit";
import { useAuditCapabilities } from "@/client/features/audit/shared";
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
    <Alert variant="warning">
      <ShieldAlert />
      <AlertTitle>
        {audit.status === AuditStatus.Refused
          ? t(
              "Shopify refused our crawler, so this audit couldn't reach any pages.",
            )
          : rateLimitedCount === 1
            ? t("Shopify refused our crawler on 1 page.")
            : t("Shopify refused our crawler on {count} pages.", {
                count: rateLimitedCount,
              })}
      </AlertTitle>
      <div className="col-start-2 mt-2 flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          pending={rerun.isPending}
          onClick={() => rerun.mutate()}
        >
          {rerun.isPending
            ? t("Starting…")
            : renderOnRerun && !rendered
              ? t("Re-run with Render JavaScript")
              : t("Re-run audit")}
        </Button>
        {/* Only hosted plans pay for rendering, so only they see a price. */}
        {renderOnRerun && isHostedClientAuthMode() && (
          <span className="text-muted-foreground">
            {t("Costs up to {cost}.", {
              cost: renderingCostUsd(audit.config.maxPages),
            })}
          </span>
        )}
      </div>
    </Alert>
  );
}
