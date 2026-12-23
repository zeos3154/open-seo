import { useT } from "@/client/lib/i18n";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import {
  createRankTrackingConfig,
  updateRankTrackingConfig,
} from "@/serverFunctions/rank-tracking";
import { captureClientEvent } from "@/client/lib/posthog";
import { keywordLimitMessage } from "@/shared/rank-tracking";
import type {
  RankCheckScheduleTime,
  RankTrackingConfig,
} from "@/types/schemas/rank-tracking";

export type SaveConfigInput = {
  domain: string;
  devices: "both" | "desktop" | "mobile";
  serpDepth: number;
  locationCode: number;
  languageCode: string;
  targetingMode: "national" | "local";
  locationName: string | undefined;
  schedule: RankTrackingConfig["scheduleInterval"];
  scheduleTime: RankCheckScheduleTime | undefined;
  copyKeywordsFromConfigId?: string;
};

function commonFields(input: SaveConfigInput) {
  return {
    domain: input.domain,
    devices: input.devices,
    serpDepth: input.serpDepth,
    locationCode: input.locationCode,
    languageCode: input.languageCode,
    scheduleInterval: input.schedule,
    scheduleTime: input.scheduleTime,
  };
}

export function useSaveConfigMutations(input: {
  projectId: string;
  existingConfig?: RankTrackingConfig | null;
  isAddLocation?: boolean;
  onCreated: (configId: string, meta: { copiedFromSource: boolean }) => void;
  onUpdated: () => void;
}) {
  const t = useT();
  const { projectId, existingConfig, isAddLocation, onCreated, onUpdated } =
    input;

  const createMutation = useMutation({
    mutationFn: (fields: SaveConfigInput) =>
      createRankTrackingConfig({
        data: {
          projectId,
          ...commonFields(fields),
          locationName:
            fields.targetingMode === "local" ? fields.locationName : undefined,
          copyKeywordsFromConfigId: fields.copyKeywordsFromConfigId,
        },
      }),
    onSuccess: (result, fields) => {
      captureClientEvent("rank_tracking:config_create");
      const copiedFromSource = Boolean(fields.copyKeywordsFromConfigId);
      if (copiedFromSource && result.copiedKeywords > 0) {
        toast.success(
          result.copiedKeywords === 1
            ? t("Location added with 1 keyword")
            : t("Location added with {count} keywords", {
                count: result.copiedKeywords,
              }),
        );
      } else if (isAddLocation) {
        toast.success(t("Location added"));
      } else {
        toast.success(t("Domain added for rank tracking"));
      }
      if (result.overLimit) {
        const { notAdded, limit } = result.overLimit;
        const reason = keywordLimitMessage(limit);
        toast.warning(
          notAdded === 1
            ? t("1 keyword not copied. {reason}", { reason })
            : t("{count} keywords not copied. {reason}", {
                count: notAdded,
                reason,
              }),
        );
      }
      if (result.checkScheduledSoon) {
        toast.info(
          t("The scheduled check within the hour covers these keywords"),
        );
      }
      onCreated(result.id, { copiedFromSource });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (fields: SaveConfigInput) =>
      updateRankTrackingConfig({
        data: {
          projectId,
          configId: existingConfig!.id,
          domain: fields.domain,
          devices: fields.devices,
          serpDepth: fields.serpDepth,
          scheduleInterval: fields.schedule,
          scheduleTime: fields.scheduleTime,
        },
      }),
    onSuccess: () => {
      captureClientEvent("rank_tracking:config_update");
      toast.success(t("Configuration updated"));
      onUpdated();
    },
  });

  return { createMutation, updateMutation };
}
