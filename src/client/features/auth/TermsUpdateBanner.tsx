import { useT } from "@/client/lib/i18n";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Btn } from "@/client/components/optic";
import { AppBanner } from "@/client/layout/AppBanner";
import { useSession } from "@/lib/auth-client";
import { acceptTermsUpdate } from "@/serverFunctions/terms";
import {
  CURRENT_TERMS_EFFECTIVE_DATE,
  CURRENT_TERMS_VERSION,
  PRIVACY_URL,
  TERMS_URL,
} from "@/shared/terms";

// Asks existing users to affirmatively accept updated Terms. It never blocks
// the app: a user who doesn't accept stays on their prior agreement.
export function TermsUpdateBanner() {
  const t = useT();
  const { data: session, refetch } = useSession();
  const acceptMutation = useMutation({
    mutationFn: () => acceptTermsUpdate(),
    // The session is served from a signed cookie cache, so bypass it to pick
    // up the new acceptance and hide the banner.
    onSuccess: () => refetch({ query: { disableCookieCache: true } }),
    onError: () => toast.error(t("We couldn't record your acceptance.")),
  });

  if (!session || session.user.termsAcceptedVersion === CURRENT_TERMS_VERSION) {
    return null;
  }

  return (
    <AppBanner variant="info">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span>
          {t("We&rsquo;ve updated our")}{" "}
          <a href={TERMS_URL} target="_blank" rel="noreferrer">
            {t("Terms")}
          </a>{" "}
          {t("and")}{" "}
          <a href={PRIVACY_URL} target="_blank" rel="noreferrer">
            {t("Privacy Policy")}
          </a>{" "}
          {t("(effective")} {CURRENT_TERMS_EFFECTIVE_DATE}
          {t("). Please review and accept.")}
        </span>
        <Btn
          variant="primary"
          size="sm"
          pending={acceptMutation.isPending}
          onClick={() => acceptMutation.mutate()}
        >
          {t("Accept")}
        </Btn>
      </div>
    </AppBanner>
  );
}
