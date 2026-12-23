import { useT } from "@/client/lib/i18n";
import { plural } from "./positions";
import {
  WarningIcon,
  PlusIcon,
  ArrowClockwiseIcon,
  TrendUpIcon,
} from "@phosphor-icons/react";
import {
  Panel,
  SectionMessage,
  Spinner,
  StartSteps,
} from "@/client/components/optic";
import { GetCreditsButton } from "@/client/features/billing/InsufficientCreditsError";
import { useCreditBalance } from "@/client/features/billing/useCreditBalance";
import { Notice } from "@/client/components/optic";

export function RetryButton({
  busy,
  onClick,
}: {
  busy: boolean;
  onClick: () => void;
}) {
  const t = useT();
  return (
    <button
      type="button"
      className="o-btn o-btn-secondary o-sm"
      disabled={busy}
      onClick={onClick}
    >
      {busy ? <Spinner size="xs" /> : <ArrowClockwiseIcon aria-hidden />}
      {t("Try again")}
    </button>
  );
}

/** A spent auto-reload budget holds credits back, so it isn't "out of credits". */
export function CreditsSkipNotice({ count }: { count: number }) {
  const t = useT();
  const { autoReloadState } = useCreditBalance();
  const reason =
    autoReloadState === "budget_spent"
      ? t("your monthly auto-reload budget is spent")
      : t("you're out of credits");
  return (
    <Notice
      tone="warn"
      icon={WarningIcon}
      title={t("{arg0} {arg1} skipped", {
        arg0: plural(count, t("scheduled check")),
        arg1: count === 1 ? "was" : "were",
      })}
      action={<GetCreditsButton />}
    >
      {t("because")} {reason}.
    </Notice>
  );
}

/** First visit: the action, then what rank tracking does in three steps. */
export function StartPanel({ onAddDomain }: { onAddDomain: () => void }) {
  const t = useT();
  return (
    <Panel labelledBy="rt-start-title">
      <SectionMessage
        size="page"
        icon={TrendUpIcon}
        title="Track where you rank on Google"
        titleId="rt-start-title"
        actions={
          <button
            type="button"
            className="o-btn o-btn-primary"
            onClick={onAddDomain}
          >
            <PlusIcon aria-hidden />
            {t("Add domain")}
          </button>
        }
      />
      <StartSteps
        steps={[
          {
            title: t("Add a domain"),
            body: t("Pick the country, city and devices to check."),
          },
          {
            title: t("Choose keywords"),
            body: t("We suggest the ones the site already ranks for."),
          },
          {
            title: t("See what moved"),
            body: t("Each check shows gains, drops and the full history."),
          },
        ]}
      />
    </Panel>
  );
}
