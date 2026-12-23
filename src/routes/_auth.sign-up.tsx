/* eslint-disable max-lines-per-function -- UI copy wrappers push this auth page over the stock function line limit. */
import { translateCurrent, useT } from "@/client/lib/i18n";
import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { PageLoading } from "@/client/components/Spinner";
import { useAppForm } from "@/client/components/form/useAppForm";
import { Btn } from "@/client/components/optic";
import {
  AuthPageCard,
  AuthMethodChooser,
  TermsAgreementNotice,
  signUpPlanSearchSchema,
  useAuthPageState,
} from "@/client/features/auth/AuthPage";
import {
  TURNSTILE_SITE_KEY,
  TurnstileWidget,
  useTurnstileCaptcha,
} from "@/client/features/auth/TurnstileWidget";
import { passwordSchema } from "@/client/features/auth/passwordSchema";
import { signUpStatusQueryOptions } from "@/client/features/auth/signUpStatus";
import { useSocialAuth } from "@/client/features/auth/useSocialAuth";
import { getFormError } from "@/client/lib/forms";
import { captureClientEvent } from "@/client/lib/posthog";
import { authClient } from "@/lib/auth-client";
import {
  getExistingAccountRedirect,
  getSignInSearch,
  getVerifyEmailSearch,
  toAuthCallbackURL,
} from "@/lib/auth-redirect";
import { z } from "zod";
import { pageHead } from "@/client/lib/pageHead";
import { signupSourceSchema } from "@/shared/signup-source";

const signUpSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email({ error: () => translateCurrent("Enter a valid email address.") }),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    error: () => translateCurrent("Passwords do not match."),
    path: ["confirmPassword"],
  });

export const Route = createFileRoute("/_auth/sign-up")({
  head: () => pageHead("Sign up"),
  validateSearch: signUpPlanSearchSchema.extend({
    ...signupSourceSchema.shape,
    // A site checked with the marketing site's free tool; onboarding
    // prefills it, and the website step validates it on save.
    domain: z.string().optional().catch(undefined),
    // The method a visitor already picked on the marketing site's ad landing
    // page, so they don't have to pick it again here.
    method: z.enum(["google", "email"]).optional().catch(undefined),
  }),
  component: SignUpPage,
});

function SignUpPage() {
  const t = useT();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { redirectTo, isHostedMode, isBetterAuthMode, chatGptEnabled } =
    useAuthPageState(search.redirect);
  // Google or ChatGPT signing in to an account that already exists goes here;
  // a new account goes to postSignupRedirect.
  const existingAccountRedirect = getExistingAccountRedirect(
    redirectTo,
    search.plan,
  );
  const onboardingSearch = new URLSearchParams();
  if (search.domain) onboardingSearch.set("domain", search.domain);
  // Keep attribution out of checkout redirects and email verification links.
  const signupSource = signupSourceSchema.parse(search);
  const postSignupRedirect =
    redirectTo !== "/"
      ? redirectTo
      : onboardingSearch.size > 0
        ? `/onboarding?${onboardingSearch.toString()}`
        : "/onboarding";
  const [showEmailForm, setShowEmailForm] = useState(search.method === "email");
  const google = useSocialAuth("google", {
    signupSource,
    redirectTo: existingAccountRedirect,
    postSignupRedirect,
  });
  const chatGpt = useSocialAuth("chatgpt", {
    signupSource,
    redirectTo: existingAccountRedirect,
    postSignupRedirect,
  });

  // Sent from a "Continue with Google" button: go straight to Google. `method`
  // leaves the URL first, so Back from Google's page shows the buttons here
  // instead of opening Google again.
  const startedGoogle = useRef(false);
  useEffect(() => {
    if (search.method !== "google" || !isHostedMode || startedGoogle.current) {
      return;
    }
    startedGoogle.current = true;
    void navigate({
      to: "/sign-up",
      search: { ...search, method: undefined },
      replace: true,
    });
    void google.start();
  }, [google, isHostedMode, navigate, search]);
  // The standalone Docker edition: no Google, no email verification, and the
  // server accepts a sign-up only for the first account or an invited address
  // (src/server/standalone/sign-up.ts).
  const standalone = isBetterAuthMode && !isHostedMode;
  const invited = redirectTo.startsWith("/accept-invitation/");
  const signUpStatus = useQuery({
    ...signUpStatusQueryOptions(),
    enabled: standalone,
  });
  const firstAccount = signUpStatus.data?.firstAccount === true;
  const emailFormVisible = showEmailForm || standalone;

  // Turnstile is active only in hosted mode with a configured site key.
  const isTurnstileEnabled = isHostedMode && Boolean(TURNSTILE_SITE_KEY);
  const captcha = useTurnstileCaptcha();

  const form = useAppForm({
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
    validators: {
      onSubmit: signUpSchema,
    },
    onSubmit: async ({ formApi, value }) => {
      const captchaToken = captcha.tokenRef.current;
      try {
        const email = value.email.trim();
        captureClientEvent("auth:sign_up_submit", {
          redirect_to: redirectTo,
        });
        const verificationCallbackURL = new URL(
          "/verify-email",
          window.location.origin,
        );
        const verificationSearch = getVerifyEmailSearch(
          undefined,
          postSignupRedirect,
        );
        if (verificationSearch.redirect) {
          verificationCallbackURL.searchParams.set(
            "redirect",
            verificationSearch.redirect,
          );
        }
        const result = await authClient.signUp.email({
          ...(isHostedMode &&
            Object.keys(signupSource).length > 0 && { signupSource }),
          name: email.split("@")[0] || "OpenSEO User",
          email,
          password: value.password,
          callbackURL: verificationCallbackURL.toString(),
          ...(isTurnstileEnabled && captchaToken
            ? {
                fetchOptions: {
                  headers: { "x-captcha-response": captchaToken },
                },
              }
            : {}),
        });

        if (result.error) {
          // Turnstile tokens are single-use; re-challenge so a retry can succeed.
          if (isTurnstileEnabled) captcha.reset();
          formApi.setErrorMap({
            onSubmit: {
              form: result.error.message || t("Unable to create account."),
              fields: {},
            },
          });
          return;
        }

        captureClientEvent("auth:sign_up_success", {
          redirect_to: redirectTo,
        });
        if (standalone) {
          // Nothing to verify here, and autoSignIn is off so the operator's
          // create-user never mints a session: sign in explicitly, and the
          // layout sends the new session to redirectTo.
          const signedIn = await authClient.signIn.email({
            email,
            password: value.password,
            callbackURL: toAuthCallbackURL(redirectTo),
          });
          if (signedIn.error) {
            formApi.setErrorMap({
              onSubmit: {
                form:
                  signedIn.error.message ||
                  t("Account created. Sign in to continue."),
                fields: {},
              },
            });
          }
          return;
        }
        void navigate({
          to: "/verify-email",
          search: getVerifyEmailSearch(email, postSignupRedirect),
          replace: true,
        });
      } catch {
        if (isTurnstileEnabled) captcha.reset();
        formApi.setErrorMap({
          onSubmit: {
            form: t("Unable to create account right now. Please try again."),
            fields: {},
          },
        });
      }
    },
  });

  if (standalone && !firstAccount && !invited) {
    if (signUpStatus.isPending) return <PageLoading />;
    return (
      <AuthPageCard
        title={t("Registration is closed")}
        helperText={t("Ask an administrator for an invitation.")}
        footer={
          <p>
            <Link
              to="/sign-in"
              search={getSignInSearch(redirectTo)}
              className="o-auth-link o-auth-link-quiet"
            >
              {t("Back to sign in")}
            </Link>
          </p>
        }
      >
        {null}
      </AuthPageCard>
    );
  }

  return (
    <AuthPageCard
      title={
        firstAccount ? t("Create the admin account") : t("Create your account")
      }
      helperText={
        firstAccount
          ? t(
              "This installation has no accounts yet. The first one becomes the administrator.",
            )
          : invited
            ? t("Use the email address that received the invitation.")
            : isHostedMode
              ? t(
                  "Keyword research, rank tracking, site audits and AI visibility, all in one tool.",
                )
              : undefined
      }
      footer={
        standalone ? (
          firstAccount ? null : (
            <p>
              {t("Already have an account?")}{" "}
              <Link
                to="/sign-in"
                search={getSignInSearch(redirectTo)}
                className="o-auth-link"
              >
                {t("Sign in")}
              </Link>
            </p>
          )
        ) : isHostedMode ? (
          showEmailForm ? (
            <button
              type="button"
              className="o-auth-link"
              onClick={() => {
                setShowEmailForm(false);
                google.clearError();
              }}
            >
              {t("Back to signup")}
            </button>
          ) : (
            <p>
              {t("Already have an account?")}{" "}
              <Link
                to="/sign-in"
                search={{ ...getSignInSearch(redirectTo), ...signupSource }}
                className="o-auth-link"
              >
                {t("Sign in")}
              </Link>
            </p>
          )
        ) : null
      }
    >
      {!emailFormVisible ? (
        <>
          <AuthMethodChooser
            googleLabel={t("Continue with Google")}
            disabled={!isHostedMode}
            google={google}
            chatGpt={chatGptEnabled ? chatGpt : undefined}
            onContinueWithEmail={() => {
              setShowEmailForm(true);
              google.clearError();
              chatGpt.clearError();
            }}
          />
          {isHostedMode ? (
            <TermsAgreementNotice action={t("By continuing")} />
          ) : null}
          {(google.error ?? chatGpt.error) ? (
            <p className="o-auth-error">{google.error ?? chatGpt.error}</p>
          ) : null}
        </>
      ) : (
        <form.AppForm>
          <form.Form className="space-y-4">
            <form.AppField name="email">
              {(field) => (
                <field.TextField
                  label={t("Email address")}
                  hideLabel
                  type="email"
                  placeholder={t("Email address...")}
                  autoComplete="email"
                  required
                />
              )}
            </form.AppField>
            <form.AppField name="password">
              {(field) => (
                <field.TextField
                  label={t("Password")}
                  hideLabel
                  type="password"
                  placeholder={t("Password...")}
                  autoComplete="new-password"
                  required
                />
              )}
            </form.AppField>
            <form.AppField name="confirmPassword">
              {(field) => (
                <field.TextField
                  label={t("Confirm password")}
                  hideLabel
                  type="password"
                  placeholder={t("Confirm password...")}
                  autoComplete="new-password"
                  required
                />
              )}
            </form.AppField>

            {isTurnstileEnabled ? (
              <TurnstileWidget
                onToken={captcha.onToken}
                resetNonce={captcha.resetNonce}
              />
            ) : null}

            <form.Subscribe
              selector={(state) => ({
                submitError: state.errorMap.onSubmit,
                isSubmitting: state.isSubmitting,
              })}
            >
              {({ submitError, isSubmitting }) => {
                const errorMessage = getFormError(submitError);
                return (
                  <>
                    {errorMessage ? (
                      <p className="o-auth-error">{errorMessage}</p>
                    ) : null}
                    <Btn
                      type="submit"
                      size="lg"
                      className="w-full"
                      pending={isSubmitting}
                      disabled={isTurnstileEnabled && !captcha.hasToken}
                    >
                      {isSubmitting
                        ? t("Creating account...")
                        : t("Create account")}
                    </Btn>
                    {isHostedMode ? (
                      <TermsAgreementNotice
                        action={t("By creating an account")}
                      />
                    ) : null}
                  </>
                );
              }}
            </form.Subscribe>
          </form.Form>
        </form.AppForm>
      )}
    </AuthPageCard>
  );
}
