import { useT } from "@/client/lib/i18n";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useStore } from "@tanstack/react-form";
import { Link } from "@tanstack/react-router";
import { CalendarBlankIcon } from "@phosphor-icons/react";
import { GlassDialog, Spinner, fmtInt } from "@/client/components/optic";
import { ScheduleField } from "@/client/features/rank-tracking/ScheduleField";
import {
  localScheduleTimeFrom,
  randomScheduleDate,
  withBrowserTimeZone,
} from "@/client/features/rank-tracking/scheduleTime";
import {
  getErrorCode,
  getStandardErrorMessage,
} from "@/client/lib/error-messages";
import { getFieldError } from "@/client/lib/forms";
import { saveAuditSchedule } from "@/serverFunctions/audit";
import {
  auditIntervals,
  estimateAuditReservation,
} from "@/shared/audit-schedule";
import { splitExcludePathsInput } from "@/shared/audit-exclude-paths";
import { FREE_MAX_AUDIT_PAGES } from "@/shared/audit-limits";
import { defaultAuditCrawlScope } from "@/shared/audit-scope";
import { SUBSCRIBE_ROUTE } from "@/shared/billing";
import { formatRenderingUsd } from "@/shared/audit-rendering";
import { AuditUrl } from "./launch/LaunchBar";
import {
  AuditScopePicker,
  PagesPicker,
  AuditOptionFields,
} from "./launch/LaunchOptions";
import { clampMaxPagesInput, DEFAULT_LAUNCH_FORM_VALUES } from "./launch/types";
import { useAuditFields } from "./launch/useLaunchController";
import { useAuditSchedule, type AuditScheduleData } from "./useAuditSchedule";

type Interval = (typeof auditIntervals)[number];

export function ConfigureAuditSchedule({
  projectId,
  review = false,
}: {
  projectId: string;
  review?: boolean;
}) {
  const t = useT();
  const query = useAuditSchedule(projectId);
  // Keep the revision the user actually reviewed, even across focus refetches.
  const [draft, setDraft] = useState<AuditScheduleData | null>(null);
  return (
    <>
      <button
        type="button"
        className="o-btn o-btn-secondary"
        disabled={query.isPending}
        onClick={() => {
          if (query.data) setDraft(query.data);
          else void query.refetch();
        }}
      >
        {!review ? <CalendarBlankIcon aria-hidden /> : null}
        {review
          ? t("Review settings")
          : query.isError && !query.data
            ? t("Retry schedule")
            : t("Configure schedule")}
      </button>
      {draft ? (
        <AuditScheduleDialog
          projectId={projectId}
          data={draft}
          onClose={() => setDraft(null)}
        />
      ) : null}
    </>
  );
}

function AuditScheduleDialog({
  projectId,
  data,
  onClose,
}: {
  projectId: string;
  data: AuditScheduleData;
  onClose: () => void;
}) {
  const t = useT();
  const { schedule, tier } = data;
  const [interval, setScheduleInterval] = useState<Interval>(
    schedule?.scheduleInterval ?? "manual",
  );
  const [initialTime] = useState(() =>
    localScheduleTimeFrom(
      schedule?.nextRunAt ? new Date(schedule.nextRunAt) : randomScheduleDate(),
    ),
  );
  const [time, setTime] = useState(initialTime);
  const queryClient = useQueryClient();
  const identity = { projectId, revision: schedule?.revision ?? 0 };
  const save = useMutation({
    meta: { errorToast: false },
    mutationFn: (input: Parameters<typeof saveAuditSchedule>[0]["data"]) =>
      saveAuditSchedule({ data: input }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["audit-schedule", projectId],
      });
      onClose();
    },
  });
  const url = schedule?.startUrl ?? data.domain ?? "";
  const controller = useAuditFields(
    projectId,
    tier === "free" && (!schedule || schedule.maxPages <= FREE_MAX_AUDIT_PAGES),
    {
      ...DEFAULT_LAUNCH_FORM_VALUES,
      url,
      scope: schedule?.scope ?? defaultAuditCrawlScope(url),
      maxPagesInput: schedule
        ? String(schedule.maxPages)
        : DEFAULT_LAUNCH_FORM_VALUES.maxPagesInput,
      runLighthouse: schedule?.lighthouseStrategy === "auto",
      renderJavaScript: schedule?.renderJavaScript ?? false,
      excludePathsInput: schedule?.excludePaths.join("\n") ?? "",
    },
    async (value, maxPages) => {
      if (interval === "manual") return;
      const unchanged =
        interval === schedule?.scheduleInterval &&
        time.hour === initialTime.hour &&
        time.minute === initialTime.minute &&
        time.weekday === initialTime.weekday;
      save.mutate({
        ...identity,
        scheduleInterval: interval,
        scheduleTime: unchanged ? undefined : withBrowserTimeZone(time),
        startUrl: value.url,
        scope: value.scope,
        maxPages,
        renderJavaScript: value.renderJavaScript,
        lighthouseStrategy: value.runLighthouse ? "auto" : "none",
        excludePaths: splitExcludePathsInput(value.excludePathsInput),
      });
    },
  );
  const form = controller.launchForm;
  const values = useStore(form.store, (state) => state.values);
  const urlError = useStore(form.store, (state) =>
    getFieldError(state.fieldMeta.url?.errors ?? []),
  );
  const pages = clampMaxPagesInput(
    values.maxPagesInput,
    controller.maxPagesLimit,
  );
  const reservation = estimateAuditReservation({
    maxPages: pages,
    renderJavaScript: values.renderJavaScript,
    lighthouseStrategy: values.runLighthouse ? "auto" : "none",
  });
  const manual = interval === "manual";
  const overLimit = !manual && tier === "free" && pages > FREE_MAX_AUDIT_PAGES;
  const stale = getErrorCode(save.error) === "CONFLICT";
  return (
    <GlassDialog
      size="lg"
      className="o-area-audit-pop o-audit-config"
      title={t("Configure schedule")}
      onClose={onClose}
      busy={save.isPending}
      actions={
        <>
          <button
            type="button"
            className="o-btn o-btn-quiet"
            disabled={save.isPending}
            onClick={onClose}
          >
            {t("Cancel")}
          </button>
          {stale ? (
            <button
              className="o-btn o-btn-primary"
              onClick={async () => {
                await queryClient.invalidateQueries({
                  queryKey: ["audit-schedule", projectId],
                });
                onClose();
              }}
            >
              {t("Reload schedule")}
            </button>
          ) : (
            <button
              type="button"
              className="o-btn o-btn-primary"
              disabled={
                save.isPending || overLimit || (manual && !schedule?.nextRunAt)
              }
              onClick={() => {
                if (manual)
                  save.mutate({ ...identity, scheduleInterval: "manual" });
                else void form.handleSubmit();
              }}
            >
              {save.isPending ? <Spinner size="xs" /> : null}
              {t("Save changes")}
            </button>
          )}
        </>
      }
    >
      <ScheduleField
        schedule={interval}
        allowedIntervals={auditIntervals}
        onScheduleChange={(next) => {
          if (next !== "daily") setScheduleInterval(next);
          save.reset();
        }}
        scheduleTime={time}
        onScheduleTimeChange={setTime}
      />
      {manual ? (
        <p className="o-dialog-body">
          {schedule?.nextRunAt
            ? t(
                "Switching to manual stops future audits. Audits in progress will finish.",
              )
            : t("Audits run only when you start one.")}
        </p>
      ) : (
        <>
          {tier === "free" ? (
            <p className="o-dialog-body">
              {overLimit
                ? t(
                    "To save on the free plan, lower the limit to {arg0} pages.",
                    { arg0: FREE_MAX_AUDIT_PAGES },
                  )
                : t("Automatic audits start on a paid plan.")}{" "}
              <Link
                className="o-ws-link"
                to={SUBSCRIBE_ROUTE}
                search={{ upgrade: true }}
              >
                {t("Upgrade plan")}
              </Link>
            </p>
          ) : null}
          <div>
            <div className="o-schedule-target">
              <label className="o-field">
                <AuditUrl controller={controller} />
              </label>
              <AuditScopePicker controller={controller} />
              <PagesPicker controller={controller} />
            </div>
            {urlError ? (
              <p role="alert" className="o-pop-hint o-bad">
                {urlError}
              </p>
            ) : null}
          </div>
          <div>
            <AuditOptionFields
              controller={controller}
              canRunLighthouse={data.canRunLighthouse}
            />
          </div>
          <CostReview
            capacity={data.capacity}
            pages={pages}
            reservation={reservation}
          />
        </>
      )}
      {save.error ? (
        <p role="alert" className="o-bad">
          {stale
            ? t(
                "The schedule changed while you were editing. Reload it to review the latest settings.",
              )
            : getStandardErrorMessage(
                save.error,
                t("Couldn't save the schedule."),
              )}
        </p>
      ) : null}
    </GlassDialog>
  );
}

function CostReview({
  capacity,
  pages,
  reservation,
}: {
  capacity: AuditScheduleData["capacity"];
  pages: number;
  reservation: ReturnType<typeof estimateAuditReservation>;
}) {
  const t = useT();
  const available = capacity
    ? Math.max(0, capacity.limit - capacity.used)
    : null;
  return (
    <div className="o-dialog-body o-audit-cost">
      {pages > 500 ? (
        <p className="o-warn">{t("Large audits can slow down your site.")}</p>
      ) : null}
      {available !== null ? (
        <>
          <p>
            <b>
              {fmtInt(reservation.units)} {t("units per audit")}
            </b>{" "}
            ·{" "}
            {available < reservation.units ? (
              <span className="o-warn">
                {t("Only")} {fmtInt(available)} {t("available")}
              </span>
            ) : (
              t("{arg0} available", { arg0: fmtInt(available) })
            )}
          </p>
          <p>
            <b>
              {reservation.credits ? t("Up to") : ""}
              {formatRenderingUsd(reservation.credits)} {t("per audit")}
            </b>
          </p>
        </>
      ) : (
        <p>
          {t("Up to")} {fmtInt(pages)} {t("pages per audit.")}
          {reservation.credits
            ? t("Your providers bill you directly for optional checks.")
            : ""}
        </p>
      )}
    </div>
  );
}
