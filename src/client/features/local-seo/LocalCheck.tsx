import { translateCurrent, useT, currentLocale } from "@/client/lib/i18n";
import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { WarningIcon, PlayIcon } from "@phosphor-icons/react";
import {
  getErrorCode,
  getStandardErrorMessage,
} from "@/client/lib/error-messages";
import { GetCreditsButton } from "@/client/features/billing/InsufficientCreditsError";
import { GlassDialog, JobMeter, Spinner } from "@/client/components/optic";
import {
  startLocalCheck,
  type getLocalTracker,
} from "@/serverFunctions/local-seo";
import { LocalCheckTrigger } from "@/shared/local-seo";
import { formatLocalCost, plural } from "./LocalParts";

type TrackerData = Awaited<ReturnType<typeof getLocalTracker>>;

// The workflow runs a keyword's points in waves of six live searches, each
// wave ~3-5 s, so a check takes about five seconds per wave.
function checkDurationLabel(keywords: number, points: number) {
  const seconds = keywords * Math.ceil(points / 6) * 5;
  if (seconds < 60) return translateCurrent("under a minute");
  const minutes = Math.ceil(seconds / 60);
  return minutes === 1
    ? translateCurrent("about 1 minute")
    : translateCurrent("about {count} minutes", { count: minutes });
}

/** A check in progress, where "Check rankings" was. */
export function CheckMeter({
  data,
  checkId,
}: {
  data: TrackerData;
  checkId: string;
}) {
  const t = useT();
  const { checks, estimate, scans } = data;
  const scheduled =
    checks.find((check) => check.id === checkId)?.trigger ===
    LocalCheckTrigger.Scheduled;
  const done = scans
    .filter((scan) => scan.checkId === checkId)
    .reduce((total, scan) => total + (scan.summary?.completed ?? 0), 0);
  const duration = scheduled
    ? t("a few minutes")
    : checkDurationLabel(estimate.keywords, estimate.points);
  return (
    <JobMeter
      label={t("Checking")}
      done={done}
      total={estimate.searches}
      unit={t("searches")}
      title={t("Checking {arg0} from {arg1}. Usually takes {arg2}.", {
        arg0: plural(estimate.keywords, "keyword"),
        arg1: plural(estimate.points, "point"),
        arg2: duration,
      })}
    />
  );
}

/** Asks before a check: what runs, how long it takes, what it costs. */
export function CheckDialog({
  projectId,
  data,
  onClose,
  onStarted,
}: {
  projectId: string;
  data: TrackerData;
  onClose: () => void;
  onStarted: () => void;
}) {
  const t = useT();
  const { tracker, estimate } = data;
  const queryClient = useQueryClient();
  // One id per dialog, so a double click can't start two checks.
  const [requestId] = useState(() => uuidv4());
  const start = useMutation({
    mutationFn: () =>
      startLocalCheck({
        data: {
          projectId,
          trackerId: tracker.id,
          requestId,
          maxCostCredits: estimate.costCredits,
        },
      }),
    // The error shows inside the dialog.
    meta: { errorToast: false },
    onSuccess: async () => {
      onStarted();
      await queryClient.invalidateQueries({
        queryKey: ["localSeo", projectId],
      });
    },
  });
  const outOfCredits = getErrorCode(start.error) === "INSUFFICIENT_CREDITS";
  const cost = formatLocalCost(estimate.costUsd);
  return (
    <GlassDialog
      className="o-area-local-seo"
      title={t("Check {arg0}?", { arg0: plural(estimate.keywords, "keyword") })}
      description={
        tracker.scheduleInterval !== "manual"
          ? t(
              "We search Google Maps on mobile from every point of {arg0}'s area. Your scheduled checks don't change.",
              { arg0: tracker.title },
            )
          : t(
              "We search Google Maps on mobile from every point of {arg0}'s area.",
              { arg0: tracker.title },
            )
      }
      onClose={onClose}
      busy={start.isPending}
      actions={
        <>
          <button
            type="button"
            className="o-btn o-btn-quiet"
            disabled={start.isPending}
            onClick={onClose}
          >
            {t("Cancel")}
          </button>
          {outOfCredits ? (
            <GetCreditsButton />
          ) : (
            <button
              type="button"
              className="o-btn o-btn-primary"
              disabled={start.isPending}
              onClick={() => start.mutate()}
            >
              {start.isPending ? (
                <Spinner size="xs" />
              ) : (
                <PlayIcon aria-hidden />
              )}
              {t("Run check")}
            </button>
          )}
        </>
      }
    >
      <dl className="o-ls-sum">
        <div>
          <dt>{t("Searches")}</dt>
          <dd className="o-tnum">
            {estimate.keywords} {t("keywords ×")} {estimate.points}{" "}
            {t("points")} ={" "}
            <b>{estimate.searches.toLocaleString(currentLocale())}</b>
          </dd>
        </div>
        <div>
          <dt>{t("Takes")}</dt>
          <dd>{checkDurationLabel(estimate.keywords, estimate.points)}</dd>
        </div>
        <div>
          <dt>{t("Costs up to")}</dt>
          <dd>
            <b className="o-tnum">{cost}</b>
          </dd>
        </div>
      </dl>
      {start.isError ? (
        <p className="o-error-strip o-ls-strip" role="alert">
          <WarningIcon aria-hidden />
          <span>
            {getStandardErrorMessage(
              start.error,
              t("The check couldn't start. Please try again."),
            )}
          </span>
        </p>
      ) : null}
    </GlassDialog>
  );
}
