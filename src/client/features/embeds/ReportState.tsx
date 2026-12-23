import { useT } from "@/client/lib/i18n";
import { WarningIcon } from "@phosphor-icons/react";
import { Panel, SectionMessage, SkeletonRows } from "@/client/components/optic";
export function ReportState({
  error = false,
  empty,
  rows = 5,
}: {
  error?: boolean;
  empty?: string;
  rows?: number;
}) {
  const t = useT();
  return (
    <Panel>
      {error ? (
        <SectionMessage
          tone="bad"
          icon={WarningIcon}
          title={t("Couldn’t load this report")}
        >
          {t("Refresh to try again.")}
        </SectionMessage>
      ) : empty ? (
        <SectionMessage title={empty} />
      ) : (
        <SkeletonRows label={t("Loading report")} rows={rows} />
      )}
    </Panel>
  );
}
