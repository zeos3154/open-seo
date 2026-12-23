import { translateCurrent, useT, currentLocale } from "@/client/lib/i18n";
import { useState } from "react";
import { toast } from "sonner";
import { Btn } from "@/client/components/optic";
import type { useCreditBalance } from "@/client/features/billing/useCreditBalance";
import { Note } from "@/client/features/settings/optic/layout";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import { SUPPORT_EMAIL } from "@/client/lib/support";
import { createBillingPortalSession } from "@/serverFunctions/billing";
import {
  AUTO_RELOAD_CARD_FAILURE_REASONS,
  AUTO_RELOAD_MAX_MONTHLY_USD,
  BILLING_ROUTE,
} from "@/shared/billing";

type AutoReload = NonNullable<
  ReturnType<typeof useCreditBalance>["autoReload"]
>;
type AutoReloadState = ReturnType<typeof useCreditBalance>["autoReloadState"];

// What the one-click raise adds once the cycle's budget is spent.
const BUDGET_RAISE_STEP_USD = 50;

// Why a reload did not go through, in the customer's terms, for the reasons
// in AUTO_RELOAD_CARD_FAILURE_REASONS. Anything else is ours and gets support.
const CARD_FAILURES: Record<string, string> = {
  get charge_failed() {
    return translateCurrent("your card was declined");
  },
  get suspended_after_failures() {
    return translateCurrent("your card kept declining");
  },
  get missing_payment_method() {
    return translateCurrent("there is no card on file");
  },
  get payment_method_not_supported() {
    return translateCurrent(
      "your payment method can't be charged automatically",
    );
  },
  get payment_method_delayed() {
    return translateCurrent("your payment method settles too slowly");
  },
};

function formatDate(epochMs: number) {
  return new Date(epochMs).toLocaleDateString(currentLocale(), {
    month: "short",
    day: "numeric",
  });
}

/** The last failed reload, or the cycle's budget being spent. */
export function AutoReloadNotice({
  saved,
  state,
  canRetry,
  resetDate,
  onRaise,
  pending,
}: {
  saved: AutoReload;
  state: AutoReloadState;
  /** Whether saving below charges the card again, which is the retry. */
  canRetry: boolean;
  resetDate: string | null;
  /** Saves a higher budget at once; absent when saving would charge the card. */
  onRaise: ((monthlyLimitUsd: number) => void) | undefined;
  pending: boolean;
}) {
  const t = useT();
  // A failure is news while reloads are expected; off, it is history.
  if (saved.enabled && saved.failure) {
    const isCardFailure = AUTO_RELOAD_CARD_FAILURE_REASONS.has(
      saved.failure.reason,
    );
    return (
      <Note tone="bad" action={isCardFailure ? <UpdateCardButton /> : null}>
        {isCardFailure ? (
          <>
            {t("Auto-reload failed on")} {formatDate(saved.failure.at)}:{" "}
            {CARD_FAILURES[saved.failure.reason] ?? t("the charge failed")}.{" "}
            {canRetry
              ? t("Update your card, then retry.")
              : t("Update your card so it works the next time you run low.")}
          </>
        ) : (
          <>
            {t(
              "Auto-reload isn’t working right now. Buy credits above and email",
            )}{" "}
            {SUPPORT_EMAIL}.
          </>
        )}
      </Note>
    );
  }
  if (state === "budget_spent") {
    const raised = Math.min(
      saved.monthlyLimitUsd + BUDGET_RAISE_STEP_USD,
      AUTO_RELOAD_MAX_MONTHLY_USD,
    );
    // At the maximum there is nothing to raise; the reset is the way out.
    const canRaise = raised > saved.monthlyLimitUsd;
    return (
      <Note
        tone="warn"
        action={
          onRaise && canRaise ? (
            <Btn size="sm" pending={pending} onClick={() => onRaise(raised)}>
              {t("Raise budget to $")}
              {raised}
            </Btn>
          ) : null
        }
      >
        {t("You’ve hit your $")}
        {saved.monthlyLimitUsd}{" "}
        {t("monthly budget, so top-up credits are paused")}
        {resetDate ? t("until {arg0}", { arg0: resetDate }) : ""}.
        {canRaise ? t("Raise it to keep going.") : ""}
      </Note>
    );
  }
  return null;
}

/** Opens the Stripe billing portal, where the card on file is changed. */
export function UpdateCardButton() {
  const t = useT();
  const [isOpening, setIsOpening] = useState(false);

  async function openPortal() {
    setIsOpening(true);
    try {
      window.location.assign(
        await createBillingPortalSession({ data: { returnTo: BILLING_ROUTE } }),
      );
    } catch (error) {
      setIsOpening(false);
      toast.error(
        getStandardErrorMessage(
          error,
          t("We couldn't open the billing portal. Please try again."),
        ),
      );
    }
  }

  return (
    <Btn size="sm" pending={isOpening} onClick={() => void openPortal()}>
      {isOpening ? t("Opening Stripe...") : t("Update card")}
    </Btn>
  );
}
