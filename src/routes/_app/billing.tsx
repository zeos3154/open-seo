import { useT } from "@/client/lib/i18n";
import {
  Link,
  createFileRoute,
  notFound,
  useNavigate,
} from "@tanstack/react-router";
import { z } from "zod";
import { useState } from "react";
import { Btn, btnClass, Panel } from "@/client/components/optic";
import {
  LoadError,
  Note,
  Section,
  WorkspacePage,
} from "@/client/features/settings/optic/layout";
import { queryClient } from "@/client/tanstack-db";
import { isHostedClientAuthMode } from "@/lib/auth-mode";
import {
  useCanManageBilling,
  useIsLimitedToPickedProjects,
} from "@/client/features/team/organizationQueries";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import { prefetchBillingAccount } from "@/client/features/billing/billingAccountQuery";
import { AutoReloadSettings } from "@/client/features/billing/AutoReloadSettings";
import { BillingRow } from "@/client/features/billing/BillingRow";
import { ChangePlanButton } from "@/client/features/billing/PlanChange";
import { BillingTabs } from "@/client/features/billing/BillingTabs";
import { CreditsCard } from "@/client/features/billing/CreditsCard";
import { parseTopUpAmount } from "@/client/features/billing/HostedBillingContentUtils";
import { billingUsageQueryOptions } from "@/client/features/billing/useBillingUsage";
import { useCreditBalance } from "@/client/features/billing/useCreditBalance";
import {
  createBillingPortalSession,
  createTopUpCheckout,
} from "@/serverFunctions/billing";
import {
  BILLING_ROUTE,
  BILLING_TABS,
  SUBSCRIBE_ROUTE,
  TOP_UP_MAX_USD,
  TOP_UP_MIN_USD,
} from "@/shared/billing";
import { pageHead } from "@/client/lib/pageHead";

export const Route = createFileRoute("/_app/billing")({
  head: () => pageHead("Billing"),
  validateSearch: z.object({
    tab: z
      .enum(BILLING_TABS.map((item) => item.value))
      .optional()
      .catch(undefined),
  }),
  // The loader fills the module-scoped query client, so keep it out of server
  // requests: one worker isolate must not cache another account's billing.
  ssr: false,
  beforeLoad: () => {
    if (!isHostedClientAuthMode()) {
      throw notFound();
    }
  },
  // Start both reads on link intent and on a full load alongside the session
  // check, without holding up navigation.
  loader: () => {
    prefetchBillingAccount();
    void queryClient.prefetchQuery(billingUsageQueryOptions());
  },
  component: BillingPage,
});

type BillingAction = "plan" | "topUp";

function BillingPage() {
  const t = useT();
  const { tab } = Route.useSearch();
  const navigate = useNavigate();
  const [topUpAmount, setTopUpAmount] = useState("20");
  const [buyingCredits, setBuyingCredits] = useState(false);
  const [pendingAction, setPendingAction] = useState<BillingAction | null>(
    null,
  );
  const [error, setError] = useState<{
    action: BillingAction;
    message: string;
  } | null>(null);

  const { accountQuery, isFreePlan, autoReloadState } = useCreditBalance();
  const account = accountQuery.data;
  // The budget counts bought credits too, so a purchase now would sit
  // unspent until it is raised; the notice below the button says so.
  const budgetSpent = autoReloadState === "budget_spent";

  // Subscription changes are owner-only; other members see balances but are
  // pointed at the owner instead of checkout (the server enforces this too).
  const canManageBilling = useCanManageBilling();
  const isLimitedToPickedProjects = useIsLimitedToPickedProjects();

  const { isValid: isValidTopUp, parsed: parsedTopUpAmount } =
    parseTopUpAmount(topUpAmount);
  const showTopUpError = topUpAmount.trim() !== "" && !isValidTopUp;

  // Each action ends by sending the browser to Stripe, so the button stays
  // pending unless it fails.
  async function runAction(
    action: BillingAction,
    callback: () => Promise<void>,
    fallbackMessage: string,
  ) {
    setError(null);
    setPendingAction(action);
    try {
      await callback();
    } catch (err) {
      setError({
        action,
        message: getStandardErrorMessage(err, fallbackMessage),
      });
      setPendingAction(null);
    }
  }

  async function startTopUpCheckout() {
    window.location.assign(
      await createTopUpCheckout({ data: { amountUsd: parsedTopUpAmount } }),
    );
  }

  // oxlint-disable-next-line unicorn/consistent-function-scoping -- existing nested helper
  async function openPortal() {
    window.location.assign(
      await createBillingPortalSession({ data: { returnTo: BILLING_ROUTE } }),
    );
  }

  function actionError(action: BillingAction) {
    return error?.action === action ? (
      <Note tone="bad">{error.message}</Note>
    ) : null;
  }

  return (
    <WorkspacePage
      title={t("Billing")}
      description={t("Payments run through Stripe.")}
    >
      {accountQuery.isPending ? (
        <BillingSummarySkeleton withCredits={canManageBilling} />
      ) : !account ? (
        <LoadError
          error={accountQuery.error}
          fallback={t(
            "We couldn't load your billing details right now. Please try again.",
          )}
          onRetry={() => void accountQuery.refetch()}
          retrying={accountQuery.isFetching}
        />
      ) : (
        <>
          {accountQuery.isError ? (
            <LoadError
              error={accountQuery.error}
              fallback={t("Failed to refresh billing details.")}
              onRetry={() => void accountQuery.refetch()}
              retrying={accountQuery.isFetching}
            />
          ) : null}

          {/* The two numbers that matter first: the plan and what is left. */}
          <div className="o-ws-pair">
            <Panel className="o-ws-sum" labelledBy="billing-plan-title">
              <h2 className="o-ws-sum-label" id="billing-plan-title">
                {t("Plan")}
              </h2>
              <p className="o-ws-sum-value o-ws-sum-plan">
                {account.paidPlanId ? account.paidPlanName : t("Free Plan")}
              </p>
              {account.paidPlanId ? (
                <p className="o-ws-sum-line">
                  {t("${arg0} of credits each month", {
                    arg0: account.monthlyCreditsUsd.toFixed(2),
                  })}
                </p>
              ) : canManageBilling ? (
                <p className="o-ws-sum-line">
                  {t(
                    "Upgrade to access every feature and more credits each month.",
                  )}
                </p>
              ) : null}
              {!canManageBilling ? (
                <p className="o-ws-sum-line">
                  {t(
                    "Only the organization owner can change the plan or buy credits. Ask them if you need more.",
                  )}
                </p>
              ) : (
                <div className="o-ws-sum-actions">
                  {isFreePlan ? (
                    <Link
                      to={SUBSCRIBE_ROUTE}
                      search={{ upgrade: true }}
                      className={btnClass("primary")}
                    >
                      {t("Upgrade plan")}
                    </Link>
                  ) : (
                    <>
                      <ChangePlanButton planId={account.paidPlanId} />
                      <Btn
                        pending={pendingAction === "plan"}
                        disabled={pendingAction !== null}
                        onClick={() =>
                          void runAction(
                            "plan",
                            openPortal,
                            t(
                              "We couldn't open the billing portal. Please try again.",
                            ),
                          )
                        }
                      >
                        {pendingAction === "plan"
                          ? t("Redirecting to Stripe…")
                          : t("Manage subscription")}
                      </Btn>
                    </>
                  )}
                </div>
              )}
              {actionError("plan")}
            </Panel>
            <CreditsCard />
          </div>

          {/* Buying is owner-only and needs a paid plan; free plans see what
              one adds, so the base plan's credits aren't read as a cap. */}
          {canManageBilling ? (
            <Section title={t("Get more credits")}>
              <BillingRow
                label={t("Top-up credits")}
                summary={
                  isFreePlan
                    ? t(
                        "Need more than your monthly credits? On a paid plan, buy as many as you need. They never expire.",
                      )
                    : t("Never expire and are used after your monthly credits.")
                }
                action={
                  isFreePlan || buyingCredits ? null : (
                    <Btn size="sm" onClick={() => setBuyingCredits(true)}>
                      {t("Buy credits")}
                    </Btn>
                  )
                }
              >
                {!isFreePlan && buyingCredits ? (
                  <>
                    <div className="o-ws-buy">
                      <label
                        className="o-ws-money"
                        data-invalid={showTopUpError ? "" : undefined}
                      >
                        <span aria-hidden>$</span>
                        <input
                          type="number"
                          min={TOP_UP_MIN_USD}
                          max={TOP_UP_MAX_USD}
                          step={1}
                          inputMode="numeric"
                          aria-label={t("Top-up amount in USD")}
                          aria-invalid={showTopUpError}
                          autoFocus
                          value={topUpAmount}
                          onChange={(e) => setTopUpAmount(e.target.value)}
                        />
                      </label>
                      <Btn
                        variant="primary"
                        pending={pendingAction === "topUp"}
                        disabled={
                          !isValidTopUp || pendingAction !== null || budgetSpent
                        }
                        onClick={() =>
                          void runAction(
                            "topUp",
                            startTopUpCheckout,
                            t(
                              "We couldn't start the checkout. Please try again.",
                            ),
                          )
                        }
                      >
                        {pendingAction === "topUp"
                          ? t("Redirecting to Stripe…")
                          : t("Buy ${arg0} of credits", {
                              arg0: parsedTopUpAmount,
                            })}
                      </Btn>
                      <Btn
                        variant="quiet"
                        disabled={pendingAction !== null}
                        onClick={() => {
                          setBuyingCredits(false);
                          // A failed top-up's error belongs to that attempt.
                          setError((e) => (e?.action === "topUp" ? null : e));
                        }}
                      >
                        {t("Cancel")}
                      </Btn>
                    </div>
                    {showTopUpError ? (
                      <p className="o-ws-hint o-ws-error">
                        {t("Enter between ${arg0}–${arg1}.", {
                          arg0: TOP_UP_MIN_USD,
                          arg1: TOP_UP_MAX_USD,
                        })}
                      </p>
                    ) : budgetSpent ? (
                      <p className="o-ws-hint">
                        {t(
                          "You’ve hit your monthly auto-reload budget. Raise it below to buy more.",
                        )}
                      </p>
                    ) : null}
                    {actionError("topUp")}
                  </>
                ) : null}
              </BillingRow>

              {/* The sync turns auto-reload off when a plan ends; until that
                lands, an owner who left the plan still sees it, so they can
                turn it off. */}
              {!isFreePlan || account.autoReload?.enabled ? (
                <AutoReloadSettings />
              ) : (
                <BillingRow
                  label={t("Auto-reload")}
                  summary={t(
                    "On a paid plan, buy more automatically when you run low, up to a monthly budget you set.",
                  )}
                />
              )}
            </Section>
          ) : null}
        </>
      )}

      {/* Usage names every project in the organization. */}
      {!isLimitedToPickedProjects ? (
        <BillingTabs
          tab={tab ?? "usage"}
          onTabChange={(next) =>
            void navigate({
              to: BILLING_ROUTE,
              // Like other tabbed pages, Back leaves the page.
              replace: true,
              search: { tab: next === "usage" ? undefined : next },
            })
          }
          invoiceEmailsEnabled={
            canManageBilling && account ? account.invoiceEmailsEnabled : null
          }
        />
      ) : null}
    </WorkspacePage>
  );
}

/**
 * The Plan and Credits panels, and for owners the credits section, while the
 * billing account loads: the same sections and row labels, so Usage below
 * doesn't move when the account lands.
 */
function BillingSummarySkeleton({ withCredits }: { withCredits: boolean }) {
  const t = useT();
  return (
    <>
      <BillingPairSkeleton />
      {withCredits ? (
        <Section title={t("Get more credits")}>
          {[
            { label: t("Top-up credits"), lines: [72, 40] },
            { label: t("Auto-reload"), lines: [80] },
          ].map((row) => (
            <BillingRow
              key={row.label}
              label={row.label}
              summary={row.lines.map((width) => (
                <span key={width} className="o-ws-ghost-line">
                  <span className="o-ghost" style={{ width: `${width}%` }} />
                </span>
              ))}
            />
          ))}
        </Section>
      ) : null}
    </>
  );
}

function BillingPairSkeleton() {
  return (
    <div aria-busy className="o-ws-pair">
      {[0, 1].map((index) => (
        <Panel key={index} className="o-ws-sum">
          <span className="o-ghost" style={{ width: 56 }} />
          <span
            className="o-ghost"
            style={{ width: 160, height: 20, marginTop: 16 }}
          />
          <span className="o-ghost" style={{ width: 220, marginTop: 16 }} />
        </Panel>
      ))}
    </div>
  );
}
