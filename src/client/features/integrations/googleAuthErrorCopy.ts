import { translateCurrent } from "@/client/lib/i18n";
import { ACCOUNT_DELETION_SCHEDULED_ERROR } from "@/shared/account-deletion";
import { CHATGPT_EMAIL_NOT_VERIFIED_CODE } from "@/shared/chatgpt-sign-in";
import { SIGN_UP_EMAIL_REFUSED_CODE } from "@/shared/sign-up-email";

/**
 * Plain-language copy for OAuth failures, shared by the connect-surface
 * inline alert (GoogleLinkErrorAlert) and the /auth-error fallback page.
 * `code` is the `error` query param on the redirect: the provider's own error
 * code (access_denied), or one set by googleOAuth.ts / Better Auth.
 *
 * `providerLabel` ("Search Console" / "Google Analytics") is set when the
 * failure came from a connect flow; without it the copy reads as a sign-in
 * failure. The error page can't tell a Google sign-in from a ChatGPT one, so
 * that copy names neither.
 */
export function googleAuthErrorCopy(
  code: string,
  providerLabel?: string,
): { title: string; description: string } {
  const what = providerLabel
    ? `${providerLabel} connection`
    : translateCurrent("Sign-in");
  const provider = providerLabel
    ? "Google"
    : translateCurrent("the sign-in provider");

  switch (code) {
    case ACCOUNT_DELETION_SCHEDULED_ERROR:
      return {
        title: translateCurrent("This account is being deleted"),
        description: translateCurrent(
          "You asked us to delete this account, so it can't be signed in to. To keep it, email support@openseo.so before the deletion date.",
        ),
      };
    // Sign-in with Google or ChatGPT reached an existing account it may not
    // be attached to: the provider hasn't verified the email, or the account
    // never confirmed its own.
    case "account_not_linked":
      return {
        title: translateCurrent("This email already has an account"),
        description: translateCurrent(
          "Sign in the way you did before. If that was email and password and you never confirmed your email, confirm it first.",
        ),
      };
    case CHATGPT_EMAIL_NOT_VERIFIED_CODE:
      return {
        title: translateCurrent("Verify your email with ChatGPT first"),
        description: translateCurrent(
          "OpenAI hasn't verified the email on your ChatGPT account, so we can't create an OpenSEO account from it. Verify it in ChatGPT, or sign up with Google or email.",
        ),
      };
    case SIGN_UP_EMAIL_REFUSED_CODE:
      return {
        title: translateCurrent("We can't accept that email address"),
        description: translateCurrent("Sign up with a different one."),
      };
    case "state_mismatch":
      return {
        title: translateCurrent("{arg0} didn't finish", { arg0: what }),
        description: translateCurrent(
          "The attempt expired or was interrupted. Try again in a single browser tab and finish the steps within 10 minutes. If it keeps happening, make sure your browser allows cookies for this site.",
        ),
      };
    case "access_denied":
      return {
        title: translateCurrent("{arg0} was canceled", { arg0: what }),
        description: translateCurrent(
          "The permission screen was closed or declined. Try again whenever you're ready.",
        ),
      };
    case "scope_not_granted":
      return {
        title: translateCurrent("{arg0} is missing a permission", {
          arg0: what,
        }),
        description: translateCurrent(
          "OpenSEO didn't get access to your {arg0} data because a box on Google's permission screen wasn't checked. Try again and check every box before you continue.",
          { arg0: providerLabel ?? "Google" },
        ),
      };
    case "connection_save_failed":
      return {
        title: translateCurrent("{arg0} didn't finish", { arg0: what }),
        description: translateCurrent(
          "We couldn't save the connection. Please try again — if it keeps failing, contact support.",
        ),
      };
    default:
      return {
        title: translateCurrent("{arg0} didn't finish", { arg0: what }),
        description: translateCurrent(
          "Something went wrong while talking to {arg0}. Please try again — if it keeps failing, contact support.",
          { arg0: provider },
        ),
      };
  }
}
