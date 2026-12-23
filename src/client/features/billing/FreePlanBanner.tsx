import { useT } from "@/client/lib/i18n";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "@tanstack/react-router";
import { AppBanner } from "@/client/layout/AppBanner";
import { billingAccountQueryOptions } from "@/client/features/billing/billingAccountQuery";
import {
  BASE_PLAN_OFFER,
  FREE_PLAN_CREDITS_USD,
} from "@/client/features/billing/plan-offers";
import { useChatGptVisit } from "@/client/features/billing/useChatGptVisit";
import { useCreditBalance } from "@/client/features/billing/useCreditBalance";
import { captureClientEvent } from "@/client/lib/posthog";
import { useCanManageBilling } from "@/client/features/team/organizationQueries";
import {
  AGENT_LOW_CREDITS,
  autumnSeoDataCreditsToUsd,
  BILLING_ROUTE,
  SUBSCRIBE_ROUTE,
} from "@/shared/billing";

// The banner's height when this browser last showed the app, so the slot can
// hold its place while the billing account loads instead of pushing the page
// down when it lands.
const HEIGHT_KEY = "openseo:plan-banner-height";

/** The stored height (0 when the banner was hidden), or null if never shown. */
function readHeight() {
  try {
    const stored = localStorage.getItem(HEIGHT_KEY);
    return stored === null ? null : Number(stored) || 0;
  } catch {
    return null;
  }
}

function writeHeight(height: number) {
  try {
    if (readHeight() !== height)
      localStorage.setItem(HEIGHT_KEY, String(height));
  } catch {
    // Storage blocked: the banner just lands without a reserved place.
  }
}

// Longest the page waits for the banner on a browser that has never shown it.
const HOLD_MS = 2000;

/**
 * Whether to keep the page invisible (still loading underneath) until the
 * billing account lands, on a browser that has never shown the banner: its
 * height is unknown, so painting the page first would push it down when the
 * banner arrives. After HOLD_MS the page shows anyway.
 */
export function usePlanBannerHold(enabled: boolean) {
  const accountQuery = useQuery({ ...billingAccountQueryOptions(), enabled });
  const [unknown] = useState(() => readHeight() === null);
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setExpired(true), HOLD_MS);
    return () => clearTimeout(timer);
  }, []);
  return enabled && unknown && !expired && accountQuery.isPending;
}

/** The plan and credits banner, holding its last height while it loads. */
export function FreePlanBanner() {
  const { accountQuery } = useCreditBalance();
  // Read on the page ChatGPT opened, before the account loads and the
  // visitor can move on.
  const chatGptVisit = useChatGptVisit();
  const loaded = Boolean(accountQuery.data);
  const ref = useRef<HTMLDivElement>(null);
  const [reserved, setReserved] = useState(0);

  // Before paint, so the reserved space is there in the first frame.
  useLayoutEffect(() => {
    if (!loaded) setReserved(readHeight() ?? 0);
  }, [loaded]);
  useLayoutEffect(() => {
    if (loaded) writeHeight(ref.current?.offsetHeight ?? 0);
  });

  if (!loaded) {
    // Only while it loads: a failed request shows no banner, as before.
    return reserved && accountQuery.isPending ? (
      <div className="shrink-0" style={{ height: reserved }} aria-hidden />
    ) : null;
  }
  return (
    <div ref={ref} className="shrink-0">
      <PlanBanner chatGptVisit={chatGptVisit} />
    </div>
  );
}

function PlanBanner({ chatGptVisit }: { chatGptVisit: boolean }) {
  const t = useT();
  const {
    accountQuery,
    isFreePlan,
    totalRemaining,
    isOutOfCredits,
    isLowCredits,
    refillDate,
    autoReload,
    autoReloadState,
    isPausedByBudget,
  } = useCreditBalance();
  const canManageBilling = useCanManageBilling();
  const onAgent = useLocation({
    select: (location) => location.pathname === "/agent",
  });
  const showsOutOfCredits = Boolean(accountQuery.data) && isOutOfCredits;

  useEffect(() => {
    if (showsOutOfCredits)
      captureClientEvent("billing:out_of_credits_shown", { surface: "banner" });
  }, [showsOutOfCredits]);

  if (!accountQuery.data) {
    return null;
  }

  // Credits may be in the balance, but the budget holds them back; buying
  // more would not help, only raising it does.
  if (isPausedByBudget && autoReload) {
    const until = refillDate ? ` until ${refillDate}` : "";
    return (
      <AppBanner variant="warning">
        {canManageBilling ? (
          <>
            {t("You&rsquo;ve hit your $")}
            {autoReload.monthlyLimitUsd}{" "}
            {t("monthly auto-reload budget, so credits are paused")}
            {until}.{" "}
            <Link to={BILLING_ROUTE} className="o-ws-link">
              {t("Raise your budget")}
            </Link>{" "}
            {t("to keep going.")}
          </>
        ) : (
          <>
            {t(
              "Your organization hit its monthly auto-reload budget, so credits are paused",
            )}
            {until}
            {t(". Ask the owner to raise it.")}
          </>
        )}
      </AppBanner>
    );
  }

  // Out of credits with auto-reload on and working means Autumn is charging
  // the card right now; a "buy more" notice would have them pay twice.
  if (!isFreePlan && isOutOfCredits && autoReloadState === "on" && autoReload) {
    return (
      <AppBanner variant="info">
        {t("You&rsquo;re out of credits. Auto-reload is adding $")}
        {autoReload.amountUsd} {t("now.")}
      </AppBanner>
    );
  }

  const agentWarning =
    onAgent &&
    !isOutOfCredits &&
    totalRemaining < autumnSeoDataCreditsToUsd(AGENT_LOW_CREDITS)
      ? t(
          "You’re low on credits. The agent may stop before finishing your request.",
        )
      : null;
  if (agentWarning && autoReloadState === "on") {
    return (
      <AppBanner variant="warning">
        {t("Credits are low. The agent may stop before auto-reload adds more.")}
      </AppBanner>
    );
  }

  // Only the owner can change the plan or buy credits, so a link would lead
  // everyone else to a page where they can't act.
  if (!canManageBilling && (isOutOfCredits || isLowCredits)) {
    return (
      <AppBanner variant={isOutOfCredits ? "destructive" : "warning"}>
        {isOutOfCredits
          ? autoReloadState === "card_failed"
            ? t(
                "Your organization is out of credits and its card was declined.",
              )
            : t("Your organization has used its credits.")
          : (agentWarning ??
            t("Your organization is running low on credits."))}{" "}
        {t("Ask your organization owner to")}{" "}
        {autoReloadState === "card_failed" ? t("update it") : t("add more")}.
      </AppBanner>
    );
  }

  // Free credits never refill, so a free account's owner running low, out, or
  // sent here by ChatGPT sees what's left and what Base would give them.
  if (
    canManageBilling &&
    isFreePlan &&
    (isOutOfCredits || isLowCredits || chatGptVisit)
  ) {
    return (
      <AppBanner
        variant={
          isOutOfCredits ? "destructive" : isLowCredits ? "warning" : "info"
        }
      >
        {isOutOfCredits
          ? t("You’ve used your ${arg0} of free credits.", {
              arg0: FREE_PLAN_CREDITS_USD.toFixed(2),
            })
          : (agentWarning ??
            t("${arg0} of your ${arg1} free credits left.", {
              arg0: totalRemaining.toFixed(2),
              arg1: FREE_PLAN_CREDITS_USD.toFixed(2),
            }))}{" "}
        <Link
          to={SUBSCRIBE_ROUTE}
          search={{ upgrade: true }}
          className="o-ws-link"
        >
          {t("Upgrade to Base")}
        </Link>{" "}
        {t("to get $")}
        {BASE_PLAN_OFFER.monthlyCreditsUsd} {t("of credits every month.")}
      </AppBanner>
    );
  }

  const creditsActionLink = (
    <Link to={BILLING_ROUTE} className="o-ws-link">
      {t("Buy more credits")}
    </Link>
  );

  if (isOutOfCredits) {
    return (
      <AppBanner variant="destructive">
        {autoReloadState === "card_failed" ? (
          <>
            {t(
              "You&rsquo;re out of credits and auto-reload couldn&rsquo;t charge your card.",
            )}{" "}
            <Link to={BILLING_ROUTE} className="o-ws-link">
              {t("Update your card")}
            </Link>{" "}
            {t("to keep going.")}
          </>
        ) : autoReloadState === "failed" ? (
          <>
            {t(
              "You&rsquo;re out of credits and auto-reload couldn&rsquo;t buy more.",
            )}{" "}
            {creditsActionLink} {t("to keep going.")}
          </>
        ) : (
          <>
            {t("You&rsquo;ve used this month&rsquo;s credits.")}{" "}
            {creditsActionLink} {t("to keep going")}
            {refillDate
              ? t(", or wait for them to refill on {arg0}", {
                  arg0: refillDate,
                })
              : ""}
            .
          </>
        )}
      </AppBanner>
    );
  }

  if (isLowCredits) {
    return (
      <AppBanner variant="warning">
        {agentWarning ?? t("You’re running low on credits.")}{" "}
        {creditsActionLink} to keep using OpenSEO.
      </AppBanner>
    );
  }

  if (isFreePlan) {
    return (
      <AppBanner variant="info">
        We hope you&rsquo;re enjoying OpenSEO!{" "}
        <Link
          to={SUBSCRIBE_ROUTE}
          search={{ upgrade: true }}
          className="o-ws-link"
        >
          {t("Upgrade anytime")}
        </Link>{" "}
        {t("or")}{" "}
        <Link to="/support" className="o-ws-link">
          {t("reach out with questions")}
        </Link>
        .
      </AppBanner>
    );
  }

  return null;
}
