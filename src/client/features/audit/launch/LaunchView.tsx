import { useT } from "@/client/lib/i18n";
import { ConfigureAuditSchedule } from "../AuditScheduleDialog";
import { AuditScheduleSummary } from "../AuditScheduleSummary";
import { useRef } from "react";
import {
  ConfirmAction,
  fmtInt,
  PageFrame,
  PageHead,
  usePageShortcuts,
} from "@/client/components/optic";
import { AuditsPanel } from "@/client/features/audit/launch/AuditsPanel";
import { LaunchBar } from "@/client/features/audit/launch/LaunchBar";
import { useLaunchController } from "@/client/features/audit/launch/useLaunchController";
import { useHostedPlanGate } from "@/client/features/billing/HostedPlanGate";
import { isHostedClientAuthMode } from "@/lib/auth-mode";
import { renderingCostUsd } from "@/shared/audit-rendering";

type LaunchViewProps = {
  projectId: string;
  initialUrl: string;
  onAuditStarted: (auditId: string) => void;
};

/** The Site Audit home: start an audit, and the audits run so far. */
export function LaunchView({
  projectId,
  initialUrl,
  onAuditStarted,
}: LaunchViewProps) {
  const t = useT();
  // The plan only sets the page limit, so the form stays usable while the
  // plan loads. The server enforces the limit regardless.
  const isFreePlan = useHostedPlanGate() === "free";
  const controller = useLaunchController({
    projectId,
    initialUrl,
    isFreePlan,
    onAuditStarted,
  });
  const inputRef = useRef<HTMLInputElement>(null);
  usePageShortcuts({ "/": () => inputRef.current?.focus() });

  return (
    <div className="o-area-audit">
      <PageFrame
        head={
          <PageHead
            title={t("Site Audit")}
            actions={<ConfigureAuditSchedule projectId={projectId} />}
            description={t(
              "Crawl a site for broken pages, weak titles and pages search engines can't index, then fix the worst first.",
            )}
          />
        }
        band={<LaunchBar controller={controller} inputRef={inputRef} />}
      >
        <AuditScheduleSummary projectId={projectId} controller={controller} />
        <AuditsPanel
          projectId={projectId}
          historyQuery={controller.historyQuery}
          onDelete={controller.deleteAudit}
        />
      </PageFrame>
      <LargeCrawlDialog
        pages={controller.largeCrawlPages}
        renderJavaScript={controller.renderJavaScript}
        onConfirm={controller.confirmLargeCrawl}
        onClose={controller.cancelLargeCrawl}
      />
    </div>
  );
}

function LargeCrawlDialog({
  pages,
  renderJavaScript,
  onConfirm,
  onClose,
}: {
  pages: number | null;
  renderJavaScript: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const t = useT();
  // Only hosted plans pay for rendering, so only they see a price.
  const priced = renderJavaScript && isHostedClientAuthMode();
  if (pages == null) return null;
  const pageCount = fmtInt(pages);
  return (
    <ConfirmAction
      className="o-area-audit-pop"
      title={
        priced
          ? t("Render up to {arg0} pages?", { arg0: pageCount })
          : t("Crawl up to {arg0} pages?", { arg0: pageCount })
      }
      confirmLabel={t("Start audit")}
      tone="default"
      onClose={onClose}
      onConfirm={onConfirm}
      extra={
        priced ? (
          <p className="o-dialog-body o-dialog-cost">
            {t("Costs up to {cost}.", { cost: renderingCostUsd(pages) })}
          </p>
        ) : null
      }
    >
      {priced ? (
        <>
          {t(
            "Sites that block our browser need an advanced renderer. If the cost is higher than expected, it will stop.",
          )}{" "}
          {t("Rendered audits can take longer than regular audits.")}
        </>
      ) : (
        t(
          "A large audit can take a while. It keeps running if you leave this page.",
        )
      )}
    </ConfirmAction>
  );
}
