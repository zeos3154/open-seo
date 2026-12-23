import { useT } from "@/client/lib/i18n";
import { ConfirmAction, fmtInt } from "@/client/components/optic";
import {
  devicesCount,
  estimateRankCheckCredits,
  isScheduledRankTrackingInterval,
  formatRankCheckCost,
  RANK_CHECK_DURATION_COPY,
} from "@/shared/rank-tracking";
import type {
  RankTrackingConfig,
  RankTrackingRow,
} from "@/types/schemas/rank-tracking";
import type { useRankCheckTrigger } from "../useRankCheckTrigger";

/* Confirmations for the rank-tracking pages: one question, what happens, two buttons. */

export function RemoveDialog({
  open,
  count,
  pending,
  onConfirm,
  onClose,
}: {
  open: boolean;
  count: number;
  pending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const t = useT();
  if (!open) return null;
  const noun = t(count === 1 ? "keyword" : "keywords");
  return (
    <ConfirmAction
      title={t("Stop tracking {arg0} {arg1}?", { arg0: count, arg1: noun })}
      confirmLabel={t("Remove {arg0} {arg1}", { arg0: count, arg1: noun })}
      pending={pending}
      onConfirm={onConfirm}
      onClose={onClose}
    >
      {t(
        "They leave the table and future checks. Their ranking history is kept.",
      )}
    </ConfirmAction>
  );
}

export function CheckDialog({
  check,
  config,
  rows,
}: {
  check: ReturnType<typeof useRankCheckTrigger>;
  config: RankTrackingConfig;
  rows: RankTrackingRow[];
}) {
  const t = useT();
  const { quote, estimating, keywordCount } = check;
  const dc = devicesCount(config.devices);
  const isScheduled = isScheduledRankTrackingInterval(config.scheduleInterval);
  const retry = !estimating && !quote;
  let cost = t("Estimating…");
  if (quote) cost = formatRankCheckCost(quote.costUsd);
  else if (retry) {
    const fallback =
      check.costEstimate ??
      estimateRankCheckCredits(
        rows.map((row) => row.keyword),
        config.devices,
        config.serpDepth,
      );
    cost = `~${formatRankCheckCost(fallback.costUsd)}`;
  }
  const noun = t(keywordCount === 1 ? "keyword" : "keywords");
  return (
    <ConfirmAction
      className="o-area-rank-tracking"
      title={t("Check {arg0} {arg1} now?", { arg0: keywordCount, arg1: noun })}
      confirmLabel={retry ? t("Retry estimate") : t("Start check")}
      confirmDisabled={estimating || check.isBusy || (!retry && !keywordCount)}
      tone="default"
      pending={check.isPending}
      onConfirm={retry ? check.retryEstimate : check.startCheck}
      onClose={check.closeDialog}
      extra={
        <dl className="rt-cost">
          <div>
            <dt>{t("Checks")}</dt>
            <dd>
              {keywordCount} {noun} × {dc} {t(dc === 1 ? "device" : "devices")}
            </dd>
          </div>
          <div>
            <dt>{quote ? t("Costs up to") : t("Estimated cost")}</dt>
            <dd aria-live="polite">{cost}</dd>
          </div>
        </dl>
      }
    >
      {RANK_CHECK_DURATION_COPY}
      {isScheduled ? t("Your scheduled checks don't change.") : null}
    </ConfirmAction>
  );
}

export function RefreshStatsDialog({
  open,
  keywordCount,
  onConfirm,
  onClose,
}: {
  open: boolean;
  keywordCount: number;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const t = useT();
  if (!open) return null;
  return (
    <ConfirmAction
      title={t("Update keyword stats?")}
      confirmLabel={t("Update stats")}
      tone="default"
      onConfirm={onConfirm}
      onClose={onClose}
    >
      {t("This fetches new volume, difficulty and CPC for all")}{" "}
      {fmtInt(keywordCount)} {t("tracked")}{" "}
      {t(keywordCount === 1 ? "keyword" : "keywords")}
      {t(". Each keyword uses credits. Positions don't change.")}
    </ConfirmAction>
  );
}

export function ArchiveDialog({
  target,
  pending,
  onConfirm,
  onClose,
}: {
  target: { id: string; domain: string } | null;
  pending: boolean;
  onConfirm: (id: string) => void;
  onClose: () => void;
}) {
  const t = useT();
  if (!target) return null;
  return (
    <ConfirmAction
      title={t("Archive {arg0}?", { arg0: target.domain })}
      confirmLabel={t("Archive domain")}
      pending={pending}
      onConfirm={() => onConfirm(target.id)}
      onClose={onClose}
    >
      {t(
        "Scheduled checks stop and the domain leaves this list. Its ranking history is kept.",
      )}
    </ConfirmAction>
  );
}
