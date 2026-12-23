import { useT } from "@/client/lib/i18n";
import { WarningCircleIcon, WarningIcon } from "@phosphor-icons/react";
import { Panel } from "@/client/components/optic";
import { BASE_PLAN_OFFER } from "@/client/features/billing/plan-offers";
import { useCreditBalance } from "@/client/features/billing/useCreditBalance";

/** What is left to spend: the total first, then the monthly credits against
 *  the plan's allowance and the top-up credits. */
export function CreditsCard() {
  const t = useT();
  const {
    accountQuery,
    isFreePlan,
    monthlyRemaining,
    topUpRemaining,
    totalRemaining,
    isOutOfCredits,
    isLowCredits,
    refillDate,
  } = useCreditBalance();
  const monthlyCreditsUsd = accountQuery.data?.monthlyCreditsUsd ?? 0;

  return (
    <Panel className="o-ws-sum" labelledBy="billing-credits-title">
      <h2 className="o-ws-sum-label" id="billing-credits-title">
        {t("Credits")}
      </h2>
      <p className="o-ws-sum-value">
        <span className="o-tnum">${totalRemaining.toFixed(2)}</span>
        <small>{t("remaining")}</small>
      </p>
      {isOutOfCredits ? (
        <p className="o-ws-sum-alert" data-tone="bad">
          <WarningCircleIcon aria-hidden />
          {isFreePlan
            ? t("You’ve used your free credits. Upgrade your plan to continue.")
            : t(
                "You’ve used this month’s credits. Buy more below to keep going{arg0}.",
                {
                  arg0: refillDate
                    ? t(", or wait for them to refill on {arg0}", {
                        arg0: refillDate,
                      })
                    : "",
                },
              )}
        </p>
      ) : isLowCredits ? (
        <p className="o-ws-sum-alert" data-tone="warn">
          <WarningIcon aria-hidden />
          <span>
            {t("You’re running low on credits.")}{" "}
            {isFreePlan
              ? t("Upgrade to get ${arg0}/month.", {
                  arg0: BASE_PLAN_OFFER.monthlyCreditsUsd,
                })
              : t("Buy more credits below.")}
          </span>
        </p>
      ) : isFreePlan ? (
        <p className="o-ws-sum-line">{t("Your free credits don’t refill.")}</p>
      ) : null}

      {isFreePlan ? null : (
        <dl className="o-ws-balances">
          <div>
            <dt>{t("Monthly")}</dt>
            <dd className="o-tnum">
              ${monthlyRemaining.toFixed(2)}
              {monthlyCreditsUsd > 0 ? (
                <span>
                  {" "}
                  {t("of $")}
                  {monthlyCreditsUsd.toFixed(2)}
                </span>
              ) : null}
            </dd>
          </div>
          {monthlyCreditsUsd > 0 ? (
            <div
              className="o-ws-meter"
              role="meter"
              aria-label={t("Monthly credits left")}
              aria-valuemin={0}
              aria-valuemax={100}
              // Credits carried over from an upgrade can top the allowance.
              aria-valuenow={Math.round(
                Math.min(monthlyRemaining / monthlyCreditsUsd, 1) * 100,
              )}
            >
              <i
                style={{
                  width: `${Math.min(monthlyRemaining / monthlyCreditsUsd, 1) * 100}%`,
                }}
              />
            </div>
          ) : null}
          {refillDate ? (
            <p className="o-ws-sum-note">
              {t("Refills")} {refillDate}
            </p>
          ) : null}
          <div>
            <dt>{t("Top-ups")}</dt>
            <dd className="o-tnum">${topUpRemaining.toFixed(2)}</dd>
          </div>
        </dl>
      )}
    </Panel>
  );
}
