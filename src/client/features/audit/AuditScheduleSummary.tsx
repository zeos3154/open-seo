import { translateCurrent, useT, currentLocale } from "@/client/lib/i18n";
import { Link } from "@tanstack/react-router";
import { CalendarBlankIcon, WarningIcon } from "@phosphor-icons/react";
import { fmtInt } from "@/client/components/optic";
import { GetCreditsButton } from "@/client/features/billing/InsufficientCreditsError";
import {
  AuditSkipReason as Skip,
  AuditTrigger,
  estimateAuditReservation,
} from "@/shared/audit-schedule";
import { AuditStatus } from "@/shared/audit-status";
import { SUBSCRIBE_ROUTE } from "@/shared/billing";
import type { useLaunchController } from "./launch/useLaunchController";
import { ConfigureAuditSchedule } from "./AuditScheduleDialog";

const settingsFailures = {
  get [Skip.RendererUnavailable]() {
    return translateCurrent(
      "The last audit couldn't start because JavaScript rendering is unavailable.",
    );
  },
  get [Skip.ProviderUnavailable]() {
    return translateCurrent(
      "The last audit couldn't start because Lighthouse needs a DataForSEO connection.",
    );
  },
  get [Skip.InvalidSettings]() {
    return translateCurrent(
      "We skipped the last audit. Check the URL and crawl settings.",
    );
  },
  get [Skip.StartFailed]() {
    return translateCurrent(
      "We couldn't start the last scheduled audit. Use Start audit to run one now.",
    );
  },
};

export function AuditScheduleSummary({
  projectId,
  controller,
}: {
  projectId: string;
  controller: ReturnType<typeof useLaunchController>;
}) {
  const t = useT();
  const { scheduleQuery, historyQuery } = controller;
  const data = scheduleQuery.data;
  if (!data)
    return (
      <div className="o-audit-schedule">
        {scheduleQuery.isError ? (
          t("Couldn't load the schedule.")
        ) : (
          <span className="o-ghost" style={{ width: 200, height: 12 }} />
        )}
      </div>
    );
  const { schedule, capacity, tier, paused } = data;
  const enabled = !!schedule?.nextRunAt;
  const overdue =
    schedule?.nextRunAt && Date.parse(schedule.nextRunAt) <= Date.now();
  const running = historyQuery.data?.find(
    (row) => row.status === AuditStatus.Running,
  );
  const reason = enabled ? schedule.lastSkipReason : null;
  const remaining = capacity
    ? Math.max(0, capacity.limit - capacity.used)
    : null;
  let message;
  let action;
  if (running?.trigger === AuditTrigger.Scheduled || (overdue && running)) {
    message =
      running.trigger === AuditTrigger.Scheduled
        ? t("A scheduled audit is running.")
        : t("Another audit is running. We'll try again when it finishes.");
    action = (
      <Link
        className="o-ws-link"
        to="/p/$projectId/audit"
        params={{ projectId }}
        search={{ auditId: running.id, tab: "issues" }}
      >
        {t("View audit")}
      </Link>
    );
  } else if (enabled && tier === "free") {
    message = t(
      "Your schedule is saved. Automatic audits start on a paid plan.",
    );
    action = (
      <Link
        className="o-ws-link"
        to={SUBSCRIBE_ROUTE}
        search={{ upgrade: true }}
      >
        {t("Upgrade plan")}
      </Link>
    );
  } else if (enabled && paused) {
    message = t(
      "Scheduled audits are paused. We'll catch up when scheduling resumes.",
    );
  } else if (
    enabled &&
    remaining !== null &&
    remaining < estimateAuditReservation(schedule).units
  ) {
    message = t(
      "There's no room for the next audit. Lower the page limit or ask an admin to delete old audits.",
    );
    action = (
      <a className="o-ws-link" href="#audits-title">
        {t("Review audits")}
      </a>
    );
  } else if (overdue) {
    message = t(
      "This audit is waiting to start. We'll try again automatically.",
    );
  } else if (reason === Skip.InsufficientCredits) {
    message = t(
      "We skipped the last scheduled audit because there weren't enough credits.",
    );
    action = <GetCreditsButton />;
  } else if (reason === Skip.CapacityReached) {
    message = t(
      "We skipped the last scheduled audit because your workspace was full.",
    );
  } else if (reason === Skip.PlanRequired) {
    message = t(
      "We skipped the last scheduled audit because the workspace was on the free plan.",
    );
  } else if (reason) {
    message = settingsFailures[reason];
    if (reason !== Skip.StartFailed)
      action = <ConfigureAuditSchedule projectId={projectId} review />;
  }
  const next = schedule?.nextRunAt;
  return (
    <div className="o-audit-schedule">
      <div>
        <CalendarBlankIcon aria-hidden />
        {enabled ? (
          <>
            <b>
              {schedule.scheduleInterval === "weekly"
                ? t("Weekly")
                : t("Monthly")}
            </b>
            {next && !overdue && !paused && tier !== "free" ? (
              <span>
                {t("Next audit")}{" "}
                {new Date(next).toLocaleString(currentLocale(), {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                  timeZoneName: "short",
                })}
              </span>
            ) : null}
          </>
        ) : (
          <span>{t("Audits run only when you start one.")}</span>
        )}
        {remaining !== null && capacity ? (
          <span className="o-audit-space">
            {fmtInt(remaining)} {t("of")} {fmtInt(capacity.limit)}{" "}
            {t("audit units available")}
          </span>
        ) : null}
      </div>
      {message ? (
        <div role="status">
          <WarningIcon aria-hidden />
          <span>{message}</span>
          {action}
        </div>
      ) : null}
    </div>
  );
}
