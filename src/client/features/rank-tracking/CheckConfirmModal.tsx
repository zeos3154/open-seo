import { ConfirmDialog } from "@/client/components/ConfirmDialog";
import { useT } from "@/client/lib/i18n";
import type { RankTrackingConfig } from "@/types/schemas/rank-tracking";
import { devicesCount, RANK_CHECK_DURATION_COPY } from "@/shared/rank-tracking";

export function CheckConfirmModal({
  keywordCount,
  devices,
  costUsd,
  isScheduled,
  isPending,
  onRunNow,
  onCancel,
}: {
  keywordCount: number;
  devices: RankTrackingConfig["devices"];
  /** Server estimate; it prices each keyword's text (operators cost 5x). */
  costUsd: number | undefined;
  /** Whether the tracker also checks on a schedule. */
  isScheduled: boolean;
  isPending: boolean;
  onRunNow: () => void;
  onCancel: () => void;
}) {
  const t = useT();
  const dc = devicesCount(devices);

  return (
    <ConfirmDialog
      title={
        keywordCount === 1
          ? t("Check 1 keyword?")
          : t("Check {count} keywords?", { count: keywordCount })
      }
      confirmLabel={t("Start check")}
      pending={isPending}
      onConfirm={onRunNow}
      onClose={onCancel}
    >
      <span className="flex flex-col gap-1">
        <span>
          {t("{keywords} × {devices}", {
            keywords:
              keywordCount === 1
                ? t("1 keyword")
                : t("{count} keywords", { count: keywordCount }),
            devices: deviceText(dc, t),
          })}
        </span>
        {costUsd != null ? (
          <span>
            {t("Costs up to")}{" "}
            <span className="font-mono font-semibold text-foreground">
              ${costUsd.toFixed(2)}
            </span>
          </span>
        ) : null}
        <span>
          {t(RANK_CHECK_DURATION_COPY)}
          {isScheduled
            ? ` ${t("Your scheduled tracking won't change.")}`
            : null}
        </span>
      </span>
    </ConfirmDialog>
  );
}

/** "1 device" / "{count} devices" so both plural forms stay correct. */
function deviceText(
  dc: number,
  t: (key: string, vars?: Record<string, string | number>) => string,
): string {
  return dc === 1 ? t("1 device") : t("{count} devices", { count: dc });
}
