import { useT } from "@/client/lib/i18n";
import { useEffect, type ReactNode } from "react";
import { ShieldWarningIcon } from "@phosphor-icons/react";
import {
  getErrorCode,
  getStandardErrorMessage,
} from "@/client/lib/error-messages";
import { Btn, btnClass } from "@/client/components/optic";
import { StatusCard } from "@/client/components/StatusCard";
import { Note } from "@/client/features/settings/optic/layout";
import { getClientAuthMode, usesBetterAuthClient } from "@/lib/auth-mode";
import { getSignInHref, getSignInHrefForLocation } from "@/lib/auth-redirect";

const CLOUDFLARE_SETUP_GUIDE_URL =
  "https://github.com/every-app/open-seo/blob/main/docs/SELF_HOSTING_CLOUDFLARE.md#2-configure-authentication-and-secrets";

type CardProps = {
  message: string;
  onRetry: () => void;
};

/**
 * The card for an auth failure, else `fallback`. The route error boundary and
 * the landing redirect both render errors through this, so each auth error
 * code shows the same card everywhere.
 */
export function AuthErrorCard({
  error,
  onRetry,
  fallback,
}: {
  error: unknown;
  onRetry: () => void;
  fallback: ReactNode;
}) {
  const t = useT();
  const errorCode = getErrorCode(error);
  if (errorCode !== "AUTH_CONFIG_MISSING" && errorCode !== "UNAUTHENTICATED") {
    return fallback;
  }

  const message = getStandardErrorMessage(
    error,
    t("Something went wrong. Please try again."),
  );
  return (
    <div className="flex h-full min-w-0 flex-1 items-center justify-center p-4">
      {errorCode === "AUTH_CONFIG_MISSING" ? (
        <AuthConfigErrorCard message={message} onRetry={onRetry} />
      ) : (
        <UnauthenticatedErrorCard message={message} onRetry={onRetry} />
      )}
    </div>
  );
}

function AuthConfigErrorCard({ message, onRetry }: CardProps) {
  const t = useT();
  // The hint names the settings of the mode the server actually runs; the
  // alert above already carries the server's exact message.
  const clientAuthMode = getClientAuthMode();

  return (
    <StatusCard
      wide
      title={
        <>
          <ShieldWarningIcon aria-hidden />
          {t("Authentication setup required")}
        </>
      }
      actionsAlign="end"
      actions={
        <>
          <Btn variant="quiet" onClick={onRetry}>
            {t("Try Again")}
          </Btn>
          <a
            href={CLOUDFLARE_SETUP_GUIDE_URL}
            target="_blank"
            rel="noreferrer"
            className={btnClass("primary")}
          >
            {t("Open Setup Guide")}
          </a>
        </>
      }
    >
      <Note tone="bad">{message}</Note>

      {clientAuthMode === "hosted" ? (
        <p>
          {t("Hosted mode requires")} <code>BETTER_AUTH_SECRET</code>{" "}
          {t("(32+ characters),")} <code>BETTER_AUTH_URL</code>
          {t(", and Google OAuth credentials on the deployment.")}
        </p>
      ) : null}
      {clientAuthMode === "everyapp" ? (
        <p>
          {t(
            "OpenSEO runs behind an Every App gateway, which signs people in. Install it with",
          )}{" "}
          <code>pnpm everyapp install</code>{" "}
          {t(
            "so it gets the gateway's identity keys, and open it through the gateway.",
          )}
        </p>
      ) : null}
      {clientAuthMode === "cloudflare_access" ? (
        <p>
          {t("Cloudflare Access mode requires")} <code>TEAM_DOMAIN</code>{" "}
          {t("(a full https URL) and")} <code>POLICY_AUD</code>{" "}
          {t(
            "set on the deployment, with an Access application protecting this hostname.",
          )}
        </p>
      ) : null}
    </StatusCard>
  );
}

function UnauthenticatedErrorCard({ message, onRetry }: CardProps) {
  const t = useT();
  // A sign-in page exists wherever Better Auth accounts do.
  const hasSignIn = usesBetterAuthClient();
  const signInHref =
    typeof window === "undefined"
      ? getSignInHref("/")
      : getSignInHrefForLocation(window.location);

  useEffect(() => {
    if (typeof window === "undefined" || !hasSignIn) {
      return;
    }

    window.location.replace(signInHref);
  }, [hasSignIn, signInHref]);

  if (hasSignIn) {
    return null;
  }

  return (
    <StatusCard
      title={t("Authentication required")}
      actionsAlign="end"
      actions={
        <Btn variant="primary" onClick={onRetry}>
          {t("Try Again")}
        </Btn>
      }
    >
      <p>{message}</p>
      <p>
        {t(
          "This deployment uses external authentication. Refresh your access session, then try again.",
        )}
      </p>
    </StatusCard>
  );
}
