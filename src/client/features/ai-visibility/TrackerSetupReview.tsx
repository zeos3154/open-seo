import { useT } from "@/client/lib/i18n";
import { Btn } from "@/client/components/optic";
import { aiMarketLabel, type AiCostEstimate } from "@/shared/ai-visibility";
import { EngineLabel } from "./EngineLabel";
import type { AiTrackerPatch } from "@/types/schemas/ai-visibility";
import { AiQueryError, ScheduledCheckCost } from "./shared";

export type TrackerSetupReviewData = {
  patch: AiTrackerPatch;
  estimate: AiCostEstimate;
};

export function TrackerSetupReview({
  review,
  enabled,
  creating,
  pending,
  error,
  canSchedule,
  scheduling,
  onBack,
  onSave,
  onSaveAndSchedule,
}: {
  review: TrackerSetupReviewData;
  enabled: boolean;
  /** No tracker yet; saving creates one on the weekly schedule. */
  creating: boolean;
  pending: boolean;
  error: unknown;
  canSchedule: boolean;
  scheduling: boolean;
  onBack: () => void;
  onSave: () => void;
  onSaveAndSchedule: () => void;
}) {
  const t = useT();
  const paused = !enabled && !creating;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-(--o-ink-2)">
        {t("Review your changes before saving.")}{" "}
        {enabled
          ? t("These settings apply to your enabled schedule.")
          : creating
            ? t(
                "Tracking runs weekly. The first check is a week from now; use Run now for results sooner.",
              )
            : t("Keep tracking paused or collect fresh answers every week.")}
      </p>
      <dl className="av-review-box grid grid-cols-2 gap-4">
        {review.patch.engines && (
          <div>
            <dt className="text-(--o-ink-2)">{t("Engines")}</dt>
            <dd className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
              {review.patch.engines?.map((engine) => (
                <EngineLabel key={engine} engine={engine} />
              ))}
            </dd>
          </div>
        )}
        {review.patch.prompts !== undefined && (
          <div>
            <dt className="text-(--o-ink-2)">{t("New prompts")}</dt>
            <dd className="mt-1">{review.patch.prompts?.length ?? 0}</dd>
          </div>
        )}
        {review.patch.prompts?.[0]?.topic && (
          <div>
            <dt className="text-(--o-ink-2)">{t("Topic")}</dt>
            <dd className="mt-1">{review.patch.prompts[0].topic}</dd>
          </div>
        )}
        {review.patch.locationCode && review.patch.languageCode && (
          <div>
            <dt className="text-(--o-ink-2)">{t("Market")}</dt>
            <dd className="mt-1">
              {aiMarketLabel({
                locationCode: review.patch.locationCode,
                languageCode: review.patch.languageCode,
              })}
            </dd>
          </div>
        )}
      </dl>
      {!!review.patch.prompts?.length && (
        <div
          className="av-review-box max-h-56 space-y-2 overflow-y-auto"
          data-ph-mask
        >
          <h3 className="font-semibold">{t("Prompts to add")}</h3>
          {review.patch.prompts.map((prompt) => (
            <p key={prompt.text} className="whitespace-pre-wrap">
              {prompt.text}
            </p>
          ))}
        </div>
      )}
      <ScheduledCheckCost
        estimate={review.estimate}
        startWeekly={paused && canSchedule}
      />
      {!!error && <AiQueryError error={error} />}
      <div className="o-dialog-actions flex-wrap">
        <Btn variant="quiet" disabled={pending} onClick={onBack}>
          {t("Back to editing")}
        </Btn>
        <Btn
          variant={paused ? "secondary" : "primary"}
          disabled={pending}
          pending={pending && !scheduling}
          onClick={onSave}
        >
          {enabled
            ? t("Save reviewed changes")
            : creating
              ? t("Save and track weekly")
              : t("Save as paused")}
        </Btn>
        {paused && (
          <Btn
            variant="primary"
            disabled={
              pending || !canSchedule || review.estimate.observations === 0
            }
            pending={pending && scheduling}
            onClick={onSaveAndSchedule}
          >
            {t("Save and track weekly")}
          </Btn>
        )}
      </div>
    </div>
  );
}
